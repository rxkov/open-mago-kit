"""Safe command injection detection probe (commix-inspired, non-destructive).

Uses benign echo canaries and checks for command output reflection. Active, bounded.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]

CANARY = "MAGO_CMDI_7749"
# Arithmetic canary: the *payload* carries `7373*3737`, the shell output is
# `27547751`. The response can echo the payload verbatim without ever
# executing it, so only the computed digits prove command execution.
_ARITH = "7373*3737"
OUTPUT = str(7373 * 3737)
PAYLOADS = [
    f";echo $(({_ARITH}))",
    f"|echo $(({_ARITH}))",
    f"`echo $(({_ARITH}))`",
    f"$(echo $(({_ARITH})))",
    f"&echo $(({_ARITH}))&",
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


def probe_cmdi(url: str, params: list[str] | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    parsed = urlparse(url)
    qs = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = list(dict.fromkeys(params or qs or ["cmd", "id", "file", "path", "ip", "host"]))[:6]

    try:
        base = fetch(url, timeout=10, allow_redirects=True)
        baseline = getattr(base, "text", "") or ""
    except Exception as e:
        return {"target": url, "error": str(e), "findings": [], "count": 0}

    findings = []
    tested = 0
    for param in test_params:
        for payload in PAYLOADS:
            tested += 1
            probe_url = _inject(url, param, payload)
            try:
                r = fetch(probe_url, timeout=10, allow_redirects=True)
                body = getattr(r, "text", "") or ""
            except Exception:
                continue
            if OUTPUT in body and OUTPUT not in baseline:
                findings.append({
                    "param": param,
                    "payload": payload,
                    "severity": "high",
                    "evidence": f"Command output {OUTPUT} from arithmetic canary {_ARITH} present in response",
                    "url": probe_url,
                })
                break
    return {"target": url, "tested_params": test_params, "tests": tested, "findings": findings, "count": len(findings)}


class CMDiProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="cmdi_probe",
            description="Safe command injection probe using benign echo canaries",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        params = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--params=")), None)
        res = probe_cmdi(target, params=params)
        return ToolResult(score=100 if res["count"] else 0, flags=["cmdi_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CMDiProbe().main()
