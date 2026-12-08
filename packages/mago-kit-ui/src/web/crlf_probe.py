"""CRLF/header injection probe (safe canary, bounded active check).

Injects a benign CRLF sequence and checks whether a synthetic header is reflected
in response headers or body. Does not inject control characters beyond canary.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
CANARY_HEADER = "X-Mago-Canary"
CANARY_VALUE = "crlf7749"
PAYLOADS = [
    f"%0d%0a{CANARY_HEADER}: {CANARY_VALUE}",
    f"%0a{CANARY_HEADER}: {CANARY_VALUE}",
    f"%0d%0a%20{CANARY_HEADER}: {CANARY_VALUE}",
]
PARAMS = ["url", "redirect", "next", "return", "path", "page", "q", "lang"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=False)


def probe_crlf(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    parsed = urlparse(url)
    qs = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = list(dict.fromkeys(qs + PARAMS))[:8]
    findings: list[dict[str, Any]] = []
    for param in test_params:
        for payload in PAYLOADS:
            q = parse_qsl(parsed.query, keep_blank_values=True)
            nq = [(k, payload if k == param else v) for k, v in q]
            if not any(k == param for k, _ in q):
                nq.append((param, payload))
            probe_url = urlunparse(parsed._replace(query=urlencode(nq, doseq=True, safe="%")))
            try:
                r = fetch(probe_url, timeout=10)
                headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
                body = getattr(r, "text", "") or ""
                reflected_header = headers.get(CANARY_HEADER.lower()) == CANARY_VALUE
                reflected_body = f"{CANARY_HEADER}: {CANARY_VALUE}".lower() in body.lower()
                if reflected_header or reflected_body:
                    findings.append({
                        "param": param,
                        "payload": payload,
                        "severity": "high" if reflected_header else "medium",
                        "indicator": "header_reflected" if reflected_header else "body_reflected",
                        "status": int(getattr(r, "status_code", 0) or 0),
                        "url": probe_url,
                    })
                    break
            except Exception:
                continue
    return {"target": url, "findings": findings, "count": len(findings)}


class CRLFProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="crlf_probe", description="Safe CRLF/header injection probe with benign canary", input_types=["url"], category="web", mode="active", credit_cost=12)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_crlf(target)
        return ToolResult(score=100 if res["count"] else 0, flags=["crlf_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CRLFProbe().main()
