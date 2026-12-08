"""SPF/DMARC DNS record check (DNSRecon/theHarvester-adjacent, passive)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

ResolverFn = Callable[[str, str, float], Any]


def _default_resolve(name: str, rdtype: str = "TXT", timeout: float = 8.0):
    from core.dns import resolve
    return resolve(name, rdtype, timeout=timeout)


def _txt_values(res: Any) -> list[str]:
    records = getattr(res, "records", None)
    if records is None and isinstance(res, dict):
        records = res.get("records", [])
    vals = []
    for rec in records or []:
        v = rec.get("value", rec) if isinstance(rec, dict) else rec
        vals.append(str(v).strip('"').strip())
    return vals


def check_spf_dmarc(domain: str, resolver: ResolverFn | None = None, timeout: float = 8.0) -> dict[str, Any]:
    resolver = resolver or _default_resolve
    domain = domain.strip().lower().rstrip(".")
    findings = []

    spf = ""
    try:
        for v in _txt_values(resolver(domain, "TXT", timeout)):
            if v.lower().startswith("v=spf1"):
                spf = v
                break
    except Exception:
        pass

    dmarc = ""
    try:
        for v in _txt_values(resolver(f"_dmarc.{domain}", "TXT", timeout)):
            if v.lower().startswith("v=dmarc1"):
                dmarc = v
                break
    except Exception:
        pass

    if not spf:
        findings.append({"severity": "medium", "title": "Missing SPF", "detail": "No v=spf1 TXT record found"})
    elif "+all" in spf.lower():
        findings.append({"severity": "high", "title": "SPF allows all senders", "detail": spf})
    elif "~all" in spf.lower():
        findings.append({"severity": "low", "title": "SPF softfail (~all)", "detail": spf})

    if not dmarc:
        findings.append({"severity": "medium", "title": "Missing DMARC", "detail": "No _dmarc TXT record found"})
    elif "p=none" in dmarc.lower():
        findings.append({"severity": "low", "title": "DMARC monitor-only (p=none)", "detail": dmarc})

    return {
        "domain": domain,
        "spf": spf,
        "dmarc": dmarc,
        "has_spf": bool(spf),
        "has_dmarc": bool(dmarc),
        "findings": findings,
        "count": len(findings),
    }


class SpfDmarcCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="spf_dmarc_check",
            description="Check SPF/DMARC DNS records and flag weak/missing policies (passive)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = check_spf_dmarc(target)
        return ToolResult(score=max(0, 100 - res["count"] * 20), flags=["spf_dmarc_check"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SpfDmarcCheck().main()
