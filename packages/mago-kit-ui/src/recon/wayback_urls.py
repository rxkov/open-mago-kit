"""Wayback CDX URL harvesting (Waymore/gau/waybackurls-inspired, native).

Queries the Wayback Machine CDX API for archived URLs of a domain. Passive.
"""
from __future__ import annotations

import contextlib
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

CDX_URL = "https://web.archive.org/cdx/search/cdx"


def _default_fetch(url: str, params: dict[str, Any] | None = None, timeout: int = 20):
    from urllib.parse import urlencode

    full_url = url
    if params:
        full_url = url + "?" + urlencode(params)
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', full_url)


def harvest_wayback(
    domain: str,
    limit: int = 200,
    fetch: FetchFn | None = None,
    include_subdomains: bool = True,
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
        state = store.get(checkpoint_id, "wayback_urls", default={})
        if isinstance(state, dict) and state.get("domain") == d and state.get("query") == q and state.get("done"):
            resumed = True
            out = dict(state.get("result") or {})
            out.update({"checkpoint_id": checkpoint_id, "resumed": True, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
            return out
        store.start_run(checkpoint_id, target=d, tool="wayback_urls", meta={"limit": limit})

    params = {
        "url": q,
        "output": "text",
        "fl": "original",
        "collapse": "urlkey",
        "limit": str(limit),
    }
    try:
        if limiter is not None:
            limiter.wait()
        r = fetch(CDX_URL, params=params, timeout=20)
        status = int(getattr(r, "status_code", 0) or 0)
        text = getattr(r, "text", "") or ""
    except Exception as e:
        res = {"domain": d, "error": str(e), "urls": [], "count": 0}
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "wayback_urls", {"domain": d, "query": q, "done": False, "error": str(e)})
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

    res = {"domain": d, "query": q, "status": status, "urls": urls, "count": len(urls)}
    if checkpoint_id and store is not None:
        store.set(checkpoint_id, "wayback_urls", {"domain": d, "query": q, "done": True, "result": res})
        store.finish_run(checkpoint_id, status="done")
    res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
    return res


class WaybackUrls(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="wayback_urls",
            description="Harvest historical URLs from Wayback CDX for a domain (Waymore/gau-inspired)",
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
        res = harvest_wayback(target, limit=limit, rate=rate, checkpoint_id=checkpoint_id, store=store)
        return ToolResult(score=min(res["count"], 100), flags=["wayback_urls"], data=res, report={"findings": [{"url": u} for u in res["urls"][:200]]})


if __name__ == "__main__":  # pragma: no cover
    WaybackUrls().main()
