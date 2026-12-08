"""DKIM selector presence check (DNSRecon-adjacent, passive).

Checks common DKIM selectors for a domain. Injectable resolver for tests.
"""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

ResolverFn = Callable[[str, str, float], Any]

COMMON_SELECTORS = [
    "default", "selector1", "selector2", "google", "k1", "dkim", "mail",
    "s1", "s2", "mandrill", "everlytickey1", "everlytickey2", "zendesk1",
]


def _default_resolve(name: str, rdtype: str = "TXT", timeout: float = 8.0):
    from core.dns import resolve
    return resolve(name, rdtype, timeout=timeout)


def check_dkim(
    domain: str,
    selectors: list[str] | None = None,
    resolver: ResolverFn | None = None,
    timeout: float = 8.0,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 5,
) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    selectors = (selectors or list(COMMON_SELECTORS))[:20]
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    found: list[dict[str, Any]] = []
    checked: list[str] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dkim_check", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            tested = set(state.get("tested", []))
            checked = list(state.get("checked", []))
            found = list(state.get("found", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=domain, tool="dkim_check", meta={"selectors": selectors})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "dkim_check", {"domain": domain, "tested": sorted(tested), "checked": checked, "found": found, "selectors": selectors})

    def probe(sel: str) -> tuple[str, str, dict[str, Any] | None]:
        if limiter is not None:
            limiter.wait()
        qname = f"{sel}._domainkey.{domain}"
        try:
            res = resolver(qname, "TXT", timeout)
            records = getattr(res, "records", None)
            if records is None and isinstance(res, dict):
                records = res.get("records", [])
            records = records or []
            for rec in records:
                val = str(rec.get("value", rec) if isinstance(rec, dict) else rec).strip('"')
                if "v=DKIM1" in val.upper() or "p=" in val:
                    return sel, qname, {"selector": sel, "name": qname, "record": val[:300]}
        except Exception:
            pass
        return sel, qname, None

    pending = [s for s in selectors if s not in tested]
    persist()

    if async_mode and pending:
        async def worker(sel: str):
            return await asyncio.to_thread(probe, sel)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            sel, qname, item = row
            tested.add(sel)
            checked.append(qname)
            if item:
                found.append(item)
            persist()
    else:
        for sel in pending:
            s, qname, item = probe(sel)
            tested.add(s)
            checked.append(qname)
            if item:
                found.append(item)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    return {
        "domain": domain,
        "selectors_checked": len(checked),
        "found": found,
        "count": len(found),
        "has_dkim": bool(found),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class DKIMCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dkim_check",
            description="Check common DKIM selectors for a domain (bounded passive, DNSRecon-adjacent)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        sel_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--selectors=")), "")
        selectors = [s.strip() for s in sel_flag.split(",") if s.strip()] or None
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "5"))
        store = StateStore() if checkpoint_id else None
        res = check_dkim(target, selectors=selectors, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=100 if res["has_dkim"] else 0, flags=["dkim_check"], data=res, report={"findings": res["found"]})


if __name__ == "__main__":  # pragma: no cover
    DKIMCheck().main()
