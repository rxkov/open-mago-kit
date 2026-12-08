"""ETag header audit (inode leak / weak ETag heuristic)."""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
# Apache inode-mtime-size ETag often looks like "inode-size-mtime" in hex: "5f3a-...-..." or long hex segments
INODE_ETAG_RE = re.compile(r'^"?[0-9a-f]+(?:-[0-9a-f]+){1,2}"?$', re.I)


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def audit_etag(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    r = fetch(url, timeout=10)
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
    etag = headers.get("etag", "")
    findings = []
    if etag:
        if INODE_ETAG_RE.match(etag.strip()):
            findings.append({"severity": "low", "title": "Potential inode-leaking ETag", "detail": f"ETag format may expose inode/mtime/size: {etag}"})
        if etag.startswith("W/"):
            findings.append({"severity": "info", "title": "Weak ETag", "detail": f"Weak validator: {etag}"})
    return {"target": url, "etag": etag, "findings": findings, "count": len(findings)}


class ETagAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="etag_audit",
            description="Audit ETag header for inode leak / weak validator signals (passive)",
            input_types=["url"],
            category="web",
            mode="passive",
            credit_cost=3,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_etag(target)
        return ToolResult(score=max(0, 100 - res["count"] * 15), flags=["etag_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    ETagAudit().main()
