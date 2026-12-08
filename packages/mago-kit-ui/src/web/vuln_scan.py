"""Native, non-destructive web vulnerability checks.

These checks send benign probes and look for indicators. They are not exploit payloads.
"""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlparse

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _url_host(value: str) -> str:
    try:
        return (urlparse(value).hostname or "").lower()
    except ValueError:
        return ""

SQL_ERRORS = [
    "sql syntax", "mysql", "syntax error", "unclosed quotation", "sqlite", "postgresql",
    "ora-", "odbc", "sqlstate", "you have an error in your sql",
]
TRAVERSAL_MARKERS = ["root:x:0:0:", "[extensions]", "boot loader"]
XSS_MARKER = "mago_xss_7f3c"


@dataclass
class ProbeResponse:
    text: str = ""
    status_code: int = 0
    headers: dict[str, str] | None = None
    url: str = ""


def _default_fetch(url: str, params: dict[str, str] | None = None, allow_redirects: bool = True, timeout: int = 10):
    from urllib.parse import urlencode

    full_url = url
    if params:
        sep = '&' if '?' in url else '?'
        full_url = url + sep + urlencode(params)
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', full_url, allow_redirects=allow_redirects)


def _call_fetch(fetch: FetchFn, url: str, *, params: dict[str, str] | None = None, allow_redirects: bool = True):
    try:
        return fetch(url, params=params, allow_redirects=allow_redirects)
    except TypeError:
        try:
            return fetch(url, params=params)
        except TypeError:
            return fetch(url)


def _resp_fields(resp: Any) -> ProbeResponse:
    headers = getattr(resp, "headers", {}) or {}
    return ProbeResponse(
        text=getattr(resp, "text", "") or "",
        status_code=int(getattr(resp, "status_code", 0) or 0),
        headers={str(k): str(v) for k, v in headers.items()},
        url=str(getattr(resp, "url", "") or ""),
    )


def scan_reflected_xss(url: str, fetch: FetchFn | None = None, param: str = "q", payload: str | None = None) -> list[dict[str, Any]]:
    fetch = fetch or _default_fetch
    marker = payload or f"<s>{XSS_MARKER}</s>"
    resp = _resp_fields(_call_fetch(fetch, url, params={param: marker}, allow_redirects=True))
    if marker in resp.text:
        return [{"type": "xss_reflected", "param": param, "evidence": "payload reflected in response", "severity": "medium", "url": url}]
    return []


def scan_error_sqli(url: str, fetch: FetchFn | None = None, param: str = "id") -> list[dict[str, Any]]:
    fetch = fetch or _default_fetch
    probes = ["'", "\"", "1'"]
    findings = []
    for p in probes:
        resp = _resp_fields(_call_fetch(fetch, url, params={param: p}, allow_redirects=True))
        body = resp.text.lower()
        if any(err in body for err in SQL_ERRORS):
            findings.append({"type": "sqli_error", "param": param, "payload": p, "evidence": "database error signature", "severity": "high", "url": url})
            break
    return findings


def scan_open_redirect(url: str, fetch: FetchFn | None = None, param: str = "next") -> list[dict[str, Any]]:
    fetch = fetch or _default_fetch
    canary_host = "example.invalid"
    target = f"https://{canary_host}/redirect-check"
    resp = _resp_fields(_call_fetch(fetch, url, params={param: target}, allow_redirects=False))
    headers = {str(k).lower(): str(v) for k, v in (resp.headers or {}).items()}
    loc = headers.get("location", "")
    # Only a redirect whose *host* is the canary is an open redirect. A canary
    # value merely echoed in the query string of a same-host redirect (e.g. an
    # HTTP->HTTPS or canonical-host redirect) is not.
    if resp.status_code in (301, 302, 303, 307, 308) and _url_host(loc) == canary_host:
        return [{"type": "open_redirect", "param": param, "evidence": f"redirects to {loc}", "severity": "medium", "url": url}]
    if _url_host(resp.url) == canary_host:
        return [{"type": "open_redirect", "param": param, "evidence": f"final url {resp.url}", "severity": "medium", "url": url}]
    return []


def scan_path_traversal(url: str, fetch: FetchFn | None = None, param: str = "file") -> list[dict[str, Any]]:
    fetch = fetch or _default_fetch
    probes = ["../../../../etc/passwd", "..\\..\\..\\..\\windows\\win.ini"]
    for p in probes:
        resp = _resp_fields(_call_fetch(fetch, url, params={param: p}, allow_redirects=True))
        body = resp.text.lower()
        if any(m.lower() in body for m in TRAVERSAL_MARKERS):
            return [{"type": "path_traversal", "param": param, "payload": p, "evidence": "sensitive file marker", "severity": "high", "url": url}]
    return []


def scan_all(url: str, fetch: FetchFn | None = None, params: dict[str, str] | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    params = params or {"q": "test", "id": "1", "next": "/", "file": "index"}
    findings: list[dict[str, Any]] = []
    for p in params:
        findings.extend(scan_reflected_xss(url, fetch=fetch, param=p))
        findings.extend(scan_error_sqli(url, fetch=fetch, param=p))
        findings.extend(scan_open_redirect(url, fetch=fetch, param=p))
        findings.extend(scan_path_traversal(url, fetch=fetch, param=p))
    # dedupe by type+param+payload
    seen = set()
    uniq = []
    for f in findings:
        k = (f.get("type"), f.get("param"), f.get("payload", ""), f.get("evidence"))
        if k in seen:
            continue
        seen.add(k)
        uniq.append(f)
    return {"target": url, "findings": uniq, "count": len(uniq)}


class WebVulnScan(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="web_vuln_scan",
            description="Non-destructive web vuln indicators: reflected XSS, error SQLi, open redirect, path traversal",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=30,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        param = next((f.split("=", 1)[1] for f in flags if f.startswith("--param=")), None)
        if param:
            findings = []
            findings += scan_reflected_xss(target, param=param)
            findings += scan_error_sqli(target, param=param)
            findings += scan_open_redirect(target, param=param)
            findings += scan_path_traversal(target, param=param)
            data = {"target": target, "param": param, "findings": findings, "count": len(findings)}
        else:
            data = scan_all(target)
        score = min(len(data["findings"]) * 20, 100)
        return ToolResult(score=score, flags=["web_vuln_scan"], data=data, report={"findings": data["findings"]})


if __name__ == "__main__":  # pragma: no cover
    WebVulnScan().main()
