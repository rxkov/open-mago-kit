"""SSRF surface probe (safe canary, bounded active check).

Injects benign canary URLs into common URL-fetch parameters and looks for
response indicators. Does not perform out-of-band callbacks.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
CANARIES = ["http://127.0.0.1:1/", "http://example.invalid/"]
PARAMS = ["url", "uri", "target", "dest", "redirect", "next", "fetch", "proxy", "img", "image", "feed", "callback"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=False)


def probe_ssrf(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    parsed = urlparse(url)
    qs = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = list(dict.fromkeys(qs + PARAMS))[:10]
    findings = []
    baseline_status = None
    baseline_len = None
    try:
        base_r = fetch(url, timeout=10)
        baseline_status = int(getattr(base_r, "status_code", 0) or 0)
        baseline_len = len(getattr(base_r, "content", None) or (getattr(base_r, "text", "") or "").encode())
    except Exception:
        pass

    for param in test_params:
        for canary in CANARIES:
            q = parse_qsl(parsed.query, keep_blank_values=True)
            nq = [(k, canary if k == param else v) for k, v in q]
            if not any(k == param for k, _ in q):
                nq.append((param, canary))
            probe_url = urlunparse(parsed._replace(query=urlencode(nq, doseq=True)))
            try:
                r = fetch(probe_url, timeout=10)
                status = int(getattr(r, "status_code", 0) or 0)
                body = (getattr(r, "text", "") or "").lower()
                blen = len(getattr(r, "content", None) or (getattr(r, "text", "") or "").encode())
                indicators = []
                if "connection refused" in body or "could not connect" in body or "failed to connect" in body:
                    indicators.append("connection_error_leak")
                # `example.invalid` echoed back (canonical-host redirect targets,
                # pages repeating the query) is not evidence of a server-side
                # fetch, so reflection alone never raises a finding.
                echoed = "example.invalid" in body
                status_delta = baseline_status is not None and status != baseline_status and status in {200, 500, 502, 503}
                size_delta = baseline_len is not None and blen > 0 and abs(blen - baseline_len) > max(200, baseline_len * 0.5)
                strong = "connection_error_leak" in indicators or (status_delta and size_delta)
                if strong:
                    if status_delta:
                        indicators.append("status_delta")
                    if size_delta:
                        indicators.append("size_delta")
                    if echoed:
                        indicators.append("canary_reflected")
                    findings.append({"param": param, "canary": canary, "status": status, "indicators": indicators, "severity": "medium", "url": probe_url})
                    break
            except Exception:
                continue
    return {"target": url, "findings": findings, "count": len(findings)}


class SSRFProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="ssrf_probe", description="Bounded SSRF surface probe with safe canaries (no OOB)", input_types=["url"], category="web", mode="active", credit_cost=12)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_ssrf(target)
        return ToolResult(score=100 if res["count"] else 0, flags=["ssrf_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SSRFProbe().main()
