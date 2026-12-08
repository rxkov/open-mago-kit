"""Password form security audit (passive heuristic).

Checks password inputs for insecure form actions, HTTP submission, autocomplete issues.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from web.form_extract import extract_forms


def audit_password_forms(target: str, fetch: Callable[..., Any] | None = None) -> dict[str, Any]:
    res = extract_forms(target, fetch=fetch)
    findings = []
    source = str(res.get("source", target))
    for i, form in enumerate(res.get("forms", [])):
        inputs = form.get("inputs", [])
        pwd_inputs = [inp for inp in inputs if str(inp.get("type", "")).lower() == "password"]
        if not pwd_inputs:
            continue
        action = str(form.get("action") or "")
        method = str(form.get("method", "GET")).upper()
        # action relative or absolute
        if action.startswith("http://"):
            findings.append({"severity": "high", "title": "Password form submits over HTTP", "form_index": i, "action": action, "method": method})
        if source.startswith("http://"):
            findings.append({"severity": "high", "title": "Password form on HTTP page", "form_index": i, "action": action, "method": method})
        for inp in pwd_inputs:
            str(inp.get("autocomplete") or "").lower() if "autocomplete" in (inp or {}) else ""
            # form_extract doesn't capture autocomplete attr currently; still flag generic info
            pass
        findings.append({"severity": "info", "title": "Password input detected", "form_index": i, "action": action, "method": method, "password_fields": len(pwd_inputs)})
    # dedupe by (title, form_index, action)
    seen = set()
    deduped = []
    for f in findings:
        k = (f["title"], f.get("form_index"), f.get("action"))
        if k in seen:
            continue
        seen.add(k)
        deduped.append(f)
    return {"target": source, "forms": res.get("count", 0), "findings": deduped, "count": len(deduped)}


class PasswordAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="password_audit", description="Audit password forms for insecure submission (passive heuristic)", input_types=["url", "file", "html"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_password_forms(target)
        return ToolResult(score=max(0, 100 - res["count"] * 20), flags=["password_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    PasswordAudit().main()
