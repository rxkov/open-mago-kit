"""DNS records enumeration (DNSRecon/Fierce-inspired, native).

Enumerates common DNS record types. No zone transfer by default (active/intrusive).
"""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

ResolveFn = Callable[[str, str, float], Any]
DEFAULT_TYPES = ["A", "AAAA", "NS", "MX", "TXT", "SOA", "CNAME", "CAA"]


def _default_resolve(name: str, rdtype: str = "A", timeout: float = 5.0):
    from core.dns.resolver import resolve

    return resolve(name, rdtype, timeout=timeout)


def enum_records(
    domain: str,
    types: list[str] | None = None,
    resolve: ResolveFn | None = None,
    timeout: float = 5.0,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    resolve = resolve or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    types = [t.upper() for t in (types or DEFAULT_TYPES)]
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    results: dict[str, Any] = {}
    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dns_records", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            tested = set(state.get("tested", []))
            results = dict(state.get("results", {}))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=domain, tool="dns_records", meta={"types": types})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "dns_records", {"domain": domain, "tested": sorted(tested), "results": results, "findings": findings, "types": types})

    def probe(rdtype: str) -> tuple[str, dict[str, Any], list[dict[str, Any]]]:
        if limiter is not None:
            limiter.wait()
        local_findings: list[dict[str, Any]] = []
        try:
            r = resolve(domain, rdtype, timeout)
            records = [rec for rec in getattr(r, "records", []) if rec]
            err = getattr(r, "error", None)
            rec_result = {"records": records, "error": err, "count": len(records)}
            for rec in records:
                local_findings.append({"type": rdtype, "name": domain, "value": rec.get("value", rec)})
        except Exception as e:
            rec_result = {"records": [], "error": str(e), "count": 0}
        return rdtype, rec_result, local_findings

    pending = [t for t in types if t not in tested]
    persist()

    if async_mode and pending:
        async def worker(rdtype: str):
            return await asyncio.to_thread(probe, rdtype)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            rdtype, rec_result, local_findings = row
            tested.add(rdtype)
            results[rdtype] = rec_result
            findings.extend(local_findings)
            persist()
    else:
        for rdtype in pending:
            name, rec_result, local_findings = probe(rdtype)
            tested.add(name)
            results[name] = rec_result
            findings.extend(local_findings)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    total = sum(v.get("count", 0) for v in results.values())
    return {
        "domain": domain,
        "records": results,
        "findings": findings,
        "total_records": total,
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class DNSRecords(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="dns_records", description="Enumerate common DNS records (DNSRecon/Fierce-inspired, no AXFR)", input_types=["domain"], category="recon", mode="active", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        types = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--types=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4"))
        store = StateStore() if checkpoint_id else None
        res = enum_records(target, types=types, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["total_records"] * 5, 100), flags=["dns_records"], data=res, report={"findings": res["findings"][:200]})


if __name__ == "__main__":  # pragma: no cover
    DNSRecords().main()
