"""Certificate Transparency subdomain enumeration (CTFR-inspired, native)."""
from __future__ import annotations

import json
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 20):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url)


def crtsh_enum(
    domain: str,
    fetch: FetchFn | None = None,
    timeout: int = 20,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    domain = domain.strip().lower().rstrip(".")
    url = f"https://crt.sh/?q=%25.{domain}&output=json"
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "crtsh_enum", default={})
        if isinstance(state, dict) and state.get("domain") == domain and state.get("done"):
            out = dict(state.get("result") or {})
            out.update({"checkpoint_id": checkpoint_id, "resumed": True, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
            return out
        store.start_run(checkpoint_id, target=domain, tool="crtsh_enum")

    try:
        if limiter is not None:
            limiter.wait()
        r = fetch(url, timeout=timeout)
        status = int(getattr(r, "status_code", 0) or 0)
        text = getattr(r, "text", "") or "[]"
        if status != 200:
            res = {"domain": domain, "error": f"HTTP {status}", "subdomains": [], "count": 0, "url": url}
            if checkpoint_id and store is not None:
                store.set(checkpoint_id, "crtsh_enum", {"domain": domain, "done": False, "error": res["error"]})
                store.finish_run(checkpoint_id, status="error")
            res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
            return res
        data = json.loads(text)
    except Exception as e:
        res = {"domain": domain, "error": str(e), "subdomains": [], "count": 0, "url": url}
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "crtsh_enum", {"domain": domain, "done": False, "error": str(e)})
            store.finish_run(checkpoint_id, status="error")
        res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
        return res

    subs: set[str] = set()
    for row in data if isinstance(data, list) else []:
        for v in str(row.get("name_value", "")).splitlines():
            v = v.strip().lower().lstrip("*.")
            if v and v.endswith(domain) and " " not in v:
                subs.add(v)
    out = sorted(subs)
    res = {"domain": domain, "subdomains": out, "count": len(out), "url": url, "rows": len(data) if isinstance(data, list) else 0}
    if checkpoint_id and store is not None:
        store.set(checkpoint_id, "crtsh_enum", {"domain": domain, "done": True, "result": res})
        store.finish_run(checkpoint_id, status="done")
    res.update({"checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}})
    return res


class CrtshEnum(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="crtsh_enum",
            description="Enumerate subdomains via Certificate Transparency logs (CTFR-inspired)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        store = StateStore() if checkpoint_id else None
        res = crtsh_enum(target, rate=rate, checkpoint_id=checkpoint_id, store=store)
        return ToolResult(score=min(res.get("count", 0), 100), flags=["crtsh_enum"], data=res, report={"findings": [{"subdomain": s} for s in res.get("subdomains", [])[:500]]})


if __name__ == "__main__":  # pragma: no cover
    CrtshEnum().main()
