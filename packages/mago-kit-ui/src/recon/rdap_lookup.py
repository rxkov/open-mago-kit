"""RDAP lookup (structured WHOIS alternative, passive, native).

Uses RDAP JSON endpoints via injectable fetch. No external deps.
"""
from __future__ import annotations

import asyncio
import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, headers={'Accept': 'application/rdap+json,application/json'})


def _extract_entities(entities: list[dict[str, Any]] | None) -> list[dict[str, Any]]:
    out = []
    for e in entities or []:
        if not isinstance(e, dict):
            continue
        roles = e.get("roles") or []
        vcard = e.get("vcardArray", [None, []])
        fn = None
        if isinstance(vcard, list) and len(vcard) == 2 and isinstance(vcard[1], list):
            for item in vcard[1]:
                if isinstance(item, list) and len(item) >= 4 and item[0] == "fn":
                    fn = item[3]
        out.append({"handle": e.get("handle"), "roles": roles, "fn": fn})
    return out


def rdap_lookup(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    q = target.strip().lower()
    is_ip = all(c.isdigit() or c in ".:" for c in q)
    url = f"https://rdap.org/ip/{q}" if is_ip else f"https://rdap.org/domain/{q}"
    r = fetch(url, timeout=10)
    status = int(getattr(r, "status_code", 0) or 0)
    text = getattr(r, "text", "") or ""
    data: dict[str, Any] = {}
    if text.strip().startswith("{"):
        try:
            data = json.loads(text)
        except Exception:
            data = {}
    return {
        "target": q,
        "type": "ip" if is_ip else "domain",
        "url": url,
        "status": status,
        "found": status == 200 and bool(data),
        "handle": data.get("handle"),
        "ldhName": data.get("ldhName"),
        "name": data.get("name"),
        "country": data.get("country"),
        "startAddress": data.get("startAddress"),
        "endAddress": data.get("endAddress"),
        "status_list": data.get("status", []),
        "nameservers": [n.get("ldhName") for n in data.get("nameservers", []) if isinstance(n, dict)],
        "entities": _extract_entities(data.get("entities")),
        "events": data.get("events", []),
        "port43": data.get("port43"),
        "raw": data if status == 200 else None,
    }


def rdap_lookup_many(
    targets: list[str],
    *,
    fetch: FetchFn | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False
    norm_targets = [t.strip().lower() for t in targets if t and t.strip()]

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "rdap_lookup", default={})
        if isinstance(state, dict):
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:5]), tool="rdap_lookup", meta={"count": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "rdap_lookup", {"tested": sorted(tested), "results": results, "targets": norm_targets})

    def probe(t: str) -> tuple[str, dict[str, Any]]:
        if limiter is not None:
            limiter.wait()
        return t, rdap_lookup(t, fetch=fetch)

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

    found = [r for r in results if r.get("found")]
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "found_count": len(found),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class RDAPLookup(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="rdap_lookup", description="RDAP lookup for domain/IP (structured WHOIS, passive, bulk+checkpoint)", input_types=["domain", "ip", "file"], category="recon", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4"))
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
            # single-target legacy behavior
            res = rdap_lookup(target)
            return ToolResult(score=100 if res["found"] else 0, flags=["rdap_lookup"], data=res, report={"findings": [{"target": res["target"], "handle": res.get("handle"), "status": res.get("status_list")}]})

        # dedupe preserve order
        seen = set()
        norm = []
        for t in targets:
            tl = t.lower().strip()
            if tl and tl not in seen:
                seen.add(tl)
                norm.append(tl)
        batch = rdap_lookup_many(norm, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=100 if batch["found_count"] else 0, flags=["rdap_lookup", "bulk"], data=batch, report={"findings": [{"target": r.get("target"), "handle": r.get("handle"), "found": r.get("found")} for r in batch["results"]]})


if __name__ == "__main__":  # pragma: no cover
    RDAPLookup().main()
