"""Robots.txt and sitemap discovery/parser (Photon/crawler-inspired, native)."""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def fetch_robots_sitemap(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    res: dict[str, Any] = {"target": base, "robots": {}, "sitemaps": [], "paths": []}
    # robots
    try:
        r = fetch(base + "/robots.txt", timeout=10)
        text = getattr(r, "text", "") or ""
        if int(getattr(r, "status_code", 0) or 0) == 200 and ("user-agent" in text.lower() or "disallow" in text.lower()):
            disallows = []
            allows = []
            sitemaps = []
            for line in text.splitlines():
                line = line.strip()
                if ":" not in line or line.startswith("#"):
                    continue
                k, v = line.split(":", 1)
                k = k.strip().lower()
                v = v.strip()
                if k == "disallow" and v:
                    disallows.append(v)
                elif k == "allow" and v:
                    allows.append(v)
                elif k == "sitemap" and v:
                    sitemaps.append(v)
            res["robots"] = {"found": True, "disallow": disallows, "allow": allows, "sitemaps": sitemaps}
            res["sitemaps"].extend(sitemaps)
            res["paths"].extend(disallows + allows)
    except Exception:
        res["robots"] = {"found": False}
    # sitemap.xml
    try:
        r = fetch(base + "/sitemap.xml", timeout=10)
        text = getattr(r, "text", "") or ""
        if int(getattr(r, "status_code", 0) or 0) == 200 and ("<urlset" in text.lower() or "<sitemapindex" in text.lower()):
            locs = re.findall(r"<loc>([^<]+)</loc>", text, re.I)
            res["sitemap_xml"] = {"found": True, "urls": locs[:200], "count": len(locs)}
            res["sitemaps"].extend(locs[:20])
    except Exception:
        pass
    # dedupe
    res["sitemaps"] = list(dict.fromkeys(res["sitemaps"]))
    res["paths"] = list(dict.fromkeys(res["paths"]))
    sensitive_markers = ["admin", "login", "backup", "private", "secret", "config", "api", "internal", "debug", "wp-admin", ".git", ".env"]
    res["sensitive_paths"] = [p for p in res["paths"] if any(m in p.lower() for m in sensitive_markers)]
    res["sensitive_count"] = len(res["sensitive_paths"])
    return res


def fetch_robots_sitemap_many(
    targets: list[str],
    *,
    fetch: FetchFn | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    norm_targets = []
    for t in targets:
        t = t.strip()
        if not t:
            continue
        base = t.rstrip("/")
        if not base.startswith(("http://", "https://")):
            base = "https://" + base
        norm_targets.append(base)
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "robots_sitemap", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="robots_sitemap", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "robots_sitemap", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return fetch_robots_sitemap(target, fetch=fetch)

    pending = [t for t in norm_targets if t not in seen]
    persist()
    if async_mode and pending:
        async def worker(target: str):
            return await __import__("asyncio").to_thread(one, target)

        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            results.append(row)
            persist()
    else:
        for target in pending:
            results.append(one(target))
            persist()
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class RobotsSitemap(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="robots_sitemap",
            description="Fetch and parse robots.txt and sitemap.xml for discovery paths",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0") or 0)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4") or 4)
        store = StateStore() if checkpoint_id else None
        if targets_flag:
            targets = [t for t in targets_flag.split(",") if t.strip()]
            res = fetch_robots_sitemap_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = []
            for row in res["results"]:
                for p in (row.get("paths") or [])[:50]:
                    findings.append({"target": row.get("target"), "path": p})
            score = min(sum(len(r.get("paths", [])) + len(r.get("sitemaps", [])) for r in res["results"]), 100)
            return ToolResult(score=score, flags=["robots_sitemap"], data=res, report={"findings": findings[:200]})
        res = fetch_robots_sitemap(target)
        score = min(len(res.get("paths", [])) + len(res.get("sitemaps", [])), 100)
        return ToolResult(score=score, flags=["robots_sitemap"], data=res, report={"findings": [{"path": p} for p in res.get("paths", [])[:200]]})


if __name__ == "__main__":  # pragma: no cover
    RobotsSitemap().main()
