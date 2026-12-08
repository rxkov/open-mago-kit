"""HTTPS redirect and HSTS audit (passive web hardening)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=allow_redirects, raise_for_status=False)


def audit_https_redirect(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    host = target.replace("https://", "").replace("http://", "").split("/")[0]
    http_url = f"http://{host}/"
    https_url = f"https://{host}/"
    findings = []
    redirects_to_https = False
    final_url = ""
    hsts = ""
    try:
        r = fetch(http_url, timeout=10, allow_redirects=True)
        final_url = str(getattr(r, "url", "") or "")
        redirects_to_https = final_url.startswith("https://")
        headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
        hsts = headers.get("strict-transport-security", "")
    except Exception as e:
        findings.append({"severity": "info", "title": "HTTP fetch error", "detail": str(e)[:120]})
    if not redirects_to_https:
        findings.append({"severity": "medium", "title": "HTTP does not redirect to HTTPS", "detail": f"Final URL: {final_url}"})
    # check hsts on https
    try:
        r2 = fetch(https_url, timeout=10, allow_redirects=True)
        headers2 = {str(k).lower(): str(v) for k, v in (getattr(r2, "headers", {}) or {}).items()}
        hsts = headers2.get("strict-transport-security", "") or hsts
    except Exception:
        pass
    if not hsts:
        findings.append({"severity": "medium", "title": "Missing HSTS header", "detail": "Strict-Transport-Security not observed"})
    return {"target": host, "http_final_url": final_url, "redirects_to_https": redirects_to_https, "hsts": hsts, "findings": findings, "count": len(findings)}


def audit_https_redirect_many(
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
        host = t.replace("https://", "").replace("http://", "").split("/")[0]
        norm_targets.append(host)
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "https_redirect_audit", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="https_redirect_audit", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "https_redirect_audit", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return audit_https_redirect(target, fetch=fetch)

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


class HTTPSRedirectAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="https_redirect_audit", description="Audit HTTP->HTTPS redirect and HSTS presence (passive)", input_types=["domain", "url", "host"], category="web", mode="passive", credit_cost=8)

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
            res = audit_https_redirect_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = [{**f, "target": row.get("target")} for row in res["results"] for f in (row.get("findings") or [])]
            return ToolResult(score=max(0, 100 - len(findings) * 10), flags=["https_redirect_audit"], data=res, report={"findings": findings[:200]})
        res = audit_https_redirect(target)
        return ToolResult(score=max(0, 100 - res["count"] * 25), flags=["https_redirect_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    HTTPSRedirectAudit().main()
