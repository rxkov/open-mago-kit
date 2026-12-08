"""Native lightweight crawler helpers: robots/sitemap parsing and same-host link extraction."""
from __future__ import annotations

import re
from collections.abc import Callable
from html.parser import HTMLParser
from typing import Any
from urllib.parse import urljoin, urlparse

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


class _LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links: list[str] = []
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        for k in ("href", "src", "action"):
            v = d.get(k)
            if v:
                self.links.append(v)


def parse_robots(text: str) -> dict[str, Any]:
    disallow, allow, sitemaps = [], [], []
    for line in (text or "").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or ":" not in line:
            continue
        k, v = line.split(":", 1)
        k = k.strip().lower()
        v = v.strip()
        if k == "disallow" and v:
            disallow.append(v)
        elif k == "allow" and v:
            allow.append(v)
        elif k == "sitemap" and v:
            sitemaps.append(v)
    return {"disallow": disallow, "allow": allow, "sitemaps": sitemaps}


def parse_sitemap(xml_text: str, base_url: str = "") -> list[str]:
    locs = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml_text or "", flags=re.I)
    out = []
    for loc in locs:
        loc = loc.strip()
        if base_url:
            loc = urljoin(base_url, loc)
        out.append(loc)
    # dedupe preserve order
    seen = set()
    res = []
    for u in out:
        if u in seen:
            continue
        seen.add(u)
        res.append(u)
    return res


def extract_links(html: str, base_url: str, same_host_only: bool = True) -> list[str]:
    parser = _LinkParser()
    parser.feed(html or "")
    parser.close()
    base_host = urlparse(base_url).netloc
    out = []
    for link in parser.links:
        u = urljoin(base_url, link.strip())
        if same_host_only and urlparse(u).netloc != base_host:
            continue
        if u.startswith("http://") or u.startswith("https://"):
            out.append(u)
    seen = set()
    res = []
    for u in out:
        if u in seen:
            continue
        seen.add(u)
        res.append(u)
    return res


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def crawl_surface(
    url: str,
    fetch: FetchFn | None = None,
    *,
    max_pages: int = 1,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    base = f"{urlparse(url).scheme}://{urlparse(url).netloc}"
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    robots_txt = ""
    sitemap_urls: list[str] = []
    sitemap_locs: list[str] = []
    visited: list[str] = []
    page_links: list[str] = []
    queue: list[str] = [url]
    seen_pages: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "crawler", default={})
        if isinstance(state, dict) and state.get("target") == url:
            robots_txt = str(state.get("robots_txt") or "")
            sitemap_urls = list(state.get("sitemap_urls") or [])
            sitemap_locs = list(state.get("sitemap_locs") or [])
            visited = list(state.get("visited") or [])
            page_links = list(state.get("links") or [])
            queue = list(state.get("queue") or [url])
            seen_pages = set(visited)
            resumed = bool(visited or robots_txt)
        store.start_run(checkpoint_id, target=url, tool="crawler", meta={"max_pages": max_pages})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "crawler", {
                "target": url,
                "robots_txt": robots_txt,
                "sitemap_urls": sitemap_urls,
                "sitemap_locs": sitemap_locs,
                "visited": visited,
                "links": page_links,
                "queue": queue,
            })

    def limited_fetch(target_url: str, timeout: int = 10):
        if limiter is not None:
            limiter.wait()
        return fetch(target_url, timeout=timeout)

    # Phase 1: robots/sitemaps (once)
    if not robots_txt and not sitemap_urls and not sitemap_locs:
        try:
            r = limited_fetch(urljoin(base, "/robots.txt"), timeout=10)
            if int(getattr(r, "status_code", 0) or 0) == 200:
                robots_txt = getattr(r, "text", "") or ""
                sitemap_urls = parse_robots(robots_txt).get("sitemaps", [])
        except Exception:
            pass
        for sm in sitemap_urls[:5]:
            try:
                r = limited_fetch(sm, timeout=10)
                if int(getattr(r, "status_code", 0) or 0) == 200:
                    sitemap_locs.extend(parse_sitemap(getattr(r, "text", "") or "", base_url=base))
            except Exception:
                pass
        persist()

    def crawl_one(page_url: str) -> tuple[str, list[str]]:
        try:
            r = limited_fetch(page_url, timeout=10)
            if int(getattr(r, "status_code", 0) or 0) == 200:
                return page_url, extract_links(getattr(r, "text", "") or "", base_url=page_url)
        except Exception:
            pass
        return page_url, []

    while queue and len(visited) < max(1, max_pages):
        batch: list[str] = []
        while queue and len(batch) < max(1, concurrency) and (len(visited) + len(batch)) < max(1, max_pages):
            candidate = queue.pop(0)
            if candidate in seen_pages:
                continue
            seen_pages.add(candidate)
            batch.append(candidate)
        if not batch:
            break

        if async_mode and len(batch) > 1:
            async def worker(page_url: str):
                return await __import__("asyncio").to_thread(crawl_one, page_url)
            results = run_async(gather_limited(batch, worker, limit=concurrency, return_exceptions=True))
        else:
            results = [crawl_one(page_url) for page_url in batch]

        for item in results:
            if isinstance(item, Exception):
                continue
            page_url, links = item
            visited.append(page_url)
            for link in links:
                if link not in page_links:
                    page_links.append(link)
                if link not in seen_pages and link not in queue:
                    queue.append(link)
        persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    return {
        "target": url,
        "robots": parse_robots(robots_txt) if robots_txt else {"disallow": [], "allow": [], "sitemaps": []},
        "sitemap_urls": sitemap_urls,
        "sitemap_locs": sitemap_locs[:200],
        "links": page_links[:200],
        "visited": visited,
        "visited_count": len(visited),
        "queue_remaining": len(queue),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class Crawler(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="crawler",
            description="Lightweight crawler: robots.txt, sitemap, same-host links (bounded, checkpointable)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=12,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        max_pages = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--max-pages=")), "1"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4"))
        store = StateStore() if checkpoint_id else None
        res = crawl_surface(target, max_pages=max_pages, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        count = len(res["links"]) + len(res["sitemap_locs"]) + len(res["robots"].get("disallow", []))
        return ToolResult(score=min(count, 100), flags=["crawler"], data=res)
