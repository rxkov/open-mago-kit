"""Safe SQL injection error-based probe (sqlmap-inspired heuristics, native).

Bounded, active, non-destructive detection. Sends a small set of error-inducing
payloads and looks for DB error signatures. No data extraction/exploitation.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]

ERROR_SIGNS = [
    "you have an error in your sql syntax", "warning: mysql", "unclosed quotation mark",
    "quoted string not properly terminated", "pg_query()", "postgresql", "psycopg2",
    "sqlite3.operationalerror", "sqlite error", "ora-01756", "ora-00933", "oracle error",
    "microsoft ole db provider for sql server", "odbc sql server driver", "sqlserver",
    "syntax error at or near", "mysql_fetch", "mysqli_", "sql syntax", "pdoexception",
    "invalid query", "sql command not properly ended",
]

PAYLOADS = ["'", '"', "'\"", "1'", "1)", "1'--", "1 OR 1=1", "' OR '1'='1"]


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def _inject(url: str, param: str, value: str) -> str:
    p = urlparse(url)
    q = parse_qsl(p.query, keep_blank_values=True)
    nq = [(k, value if k == param else v) for k, v in q]
    if not any(k == param for k, _ in q):
        nq.append((param, value))
    return urlunparse(p._replace(query=urlencode(nq, doseq=True)))


def probe_sqli(url: str, params: list[str] | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    parsed = urlparse(url)
    qs_params = [k for k, _ in parse_qsl(parsed.query, keep_blank_values=True)]
    test_params = params or qs_params or ["id", "q", "search", "page", "cat", "item"]
    test_params = list(dict.fromkeys(test_params))[:6]

    try:
        base = fetch(url, timeout=10, allow_redirects=True)
        base_status = int(getattr(base, "status_code", 0) or 0)
        base_body = (getattr(base, "text", "") or "").lower()
    except Exception as e:
        return {"target": url, "error": str(e), "findings": [], "count": 0}

    findings: list[dict[str, Any]] = []
    tested = 0
    for param in test_params:
        param_hit = False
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
            if matched or (status >= 500 and base_status < 500):
                findings.append({
                    "param": param,
                    "payload": payload,
                    "type": "error_based",
                    "severity": "high" if matched else "medium",
                    "evidence": matched[:5] or [f"status={status} baseline={base_status}"],
                    "url": probe_url,
                })
                param_hit = True
                break
        if param_hit:
            continue
        # Boolean-based differential (sqlmap-inspired, bounded heuristic)
        base_val = dict(parse_qsl(parsed.query, keep_blank_values=True)).get(param, "1")
        true_payload = f"{base_val} AND 1=1"
        false_payload = f"{base_val} AND 1=2"
        try:
            r_true = fetch(_inject(url, param, true_payload), timeout=10, allow_redirects=True)
            r_false = fetch(_inject(url, param, false_payload), timeout=10, allow_redirects=True)
            tested += 2
            t_body = getattr(r_true, "text", "") or ""
            f_body = getattr(r_false, "text", "") or ""
            t_status = int(getattr(r_true, "status_code", 0) or 0)
            f_status = int(getattr(r_false, "status_code", 0) or 0)
            t_len, f_len, b_len = len(t_body), len(f_body), len(base_body)
            same_as_base = abs(t_len - b_len) <= max(20, b_len * 0.05) and t_status == base_status
            diff_from_false = abs(t_len - f_len) > max(30, b_len * 0.1) or t_status != f_status
            if same_as_base and diff_from_false:
                findings.append({
                    "param": param,
                    "payload": f"{true_payload} / {false_payload}",
                    "type": "boolean_diff",
                    "severity": "medium",
                    "evidence": [f"true_len={t_len}", f"false_len={f_len}", f"baseline_len={b_len}", f"status_true={t_status}", f"status_false={f_status}"],
                    "url": _inject(url, param, true_payload),
                })
        except Exception:
            pass
    return {"target": url, "tested_params": test_params, "tests": tested, "findings": findings, "count": len(findings)}


class SQLiProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="sqli_probe",
            description="Safe SQL injection error-based probe (sqlmap-inspired, bounded active)",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=20,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        params = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--params=")), None)
        res = probe_sqli(target, params=params)
        score = 100 if res["findings"] else 0
        return ToolResult(score=score, flags=["sqli_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SQLiProbe().main()
