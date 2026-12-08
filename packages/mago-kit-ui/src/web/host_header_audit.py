"""Bounded active Host header reflection audit (cache-poisoning/password-reset precursor signal)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
CANARY = "evil-mago-kit.invalid"


def _default_fetch(url: str, headers: dict[str, str] | None = None, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, headers=headers or {"User-Agent": "mago-kit/0.1"}, allow_redirects=False)


def audit_host_header(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    findings = []
    checks = []
    for header_name in ("Host", "X-Forwarded-Host"):
        try:
            r = fetch(url, headers={"User-Agent": "mago-kit/0.1", header_name: CANARY}, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            body = (getattr(r, "text", "") or "")[:5000]
            resp_headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
            location = resp_headers.get("location", "")
            reflected_body = CANARY in body
            reflected_location = CANARY in location
            reflected = reflected_body or reflected_location
            checks.append({
                "header": header_name,
                "status": status,
                "reflected": reflected,
                "reflected_in": [x for x, ok in (("body", reflected_body), ("location", reflected_location)) if ok],
            })
            if reflected:
                findings.append({
                    "severity": "medium",
                    "title": f"Host header reflection via {header_name}",
                    "detail": f"Canary reflected in {', '.join([x for x, ok in (('body', reflected_body), ('location', reflected_location)) if ok])}",
                    "header": header_name,
                })
        except Exception as e:
            checks.append({"header": header_name, "error": str(e)[:200], "reflected": False})
    return {"target": url, "canary": CANARY, "checks": checks, "findings": findings, "count": len(findings)}


class HostHeaderAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="host_header_audit",
            description="Bounded active check for Host/X-Forwarded-Host reflection (passive signal only)",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = audit_host_header(target)
        return ToolResult(score=min(res["count"] * 40, 100), flags=["host_header_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    HostHeaderAudit().main()
