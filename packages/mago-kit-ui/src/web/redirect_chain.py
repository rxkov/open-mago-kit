"""HTTP redirect chain tracer (web recon/security, passive).

Reports redirect hops, final URL, and flags open redirect patterns.
"""
from __future__ import annotations

import contextlib
from collections.abc import Callable
from typing import Any
from urllib.parse import urlparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=True, raise_for_status=False)


def trace_redirects(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    history = list(getattr(r, "history", []) or [])
    chain = []
    for h in history:
        loc = ""
        with contextlib.suppress(Exception):
            loc = str((getattr(h, "headers", {}) or {}).get("Location", ""))
        chain.append({
            "url": str(getattr(h, "url", "")),
            "status": int(getattr(h, "status_code", 0) or 0),
            "location": loc,
        })
    final_url = str(getattr(r, "url", url) or url)
    chain.append({"url": final_url, "status": int(getattr(r, "status_code", 0) or 0), "location": ""})

    findings = []
    start_host = urlparse(url).hostname or ""
    final_host = urlparse(final_url).hostname or ""
    if final_host and start_host and final_host.lower() != start_host.lower():
        findings.append({"severity": "medium", "title": "Cross-host redirect", "detail": f"{start_host} -> {final_host}", "final_url": final_url})
    if len(history) > 5:
        findings.append({"severity": "low", "title": "Long redirect chain", "detail": f"{len(history)} hops"})

    return {"target": url, "final_url": final_url, "hops": len(history), "chain": chain, "findings": findings, "count": len(findings)}


class RedirectChain(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="redirect_chain", description="Trace HTTP redirect chain and flag cross-host redirects", input_types=["url"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = trace_redirects(target)
        return ToolResult(score=min(res["count"] * 30, 100), flags=["redirect_chain"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    RedirectChain().main()
