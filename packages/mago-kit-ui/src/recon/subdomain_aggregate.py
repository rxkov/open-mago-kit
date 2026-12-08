"""Passive subdomain aggregation from multiple native sources (Sublist3r/Subfinder-adjacent).

Consolidates existing passive collectors (crtsh, commoncrawl, wayback) into a single
normalized, deduped result. Fetch-injectable for testing.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import urlparse

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _host_from_url(u: str) -> str | None:
    try:
        h = (urlparse(u).hostname or "").lower().strip(".")
        return h or None
    except Exception:
        return None


def aggregate_subdomains(
    domain: str,
    sources: list[str] | None = None,
    fetch: FetchFn | None = None,
    limit_per_source: int = 200,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 3,
) -> dict[str, Any]:
    from recon.commoncrawl_urls import harvest_commoncrawl
    from recon.crtsh_enum import crtsh_enum
    from recon.wayback_urls import harvest_wayback

    domain = domain.strip().lower().rstrip(".")
    sources = [s.lower() for s in (sources or ["crtsh", "commoncrawl", "wayback"])]
    by_source: dict[str, list[str]] = {}
    errors: dict[str, str] = {}
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "subdomain_aggregate", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            by_source = {k: list(v) for k, v in (state.get("by_source_raw") or {}).items()}
            errors = dict(state.get("errors") or {})
            resumed = bool(by_source)
        store.start_run(checkpoint_id, target=domain, tool="subdomain_aggregate", meta={"sources": sources})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(
                checkpoint_id,
                "subdomain_aggregate",
                {
                    "domain": domain,
                    "sources": sources,
                    "by_source_raw": by_source,
                    "errors": errors,
                },
            )

    def collect_one(src_name: str) -> tuple[str, list[str], str | None]:
        if limiter is not None:
            limiter.wait()
        try:
            if src_name == "crtsh":
                r = crtsh_enum(domain, fetch=fetch, timeout=20)
                subs = sorted({s for s in r.get("subdomains", []) if s.endswith(domain)})
                return src_name, subs, str(r["error"]) if r.get("error") else None
            if src_name == "commoncrawl":
                r = harvest_commoncrawl(domain, limit=limit_per_source, fetch=fetch, include_subdomains=True)
            elif src_name == "wayback":
                r = harvest_wayback(domain, limit=limit_per_source, fetch=fetch, include_subdomains=True)
            else:
                return src_name, [], f"unsupported source: {src_name}"
            subs_set: set[str] = set()
            for u in r.get("urls", []):
                h = _host_from_url(u)
                if h and h.endswith(domain):
                    subs_set.add(h)
            return src_name, sorted(subs_set), str(r["error"]) if r.get("error") else None
        except Exception as e:
            return src_name, [], str(e)[:200]

    pending = [s for s in sources if s not in by_source]
    persist()

    if async_mode and pending:
        async def worker(src_name: str) -> tuple[str, list[str], str | None]:
            return await __import__("asyncio").to_thread(collect_one, src_name)

        results = run_async(gather_limited(pending, worker, limit=concurrency, return_exceptions=True))
        for item in results:
            if isinstance(item, Exception):
                continue
            src_name, subs, err = item
            by_source[src_name] = subs
            if err:
                errors[src_name] = err
            persist()
    else:
        for src_name in pending:
            name, subs, err = collect_one(src_name)
            by_source[name] = subs
            if err:
                errors[name] = err
            persist()

    all_subs = sorted({s for vals in by_source.values() for s in vals})
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "domain": domain,
        "sources": sources,
        "by_source": {k: {"count": len(v), "subdomains": v} for k, v in by_source.items()},
        "subdomains": all_subs,
        "count": len(all_subs),
        "errors": errors,
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class SubdomainAggregate(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="subdomain_aggregate",
            description="Aggregate passive subdomains from crt.sh/CommonCrawl/Wayback (Sublist3r/Subfinder-adjacent)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        srcs = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--sources=")), None)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "3"))
        store = StateStore() if checkpoint_id else None
        res = aggregate_subdomains(target, sources=srcs, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["count"], 100), flags=["subdomain_aggregate"], data=res, report={"findings": [{"subdomain": s} for s in res["subdomains"][:500]]})


if __name__ == "__main__":  # pragma: no cover
    SubdomainAggregate().main()
