"""DNS zone transfer (AXFR) probe - DNSRecon/Fierce-adjacent, bounded/active.

Uses dnspython if available. Injectable query function for tests.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

QueryFn = Callable[[str, str, float], list[dict[str, Any]]]


def _default_axfr(domain: str, nameserver: str, timeout: float = 5.0) -> list[dict[str, Any]]:
    import dns.query
    import dns.rdatatype
    import dns.zone

    zone = dns.zone.from_xfr(dns.query.xfr(nameserver, domain, timeout=timeout, lifetime=timeout))
    records = []
    for name, node in zone.nodes.items():
        for rdataset in node.rdatasets:
            rtype = dns.rdatatype.to_text(rdataset.rdtype)
            for rdata in rdataset:
                records.append({
                    "name": str(name),
                    "type": rtype,
                    "value": rdata.to_text(),
                    "ttl": int(rdataset.ttl),
                })
    return records


def attempt_zone_transfer(
    domain: str,
    nameservers: list[str] | None = None,
    query_fn: QueryFn | None = None,
    timeout: float = 5.0,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 3,
) -> dict[str, Any]:
    query_fn = query_fn or _default_axfr
    domain = domain.strip().lower().rstrip(".")
    ns_list = nameservers or []
    if not ns_list:
        # try to resolve NS via dnspython resolver
        try:
            import dns.resolver
            answers = dns.resolver.resolve(domain, "NS", lifetime=timeout)
            ns_list = [str(r.target).rstrip(".") for r in answers]
        except Exception:
            ns_list = []
    ns_list = ns_list[:5]
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "zone_transfer", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            tested = set(state.get("tested", []))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=domain, tool="zone_transfer", meta={"nameservers": ns_list})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "zone_transfer", {"domain": domain, "tested": sorted(tested), "findings": findings, "nameservers": ns_list})

    def probe(ns: str):
        if limiter is not None:
            limiter.wait()
        try:
            recs = query_fn(domain, ns, timeout)
            if recs:
                return ns, {"nameserver": ns, "success": True, "record_count": len(recs), "records": recs[:200]}
            return ns, {"nameserver": ns, "success": False, "record_count": 0, "records": []}
        except Exception as e:
            return ns, {"nameserver": ns, "success": False, "record_count": 0, "records": [], "error": str(e)[:200]}

    pending = [ns for ns in ns_list if ns not in tested]
    persist()
    if async_mode and pending:
        async def worker(ns: str):
            return await __import__("asyncio").to_thread(probe, ns)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            ns, item = row
            tested.add(ns)
            findings.append(item)
            persist()
    else:
        for ns in pending:
            name, item = probe(ns)
            tested.add(name)
            findings.append(item)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    successful = [f for f in findings if f.get("success")]
    return {
        "domain": domain,
        "nameservers": ns_list,
        "findings": findings,
        "successful": successful,
        "count": sum(f.get("record_count", 0) for f in successful),
        "vulnerable": bool(successful),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class ZoneTransfer(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="zone_transfer",
            description="Attempt DNS AXFR zone transfer against nameservers (bounded active, DNSRecon/Fierce-adjacent)",
            input_types=["domain"],
            category="recon",
            mode="active",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        ns_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--ns=")), "")
        ns_list = [n.strip() for n in ns_flag.split(",") if n.strip()] if ns_flag else None
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "3"))
        store = StateStore() if checkpoint_id else None
        res = attempt_zone_transfer(target, nameservers=ns_list, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        score = 100 if res["vulnerable"] else 0
        return ToolResult(score=score, flags=["zone_transfer"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    ZoneTransfer().main()
