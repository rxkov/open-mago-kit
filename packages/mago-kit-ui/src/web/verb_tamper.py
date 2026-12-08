"""HTTP verb tampering probe (bounded active check).

Compares responses across methods to detect potential auth/access bypass via method override.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
METHODS = ["GET", "POST", "HEAD", "PUT", "PATCH", "DELETE", "OPTIONS"]


def _default_fetch(url: str, method: str = "GET", timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request(
        method, url, allow_redirects=False, raise_for_status=False
    )


def probe_verb_tamper(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    results = []
    for m in METHODS:
        try:
            r = fetch(url, method=m, timeout=10)
            results.append({
                "method": m,
                "status": int(getattr(r, "status_code", 0) or 0),
                "length": len(getattr(r, "content", None) or (getattr(r, "text", "") or "").encode()),
            })
        except Exception as e:
            results.append({"method": m, "status": 0, "error": str(e)[:120]})
    baseline = next((r for r in results if r["method"] == "GET"), None)
    findings = []
    if baseline:
        for r in results:
            if r["method"] == "GET" or r.get("status", 0) == 0:
                continue
            if baseline["status"] in {401, 403} and r["status"] in {200, 204}:
                findings.append({"severity": "high", "title": "Possible verb tamper bypass", "detail": f"GET={baseline['status']} but {r['method']}={r['status']}", "method": r["method"]})
    return {"target": url, "results": results, "findings": findings, "count": len(findings)}


class VerbTamper(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="verb_tamper", description="HTTP verb tampering probe (auth/access bypass heuristic)", input_types=["url"], category="web", mode="active", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        res = probe_verb_tamper(target)
        return ToolResult(score=100 if res["count"] else 0, flags=["verb_tamper"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    VerbTamper().main()
