"""MX record check for email domain deliverability signal (passive DNS)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

ResolverFn = Callable[[str, str, float], Any]


def _default_resolve(name: str, rdtype: str = "MX", timeout: float = 8.0):
    from core.dns import resolve
    return resolve(name, rdtype, timeout=timeout)


def check_mx(domain: str, resolver: ResolverFn | None = None, timeout: float = 8.0) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    if "@" in domain:
        domain = domain.rsplit("@", 1)[1]
    records = []
    try:
        r = resolver(domain, "MX", timeout)
        raw = getattr(r, "records", None)
        if raw is None and isinstance(r, dict):
            raw = r.get("records", [])
        for rec in raw or []:
            val = rec.get("value", rec) if isinstance(rec, dict) else str(rec)
            records.append(str(val))
    except Exception as e:
        return {"domain": domain, "has_mx": False, "records": [], "count": 0, "error": str(e)[:200], "findings": [{"severity": "info", "title": "MX lookup error", "detail": str(e)[:200]}]}

    findings = []
    if not records:
        findings.append({"severity": "low", "title": "No MX records", "detail": f"Domain {domain} has no MX records; email delivery may fail"})
    return {"domain": domain, "has_mx": bool(records), "records": records, "count": len(records), "findings": findings}


class MXCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="mx_check",
            description="Check MX records for a domain (email deliverability signal, passive DNS)",
            input_types=["domain", "email"],
            category="osint",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = check_mx(target)
        return ToolResult(score=100 if res["has_mx"] else 20, flags=["mx_check"], data=res, report={"findings": res.get("findings", [])})


if __name__ == "__main__":  # pragma: no cover
    MXCheck().main()
