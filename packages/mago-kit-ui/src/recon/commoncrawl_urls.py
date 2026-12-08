"""Common Crawl CDX URL harvesting (Waymore/gau-adjacent, passive)."""
from __future__ import annotations

import contextlib
import json
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]
COLLINFO_URL = "https://index.commoncrawl.org/collinfo.json"


def _default_fetch(url: str, params: dict[str, Any] | None = None, timeout: int = 20):
    from urllib.parse import urlencode

    full_url = url
    if params:
        full_url = url + "?" + urlencode(params)
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', full_url)


def _latest_index(fetch: FetchFn, timeout: int = 20) -> str | None:
    try:
        r = fetch(COLLINFO_URL, params=None, timeout=timeout)
        if int(getattr(r, "status_code", 0) or 0) != 200:
            return None
        data = json.loads(getattr(r, "text", "") or "[]")
        if isinstance(data, list) and data:
            return data[0].get("cdx-api")
    except Exception:
        return None
    return None


def harvest_commoncrawl(
    domain: str,
    limit: int = 200,
    fetch: FetchFn | None = None,
    include_subdomains: bool = True,
    index_url: str | None = None,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    d = domain.strip().lower().replace("https://", "").replace("http://", "").split("/")[0]
    q = f"*.{d}/*" if include_subdomains else f"{d}/*"
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "commoncrawl_urls", default={})
        if isinstance(state, dict) and state.get("domain") == d and state.get("query") == q and state.get("done"):
            resumed = True
            out = dict(state.get("result") or {})
            out["checkpoint_id"] = checkpoint_id
            out["resumed"] = True
            out["rate_limit"] = {"enabled": bool(limiter), "rate_per_second": rate}
            return out
        store.start_run(checkpoint_id, target=d, tool="commoncrawl_urls", meta={"limit": limit})

    if limiter is not None:
        limiter.wait()
    cdx = index_url or _latest_index(fetch)
    if not cdx:
        res = {"domain": d, "error": "no commoncrawl index available", "urls": [], "count": 0}
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "commoncrawl_urls", {"domain": d, "query": q, "done": True, "result": res})
            store.finish_run(checkpoint_id, status="error")
        res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
        return res
    params = {"url": q, "output": "text", "fl": "url", "limit": str(limit)}
    try:
        if limiter is not None:
            limiter.wait()
        r = fetch(cdx, params=params, timeout=20)
        status = int(getattr(r, "status_code", 0) or 0)
        text = getattr(r, "text", "") or ""
    except Exception as e:
        res = {"domain": d, "error": str(e), "urls": [], "count": 0, "index": cdx}
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "commoncrawl_urls", {"domain": d, "query": q, "done": False, "error": str(e)})
            store.finish_run(checkpoint_id, status="error")
        res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
        return res
    urls = []
    seen = set()
    for line in text.splitlines():
        u = line.strip()
        if not u or not u.startswith(("http://", "https://")):
            continue
        if u in seen:
            continue
        seen.add(u)
        urls.append(u)
        if len(urls) >= limit:
            break
    res = {"domain": d, "query": q, "status": status, "index": cdx, "urls": urls, "count": len(urls)}
    if checkpoint_id and store is not None:
        store.set(checkpoint_id, "commoncrawl_urls", {"domain": d, "query": q, "done": True, "result": res})
        store.finish_run(checkpoint_id, status="done")
    res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
    return res


class CommonCrawlUrls(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="commoncrawl_urls",
            description="Harvest URLs from Common Crawl CDX for a domain (Waymore/gau-adjacent)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = 200
        for f in flags:
            if f.startswith("--limit="):
                with contextlib.suppress(Exception):
                    limit = int(f.split("=", 1)[1])
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        store = StateStore() if checkpoint_id else None
        res = harvest_commoncrawl(target, limit=limit, rate=rate, checkpoint_id=checkpoint_id, store=store)
        return ToolResult(score=min(res.get("count", 0), 100), flags=["commoncrawl_urls"], data=res, report={"findings": [{"url": u} for u in res.get("urls", [])[:200]]})


if __name__ == "__main__":  # pragma: no cover
    CommonCrawlUrls().main()
