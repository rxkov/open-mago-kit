"""Safe NoSQL injection detection probe (NoSQLMap-inspired heuristics, native).

Uses bounded error-based and differential probes. Active, non-destructive.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]

ERROR_SIGNS = [
    "mongodb", "mongoerror", "pymongo", "bson", "e11000", "unrecognized pipeline stage",
    "cannot apply $", "unknown operator", "not authorized on", "mongoose", "cassandra", "couchdb",
]

PAYLOADS = [
    "'", '"', "\\", "[$ne]=1", "[$gt]=", "{\"$ne\":null}", "true, $where: '1 == 1'",
]


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def _inject(url: str, param: str, value: str) -> str:
    p = urlparse(url)
    q = parse_qsl(p.query, keep_blank_values=True)
    nq = [(k, value if k == param else v) for k, v in q]
    if not any(k == param for k, _ in q):
        nq.append((param, value))
    return urlunparse(p._replace(query=urlencode(nq, doseq=True)))


def probe_nosqli(url: str, params: list[str] | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    parsed = urlparse(url)
    qs_params = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = params or qs_params or ["id", "q", "search", "user", "username"]
    test_params = list(dict.fromkeys(test_params))[:6]

    try:
        base = fetch(url, timeout=10, allow_redirects=True)
        base_status = int(getattr(base, "status_code", 0) or 0)
        base_len = len(getattr(base, "text", "") or "")
        base_body = (getattr(base, "text", "") or "").lower()
    except Exception as e:
        return {"target": url, "error": str(e), "findings": [], "count": 0}

    findings: list[dict[str, Any]] = []
    tested = 0
    for param in test_params:
        for payload in PAYLOADS:
            tested += 1
            probe_url = _inject(url, param, payload)
            try:
                r = fetch(probe_url, timeout=10, allow_redirects=True)
                body = (getattr(r, "text", "") or "")
                bl = body.lower()
                status = int(getattr(r, "status_code", 0) or 0)
            except Exception:
                continue
            matched = [s for s in ERROR_SIGNS if s in bl and s not in base_body]
            diff = abs(len(body) - base_len) > max(120, base_len * 0.3)
            if matched or (status >= 500 and base_status < 500) or (diff and status == 200 and base_status == 200):
                findings.append({
                    "param": param,
                    "payload": payload,
                    "severity": "high" if matched or status >= 500 else "medium",
                    "evidence": matched[:5] or [f"status={status} baseline={base_status}", f"len={len(body)} baseline={base_len}"],
                    "url": probe_url,
                })
                break
    return {"target": url, "tested_params": test_params, "tests": tested, "findings": findings, "count": len(findings)}


class NoSQLiProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="nosqli_probe",
            description="Safe NoSQL injection heuristic probe (error/differential based)",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        params = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--params=")), None)
        res = probe_nosqli(target, params=params)
        score = 100 if res["findings"] else 0
        return ToolResult(score=score, flags=["nosqli_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    NoSQLiProbe().main()
