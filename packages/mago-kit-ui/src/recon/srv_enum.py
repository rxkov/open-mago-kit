"""SRV record enumeration (DNSRecon/Fierce-adjacent, bounded)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

ResolverFn = Callable[[str, str, float], Any]

COMMON_SRV = [
    "_ldap._tcp", "_ldaps._tcp", "_kerberos._tcp", "_kerberos._udp",
    "_kpasswd._tcp", "_kpasswd._udp", "_sip._tcp", "_sip._tls",
    "_xmpp-server._tcp", "_xmpp-client._tcp", "_imap._tcp", "_imaps._tcp",
    "_submission._tcp", "_autodiscover._tcp", "_caldavs._tcp", "_carddavs._tcp",
    "_minecraft._tcp", "_http._tcp", "_https._tcp",
]


def _default_resolve(name: str, rdtype: str = "SRV", timeout: float = 5.0):
    from core.dns.resolver import resolve
    return resolve(name, rdtype, timeout=timeout)


def enum_srv(
    domain: str,
    names: list[str] | None = None,
    resolver: ResolverFn | None = None,
    timeout: float = 5.0,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 10,
) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    names = names or COMMON_SRV
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    found: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "srv_enum", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            tested = set(state.get("tested", []))
            found = list(state.get("found", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=domain, tool="srv_enum", meta={"total": len(names)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "srv_enum", {"domain": domain, "tested": sorted(tested), "found": found, "total": len(names)})

    def probe(prefix: str):
        if limiter is not None:
            limiter.wait()
        qname = f"{prefix}.{domain}"
        rows = []
        try:
            r = resolver(qname, "SRV", timeout)
            records = getattr(r, "records", None)
            if records is None and isinstance(r, dict):
                records = r.get("records", [])
            for rec in records or []:
                val = rec.get("value", rec) if isinstance(rec, dict) else str(rec)
                rows.append({"name": qname, "record": str(val), "service": prefix})
        except Exception:
            pass
        return prefix, rows

    pending = [p for p in names if p not in tested]
    persist()
    if async_mode and pending:
        async def worker(prefix: str):
            return await __import__("asyncio").to_thread(probe, prefix)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            prefix, items = row
            tested.add(prefix)
            found.extend(items)
            persist()
    else:
        for prefix in pending:
            name, items = probe(prefix)
            tested.add(name)
            found.extend(items)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {"domain": domain, "checked": len(tested), "found": found, "count": len(found), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}


class SrvEnum(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="srv_enum",
            description="Enumerate common SRV records for a domain (DNSRecon/Fierce-adjacent, bounded)",
            input_types=["domain"],
            category="recon",
            mode="active",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "10"))
        store = StateStore() if checkpoint_id else None
        res = enum_srv(target, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["count"] * 20, 100), flags=["srv_enum"], data=res, report={"findings": res["found"]})


if __name__ == "__main__":  # pragma: no cover
    SrvEnum().main()
