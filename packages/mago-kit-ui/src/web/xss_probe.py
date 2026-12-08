"""Safe reflected XSS/context probe (XSStrike-inspired basics, non-destructive).

Injects a unique canary and reports reflection context. Active, bounded.
"""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]

CANARY = "mago_xss_7749"


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def _inject(url: str, param: str, value: str) -> str:
    p = urlparse(url)
    q = parse_qsl(p.query, keep_blank_values=True)
    nq = [(k, value if k == param else v) for k, v in q]
    if not any(k == param for k, _ in q):
        nq.append((param, value))
    return urlunparse(p._replace(query=urlencode(nq, doseq=True)))


def _context(body: str, canary: str) -> str:
    idx = body.find(canary)
    if idx == -1:
        return "none"
    window = body[max(0, idx - 80): idx + 80].lower()
    if re.search(r"<script[^>]*>.*" + re.escape(canary.lower()), window):
        return "script"
    if re.search(r"<[^>]+\s+[a-z0-9_-]+=['\"]?[^>]*" + re.escape(canary.lower()), window):
        return "attribute"
    if "<" in window and ">" in window:
        return "html"
    return "text"


def probe_xss(url: str, params: list[str] | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    parsed = urlparse(url)
    qs = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = list(dict.fromkeys(params or qs or ["q", "search", "s", "id", "page", "name"]))[:8]

    try:
        base = fetch(url, timeout=10, allow_redirects=True)
        baseline = getattr(base, "text", "") or ""
    except Exception as e:
        return {"target": url, "error": str(e), "findings": [], "count": 0}

    payloads = [CANARY, f"\"{CANARY}", f"'{CANARY}", f"<{CANARY}>"]
    findings = []
    tested = 0
    for param in test_params:
        for payload in payloads:
            tested += 1
            probe_url = _inject(url, param, payload)
            try:
                r = fetch(probe_url, timeout=10, allow_redirects=True)
                body = getattr(r, "text", "") or ""
            except Exception:
                continue
            if CANARY in body and CANARY not in baseline:
                ctx = _context(body, CANARY)
                unescaped = payload in body
                # Markup that reflects the canary HTML-escaped (&lt;...) is not
                # XSS; only a verbatim payload in an executable context is high.
                # A bare canary reflects text, never code.
                markup = payload != CANARY
                sev = "high" if unescaped and markup and ctx in {"script", "attribute", "html"} else "low"
                findings.append({
                    "param": param,
                    "payload": payload,
                    "context": ctx,
                    "severity": sev,
                    "unescaped": unescaped,
                    "evidence": f"Canary reflected in {ctx} context" + (" (payload unescaped)" if unescaped else ""),
                    "url": probe_url,
                })
                break
    return {"target": url, "tested_params": test_params, "tests": tested, "findings": findings, "count": len(findings)}


class XSSProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="xss_probe",
            description="Safe reflected XSS probe with basic context detection",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        params = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--params=")), None)
        res = probe_xss(target, params=params)
        return ToolResult(score=100 if res["count"] else 0, flags=["xss_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    XSSProbe().main()
