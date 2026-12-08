"""CAA DNS record check (passive DNS hygiene, DNSRecon-adjacent)."""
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


def _default_resolve(name: str, rdtype: str = "CAA", timeout: float = 8.0):
    from core.dns import resolve
    return resolve(name, rdtype, timeout=timeout)


def check_caa(domain: str, resolver: ResolverFn | None = None, timeout: float = 8.0) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    records: list[str] = []
    try:
        r = resolver(domain, "CAA", timeout)
        raw = getattr(r, "records", None)
        if raw is None and isinstance(r, dict):
            raw = r.get("records", [])
        for rec in raw or []:
            val = rec.get("value", rec) if isinstance(rec, dict) else str(rec)
            records.append(str(val))
    except Exception as e:
        return {"domain": domain, "has_caa": False, "records": [], "count": 0, "error": str(e)[:200], "findings": [{"severity": "info", "title": "CAA lookup error", "detail": str(e)[:200]}]}

    findings = []
    if not records:
        findings.append({"severity": "low", "title": "Missing CAA records", "detail": "No CAA records found; any CA may issue certificates for this domain"})
    else:
        flat = " ".join(records).lower()
        if "issuewild" not in flat:
            findings.append({"severity": "info", "title": "No CAA issuewild restriction", "detail": "CAA records present but no issuewild property"})
    return {"domain": domain, "has_caa": bool(records), "records": records, "count": len(records), "findings": findings}


def check_caa_many(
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
        state = store.get(checkpoint_id, "caa_check", default={})
        if isinstance(state, dict):
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:5]), tool="caa_check", meta={"count": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "caa_check", {"tested": sorted(tested), "results": results, "targets": norm_targets})

    def probe(t: str) -> tuple[str, dict[str, Any]]:
        if limiter is not None:
            limiter.wait()
        return t, check_caa(t, resolver=resolver, timeout=timeout)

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

    found = [r for r in results if r.get("has_caa")]
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "has_caa_count": len(found),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class CaaCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="caa_check",
            description="Check CAA DNS records for certificate issuance policy (passive, bulk+checkpoint)",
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
            res = check_caa(target)
            return ToolResult(score=100 if res["has_caa"] else 60, flags=["caa_check"], data=res, report={"findings": res.get("findings", [])})

        seen: set[str] = set()
        norm: list[str] = []
        for t in targets:
            tl = t.lower().strip().rstrip(".")
            if tl and tl not in seen:
                seen.add(tl)
                norm.append(tl)
        batch = check_caa_many(norm, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(
            score=100 if batch["has_caa_count"] == batch["count"] and batch["count"] > 0 else 60,
            flags=["caa_check", "bulk"],
            data=batch,
            report={"findings": [f for r in batch["results"] for f in (r.get("findings") or [])]},
        )


if __name__ == "__main__":  # pragma: no cover
    CaaCheck().main()
