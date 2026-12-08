"""Rate limit header/status audit (bounded active check).

Sends a small number of requests and reports 429/rate-limit headers.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]
RL_HEADERS = ["retry-after", "x-ratelimit-limit", "x-ratelimit-remaining", "x-ratelimit-reset", "ratelimit-limit", "ratelimit-remaining", "ratelimit-reset"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def audit_rate_limit(target: str, fetch: FetchFn | None = None, count: int = 3) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    count = max(1, min(int(count), 10))
    observations = []
    saw_429 = False
    rl_headers_seen: dict[str, str] = {}
    for i in range(count):
        try:
            r = fetch(url, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
            found = {h: headers[h] for h in RL_HEADERS if h in headers}
            rl_headers_seen.update(found)
            if status == 429:
                saw_429 = True
            observations.append({"i": i + 1, "status": status, "rate_headers": found})
        except Exception as e:
            observations.append({"i": i + 1, "error": str(e)[:120]})
    findings = []
    if saw_429:
        findings.append({"severity": "info", "title": "Rate limiting observed (429)", "detail": "Received HTTP 429 during bounded probe"})
    if rl_headers_seen:
        findings.append({"severity": "info", "title": "Rate limit headers present", "detail": str(rl_headers_seen)})
    if not saw_429 and not rl_headers_seen:
        findings.append({"severity": "low", "title": "No rate limit signals observed", "detail": f"No 429 or rate-limit headers in {count} bounded requests"})
    return {"target": url, "requests": count, "observations": observations, "rate_headers": rl_headers_seen, "findings": findings, "count": len(findings)}


class RateLimitAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="rate_limit_audit", description="Bounded rate-limit header/status audit (max 10 requests)", input_types=["url"], category="web", mode="active", credit_cost=8)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        count = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--count=")), "3"))
        res = audit_rate_limit(target, count=count)
        return ToolResult(score=0, flags=["rate_limit_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    RateLimitAudit().main()
