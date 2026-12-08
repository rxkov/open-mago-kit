"""DNS subdomain bruteforce (fierce/knock/dnsrecon-inspired, native).

Resolves candidate subdomains using core DNS resolver, with concurrency,
wildcard detection, and bounded wordlists. Optional dependency: dnspython.
"""
from __future__ import annotations

import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.store import StateStore

DEFAULT_WORDS = [
    "www", "api", "dev", "staging", "test", "admin", "portal", "app", "mail", "smtp",
    "vpn", "git", "ci", "cdn", "static", "assets", "img", "blog", "shop", "m",
    "beta", "demo", "internal", "intranet", "old", "new", "prod", "stage", "auth", "sso",
]


def _rand_label(n: int = 12) -> str:
    return "".join(random.choice(string.ascii_lowercase + string.digits) for _ in range(n))


def detect_wildcard(domain: str, timeout: float = 5.0) -> dict[str, Any]:
    try:
        from core.dns.resolver import resolve
    except Exception as e:
        return {"wildcard": False, "error": str(e)}
    probes = [f"{_rand_label()}.{domain}" for _ in range(2)]
    hits = []
    for p in probes:
        r = resolve(p, "A", timeout=timeout)
        vals = [rec.get("value") for rec in r.records if rec.get("value")]
        if vals:
            hits.append({"probe": p, "values": vals})
    wildcard = len(hits) >= 2
    ips = sorted({v for h in hits for v in h.get("values", [])})
    return {"wildcard": wildcard, "probes": hits, "ips": ips}


def bruteforce(
    domain: str,
    words: list[str] | None = None,
    timeout: float = 5.0,
    threads: int = 20,
    limit: int = 200,
    *,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
) -> dict[str, Any]:
    domain = domain.strip().lower().rstrip(".")
    words = (words or DEFAULT_WORDS)[:limit]
    wc = detect_wildcard(domain, timeout=timeout)
    wildcard_ips = set(wc.get("ips", []))

    try:
        from core.dns.resolver import resolve
    except Exception as e:
        return {"domain": domain, "error": str(e), "found": [], "count": 0, "wildcard": wc}

    completed: set[str] = set()
    found: list[dict[str, Any]] = []
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dns_bruteforce", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            completed = set(state.get("completed_words", []))
            found = list(state.get("found", []))
            resumed = bool(completed)

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(
                checkpoint_id,
                "dns_bruteforce",
                {
                    "domain": domain,
                    "completed_words": sorted(completed),
                    "found": found,
                    "words_total": len(words),
                },
            )

    if checkpoint_id and store is not None:
        store.start_run(checkpoint_id, target=domain, tool="dns_bruteforce", meta={"words_total": len(words)})
        persist()

    def probe(word: str):
        host = f"{word.strip().lower()}.{domain}"
        if not word or "." in word or len(word) > 63:
            return word, None
        r = resolve(host, "A", timeout=timeout)
        vals = [rec.get("value") for rec in r.records if rec.get("value")]
        vals = [v for v in vals if v not in wildcard_ips]
        if not vals:
            # try CNAME
            rc = resolve(host, "CNAME", timeout=timeout)
            cvals = [rec.get("value") for rec in rc.records if rec.get("value")]
            if cvals:
                return word, {"host": host, "type": "CNAME", "values": cvals}
            return word, None
        return word, {"host": host, "type": "A", "values": vals}

    pending = [w for w in words if w not in completed]
    with ThreadPoolExecutor(max_workers=max(1, threads)) as ex:
        futs = [ex.submit(probe, w) for w in pending]
        for f in as_completed(futs):
            word, row = f.result()
            completed.add(word)
            if row:
                found.append(row)
            persist()

    found.sort(key=lambda x: x["host"])
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "domain": domain,
        "wildcard": wc,
        "found": found,
        "count": len(found),
        "words_tested": len(words),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "completed_words": len(completed),
    }


class DnsBruteforce(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dns_bruteforce",
            description="Bruteforce subdomains via DNS resolution with wildcard detection",
            input_types=["domain"],
            category="recon",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        wordlist = next((f.split("=", 1)[1] for f in flags if f.startswith("--wordlist=")), None)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        words = list(DEFAULT_WORDS)
        if wordlist:
            p = Path(wordlist)
            if p.exists():
                words = [ln.strip() for ln in p.read_text().splitlines() if ln.strip() and not ln.startswith("#")][:500]
        store = StateStore() if checkpoint_id else None
        res = bruteforce(target, words=words, checkpoint_id=checkpoint_id, store=store)
        return ToolResult(score=min(res["count"] * 5, 100), flags=["dns_bruteforce"], data=res, report={"findings": res["found"]})


if __name__ == "__main__":  # pragma: no cover
    DnsBruteforce().main()
