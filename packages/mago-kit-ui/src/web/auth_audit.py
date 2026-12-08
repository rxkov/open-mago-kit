"""HTTP authentication surface audit (passive)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=False)


def audit_auth(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    status = int(getattr(r, "status_code", 0) or 0)
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
    www = headers.get("www-authenticate", "")
    scheme = www.split()[0].lower() if www else ""
    realm = ""
    if "realm=" in www.lower():
        # simple parse
        for part in www.split(","):
            if "realm=" in part.lower():
                realm = part.split("=", 1)[1].strip().strip('"')
                break
    findings = []
    if status == 401 and www:
        findings.append({"severity": "info", "title": "Authentication required", "detail": f"scheme={scheme} realm={realm}"})
        if scheme == "basic" and url.startswith("http://"):
            findings.append({"severity": "high", "title": "Basic auth over HTTP", "detail": "Credentials can be intercepted in cleartext"})
        if scheme == "basic":
            findings.append({"severity": "low", "title": "Basic authentication enabled", "detail": "Basic auth transmits credentials base64-encoded; prefer stronger schemes"})
    elif status == 401 and not www:
        findings.append({"severity": "info", "title": "401 without WWW-Authenticate", "detail": "Non-standard authentication response"})
    return {
        "target": url,
        "status": status,
        "www_authenticate": www,
        "scheme": scheme,
        "realm": realm,
        "findings": findings,
        "count": len(findings),
    }


class AuthAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="auth_audit",
            description="Audit HTTP authentication headers/schemes (passive)",
            input_types=["url"],
            category="web",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_auth(target)
        return ToolResult(score=max(0, 100 - res["count"] * 15), flags=["auth_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    AuthAudit().main()
