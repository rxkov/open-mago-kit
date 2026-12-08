"""Path traversal/LFI probe (safe canary, native).

Sends benign traversal canaries and checks for known file markers. Bounded and explicit.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
CANARIES = [
    ("../../../../etc/passwd", "root:x:0:0:"),
    ("..\\..\\..\\..\\windows\\win.ini", "[extensions]"),
]
PARAMS = ["file", "path", "page", "include", "doc", "template", "filename"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=False)


def probe_lfi(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    parsed = urlparse(url)
    qs = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = list(dict.fromkeys(qs + PARAMS))[:8]
    findings = []
    for param in test_params:
        for payload, marker in CANARIES:
            q = parse_qsl(parsed.query, keep_blank_values=True)
            nq = [(k, payload if k == param else v) for k, v in q]
            if not any(k == param for k, _ in q):
                nq.append((param, payload))
            probe_url = urlunparse(parsed._replace(query=urlencode(nq, doseq=True)))
            try:
                r = fetch(probe_url, timeout=10)
                body = getattr(r, "text", "") or ""
                if marker.lower() in body.lower():
                    findings.append({"param": param, "payload": payload, "marker": marker, "severity": "high", "url": probe_url})
                    break
            except Exception:
                continue
    return {"target": url, "findings": findings, "count": len(findings)}


class LFIProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="lfi_probe", description="Safe path traversal/LFI probe with benign canaries", input_types=["url"], category="web", mode="active", credit_cost=12)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_lfi(target)
        return ToolResult(score=100 if res["count"] else 0, flags=["lfi_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    LFIProbe().main()
