"""HTTP probe (httprobe/projectdiscovery-httpx-inspired subset, native).

Probes URLs for liveness, status, title, content-length, and redirects.
"""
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
TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=True, raise_for_status=False)


def probe_http(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    raw = target.strip()
    candidates = [raw] if raw.startswith(("http://", "https://")) else [f"https://{raw}", f"http://{raw}"]
    results = []
    for url in candidates:
        try:
            r = fetch(url, timeout=10)
            text = getattr(r, "text", "") or ""
            m = TITLE_RE.search(text)
            title = re.sub(r"\s+", " ", m.group(1)).strip()[:200] if m else None
            final_url = str(getattr(r, "url", url) or url)
            history = getattr(r, "history", None) or []
            results.append({
                "url": url,
                "final_url": final_url,
                "status": int(getattr(r, "status_code", 0) or 0),
                "title": title,
                "content_length": len(getattr(r, "content", b"") or b""),
                "content_type": str((getattr(r, "headers", {}) or {}).get("Content-Type", "")),
                "redirects": len(history),
                "ok": True,
            })
            if str(getattr(r, "status_code", 0)) != "0" and url.startswith("https://"):
                # prefer https success; keep both but we can stop after first good https
                break
        except Exception as e:
            results.append({"url": url, "ok": False, "error": str(e)[:160]})
    live = [r for r in results if r.get("ok")]
    return {"target": raw, "results": results, "live": live, "count": len(live)}


def probe_http_many(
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
    norm_targets = [t.strip() for t in targets if t and t.strip()]
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "http_probe", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="http_probe", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "http_probe", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return probe_http(target, fetch=fetch)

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


class HTTPProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="http_probe", description="Probe HTTP/HTTPS liveness, status, title, redirects (httpx/httprobe-inspired)", input_types=["url", "domain", "host"], category="web", mode="passive", credit_cost=5)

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
            res = probe_http_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            live = [row for r in res["results"] for row in (r.get("live") or [])]
            return ToolResult(score=min(len(live) * 50, 100), flags=["http_probe"], data=res, report={"findings": live[:200]})
        res = probe_http(target)
        return ToolResult(score=min(res["count"] * 50, 100), flags=["http_probe"], data=res, report={"findings": res["live"]})


if __name__ == "__main__":  # pragma: no cover
    HTTPProbe().main()
