"""DNS cache snooping check (DNSRecon-adjacent, bounded active).

Sends a non-recursive query to a resolver for a target name. If the resolver
returns an answer without recursion, the record may be cached (information leak).
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

QueryFn = Callable[[str, str, str, float], dict[str, Any]]


def _default_query(resolver: str, name: str, rdtype: str = "A", timeout: float = 4.0) -> dict[str, Any]:
    try:
        import dns.flags
        import dns.message
        import dns.query
        import dns.rdatatype
    except Exception as e:
        return {"ok": False, "error": f"dnspython required: {e}"}
    try:
        q = dns.message.make_query(name, dns.rdatatype.from_text(rdtype))
        q.flags &= ~dns.flags.RD  # non-recursive
        resp = dns.query.udp(q, resolver, timeout=timeout)
        answers = []
        for rrset in resp.answer:
            for r in rrset:
                rr = r
                answers.append(rr.to_text()) if hasattr(rr, "to_text") else answers.append(str(rr))
        ra = bool(resp.flags & dns.flags.RA)
        aa = bool(resp.flags & dns.flags.AA)
        return {"ok": True, "answers": answers, "ra": ra, "aa": aa, "rcode": int(resp.rcode())}
    except Exception as e:
        return {"ok": False, "error": str(e)[:200]}


def dns_cache_snoop(
    resolver: str,
    names: list[str] | None = None,
    query: QueryFn | None = None,
    timeout: float = 4.0,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 5,
) -> dict[str, Any]:
    query = query or _default_query
    resolver = resolver.strip()
    names = names or ["www.google.com", "www.facebook.com", "www.microsoft.com"]
    names = [n.strip().lower().rstrip(".") for n in names if n.strip()][:20]
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dns_cache_snoop", default={})
        if isinstance(state, dict) and state.get("resolver") == resolver:
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=resolver, tool="dns_cache_snoop", meta={"names": names})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "dns_cache_snoop", {"resolver": resolver, "tested": sorted(tested), "results": results, "names": names})

    def probe(name: str):
        if limiter is not None:
            limiter.wait()
        r = query(resolver, name, "A", timeout)
        cached = bool(r.get("ok") and r.get("answers"))
        return name, {"name": name, "cached": cached, **r}

    pending = [n for n in names if n not in tested]
    persist()
    if async_mode and pending:
        async def worker(name: str):
            return await __import__("asyncio").to_thread(probe, name)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            name, item = row
            tested.add(name)
            results.append(item)
            persist()
    else:
        for name in pending:
            n, item = probe(name)
            tested.add(n)
            results.append(item)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    findings = []
    for item in results:
        if item.get("cached"):
            findings.append({
                "severity": "low",
                "title": "Possible DNS cache snoop hit",
                "detail": f"Resolver {resolver} returned non-recursive answer for {item.get('name')}",
                "name": item.get("name"),
                "answers": item.get("answers", [])[:5],
            })
    return {
        "resolver": resolver,
        "tested": names,
        "results": results,
        "cached_count": sum(1 for x in results if x.get("cached")),
        "count": len(results),
        "findings": findings,
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class DnsCacheSnoop(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dns_cache_snoop",
            description="Check DNS resolver for cache snooping via non-recursive queries (bounded active)",
            input_types=["ip", "hostname"],
            category="recon",
            mode="active",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        names = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--names=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "5"))
        store = StateStore() if checkpoint_id else None
        res = dns_cache_snoop(target, names=names, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(
            score=min(res["cached_count"] * 20, 100),
            flags=["dns_cache_snoop"],
            data=res,
            report={"findings": res["findings"]},
        )


if __name__ == "__main__":  # pragma: no cover
    DnsCacheSnoop().main()
