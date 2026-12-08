"""Open redirect detection probe (safe canary, native)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
CANARY = "https://example.invalid/mago-redirect"
PARAMS = ["next", "url", "redirect", "return", "returnTo", "continue", "dest", "destination", "r", "path"]


def _host(value: str) -> str:
    try:
        return (urlparse(value).hostname or "").lower()
    except ValueError:
        return ""


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = False):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def probe_open_redirect(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    parsed = urlparse(url)
    qs = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = list(dict.fromkeys(qs + PARAMS))[:10]
    findings = []
    for param in test_params:
        q = parse_qsl(parsed.query, keep_blank_values=True)
        nq = [(k, CANARY if k == param else v) for k, v in q]
        if not any(k == param for k, _ in q):
            nq.append((param, CANARY))
        probe_url = urlunparse(parsed._replace(query=urlencode(nq, doseq=True)))
        try:
            r = fetch(probe_url, timeout=10, allow_redirects=False)
            status = int(getattr(r, "status_code", 0) or 0)
            loc = str(getattr(r, "headers", {}).get("Location") or getattr(r, "headers", {}).get("location") or "")
            # Canonical-host redirects can carry the canary in their query
            # string; only a Location whose host *is* the canary is a redirect.
            if status in {301, 302, 303, 307, 308} and _host(loc) == "example.invalid":
                findings.append({"param": param, "status": status, "location": loc, "severity": "medium", "url": probe_url})
        except Exception:
            continue
    return {"target": url, "findings": findings, "count": len(findings)}


class OpenRedirectProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="open_redirect_probe", description="Safe open redirect detection via Location header canary", input_types=["url"], category="web", mode="active", credit_cost=12)
    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_open_redirect(target)
        return ToolResult(score=100 if res["count"] else 0, flags=["open_redirect_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    OpenRedirectProbe().main()
