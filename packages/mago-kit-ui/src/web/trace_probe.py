"""HTTP TRACE method probe (bounded active, XST/trace exposure check)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('TRACE', url, allow_redirects=False)


def probe_trace(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    findings = []
    try:
        r = fetch(url, timeout=10)
        status = int(getattr(r, "status_code", 0) or 0)
        body = getattr(r, "text", "") or ""
        {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
        enabled = status == 200 and ("trace" in body.lower() or "TRACE" in getattr(r, "request", None).__dict__.get("method", "TRACE") or "user-agent" in body.lower())
        # simple heuristic: TRACE echoes request
        if status == 200 and ("user-agent: mago-kit" in body.lower() or body.strip().upper().startswith("TRACE")):
            enabled = True
        if enabled:
            findings.append({"severity": "medium", "title": "HTTP TRACE enabled", "detail": "Server echoes TRACE request; may enable XST in legacy browsers", "status": status})
        return {"target": url, "status": status, "trace_enabled": enabled, "body_preview": body[:200], "findings": findings, "count": len(findings)}
    except Exception as e:
        return {"target": url, "status": 0, "trace_enabled": False, "error": str(e)[:200], "findings": [], "count": 0}


class TraceProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="trace_probe",
            description="Probe HTTP TRACE method for XST/trace exposure (bounded active)",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_trace(target)
        return ToolResult(score=100 if res["trace_enabled"] else 0, flags=["trace_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    TraceProbe().main()
