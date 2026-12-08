"""DNSSEC presence check (DNSKEY/DS) - passive DNS hygiene."""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

ResolverFn = Callable[[str, str, float], Any]


def _default_resolve(name: str, rdtype: str = "DNSKEY", timeout: float = 8.0):
    from core.dns import resolve
    return resolve(name, rdtype, timeout=timeout)


def check_dnssec(domain: str, resolver: ResolverFn | None = None, timeout: float = 8.0) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    dnskey: list[str] = []
    ds: list[str] = []
    errors: list[str] = []
    for rdtype, out in (("DNSKEY", dnskey), ("DS", ds)):
        try:
            r = resolver(domain, rdtype, timeout)
            raw = getattr(r, "records", None)
            if raw is None and isinstance(r, dict):
                raw = r.get("records", [])
            for rec in raw or []:
                val = rec.get("value", rec) if isinstance(rec, dict) else str(rec)
                out.append(str(val))
        except Exception as e:
            errors.append(f"{rdtype}:{str(e)[:120]}")
    has_dnssec = bool(dnskey or ds)
    findings = []
    if not has_dnssec:
        findings.append({"severity": "low", "title": "DNSSEC not detected", "detail": "No DNSKEY/DS records found (or lookup failed)"})
    return {"domain": domain, "has_dnssec": has_dnssec, "dnskey_count": len(dnskey), "ds_count": len(ds), "errors": errors, "findings": findings}


def check_dnssec_many(
    targets: list[str],
    *,
    resolver: ResolverFn | None = None,
    timeout: float = 8.0,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 5,
) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    norm_targets = [t.strip().lower().rstrip(".") for t in targets if t and t.strip()]
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dnssec_check", default={})
        if isinstance(state, dict):
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:5]), tool="dnssec_check", meta={"count": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "dnssec_check", {"tested": sorted(tested), "results": results, "targets": norm_targets})

    def probe(t: str) -> tuple[str, dict[str, Any]]:
        if limiter is not None:
            limiter.wait()
        return t, check_dnssec(t, resolver=resolver, timeout=timeout)

    pending = [t for t in norm_targets if t not in tested]
    persist()

    if async_mode and pending:
        async def worker(t: str):
            return await asyncio.to_thread(probe, t)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            t, item = row
            tested.add(t)
            results.append(item)
            persist()
    else:
        for t in pending:
            name, item = probe(t)
            tested.add(name)
            results.append(item)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    signed = [r for r in results if r.get("has_dnssec")]
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "dnssec_count": len(signed),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class DnssecCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dnssec_check",
            description="Check DNSSEC presence (DNSKEY/DS records, passive, bulk+checkpoint)",
            input_types=["domain", "file"],
            category="recon",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "5"))
        store = StateStore() if checkpoint_id else None

        targets: list[str] = []
        p = Path(target)
        if p.exists() and p.is_file():
            targets = [line.strip() for line in p.read_text(encoding="utf-8", errors="replace").splitlines() if line.strip() and not line.startswith("#")]
        elif targets_flag:
            targets = [t.strip() for t in targets_flag.split(",") if t.strip()]
            if target.strip():
                targets.insert(0, target.strip())
        else:
            res = check_dnssec(target)
            return ToolResult(score=100 if res["has_dnssec"] else 50, flags=["dnssec_check"], data=res, report={"findings": res.get("findings", [])})

        seen: set[str] = set()
        norm: list[str] = []
        for t in targets:
            tl = t.lower().strip().rstrip(".")
            if tl and tl not in seen:
                seen.add(tl)
                norm.append(tl)
        batch = check_dnssec_many(norm, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(
            score=100 if batch["dnssec_count"] == batch["count"] and batch["count"] > 0 else 50,
            flags=["dnssec_check", "bulk"],
            data=batch,
            report={"findings": [f for r in batch["results"] for f in (r.get("findings") or [])]},
        )


if __name__ == "__main__":  # pragma: no cover
    DnssecCheck().main()
