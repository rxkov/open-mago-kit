"""HTTP cache header audit (web security hardening, passive).

Checks Cache-Control/Pragma/Expires/Vary/Age/X-Cache headers for common issues.
"""
from __future__ import annotations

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


def audit_cache(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
    cc = headers.get("cache-control", "")
    pragma = headers.get("pragma", "")
    expires = headers.get("expires", "")
    vary = headers.get("vary", "")
    age = headers.get("age", "")
    xcache = headers.get("x-cache", "") or headers.get("cf-cache-status", "") or headers.get("x-cache-status", "")
    set_cookie = headers.get("set-cookie", "")
    findings: list[dict[str, Any]] = []

    if not cc and not pragma and not expires:
        findings.append({"severity": "low", "title": "Missing cache directives", "detail": "No Cache-Control/Pragma/Expires header"})
    if "no-store" not in cc.lower() and set_cookie:
        findings.append({"severity": "medium", "title": "Set-Cookie without no-store", "detail": "Response sets cookie but Cache-Control lacks no-store"})
    if "private" not in cc.lower() and "no-store" not in cc.lower() and set_cookie:
        findings.append({"severity": "medium", "title": "Potentially cacheable authenticated response", "detail": "Set-Cookie present; consider Cache-Control: private, no-store"})
    if age and age.isdigit() and int(age) > 0 and "no-store" not in cc.lower():
        findings.append({"severity": "info", "title": "Cached response observed", "detail": f"Age={age}"})
    if vary == "*":
        findings.append({"severity": "low", "title": "Vary: *", "detail": "Vary star can prevent effective caching; verify intent"})
    if "authorization" not in vary.lower() and "cookie" not in vary.lower() and set_cookie and "public" in cc.lower():
        findings.append({"severity": "medium", "title": "Public cache with cookies and no Vary auth/cookie", "detail": cc})

    # dedupe by title
    seen = set()
    deduped = []
    for f in findings:
        if f["title"] in seen:
            continue
        seen.add(f["title"])
        deduped.append(f)

    return {
        "target": url,
        "status": int(getattr(r, "status_code", 0) or 0),
        "headers": {"cache-control": cc, "pragma": pragma, "expires": expires, "vary": vary, "age": age, "x-cache": xcache},
        "findings": deduped,
        "count": len(deduped),
    }


def audit_cache_many(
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
        if not t.startswith(("http://", "https://")):
            t = "https://" + t
        norm_targets.append(t)
    results: list[dict[str, Any]] = []
    seen_t: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "cache_audit", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen_t = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="cache_audit", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "cache_audit", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return audit_cache(target, fetch=fetch)

    pending = [t for t in norm_targets if t not in seen_t]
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


class CacheAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="cache_audit", description="Audit HTTP cache headers for common security issues", input_types=["url"], category="web", mode="passive", credit_cost=5)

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
            res = audit_cache_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = [{**f, "target": row.get("target")} for row in res["results"] for f in (row.get("findings") or [])]
            return ToolResult(score=max(0, 100 - len(findings) * 10), flags=["cache_audit"], data=res, report={"findings": findings[:200]})
        res = audit_cache(target)
        return ToolResult(score=max(0, 100 - res["count"] * 15), flags=["cache_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CacheAudit().main()
