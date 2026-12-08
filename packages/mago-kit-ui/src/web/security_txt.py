"""security.txt parser (RFC 9116-inspired, native)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]
PATHS = ["/.well-known/security.txt", "/security.txt"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw("GET", url)


def parse_security_txt(text: str) -> dict[str, list[str]]:
    fields: dict[str, list[str]] = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if ":" in line:
            k, v = line.split(":", 1)
            fields.setdefault(k.strip().lower(), []).append(v.strip())
    return fields


def fetch_security_txt(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    for path in PATHS:
        url = base + path
        try:
            r = fetch(url, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            text = getattr(r, "text", "") or ""
            headers = getattr(r, "headers", {}) or {}
            ctype = str(headers.get("content-type", "")).lower()
            if (status == 200 and "text/plain" in ctype) or (status == 200 and "contact:" in text.lower()):
                fields = parse_security_txt(text)
                return {"target": base, "url": url, "status": status, "found": True, "fields": fields}
        except Exception:
            continue
    return {"target": base, "found": False, "fields": {}, "checked": [base + p for p in PATHS]}


def fetch_security_txt_many(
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
        state = store.get(checkpoint_id, "security_txt", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="security_txt", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "security_txt", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return fetch_security_txt(target, fetch=fetch)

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


class SecurityTxt(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="security_txt",
            description="Fetch and parse RFC 9116 security.txt",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0") or 0)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4") or 4)
        store = StateStore() if checkpoint_id else None
        if targets_flag:
            targets = [t for t in targets_flag.split(",") if t.strip()]
            res = fetch_security_txt_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            found = [r for r in res["results"] if r.get("found")]
            findings = [{"target": r.get("target"), "field": k, "values": v} for r in res["results"] for k, v in (r.get("fields") or {}).items()]
            return ToolResult(score=100 if found else 0, flags=["security_txt"], data=res, report={"findings": findings[:200]})
        res = fetch_security_txt(target)
        score = 100 if res.get("found") else 0
        return ToolResult(score=score, flags=["security_txt"], data=res, report={"findings": [{"field": k, "values": v} for k, v in res.get("fields", {}).items()]})


if __name__ == "__main__":  # pragma: no cover
    SecurityTxt().main()
