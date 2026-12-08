"""DNS subdomain permutation generator/resolver (altdns-inspired, native).

Generates candidate subdomains from known labels and resolves them.
No external dependency. Uses core.dns resolver when resolving.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

DEFAULT_WORDS = [
    "dev", "stage", "staging", "test", "qa", "uat", "prod", "api", "internal",
    "admin", "old", "new", "v1", "v2", "beta", "demo", "svc", "origin",
]


def _labels_from_hosts(hosts: list[str], domain: str) -> list[str]:
    labels: set[str] = set()
    suffix = "." + domain.lower().strip(".")
    for host in hosts:
        h = host.lower().strip().rstrip(".")
        if h.endswith(suffix):
            left = h[: -len(suffix)]
            for part in left.split("."):
                if part and len(part) <= 63:
                    labels.add(part)
    return sorted(labels)


def generate_permutations(domain: str, known_hosts: list[str] | None = None, words: list[str] | None = None, limit: int = 500) -> list[str]:
    domain = domain.lower().strip().rstrip(".")
    words = [w.lower().strip() for w in (words or DEFAULT_WORDS) if w and (w.replace("-", "").isalnum())]
    bases = _labels_from_hosts(known_hosts or [], domain)
    if not bases:
        bases = ["www", "api"]
    candidates: set[str] = set()

    def add(label: str) -> None:
        label = label.strip(".-").lower()
        if not label or len(label) > 63:
            return
        if len(candidates) >= limit:
            return
        candidates.add(f"{label}.{domain}")

    for base in bases:
        add(base)
        for word in words:
            for label in (f"{word}-{base}", f"{base}-{word}", f"{word}{base}", f"{base}{word}", f"{word}.{base}"):
                add(label)
                if len(candidates) >= limit:
                    return sorted(candidates)
        for n in (1, 2, 3, 10):
            for label in (f"{base}{n}", f"{base}-{n}"):
                add(label)
                if len(candidates) >= limit:
                    return sorted(candidates)
    for word in words:
        add(word)
        if len(candidates) >= limit:
            break
    return sorted(candidates)[:limit]


def resolve_candidates(
    candidates: list[str],
    timeout: float = 4.0,
    workers: int = 20,
    wildcard_ips: set[str] | None = None,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
) -> list[dict[str, Any]]:
    from core.dns.resolver import resolve as dns_resolve

    wildcard_ips = wildcard_ips or set()
    found: list[dict[str, Any]] = []
    tested: set[str] = set()
    limiter = RateLimiter(rate) if rate and rate > 0 else None

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dns_permute", default={})
        if isinstance(state, dict):
            tested = set(state.get("tested", []))
            found = list(state.get("found", []))
        store.start_run(checkpoint_id, target="dns_permute", tool="dns_permute", meta={"total": len(candidates)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "dns_permute", {"tested": sorted(tested), "found": found, "total": len(candidates)})

    def probe(host: str):
        if limiter is not None:
            limiter.wait()
        result = dns_resolve(host, "A", timeout=timeout)
        values = [r.get("value") for r in result.records if r.get("value")]
        values = [v for v in values if v not in wildcard_ips]
        if values:
            return host, {"host": host, "type": "A", "values": values}
        cname = dns_resolve(host, "CNAME", timeout=timeout)
        cvals = [r.get("value") for r in cname.records if r.get("value")]
        if cvals:
            return host, {"host": host, "type": "CNAME", "values": cvals}
        return host, None

    pending = [c for c in candidates if c not in tested]
    persist()
    if async_mode and pending:
        async def worker(host: str):
            return await __import__("asyncio").to_thread(probe, host)
        rows = run_async(gather_limited(pending, worker, limit=max(1, workers), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            host, item = row
            tested.add(host)
            if item:
                found.append(item)
            persist()
    else:
        with ThreadPoolExecutor(max_workers=max(1, workers)) as ex:
            futs = [ex.submit(probe, c) for c in pending]
            for fut in as_completed(futs):
                host, item = fut.result()
                tested.add(host)
                if item:
                    found.append(item)
                persist()

    found.sort(key=lambda x: x["host"])
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    # attach resume info via side-channel? return found; caller can see checkpoint
    return found


class DnsPermute(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dns_permute",
            description="Generate and optionally resolve DNS subdomain permutations (altdns-inspired)",
            input_types=["domain"],
            category="recon",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        do_resolve = "--resolve" in flags
        known = [f.split("=", 1)[1] for f in flags if f.startswith("--known=")]
        known_hosts: list[str] = []
        for item in known:
            known_hosts.extend([p.strip() for p in item.split(",") if p.strip()])
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "200"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "20"))
        store = StateStore() if checkpoint_id else None
        candidates = generate_permutations(target, known_hosts=known_hosts, limit=limit)
        result: dict[str, Any] = {
            "domain": target,
            "candidates": candidates,
            "candidate_count": len(candidates),
            "resolved": [],
            "checkpoint_id": checkpoint_id,
        }
        if do_resolve:
            try:
                from recon.dns_bruteforce import detect_wildcard

                wildcard_ips = set(detect_wildcard(target).get("ips", []))
            except Exception:
                wildcard_ips = set()
            result["wildcard_ips"] = sorted(wildcard_ips)
            result["resolved"] = resolve_candidates(candidates, wildcard_ips=wildcard_ips, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, workers=concurrency)
            result["resolved_count"] = len(result["resolved"])
        return ToolResult(
            score=min(len(result.get("resolved", [])) * 5, 100),
            flags=["dns_permute"],
            data=result,
            report={"findings": result.get("resolved", candidates[:20])},
        )


if __name__ == "__main__":  # pragma: no cover
    DnsPermute().main()
