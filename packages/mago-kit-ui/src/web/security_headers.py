"""Native HTTP security header audit (shcheck-inspired)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

REQUIRED_HEADERS = {
    "content-security-policy": "Missing CSP increases XSS risk",
    "strict-transport-security": "Missing HSTS allows downgrade/MITM risks",
    "x-frame-options": "Missing clickjacking protection",
    "x-content-type-options": "Missing MIME sniffing protection",
    "referrer-policy": "Missing referrer policy",
    "permissions-policy": "Missing permissions policy",
}

RECOMMENDED_HEADERS = {
    "cross-origin-opener-policy": "Missing COOP may weaken cross-origin isolation",
    "cross-origin-resource-policy": "Missing CORP may allow cross-origin resource reads",
    "cross-origin-embedder-policy": "Missing COEP may weaken cross-origin isolation",
}


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def _header_value_findings(headers: dict[str, str]) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    rp = headers.get("referrer-policy", "").lower()
    if rp and "unsafe-url" in rp:
        findings.append({"header": "referrer-policy", "reason": "Referrer-Policy allows unsafe-url", "severity": "medium", "value": headers["referrer-policy"]})
    xcto = headers.get("x-content-type-options", "").lower()
    if xcto and "nosniff" not in xcto:
        findings.append({"header": "x-content-type-options", "reason": "X-Content-Type-Options should be nosniff", "severity": "medium", "value": headers["x-content-type-options"]})
    hsts = headers.get("strict-transport-security", "")
    if hsts:
        m = __import__("re").search(r"max-age\s*=\s*(\d+)", hsts, __import__("re").I)
        if m and int(m.group(1)) < 15552000:
            findings.append({"header": "strict-transport-security", "reason": "HSTS max-age is short (<15552000)", "severity": "low", "value": hsts})
    xfo = headers.get("x-frame-options", "").upper()
    if xfo and "ALLOW-FROM" in xfo:
        findings.append({"header": "x-frame-options", "reason": "X-Frame-Options ALLOW-FROM is deprecated/weak", "severity": "low", "value": headers["x-frame-options"]})
    return findings


def audit_headers(url: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    resp = fetch(url, timeout=10, allow_redirects=True)
    headers = {str(k).lower(): str(v) for k, v in (getattr(resp, "headers", {}) or {}).items()}
    missing = []
    recommended_missing = []
    present = []
    for h, reason in REQUIRED_HEADERS.items():
        if h in headers:
            present.append({"header": h, "value": headers[h]})
        else:
            missing.append({"header": h, "reason": reason, "severity": "medium"})
    for h, reason in RECOMMENDED_HEADERS.items():
        if h in headers:
            present.append({"header": h, "value": headers[h]})
        else:
            recommended_missing.append({"header": h, "reason": reason, "severity": "low"})
    value_findings = _header_value_findings(headers)
    score = max(0, 100 - len(missing) * 15 - len(recommended_missing) * 5 - len(value_findings) * 5)
    findings = missing.copy() + recommended_missing.copy() + value_findings
    if "server" in headers:
        findings.append({"header": "server", "reason": "Server banner exposed", "severity": "low", "value": headers["server"]})
    if "x-powered-by" in headers:
        findings.append({"header": "x-powered-by", "reason": "Technology banner exposed", "severity": "low", "value": headers["x-powered-by"]})
    return {
        "target": url, "status": int(getattr(resp, "status_code", 0) or 0),
        "present": present, "missing": missing, "recommended_missing": recommended_missing,
        "value_findings": value_findings, "findings": findings, "score": score,
    }


def audit_headers_many(
    targets: list[str],
    *,
    fetch: FetchFn | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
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
        state = store.get(checkpoint_id, "security_headers", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="security_headers", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "security_headers", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        try:
            return audit_headers(target, fetch=fetch)
        except Exception as e:
            return {"target": target, "status": 0, "error": str(e)[:200], "findings": [], "score": 0}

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


class SecurityHeadersAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="security_headers",
            description="Audit HTTP security headers and server banner exposure",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=10,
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
            res = audit_headers_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            avg = round(sum(int(r.get("score", 0)) for r in res["results"]) / max(1, len(res["results"])))
            findings = []
            for row in res["results"]:
                for f in (row.get("findings") or [])[:10]:
                    findings.append({"target": row.get("target"), **f})
            return ToolResult(score=avg, flags=["security_headers"], data=res, report={"findings": findings[:200]})
        if not target.startswith(("http://", "https://")):
            target = "https://" + target
        res = audit_headers(target)
        return ToolResult(score=res["score"], flags=["security_headers"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SecurityHeadersAudit().main()
