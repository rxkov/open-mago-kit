"""MTA-STS DNS policy check (passive email security hygiene).

Checks for _mta-sts.<domain> TXT record indicating MTA-STS support.
DNSRecon/theHarvester-adjacent.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

ResolverFn = Callable[[str, str, float], Any]


def _default_resolve(name: str, rdtype: str = "TXT", timeout: float = 8.0):
    from core.dns import resolve
    return resolve(name, rdtype, timeout=timeout)


def check_mta_sts(domain: str, resolver: ResolverFn | None = None, timeout: float = 8.0) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    name = f"_mta-sts.{domain}"
    records: list[str] = []
    try:
        r = resolver(name, "TXT", timeout)
        raw = getattr(r, "records", None)
        if raw is None and isinstance(r, dict):
            raw = r.get("records", [])
        for rec in raw or []:
            val = rec.get("value", rec) if isinstance(rec, dict) else str(rec)
            records.append(str(val).strip('"'))
    except Exception as e:
        return {
            "domain": domain,
            "name": name,
            "has_mta_sts": False,
            "records": [],
            "count": 0,
            "error": str(e)[:200],
            "findings": [{"severity": "info", "title": "MTA-STS lookup error", "detail": str(e)[:200]}],
        }

    findings: list[dict[str, Any]] = []
    valid = [r for r in records if r.lower().startswith("v=stsv1")]
    if not records:
        findings.append({"severity": "low", "title": "Missing MTA-STS record", "detail": f"No TXT record at {name}; MTA-STS not advertised"})
    elif not valid:
        findings.append({"severity": "medium", "title": "Invalid MTA-STS record", "detail": f"TXT record(s) at {name} do not contain v=STSv1"})
    else:
        findings.append({"severity": "info", "title": "MTA-STS advertised", "detail": valid[0][:200]})
    return {
        "domain": domain,
        "name": name,
        "has_mta_sts": bool(valid),
        "records": records,
        "valid_records": valid,
        "count": len(records),
        "findings": findings,
    }


class MtaStsCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="mta_sts_check",
            description="Check MTA-STS DNS TXT record for email transport security policy (passive)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = check_mta_sts(target)
        score = 100 if res["has_mta_sts"] else 60
        return ToolResult(score=score, flags=["mta_sts_check"], data=res, report={"findings": res.get("findings", [])})


if __name__ == "__main__":  # pragma: no cover
    MtaStsCheck().main()
