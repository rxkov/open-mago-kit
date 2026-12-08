"""Alt-Svc/HTTP3 advertisement audit (passive)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def audit_alt_svc(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
    alt_svc = headers.get("alt-svc", "")
    protocols = []
    low = alt_svc.lower()
    if "h3" in low:
        protocols.append("h3")
    if "h2" in low:
        protocols.append("h2")
    return {"target": url, "status": int(getattr(r, "status_code", 0) or 0), "alt_svc": alt_svc, "advertised_protocols": protocols, "has_alt_svc": bool(alt_svc)}


class AltSvcAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="alt_svc_audit", description="Audit Alt-Svc header for HTTP/2/3 advertisement (passive)", input_types=["url"], category="web", mode="passive", credit_cost=3)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_alt_svc(target)
        return ToolResult(score=100 if res["has_alt_svc"] else 0, flags=["alt_svc_audit"], data=res, report={"findings": [res] if res["has_alt_svc"] else []})


if __name__ == "__main__":  # pragma: no cover
    AltSvcAudit().main()
