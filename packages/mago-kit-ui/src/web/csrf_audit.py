"""CSRF token presence audit in HTML forms (web security hardening, passive)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from web.form_extract import extract_forms

CSRF_NAMES = {"csrf", "csrf_token", "csrftoken", "_csrf", "authenticity_token", "__requestverificationtoken", "anticsrf", "_token", "xsrf-token", "x-csrf-token"}


def audit_csrf(target: str, fetch: Callable[..., Any] | None = None) -> dict[str, Any]:
    res = extract_forms(target, fetch=fetch)
    findings = []
    for i, form in enumerate(res.get("forms", [])):
        method = str(form.get("method", "GET")).upper()
        if method not in {"POST", "PUT", "PATCH", "DELETE"}:
            continue
        inputs = form.get("inputs", [])
        names = {str(inp.get("name") or "").lower() for inp in inputs}
        has_csrf = bool(names & CSRF_NAMES) or any("csrf" in n or "token" in n for n in names)
        if not has_csrf:
            findings.append({
                "severity": "medium",
                "title": "State-changing form without apparent CSRF token",
                "form_index": i,
                "action": form.get("action"),
                "method": method,
                "input_names": [inp.get("name") for inp in inputs if inp.get("name")],
            })
    return {"target": res.get("source", target), "forms": res.get("count", 0), "findings": findings, "count": len(findings)}


class CSRFAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="csrf_audit", description="Audit HTML forms for missing CSRF tokens (passive heuristic)", input_types=["url", "file", "html"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_csrf(target)
        return ToolResult(score=max(0, 100 - res["count"] * 20), flags=["csrf_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CSRFAudit().main()
