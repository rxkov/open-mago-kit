"""Bounded reverse DNS sweep over CIDR/IP range (DNSRecon/Fierce-adjacent, native)."""
from __future__ import annotations

import ipaddress
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore
from recon.reverse_dns import reverse_lookup

Resolver = Callable[[str], str]


def rdns_sweep(
    target: str,
    resolver: Resolver | None = None,
    limit: int = 256,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 20,
) -> dict[str, Any]:
    net = ipaddress.ip_network(target, strict=False)
    limit = max(1, min(int(limit), 1024))
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    iterable = list(net.hosts()) if net.num_addresses > 2 else list(net)
    candidates = [str(ip) for ip in iterable[:limit]]
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "rdns_sweep", default={})
        if isinstance(state, dict) and state.get("target") == str(net):
            tested = set(state.get("tested", []))
            results = list(state.get("found", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=str(net), tool="rdns_sweep", meta={"limit": limit})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "rdns_sweep", {"target": str(net), "tested": sorted(tested), "found": results, "limit": limit})

    def probe(ip: str):
        if limiter is not None:
            limiter.wait()
        res = reverse_lookup(ip, resolver=resolver)
        return ip, res

    pending = [ip for ip in candidates if ip not in tested]
    persist()

    if async_mode and pending:
        async def worker(ip: str):
            return await __import__("asyncio").to_thread(probe, ip)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            ip, res = row
            tested.add(ip)
            if res.get("found"):
                results.append(res)
            persist()
    else:
        for ip in pending:
            name, res = probe(ip)
            tested.add(name)
            if res.get("found"):
                results.append(res)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    return {
        "target": str(net),
        "scanned": len(tested),
        "found": results,
        "count": len(results),
        "truncated": net.num_addresses > limit,
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class RDNSsweep(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="rdns_sweep", description="Bounded reverse DNS sweep over CIDR (DNSRecon-adjacent)", input_types=["cidr", "ip", "network"], category="recon", mode="passive", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "256"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "20"))
        store = StateStore() if checkpoint_id else None
        res = rdns_sweep(target, limit=limit, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["count"] * 10, 100), flags=["rdns_sweep"], data=res, report={"findings": res["found"]})


if __name__ == "__main__":  # pragma: no cover
    RDNSsweep().main()
