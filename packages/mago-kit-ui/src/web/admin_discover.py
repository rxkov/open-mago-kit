"""Admin/interface endpoint discovery (bounded, active).

Probes common admin/login paths. Bounded and explicit.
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
PATHS = [
    "/admin", "/admin/", "/administrator", "/login", "/wp-admin", "/wp-login.php",
    "/dashboard", "/manager", "/console", "/admin/login", "/api/admin", "/_admin",
    "/grafana", "/kibana", "/jenkins", "/actuator", "/swagger-ui", "/phpmyadmin",
]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=False)


def discover_admin(
    target: str,
    fetch: FetchFn | None = None,
    limit: int = 20,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 10,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False
    paths = PATHS[: max(1, min(limit, 50))]

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "admin_discover", default={})
        if isinstance(state, dict) and state.get("target") == base:
            tested = set(state.get("tested", []))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=base, tool="admin_discover", meta={"total": len(paths)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "admin_discover", {"target": base, "tested": sorted(tested), "findings": findings, "total": len(paths)})

    def probe(path: str):
        if limiter is not None:
            limiter.wait()
        url = base + path
        try:
            r = fetch(url, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            if status in {200, 301, 302, 401, 403}:
                return path, {"path": path, "url": url, "status": status, "severity": "info" if status in {401, 403} else "low", "location": str((getattr(r, "headers", {}) or {}).get("Location", ""))}
        except Exception:
            return path, None
        return path, None

    pending = [p for p in paths if p not in tested]
    persist()
    if async_mode and pending:
        async def worker(path: str):
            return await __import__("asyncio").to_thread(probe, path)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for item in rows:
            if isinstance(item, Exception):
                continue
            path, row = item
            tested.add(path)
            if row:
                findings.append(row)
            persist()
    else:
        for path in pending:
            name, row = probe(path)
            tested.add(name)
            if row:
                findings.append(row)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {"target": base, "findings": findings, "count": len(findings), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}


class AdminDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="admin_discover", description="Probe common admin/login paths (bounded active)", input_types=["url", "domain"], category="web", mode="active", credit_cost=8)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "20"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "10"))
        store = StateStore() if checkpoint_id else None
        res = discover_admin(target, limit=limit, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["count"] * 10, 100), flags=["admin_discover"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    AdminDiscover().main()
