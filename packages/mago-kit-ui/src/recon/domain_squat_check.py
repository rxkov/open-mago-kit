"""Domain squatting/typosquat availability check (OpenSquat/DNSTwist-adjacent, native).

Generates permutations using existing domain permutation engine and checks DNS resolution
to identify registered vs likely-available candidates. Defensive monitoring use.
"""
from __future__ import annotations

from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

ResolveFn = Callable[[str, str, float], Any]


def _default_resolve(host: str, rdtype: str = "A", timeout: float = 3.0):
    from core.dns.resolver import resolve

    return resolve(host, rdtype, timeout=timeout)


def check_domain_squat(
    domain: str,
    limit: int = 100,
    algorithms: list[str] | None = None,
    resolve: ResolveFn | None = None,
    threads: int = 20,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
) -> dict[str, Any]:
    from recon.domain.permutations import generate

    resolve = resolve or _default_resolve
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    cands = generate(domain, algorithms=algorithms, limit=limit)
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "domain_squat_check", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=domain, tool="domain_squat_check", meta={"limit": limit})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "domain_squat_check", {"domain": domain, "tested": sorted(tested), "results": results, "limit": limit})

    def probe(cand):
        name = cand.domain
        registered = False
        records: dict[str, list[str]] = {}
        for rdtype in ("A", "AAAA", "CNAME", "NS"):
            try:
                if limiter is not None:
                    limiter.wait()
                r = resolve(name, rdtype, 3.0)
                vals = [rec.get("value") for rec in getattr(r, "records", []) if rec.get("value")]
                if vals:
                    registered = True
                    records[rdtype] = vals
            except Exception:
                pass
        return name, {"domain": name, "algorithm": cand.algorithm, "registered": registered, "records": records}

    pending = [c for c in cands if c.domain not in tested]
    persist()
    if async_mode and pending:
        async def worker(c):
            return await __import__("asyncio").to_thread(probe, c)
        rows = run_async(gather_limited(pending, worker, limit=max(1, threads), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            name, item = row
            tested.add(name)
            results.append(item)
            persist()
    else:
        with ThreadPoolExecutor(max_workers=max(1, threads)) as ex:
            futs = [ex.submit(probe, c) for c in pending]
            for f in as_completed(futs):
                name, item = f.result()
                tested.add(name)
                results.append(item)
                persist()

    results.sort(key=lambda x: (not x["registered"], x["domain"]))
    registered = [r for r in results if r["registered"]]
    available = [r for r in results if not r["registered"]]
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "domain": domain,
        "checked": len(results),
        "registered": registered,
        "available_or_unresolved": available,
        "registered_count": len(registered),
        "available_count": len(available),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class DomainSquatCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="domain_squat_check",
            description="Generate domain permutations and check DNS registration (OpenSquat/DNSTwist-adjacent defensive)",
            input_types=["domain"],
            category="recon",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "100"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        threads = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--threads=")), "20"))
        store = StateStore() if checkpoint_id else None
        res = check_domain_squat(target, limit=min(limit, 500), rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, threads=threads)
        return ToolResult(score=min(res["registered_count"] * 5, 100), flags=["domain_squat_check"], data=res, report={"findings": res["registered"][:200]})


if __name__ == "__main__":  # pragma: no cover
    DomainSquatCheck().main()
