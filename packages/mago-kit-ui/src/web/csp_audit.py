"""Content-Security-Policy audit (native, shcheck/header-audit inspired)."""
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


def parse_csp(csp: str) -> dict[str, list[str]]:
    directives: dict[str, list[str]] = {}
    for part in csp.split(";"):
        part = part.strip()
        if not part:
            continue
        bits = part.split()
        directives[bits[0].lower()] = bits[1:]
    return directives


def audit_csp(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
    csp = headers.get("content-security-policy", "")
    csp_ro = headers.get("content-security-policy-report-only", "")
    findings: list[dict[str, Any]] = []
    parsed = parse_csp(csp) if csp else {}
    parsed_ro = parse_csp(csp_ro) if csp_ro else {}
    if not csp and csp_ro:
        findings.append({"severity": "medium", "title": "Only report-only CSP", "detail": "Content-Security-Policy-Report-Only present but no enforcing CSP"})
    elif not csp:
        findings.append({"severity": "medium", "title": "Missing CSP", "detail": "Content-Security-Policy header not present"})
    if csp:
        script = parsed.get("script-src") or parsed.get("default-src") or []
        if "'unsafe-inline'" in script:
            findings.append({"severity": "medium", "title": "unsafe-inline in script-src", "detail": "CSP allows inline scripts"})
        if "'unsafe-eval'" in script:
            findings.append({"severity": "medium", "title": "unsafe-eval in script-src", "detail": "CSP allows eval"})
        if "*" in script or any(s.startswith("http:") for s in script):
            findings.append({"severity": "medium", "title": "broad script-src", "detail": "script-src allows wildcard or http sources"})
        if "default-src" not in parsed and "script-src" not in parsed:
            findings.append({"severity": "low", "title": "No script-src/default-src", "detail": "CSP missing script restriction"})
        if "frame-ancestors" not in parsed:
            findings.append({"severity": "low", "title": "Missing frame-ancestors", "detail": "CSP does not define frame-ancestors"})
        if "object-src" not in parsed and "default-src" not in parsed:
            findings.append({"severity": "low", "title": "Missing object-src/default-src", "detail": "CSP does not restrict object-src"})
        if "base-uri" not in parsed:
            findings.append({"severity": "low", "title": "Missing base-uri", "detail": "CSP does not restrict base-uri"})
        if "form-action" not in parsed:
            findings.append({"severity": "info", "title": "Missing form-action", "detail": "CSP does not restrict form-action"})
    return {"target": url, "present": bool(csp), "report_only_present": bool(csp_ro), "csp": csp, "csp_report_only": csp_ro, "directives": parsed, "directives_report_only": parsed_ro, "findings": findings, "count": len(findings)}


def audit_csp_many(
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
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "csp_audit", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="csp_audit", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "csp_audit", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return audit_csp(target, fetch=fetch)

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


class CSPAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="csp_audit",
            description="Audit Content-Security-Policy header for common weaknesses",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=8,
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
            res = audit_csp_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = [{**f, "target": row.get("target")} for row in res["results"] for f in (row.get("findings") or [])]
            avg = round(sum((max(0, 100 - int(r.get("count", 0)) * 20) if r.get("present") else 0) for r in res["results"]) / max(1, len(res["results"])))
            return ToolResult(score=avg, flags=["csp_audit"], data=res, report={"findings": findings[:200]})
        res = audit_csp(target)
        score = max(0, 100 - res["count"] * 20) if res["present"] else 0
        return ToolResult(score=score, flags=["csp_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CSPAudit().main()
