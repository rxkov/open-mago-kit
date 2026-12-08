"""XXE entity expansion probe (safe canary, bounded active check).

Sends XML with a benign internal entity and looks for reflection of the canary.
Does not attempt external entity fetch; safe and bounded.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
CANARY = "XXE_CANARY_7749"
PAYLOAD = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE foo [
  <!ENTITY xxe "{CANARY}">
]>
<root>&xxe;</root>"""


def _default_fetch(url: str, method: str = "POST", data: str | None = None, headers: dict | None = None, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request(
        method, url, data=data, headers=headers or {}, allow_redirects=False, raise_for_status=False
    )


def probe_xxe(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    findings = []
    # Try POST with XML
    try:
        r = fetch(url, method="POST", data=PAYLOAD, headers={"Content-Type": "application/xml", "User-Agent": "mago-kit/0.1"}, timeout=10)
        body = (getattr(r, "text", "") or "")
        if CANARY in body:
            findings.append({"method": "POST", "content_type": "application/xml", "indicator": "entity_reflected", "severity": "high", "status": int(getattr(r, "status_code", 0) or 0)})
    except Exception:
        pass
    # Try POST with text/xml
    if not findings:
        try:
            r = fetch(url, method="POST", data=PAYLOAD, headers={"Content-Type": "text/xml", "User-Agent": "mago-kit/0.1"}, timeout=10)
            body = (getattr(r, "text", "") or "")
            if CANARY in body:
                findings.append({"method": "POST", "content_type": "text/xml", "indicator": "entity_reflected", "severity": "high", "status": int(getattr(r, "status_code", 0) or 0)})
        except Exception:
            pass
    return {"target": url, "findings": findings, "count": len(findings)}


class XXEProbe(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="xxe_probe", description="Safe XXE entity expansion probe (benign entity reflection)", input_types=["url"], category="web", mode="active", credit_cost=12)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_xxe(target)
        return ToolResult(score=100 if res["count"] else 0, flags=["xxe_probe"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    XXEProbe().main()
