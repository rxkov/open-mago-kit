"""Native lightweight web technology fingerprinting from headers/body."""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

SIGS = [
    ("nginx", lambda h,b,c: "nginx" in h.get("server","").lower()),
    ("Apache", lambda h,b,c: "apache" in h.get("server","").lower()),
    ("IIS", lambda h,b,c: "iis" in h.get("server","").lower()),
    ("OpenResty", lambda h,b,c: "openresty" in h.get("server","").lower()),
    ("LiteSpeed", lambda h,b,c: "litespeed" in h.get("server","").lower()),
    ("Cloudflare", lambda h,b,c: "cloudflare" in h.get("server","").lower() or "cf-ray" in h),
    ("Varnish", lambda h,b,c: "varnish" in h.get("via","").lower() or "x-varnish" in h),
    ("PHP", lambda h,b,c: "php" in h.get("x-powered-by","").lower() or "phpsessid" in c),
    ("ASP.NET", lambda h,b,c: "asp.net" in h.get("x-powered-by","").lower() or "asp.net" in b.lower() or "asp.net_sessionid" in c),
    ("Express", lambda h,b,c: "express" in h.get("x-powered-by","").lower()),
    ("Java", lambda h,b,c: "jsessionid" in c or "java" in h.get("x-powered-by","").lower()),
    ("WordPress", lambda h,b,c: "wp-content" in b.lower() or "wordpress" in b.lower()),
    ("Drupal", lambda h,b,c: "drupal" in b.lower() or "x-drupal" in str(h).lower()),
    ("Joomla", lambda h,b,c: "joomla" in b.lower()),
    ("React", lambda h,b,c: "data-reactroot" in b.lower() or "__react" in b.lower()),
    ("Next.js", lambda h,b,c: "__next" in b.lower() or "next/static" in b.lower()),
    ("jQuery", lambda h,b,c: "jquery" in b.lower()),
    ("Bootstrap", lambda h,b,c: "bootstrap" in b.lower()),
]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw("GET", url, allow_redirects=True)


def _cookies_to_dict(resp: Any) -> dict[str, str]:
    cookies = {}
    jar = getattr(resp, "cookies", None)
    if jar is None:
        return cookies
    try:
        for c in jar:
            cookies[str(getattr(c, "name", "")).lower()] = str(getattr(c, "value", ""))
    except Exception:
        try:
            for k, v in jar.items():
                cookies[str(k).lower()] = str(v)
        except Exception:
            pass
    return cookies


def fingerprint_headers_body(headers: dict[str, str], body: str, url: str = "", cookies: dict[str, str] | None = None) -> dict[str, Any]:
    h = {str(k).lower(): str(v) for k, v in headers.items()}
    c = {str(k).lower(): str(v) for k, v in (cookies or {}).items()}
    techs = []
    for name, pred in SIGS:
        try:
            if pred(h, body, c):
                techs.append({"name": name, "confidence": "medium"})
        except Exception:
            pass
    m = re.search(r'<meta[^>]+name=["\']generator["\'][^>]+content=["\']([^"\']+)["\']', body, re.I)
    if m:
        techs.append({"name": m.group(1).split()[0], "version_hint": m.group(1), "confidence": "high"})
    # dedupe by name
    seen = set()
    uniq = []
    for t in techs:
        if t["name"] in seen:
            continue
        seen.add(t["name"])
        uniq.append(t)
    return {"url": url, "technologies": uniq, "count": len(uniq)}


def fingerprint_target(target: str, fetch: FetchFn | None = None, timeout: int = 10) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    resp = fetch(url, timeout=timeout)
    body = getattr(resp, "text", "") or ""
    headers = getattr(resp, "headers", {}) or {}
    cookies = _cookies_to_dict(resp)
    return fingerprint_headers_body(headers=headers, body=body, url=url, cookies=cookies)


def fingerprint_many(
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
        state = store.get(checkpoint_id, "tech_fingerprint", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("url") or x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="tech_fingerprint", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "tech_fingerprint", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        try:
            return fingerprint_target(target, fetch=fetch)
        except Exception as e:
            return {"url": target, "error": str(e)[:200], "technologies": [], "count": 0}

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


class TechFingerprint(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="tech_fingerprint",
            description="Fingerprint web technologies from HTTP headers/body/cookies (WhatWeb-inspired)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=8,
        )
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
            res = fingerprint_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            score = min(sum(int(r.get("count", 0)) for r in res["results"]) * 10, 100)
            findings = [t for r in res["results"] for t in (r.get("technologies") or [])]
            return ToolResult(score=score, flags=["tech_fingerprint"], data=res, report={"findings": findings[:200]})
        res = fingerprint_target(target)
        return ToolResult(score=min(res["count"]*10,100), flags=["tech_fingerprint"], data=res, report={"findings": res["technologies"]})


if __name__ == "__main__":  # pragma: no cover
    TechFingerprint().main()
