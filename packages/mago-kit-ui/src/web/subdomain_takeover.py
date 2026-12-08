"""subdomain_takeover — Detect subdomain takeover via dangling CNAME records."""
from __future__ import annotations

import asyncio
import socket
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.process import ProcessError, find_binary, run_cmd, run_process
from core.rate_limit import RateLimiter
from core.store import StateStore

TAKEOVER_FINGERPRINTS: dict[str, str] = {
    "amazonaws.com": "NoSuchBucket",
    "github.io": "There isn't a GitHub Pages site here",
    "heroku.com": "No such app",
    "fastly.net": "Fastly error: unknown domain",
    "pantheon.io": "The gods are smiling upon you",
    "shopify.com": "Sorry, this shop is currently unavailable",
    "netlify.com": "Not Found",
    "pages.dev": "Not Found",
    "surge.sh": "project not found",
    "readme.io": "Project doesnt exist",
    "webflow.io": "Page Not Found",
    "freshdesk.com": "There is no helpdesk here",
    "squarespace.com": "No Such Account",
    "cargo.site": "If you're moving to Cargo",
    "unbounce.com": "The requested URL was not found",
    "bitbucket.io": "Repository not found",
    "cloudfront.net": "The request could not be satisfied",
    "zendesk.com": "Help Center Closed",
    "wpengine.com": "The site you were looking for couldn't be found",
}

COMMON_PREFIXES = ["www", "mail", "ftp", "dev", "staging", "api", "beta", "old", "cdn", "static", "assets", "app", "portal", "admin", "blog", "shop", "secure", "test", "vpn", "remote"]

CheckFn = Callable[[str], dict[str, Any]]


def _get_cname(domain: str) -> str | None:
    cname = run_cmd(["dig", "+short", "CNAME", domain], timeout=5).strip().rstrip(".")
    return cname or None


def _resolves(host: str) -> bool:
    try:
        socket.gethostbyname(host)
        return True
    except socket.gaierror:
        return False


def _check(subdomain: str) -> dict[str, Any]:
    cname = _get_cname(subdomain)
    if not cname:
        return {"subdomain": subdomain, "cname": None, "vulnerable": False}
    vendor = next((k for k in TAKEOVER_FINGERPRINTS if cname.endswith(k)), None)
    if not vendor:
        return {"subdomain": subdomain, "cname": cname, "vulnerable": False}
    resolves = _resolves(cname)
    return {"subdomain": subdomain, "cname": cname, "vendor": vendor, "resolves": resolves, "vulnerable": not resolves, "fingerprint": TAKEOVER_FINGERPRINTS[vendor] if not resolves else None}


def _get_subdomains(domain: str, max_subs: int = 50) -> list[str]:
    subs: set[str] = set()
    binary = find_binary("subfinder")
    if binary:
        try:
            result = run_process(
                [binary, "-d", domain, "-silent", "-timeout", "30"], timeout=60
            )
            subs.update(line.strip() for line in result.stdout.splitlines() if line.strip())
        except ProcessError:
            pass
    if not subs:
        subs.update(f"{p}.{domain}" for p in COMMON_PREFIXES)
    return list(subs)[:max_subs]


def check_takeovers(
    domain: str,
    subdomains: list[str],
    *,
    check_fn: CheckFn | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 10,
) -> dict[str, Any]:
    check = check_fn or _check
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "subdomain_takeover", default={})
        if isinstance(state, dict) and state.get("domain") == domain:
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=domain, tool="subdomain_takeover", meta={"total": len(subdomains)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "subdomain_takeover", {"domain": domain, "tested": sorted(tested), "results": results, "total": len(subdomains)})

    def probe(sub: str) -> tuple[str, dict[str, Any]]:
        if limiter is not None:
            limiter.wait()
        return sub, check(sub)

    pending = [s for s in subdomains if s not in tested]
    persist()

    if async_mode and pending:
        async def worker(sub: str):
            return await asyncio.to_thread(probe, sub)

        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            sub, item = row
            tested.add(sub)
            results.append(item)
            persist()
    else:
        for sub in pending:
            s, item = probe(sub)
            tested.add(s)
            results.append(item)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    vulnerable = [r for r in results if r.get("vulnerable")]
    return {
        "domain": domain,
        "checked": len(results),
        "vulnerable": vulnerable,
        "all": results[:100],
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class SubdomainTakeover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="subdomain_takeover",
            description="Detect subdomain takeover via dangling CNAME records",
            input_types=["domain"],
            category="web",
            mode="passive",
            credit_cost=12,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        max_subs = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--max-subs=")), "50"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "10"))
        store = StateStore() if checkpoint_id else None
        subdomains = _get_subdomains(target, max_subs)
        res = check_takeovers(target, subdomains, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        score = min(len(res["vulnerable"]) * 30, 100)
        return ToolResult(score=score, data=res)


if __name__ == "__main__":  # pragma: no cover
    SubdomainTakeover().main()  # pragma: no cover
