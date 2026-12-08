"""Native GraphQL endpoint probe."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]
COMMON_PATHS = ["/graphql", "/api/graphql", "/v1/graphql", "/query", "/gql", "/graphiql"]


def _default_fetch(url: str, method: str = "POST", json_body: dict | None = None, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request(
        method, url, data=json_body, allow_redirects=True, raise_for_status=False
    )


def probe_graphql(url: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    payload = {"query": "query { __typename }"}
    try:
        try:
            r = fetch(url, method="POST", json=payload, timeout=10)
        except TypeError:
            r = fetch(url, method="POST", json_body=payload, timeout=10)
        status = int(getattr(r, "status_code", 0) or 0)
        text = getattr(r, "text", "") or ""
        headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
        is_gql = status == 200 and ("__typename" in text or "data" in text) and "json" in headers.get("content-type", "")
        return {"url": url, "status": status, "graphql": bool(is_gql), "snippet": text[:200]}
    except Exception as e:
        return {"url": url, "status": 0, "graphql": False, "error": str(e)}


def discover_graphql(
    target: str,
    fetch: FetchFn | None = None,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 6,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    # if target already looks like a full endpoint path, probe it first
    paths = list(COMMON_PATHS)
    if base.endswith("/graphql") or base.endswith("/gql"):
        paths = [""] + [p for p in paths if not base.endswith(p)]
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "graphql_discover", default={})
        if isinstance(state, dict) and state.get("target") == base:
            tested = set(state.get("tested", []))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=base, tool="graphql_discover", meta={"total": len(paths)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "graphql_discover", {"target": base, "tested": sorted(tested), "findings": findings, "total": len(paths)})

    def probe(path: str):
        if limiter is not None:
            limiter.wait()
        url = base + path
        return path, probe_graphql(url, fetch=fetch)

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
            if row.get("graphql"):
                findings.append(row)
            persist()
    else:
        for path in pending:
            name, row = probe(path)
            tested.add(name)
            if row.get("graphql"):
                findings.append(row)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {"target": base, "findings": findings, "count": len(findings), "tested": len(tested), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}


class GraphQLDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="graphql_discover",
            description="Discover/probe GraphQL endpoints (common paths, checkpointable)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "6"))
        store = StateStore() if checkpoint_id else None
        res = discover_graphql(target, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        score = 100 if res["count"] else 0
        return ToolResult(score=score, flags=["graphql_discover"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    GraphQLDiscover().main()
