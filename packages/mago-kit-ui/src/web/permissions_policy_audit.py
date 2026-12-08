"""Permissions-Policy / Feature-Policy header audit (passive)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]
SENSITIVE = {"camera", "microphone", "geolocation", "payment", "usb", "fullscreen", "display-capture"}


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def _parse_policy(value: str) -> dict[str, str]:
    out = {}
    for part in value.split(","):
        part = part.strip()
        if not part:
            continue
        if "=" in part:
            k, v = part.split("=", 1)
            out[k.strip().lower()] = v.strip()
        else:
            # Feature-Policy legacy format: feature 'self'
            bits = part.split(None, 1)
            if bits:
                out[bits[0].strip().lower()] = bits[1].strip() if len(bits) > 1 else ""
    return out


def audit_permissions_policy(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
    pp = headers.get("permissions-policy", "")
    fp = headers.get("feature-policy", "")
    raw = pp or fp
    source = "permissions-policy" if pp else ("feature-policy" if fp else "")
    parsed = _parse_policy(raw) if raw else {}
    findings = []
    if not raw:
        findings.append({"severity": "low", "title": "Missing Permissions-Policy", "detail": "No Permissions-Policy/Feature-Policy header found"})
    for feat, allow in parsed.items():
        if feat in SENSITIVE and "*" in allow:
            findings.append({"severity": "medium", "title": f"Sensitive feature allows wildcard: {feat}", "detail": f"{feat}={allow}"})
    return {"target": url, "present": bool(raw), "source": source, "policy": parsed, "raw": raw, "findings": findings, "count": len(findings)}


def audit_permissions_policy_many(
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
        state = store.get(checkpoint_id, "permissions_policy_audit", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="permissions_policy_audit", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "permissions_policy_audit", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return audit_permissions_policy(target, fetch=fetch)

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


class PermissionsPolicyAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="permissions_policy_audit",
            description="Audit Permissions-Policy/Feature-Policy for missing or overly permissive rules",
            input_types=["url"],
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
            res = audit_permissions_policy_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = [{**f, "target": row.get("target")} for row in res["results"] for f in (row.get("findings") or [])]
            return ToolResult(score=max(0, 100 - len(findings) * 20), flags=["permissions_policy_audit"], data=res, report={"findings": findings[:200]})
        res = audit_permissions_policy(target)
        return ToolResult(score=max(0, 100 - res["count"] * 20), flags=["permissions_policy_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    PermissionsPolicyAudit().main()
