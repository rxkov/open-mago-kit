"""HTTP request smuggling indicator probe (Smuggler-inspired, conservative).

This is a *safe diagnostic* check: it compares baseline response to a request
carrying both Content-Length and Transfer-Encoding headers. It does NOT attempt
desynchronization or payload smuggling; it only flags ambiguous acceptance.
Active mode only.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _default_fetch(url: str, method: str = "GET", headers: dict[str, str] | None = None, data: Any = None, timeout: int = 10):
    # Use request() with raise_for_status=False to preserve raw status/headers/body.
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request(
        method, url, headers=headers or {}, data=data, allow_redirects=False, raise_for_status=False
    )


def probe_smuggling(url: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    findings: list[dict[str, Any]] = []
    try:
        base = fetch(url, method="GET", headers={"User-Agent": "mago-kit/0.1"}, timeout=10)
        base_status = int(getattr(base, "status_code", 0) or 0)
    except Exception as e:
        return {"target": url, "error": str(e), "findings": [], "count": 0}

    # Conservative probe: send both CL and TE with harmless body. Many servers reject with 400.
    # Acceptance (200/2xx) or unusual behavior may indicate ambiguous parsing.
    probes = [
        {"name": "CL_TE_both", "headers": {"Content-Length": "1", "Transfer-Encoding": "chunked", "User-Agent": "mago-kit/0.1"}, "data": "Z"},
        {"name": "TE_CL_both", "headers": {"Transfer-Encoding": "chunked", "Content-Length": "6", "User-Agent": "mago-kit/0.1"}, "data": "0\r\n\r\n"},
    ]
    results = []
    for p in probes:
        try:
            r = fetch(url, method="POST", headers=p["headers"], data=p["data"], timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            body = (getattr(r, "text", "") or "")[:200].lower()
            results.append({"probe": p["name"], "status": status})
            # If server accepts ambiguous request without clear 400/501, flag as potential
            if status and status not in {400, 501, 403, 404, 405, 408, 413, 500}:
                findings.append({
                    "severity": "medium",
                    "title": "Ambiguous CL/TE request accepted",
                    "detail": f"Probe {p['name']} returned status {status} (baseline {base_status}); server may have ambiguous TE/CL parsing.",
                    "probe": p["name"],
                    "status": status,
                })
            elif "bad request" not in body and status == 400:
                pass
        except Exception as e:
            results.append({"probe": p["name"], "error": str(e)})
    return {"target": url, "baseline_status": base_status, "probes": results, "findings": findings, "count": len(findings)}


class SmugglingProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="smuggling_probe",
            description="Conservative HTTP request smuggling ambiguity indicator (safe diagnostic, authorized scope required)",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_smuggling(target)
        score = 100 if res["findings"] else 0
        return ToolResult(score=score, flags=["smuggling_probe"], data=res, report={"findings": res["findings"]})



if __name__ == "__main__":  # pragma: no cover
    SmugglingProbe().main()
