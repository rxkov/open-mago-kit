#!/usr/bin/env python3
"""supply_chain_audit.py — Supply chain audit for npm/PyPI packages.

Usage: python3 supply_chain_audit.py <target>
"""

import json
import sys

from web.typosquat.supply_chain_audit_core import audit


def main():
    if len(sys.argv) < 2:
        print("Usage: supply_chain_audit.py <domain|org>")
        sys.exit(1)

    target = sys.argv[1]
    print("[*] Supply Chain Audit")
    print(f"[*] Target: {target}")
    print()

    result = audit(target)

    print(f"{'=' * 60}")
    print("SUPPLY CHAIN AUDIT RESULTS")
    print(f"{'=' * 60}")
    print(f"Packages found: {result['packages_found']} ({result['npm_count']} npm, {result['pypi_count']} PyPI)")
    print(f"Vulnerable:     {result['vulnerable_count']}")
    print(f"Total CVEs:     {result['total_vulns']}")
    print(f"Name-similar:   {len(result['typosquats'])} (unverified)")
    print(f"Typosquats:     {len(result.get('typosquats_verified', []))} verified")
    print()

    if result["findings"]:
        print("[+] PACKAGES:")
        for f in result["findings"][:10]:
            vuln_label = f"  [{f['vuln_count']} CVEs]" if f["vuln_count"] else ""
            print(f"  {f['ecosystem']:6} {f['package']}@{f['version']}{vuln_label}")
            for v in f["vulns"][:2]:
                print(f"         {v['id']}: {v['summary'][:80]}")

    if result["typosquats"]:
        print(f"\n[?] NAME-SIMILAR — UNVERIFIED, not proof of typosquatting ({len(result['typosquats'])}):")
        for ts in result["typosquats"][:10]:
            print(f"  {ts['ecosystem']:6} {ts['name']}@{ts['version']}  {ts['registry_url']}")

    print(f"\nRESULT_JSON: {json.dumps(result)}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
