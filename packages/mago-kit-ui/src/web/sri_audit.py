"""Subresource Integrity (SRI) audit (passive web hardening).

Flags external scripts/styles missing integrity attribute.
"""
from __future__ import annotations

from collections.abc import Callable
from html.parser import HTMLParser
from typing import Any
from urllib.parse import urlparse

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


class _SRIParser(HTMLParser):
    def __init__(self, base_host: str):
        super().__init__()
        self.base_host = base_host.lower()
        self.findings: list[dict[str, Any]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag.lower() == "script" and a.get("src"):
            self._check("script", a.get("src", ""), a)
        if tag.lower() == "link" and "stylesheet" in (a.get("rel") or "").lower() and a.get("href"):
            self._check("stylesheet", a.get("href", ""), a)

    def _check(self, kind: str, url: str, attrs: dict[str, str]):
        if not url.startswith(("http://", "https://", "//")):
            return
        u = "https:" + url if url.startswith("//") else url
        host = (urlparse(u).hostname or "").lower()
        if not host or host == self.base_host:
            return
        if not attrs.get("integrity"):
            self.findings.append({"severity": "medium", "title": f"External {kind} missing SRI", "url": url, "host": host})


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def audit_sri(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    body = getattr(r, "text", "") or ""
    base_host = (urlparse(str(getattr(r, "url", url) or url)).hostname or "").lower()
    parser = _SRIParser(base_host)
    parser.feed(body)
    parser.close()
    return {"target": url, "status": int(getattr(r, "status_code", 0) or 0), "findings": parser.findings, "count": len(parser.findings)}


def audit_sri_many(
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
        if not t.startswith(("http://", "https://")):
            t = "https://" + t
        norm_targets.append(t)
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "sri_audit", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="sri_audit", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "sri_audit", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        return audit_sri(target, fetch=fetch)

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


class SRIAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="sri_audit", description="Audit external scripts/styles for missing Subresource Integrity", input_types=["url"], category="web", mode="passive", credit_cost=5)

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
            res = audit_sri_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = [{**f, "target": row.get("target")} for row in res["results"] for f in (row.get("findings") or [])]
            return ToolResult(score=max(0, 100 - len(findings) * 15), flags=["sri_audit"], data=res, report={"findings": findings[:200]})
        res = audit_sri(target)
        return ToolResult(score=max(0, 100 - res["count"] * 15), flags=["sri_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SRIAudit().main()
