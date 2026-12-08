"""Virtual host discovery (VHostScan-inspired, native).

Sends requests with different Host headers to the same IP/endpoint and compares
responses to a baseline to identify potential virtual hosts. Safe, bounded.
"""
from __future__ import annotations

import hashlib
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

DEFAULT_VHOST_PREFIXES = ["www", "admin", "dev", "staging", "test", "api", "internal", "portal", "beta", "old"]


def _default_fetch(url: str, headers: dict[str, str] | None = None, timeout: int = 8, allow_redirects: bool = False):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1', verify=False).request_raw('GET', url, headers=headers, allow_redirects=allow_redirects)


def _fingerprint(resp: Any) -> dict[str, Any]:
    text = getattr(resp, "text", "") or ""
    body = getattr(resp, "content", None) or text.encode('utf-8', errors='replace')
    return {
        "status": int(getattr(resp, "status_code", 0) or 0),
        "length": len(body),
        "hash": hashlib.sha256(body[:65536]).hexdigest()[:16],
        "title": _extract_title(text),
    }


def _extract_title(text: str) -> str:
    import re
    m = re.search(r"<title[^>]*>(.*?)</title>", text, re.I | re.S)
    return re.sub(r"\s+", " ", m.group(1)).strip()[:120] if m else ""


def discover_vhosts(
    target: str,
    domain: str | None = None,
    wordlist: list[str] | None = None,
    fetch: FetchFn | None = None,
    threads: int = 8,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "http://" + target
    from urllib.parse import urlparse
    parsed = urlparse(url)
    base_domain = domain or parsed.hostname or target
    base_domain = base_domain.replace("http://", "").replace("https://", "").split("/")[0]
    limiter = RateLimiter(rate) if rate and rate > 0 else None

    baseline_host = f"unlikely-{hashlib.md5(base_domain.encode()).hexdigest()[:8]}.{base_domain}"
    try:
        if limiter is not None:
            limiter.wait()
        base_resp = fetch(url, headers={"Host": baseline_host, "User-Agent": "mago-kit/0.1"}, timeout=8, allow_redirects=False)
        baseline = _fingerprint(base_resp)
    except Exception as e:
        return {"target": url, "domain": base_domain, "error": str(e), "findings": [], "count": 0}

    candidates = wordlist or [f"{p}.{base_domain}" for p in DEFAULT_VHOST_PREFIXES]
    for c in [base_domain, f"www.{base_domain}"]:
        if c not in candidates:
            candidates.append(c)
    candidates = candidates[:200]

    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "vhost_discover", default={})
        if isinstance(state, dict) and state.get("target") == url and state.get("domain") == base_domain:
            tested = set(state.get("tested", []))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=url, tool="vhost_discover", meta={"domain": base_domain, "total": len(candidates)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "vhost_discover", {
                "target": url,
                "domain": base_domain,
                "tested": sorted(tested),
                "findings": findings,
                "baseline": baseline,
            })

    def probe(host: str):
        if limiter is not None:
            limiter.wait()
        try:
            r = fetch(url, headers={"Host": host, "User-Agent": "mago-kit/0.1"}, timeout=8, allow_redirects=False)
            fp = _fingerprint(r)
            diff = fp["status"] != baseline["status"] or fp["hash"] != baseline["hash"] or abs(fp["length"] - baseline["length"]) > 50
            if diff:
                return host, {"vhost": host, **fp, "baseline_match": False}
        except Exception:
            return host, None
        return host, None

    pending = [h for h in candidates if h not in tested]
    persist()

    if async_mode and pending:
        async def worker(host: str):
            return await __import__("asyncio").to_thread(probe, host)
        results = run_async(gather_limited(pending, worker, limit=max(1, threads), return_exceptions=True))
        for item in results:
            if isinstance(item, Exception):
                continue
            host, row = item
            tested.add(host)
            if row:
                findings.append(row)
            persist()
    else:
        with ThreadPoolExecutor(max_workers=max(1, threads)) as ex:
            futs = [ex.submit(probe, h) for h in pending]
            for f in as_completed(futs):
                host, row = f.result()
                tested.add(host)
                if row:
                    findings.append(row)
                persist()

    findings.sort(key=lambda x: x["vhost"])
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "target": url,
        "domain": base_domain,
        "baseline": baseline,
        "findings": findings,
        "count": len(findings),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class VHostDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="vhost_discover",
            description="Discover virtual hosts by Host-header probing and baseline comparison",
            input_types=["url", "ip", "domain"],
            category="web",
            mode="active",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        domain = next((f.split("=", 1)[1] for f in flags if f.startswith("--domain=")), None)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        async_mode = "--async" in flags
        threads = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--threads=")), "8"))
        store = StateStore() if checkpoint_id else None
        res = discover_vhosts(target, domain=domain, threads=threads, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode)
        return ToolResult(score=min(res["count"] * 20, 100), flags=["vhost_discover"], data=res, report={"findings": res.get("findings", [])})


if __name__ == "__main__":  # pragma: no cover
    VHostDiscover().main()
