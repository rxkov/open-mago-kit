#!/usr/bin/env python3
"""dns_deep.py — Deep DNS record enumeration with security analysis.
Usage: python3 dns_deep.py <domain>
"""

from datetime import UTC, datetime

from core.contracts import ToolBase, ToolMeta, ToolResult
from recon.dns.dns_deep_core import (
    extract_spf,
    fetch_all,
)
from recon.dns.dns_deep_security import (
    assess_security,
    build_findings,
    build_result_data,
    score_from_issues,
)


class DnsDeepTool(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dns_deep",
            description="Deep DNS record enumeration with security analysis",
            input_types=["domain"],
            category="recon",
            estimated_duration=30,
            mode="passive",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        print(f"\n# DNS Deep Analysis — {target}")
        print(f"\n*Executado em: {datetime.now(UTC).strftime('%Y-%m-%d %H:%M:%S UTC')}*")

        records, dnssec, dmarc = fetch_all(target)
        self._print_records(records)

        spf = extract_spf(records["txt"])
        issues = assess_security(spf, dmarc, dnssec)
        self._print_security(spf, dmarc, dnssec, issues)

        record_count = sum(len(v) for v in records.values())
        result_data = build_result_data(target, records, spf, dmarc, dnssec, issues, record_count)
        findings = build_findings(issues)

        return ToolResult(
            score=score_from_issues(issues, record_count),
            flags=issues,
            data=result_data,
            report={
                "dns_records": {
                    "a": [r["value"] for r in records["a"]],
                    "aaaa": [r["value"] for r in records["aaaa"]],
                    "mx": [r["exchange"] for r in records["mx"]],
                    "ns": [r["value"] for r in records["ns"]],
                    "txt": [r["value"] for r in records["txt"]],
                    "caa": [r["value"] for r in records.get("caa", [])],
                    "cname": [r["value"] for r in records["cname"]],
                    "dnssec_enabled": dnssec,
                },
                "findings": findings,
            },
        )

    def _print_records(self, records):
        for key in ["a", "aaaa", "mx", "ns", "txt", "soa", "cname", "srv"]:
            labels = {"a": "A Records", "aaaa": "AAAA Records", "mx": "MX Records", "ns": "NS Records", "txt": "TXT Records", "soa": "SOA Records", "cname": "CNAME Records", "srv": "SRV Records"}
            print(f"\n## {labels.get(key, key.upper())}")
            if records[key]:
                for r in records[key]:
                    if key == "mx":
                        print(f"- {r['preference']} {r['exchange']} (TTL: {r['ttl']})")
                    elif key == "soa":
                        print(f"- {r['mname']} {r['rname']} (serial: {r['serial']}, refresh: {r['refresh']}s)")
                    elif key == "srv":
                        print(f"- {r['priority']} {r['weight']} {r['port']} {r['target']} (TTL: {r['ttl']})")
                    else:
                        print(f"- {r['value']} (TTL: {r['ttl']})")
            else:
                print("- no records found")

    def _print_security(self, spf, dmarc, dnssec, issues):
        print("\n## Security Analysis")
        print(f"- SPF: {spf if spf else 'not configured'}")
        print(f"- DMARC: {dmarc if dmarc else 'not configured'}")
        print(f"- DNSSEC: {'yes' if dnssec else 'no'}")
        if issues:
            print("\n### Issues Found")
            for issue in issues:
                print(f"- {issue}")


if __name__ == "__main__":  # pragma: no cover
    DnsDeepTool().main()  # pragma: no cover
