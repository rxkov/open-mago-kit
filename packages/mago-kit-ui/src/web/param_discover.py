"""Native parameter discovery (Arjun/ParamSpider-inspired, safe by default).

Passive extraction from HTML forms, links, scripts. Optional active probing uses
a small built-in wordlist and compares response baseline; disabled unless --active.
"""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

COMMON_PARAMS = [
    "id", "page", "q", "search", "query", "file", "path", "url", "redirect", "next", "return",
    "callback", "token", "api_key", "key", "debug", "test", "admin", "user", "email", "lang",
    "locale", "format", "sort", "order", "limit", "offset", "filter", "type", "action", "view",
    "download", "upload", "template", "theme", "ref", "source", "dest", "destination", "uri",
]

_INPUT_RE = re.compile(r"<input[^>]+name=[\"']([^\"']+)[\"']", re.I)
_TEXTAREA_RE = re.compile(r"<textarea[^>]+name=[\"']([^\"']+)[\"']", re.I)
_SELECT_RE = re.compile(r"<select[^>]+name=[\"']([^\"']+)[\"']", re.I)


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True, method: str = "GET", data: dict[str, str] | None = None):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw(method, url, data=data, allow_redirects=allow_redirects)


def extract_params_from_html(html: str) -> list[str]:
    found = set()
    for rx in (_INPUT_RE, _TEXTAREA_RE, _SELECT_RE):
        for m in rx.finditer(html):
            name = m.group(1).strip()
            if name and len(name) <= 64:
                found.add(name)
    for m in re.finditer(r"[?&]([a-zA-Z0-9_\-\[\].]{1,64})=", html):
        found.add(m.group(1))
    return sorted(found)


def _fetch_auto(fetch: FetchFn, url: str, method: str = "GET", data: dict[str, str] | None = None, timeout: int = 8, allow_redirects: bool = True):
    method = method.upper()
    try:
        return fetch(url, method=method, data=data, timeout=timeout, allow_redirects=allow_redirects)
    except TypeError:
        try:
            return fetch(url, timeout=timeout, allow_redirects=allow_redirects)
        except TypeError:
            return fetch(url)


def discover_params(
    target: str,
    fetch: FetchFn | None = None,
    active: bool = False,
    wordlist: list[str] | None = None,
    method: str = "GET",
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 10,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    method = method.upper()
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    resp = _fetch_auto(fetch, url, method="GET", timeout=10, allow_redirects=True)
    html = getattr(resp, "text", "") or ""
    status = int(getattr(resp, "status_code", 0) or 0)
    base_text = getattr(resp, "text", "") or ""
    base_len = len(getattr(resp, "content", None) or base_text.encode('utf-8', errors='replace'))

    passive = extract_params_from_html(html)
    parsed = urlparse(url)
    existing = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    for k in existing:
        if k not in passive:
            passive.append(k)

    active_found: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    if active:
        wl = [p for p in (wordlist or COMMON_PARAMS)[:50] if p not in passive]
        if checkpoint_id and store is not None:
            state = store.get(checkpoint_id, "param_discover", default={})
            if isinstance(state, dict) and state.get("target") == url and state.get("method") == method:
                tested = set(state.get("tested", []))
                active_found = list(state.get("active_found", []))
                resumed = bool(tested)
            store.start_run(checkpoint_id, target=url, tool="param_discover", meta={"total": len(wl), "method": method})

        def persist() -> None:
            if checkpoint_id and store is not None:
                store.set(checkpoint_id, "param_discover", {
                    "target": url,
                    "method": method,
                    "tested": sorted(tested),
                    "active_found": active_found,
                    "total": len(wl),
                })

        def probe(param: str):
            if limiter is not None:
                limiter.wait()
            try:
                if method == "POST":
                    r = _fetch_auto(fetch, url, method="POST", data={param: "mago1"}, timeout=8, allow_redirects=True)
                else:
                    q = parse_qsl(parsed.query, keep_blank_values=True)
                    q.append((param, "mago1"))
                    probe_url = urlunparse(parsed._replace(query=urlencode(q)))
                    r = _fetch_auto(fetch, probe_url, method="GET", timeout=8, allow_redirects=True)
                r_status = int(getattr(r, "status_code", 0) or 0)
                r_text = getattr(r, "text", "") or ""
                r_len = len(getattr(r, "content", None) or r_text.encode('utf-8', errors='replace'))
                # heuristic: meaningful change in status or length
                if r_status != status or abs(r_len - base_len) > max(50, base_len * 0.1):
                    return param, {
                        "name": param,
                        "method": method,
                        "status": r_status,
                        "length": r_len,
                        "baseline_status": status,
                        "baseline_length": base_len,
                        "confidence": "low",
                    }
            except Exception:
                return param, None
            return param, None

        pending = [p for p in wl if p not in tested]
        persist()
        if async_mode and pending:
            async def worker(param: str):
                return await __import__("asyncio").to_thread(probe, param)
            rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
            for item in rows:
                if isinstance(item, Exception):
                    continue
                param, row = item
                tested.add(param)
                if row:
                    active_found.append(row)
                persist()
        else:
            for param in pending:
                name, row = probe(param)
                tested.add(name)
                if row:
                    active_found.append(row)
                persist()

        if checkpoint_id and store is not None:
            store.finish_run(checkpoint_id, status="done")
            persist()

    all_params = sorted(set(passive) | {p["name"] for p in active_found})
    return {
        "target": url,
        "status": status,
        "passive_params": sorted(set(passive)),
        "active_params": active_found,
        "params": all_params,
        "count": len(all_params),
        "active_mode": active,
        "method": method,
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class ParamDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="param_discover",
            description="Discover HTTP parameters from HTML/JS and optional safe active probing (GET/POST)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=12,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        active = "--active" in flags
        method = "POST" if "--post" in flags else "GET"
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "10"))
        store = StateStore() if checkpoint_id else None
        res = discover_params(target, active=active, method=method, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        mode = "active" if active else "passive"
        return ToolResult(
            score=min(res["count"] * 5, 100),
            flags=["param_discover", mode, method.lower()],
            data=res,
            report={"findings": [{"param": p} for p in res["params"]]},
        )


if __name__ == "__main__":  # pragma: no cover
    ParamDiscover().main()
