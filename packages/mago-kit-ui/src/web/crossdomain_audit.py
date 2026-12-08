"""Legacy cross-domain policy audit (crossdomain.xml / clientaccesspolicy.xml)."""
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
FILES = ["/crossdomain.xml", "/clientaccesspolicy.xml"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def audit_crossdomain(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    findings = []
    checked = []
    for path in FILES:
        url = base + path
        checked.append(url)
        try:
            r = fetch(url, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            text = getattr(r, "text", "") or ""
            if status != 200 or not text.strip():
                continue
            low = text.lower()
            if "<cross-domain-policy" not in low and "<access-policy" not in low:
                continue
            entry = {"path": path, "url": url, "status": status}
            if re.search(r'allow-access-from[^>]*domain=["\']\*["\']', low):
                findings.append({"severity": "medium", "title": f"Wildcard cross-domain policy: {path}", "detail": 'allow-access-from domain="*" found', **entry})
            elif re.search(r'allow-access-from[^>]*domain=["\'][^"\']+["\']', low):
                findings.append({"severity": "low", "title": f"Cross-domain policy present: {path}", "detail": "allow-access-from domains configured", **entry})
            else:
                findings.append({"severity": "info", "title": f"Cross-domain policy file found: {path}", "detail": "policy file present", **entry})
        except Exception:
            continue
    return {"target": base, "checked": checked, "findings": findings, "count": len(findings)}


def audit_crossdomain_many(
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
    seen_t: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "crossdomain_audit", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen_t = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="crossdomain_audit", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "crossdomain_audit", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return audit_crossdomain(target, fetch=fetch)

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


class CrossDomainAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="crossdomain_audit",
            description="Audit legacy crossdomain.xml/clientaccesspolicy.xml for wildcard access",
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
            res = audit_crossdomain_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = [{**f, "target": row.get("target")} for row in res["results"] for f in (row.get("findings") or [])]
            return ToolResult(score=min(len(findings) * 25, 100), flags=["crossdomain_audit"], data=res, report={"findings": findings[:200]})
        res = audit_crossdomain(target)
        return ToolResult(score=min(res["count"] * 25, 100), flags=["crossdomain_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CrossDomainAudit().main()
