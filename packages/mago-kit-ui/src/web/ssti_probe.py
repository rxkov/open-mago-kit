"""Safe SSTI detection probe (SSTImap/tplmap-inspired, native).

Uses non-destructive math canaries in common template syntaxes and checks for
evaluated results. Active mode only when explicitly run; bounded payload set.
"""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]

CANARY_A, CANARY_B = 7373, 3737
CANARY_RESULT = str(CANARY_A * CANARY_B)

# (payload_template, engines_hint)
PAYLOADS = [
    (f"{{{{{CANARY_A}*{CANARY_B}}}}}", ["jinja2", "twig", "nunjucks"]),
    (f"${{{CANARY_A}*{CANARY_B}}}", ["freemarker", "velocity", "mako", "pebble"]),
    (f"<%= {CANARY_A}*{CANARY_B} %>", ["erb", "ejs"]),
    (f"#{{{CANARY_A}*{CANARY_B}}}", ["ruby", "jade/pug"]),
    (f"${{{{{CANARY_A}*{CANARY_B}}}}}", ["spring-el"]),
]


@dataclass
class ProbeResult:
    param: str
    payload: str
    engines: list[str]
    evidence: str


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def _inject(url: str, param: str, value: str) -> str:
    p = urlparse(url)
    q = parse_qsl(p.query, keep_blank_values=True)
    replaced = False
    nq = []
    for k, v in q:
        if k == param and not replaced:
            nq.append((k, value))
            replaced = True
        else:
            nq.append((k, v))
    if not replaced:
        nq.append((param, value))
    return urlunparse(p._replace(query=urlencode(nq, doseq=True)))


def probe_ssti(url: str, params: list[str] | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    parsed = urlparse(url)
    qs_params = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = params or qs_params or ["q", "id", "name", "search", "template"]
    test_params = list(dict.fromkeys(test_params))[:8]

    baseline_resp = fetch(url, timeout=10, allow_redirects=True)
    baseline = getattr(baseline_resp, "text", "") or ""

    findings: list[dict[str, Any]] = []
    tested = 0
    for param in test_params:
        for payload, engines in PAYLOADS:
            tested += 1
            probe_url = _inject(url, param, payload)
            try:
                r = fetch(probe_url, timeout=10, allow_redirects=True)
                body = getattr(r, "text", "") or ""
            except Exception:
                continue
            # positive: canary result appears and was not in baseline and payload itself not echoed as plain evaluated in baseline
            if CANARY_RESULT in body and CANARY_RESULT not in baseline and payload not in body.replace(CANARY_RESULT, ""):
                findings.append({
                    "param": param,
                    "payload": payload,
                    "engines_hint": engines,
                    "severity": "high",
                    "evidence": f"Evaluated canary {CANARY_RESULT} observed in response",
                    "url": probe_url,
                })
                break
    return {
        "target": url,
        "tested_params": test_params,
        "tests": tested,
        "findings": findings,
        "count": len(findings),
        "vulnerable": bool(findings),
    }


class SSTIProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="ssti_probe",
            description="Safe SSTI detection using non-destructive math canaries",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        params = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--params=")), None)
        res = probe_ssti(target, params=params)
        score = 100 if res["vulnerable"] else 0
        return ToolResult(score=score, flags=["ssti_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SSTIProbe().main()
