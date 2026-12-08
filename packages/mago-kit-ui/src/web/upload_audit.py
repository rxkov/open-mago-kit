"""Passive file upload surface audit (web security hygiene).

Detects forms with file inputs and flags missing CSRF/accept/method constraints.
"""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def audit_upload_forms(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    html = getattr(r, "text", "") or ""
    status = int(getattr(r, "status_code", 0) or 0)

    forms = re.split(r"(?i)<form\b", html)[1:]
    findings: list[dict[str, Any]] = []
    upload_forms: list[dict[str, Any]] = []

    for i, frag in enumerate(forms, 1):
        chunk = "<form " + frag.split("</form>")[0]
        if not re.search(r'(?i)<input[^>]+type=["\']file["\']', chunk):
            continue
        method_m = re.search(r'(?i)\bmethod=["\']([^"\']+)["\']', chunk)
        method = (method_m.group(1).upper() if method_m else "GET")
        enctype_m = re.search(r'(?i)\benctype=["\']([^"\']+)["\']', chunk)
        enctype = (enctype_m.group(1).lower() if enctype_m else "")
        has_csrf = bool(re.search(r'(?i)(csrf|authenticity_token|__requestverificationtoken|_token)', chunk))
        accept_vals = re.findall(r'(?i)<input[^>]+type=["\']file["\'][^>]*\baccept=["\']([^"\']+)["\']', chunk)
        action_m = re.search(r'(?i)\baction=["\']([^"\']*)["\']', chunk)
        action = action_m.group(1) if action_m else ""

        info = {
            "index": i,
            "method": method,
            "action": action,
            "enctype": enctype,
            "has_csrf_token_hint": has_csrf,
            "accept": accept_vals,
        }
        upload_forms.append(info)

        if method == "GET":
            findings.append({"severity": "medium", "title": "File upload form uses GET", "detail": f"Form {i} uses GET method", "form": i})
        if "multipart/form-data" not in enctype:
            findings.append({"severity": "low", "title": "Upload form missing multipart enctype", "detail": f"Form {i} enctype={enctype!r}", "form": i})
        if not has_csrf:
            findings.append({"severity": "medium", "title": "Upload form missing CSRF token hint", "detail": f"Form {i} has no obvious CSRF token field", "form": i})
        if not accept_vals:
            findings.append({"severity": "info", "title": "Upload form has no accept restriction", "detail": f"Form {i} file input has no accept attribute", "form": i})

    return {"target": url, "status": status, "upload_forms": upload_forms, "count": len(upload_forms), "findings": findings}


class UploadAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="upload_audit",
            description="Passive audit of file upload forms (CSRF/enctype/accept/method heuristics)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_upload_forms(target)
        return ToolResult(score=max(0, 100 - len(res["findings"]) * 10), flags=["upload_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    UploadAudit().main()
