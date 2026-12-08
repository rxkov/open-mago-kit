"""Favicon hash fingerprint (Shodan/httpx-inspired, native).

Computes MD5, SHA256 and Shodan-style MMH3 hash of favicon content.
"""
from __future__ import annotations

import base64
import hashlib
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def mmh3_32(data: bytes, seed: int = 0) -> int:
    """Minimal MurmurHash3 32-bit (signed, like Shodan/mmh3 lib)."""
    length = len(data)
    h1 = seed & 0xFFFFFFFF
    c1 = 0xCC9E2D51
    c2 = 0x1B873593
    nblocks = length // 4
    for block_start in range(0, nblocks * 4, 4):
        k1 = int.from_bytes(data[block_start:block_start + 4], "little")
        k1 = (k1 * c1) & 0xFFFFFFFF
        k1 = ((k1 << 15) | (k1 >> 17)) & 0xFFFFFFFF
        k1 = (k1 * c2) & 0xFFFFFFFF
        h1 ^= k1
        h1 = ((h1 << 13) | (h1 >> 19)) & 0xFFFFFFFF
        h1 = (h1 * 5 + 0xE6546B64) & 0xFFFFFFFF
    tail_index = nblocks * 4
    k1 = 0
    tail = length & 3
    if tail == 3:
        k1 ^= data[tail_index + 2] << 16
    if tail >= 2:
        k1 ^= data[tail_index + 1] << 8
    if tail >= 1:
        k1 ^= data[tail_index]
        k1 = (k1 * c1) & 0xFFFFFFFF
        k1 = ((k1 << 15) | (k1 >> 17)) & 0xFFFFFFFF
        k1 = (k1 * c2) & 0xFFFFFFFF
        h1 ^= k1
    h1 ^= length
    h1 ^= h1 >> 16
    h1 = (h1 * 0x85EBCA6B) & 0xFFFFFFFF
    h1 ^= h1 >> 13
    h1 = (h1 * 0xC2B2AE35) & 0xFFFFFFFF
    h1 ^= h1 >> 16
    # signed 32-bit
    if h1 & 0x80000000:
        return h1 - 0x100000000
    return h1


def shodan_favicon_hash(content: bytes) -> int:
    # Shodan hashes base64-encoded favicon with newlines every 76 chars and a trailing newline
    b64 = base64.encodebytes(content)
    return mmh3_32(b64)


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=True, raise_for_status=False)


def favicon_hash(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    url = base + "/favicon.ico"
    r = fetch(url, timeout=10)
    status = int(getattr(r, "status_code", 0) or 0)
    content = getattr(r, "content", b"") or b""
    if status != 200 or not content:
        return {"target": base, "url": url, "status": status, "found": False, "hashes": {}}
    hashes = {
        "md5": hashlib.md5(content).hexdigest(),
        "sha256": hashlib.sha256(content).hexdigest(),
        "mmh3_shodan": shodan_favicon_hash(content),
        "size": len(content),
    }
    return {"target": base, "url": url, "status": status, "found": True, "hashes": hashes}


def favicon_hash_many(
    targets: list[str],
    *,
    fetch: FetchFn | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    norm_targets = []
    for t in targets:
        t = t.strip()
        if not t:
            continue
        base = t.rstrip("/")
        if not base.startswith(("http://", "https://")):
            base = "https://" + base
        norm_targets.append(base)
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "favicon_hash", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="favicon_hash", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "favicon_hash", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return favicon_hash(target, fetch=fetch)

    pending = [t for t in norm_targets if t not in seen]
    persist()
    if async_mode and pending:
        async def worker(target: str):
            return await __import__("asyncio").to_thread(one, target)

        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            results.append(row)
            persist()
    else:
        for target in pending:
            results.append(one(target))
            persist()
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class FaviconHash(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="favicon_hash", description="Favicon hash fingerprint (MD5/SHA256/Shodan MMH3)", input_types=["url", "domain"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0") or 0)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4") or 4)
        store = StateStore() if checkpoint_id else None
        if targets_flag:
            targets = [t for t in targets_flag.split(",") if t.strip()]
            res = favicon_hash_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            found = [r for r in res["results"] if r.get("found")]
            return ToolResult(score=100 if found else 0, flags=["favicon_hash"], data=res, report={"findings": found[:200]})
        res = favicon_hash(target)
        return ToolResult(score=100 if res["found"] else 0, flags=["favicon_hash"], data=res, report={"findings": [res] if res["found"] else []})


if __name__ == "__main__":  # pragma: no cover
    FaviconHash().main()
