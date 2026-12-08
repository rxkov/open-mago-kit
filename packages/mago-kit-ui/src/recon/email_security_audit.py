"""Consolidated email/DNS security posture audit (DNSRecon/theHarvester-adjacent).

Orchestrates existing native checks: SPF, DMARC, DKIM, MTA-STS, CAA, DNSSEC.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

ResolverFn = Callable[[str, str, float], Any]


def audit_email_security(domain: str, resolver: ResolverFn | None = None, timeout: float = 8.0) -> dict[str, Any]:
    from recon.caa_check import check_caa
    from recon.dkim_check import check_dkim
    from recon.dnssec_check import check_dnssec
    from recon.mta_sts_check import check_mta_sts
    from recon.spf_dmarc_check import check_spf_dmarc

    domain = domain.strip().lower().rstrip(".")
    checks = {
        "spf_dmarc": check_spf_dmarc(domain, resolver=resolver, timeout=timeout),
        "dkim": check_dkim(domain, resolver=resolver, timeout=timeout),
        "mta_sts": check_mta_sts(domain, resolver=resolver, timeout=timeout),
        "caa": check_caa(domain, resolver=resolver, timeout=timeout),
        "dnssec": check_dnssec(domain, resolver=resolver, timeout=timeout),
    }
    findings: list[dict[str, Any]] = []
    for name, res in checks.items():
        for f in res.get("findings", []):
            item = dict(f)
            item["check"] = name
            findings.append(item)

    sev_rank = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
    findings.sort(key=lambda x: sev_rank.get(str(x.get("severity", "info")).lower(), 9))
    score = 100
    for f in findings:
        sev = str(f.get("severity", "info")).lower()
        score -= {"critical": 30, "high": 20, "medium": 10, "low": 5, "info": 0}.get(sev, 0)
    score = max(0, min(100, score))

    return {
        "domain": domain,
        "checks": checks,
        "findings": findings,
        "finding_count": len(findings),
        "score": score,
        "summary": {
            "has_spf": bool(checks["spf_dmarc"].get("spf")),
            "has_dmarc": bool(checks["spf_dmarc"].get("dmarc")),
            "has_dkim": bool(checks["dkim"].get("found")),
            "has_mta_sts": bool(checks["mta_sts"].get("has_mta_sts")),
            "has_caa": bool(checks["caa"].get("has_caa")),
            "has_dnssec": bool(checks["dnssec"].get("has_dnssec")),
        },
    }


class EmailSecurityAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="email_security_audit",
            description="Consolidated email/DNS security posture audit (SPF/DMARC/DKIM/MTA-STS/CAA/DNSSEC)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = audit_email_security(target)
        return ToolResult(score=res["score"], flags=["email_security_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    EmailSecurityAudit().main()
