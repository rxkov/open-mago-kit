#!/usr/bin/env python3
"""whois_history.py — WHOIS history and registrant change detection.
Usage: python3 whois_history.py <domain>
"""

import json
import sys

from recon.whois.whois_history_core import SECURITYTRAILS_KEY, run_whois_history


def main():
    if len(sys.argv) < 2:
        print("Usage: whois_history.py <domain>")
        sys.exit(1)

    domain = sys.argv[1]
    if domain.startswith("http"):
        domain = domain.split("/")[2]

    print("[*[*] WHOIS History")
    print(f"[*] Target: {domain}")
    if not SECURITYTRAILS_KEY:
        print("[!] SECURITYTRAILS_API_KEY not set — historical data unavailable")
    print()

    result = run_whois_history(domain)

    print(f"{'=' * 60}")
    print("WHOIS HISTORY RESULTS")
    print(f"{'=' * 60}")
    print(f"Registrant:  {result['current_registrant'] or '(redacted/unknown)'}")
    print(f"Registrar:   {result['current_registrar'] or '—'}")
    print(f"Created:     {result['created'] or '—'}")
    print(f"Updated:     {result['updated'] or '—'}")
    print(f"Expires:     {result['expires'] or '—'}")
    print(f"Risk level:  {result['risk_level']}")
    print()

    if result["nameservers"]:
        print("[+] NAMESERVERS:")
        for ns in result["nameservers"]:
            print(f"  {ns}")

    if result["historical_changes"]:
        print(f"\n[!] CHANGES DETECTED ({len(result['historical_changes'])}):")
        for ch in result["historical_changes"]:
            print(f"  [{ch['type']}] {ch['description']}")
            if "from" in ch:
                print(f"    From: {ch['from']}")
                print(f"    To:   {ch['to']}")
            if "added" in ch:
                for ns in ch["added"]:
                    print(f"    + {ns}")
            if "removed" in ch:
                for ns in ch["removed"]:
                    print(f"    - {ns}")
    elif result["securitytrails_available"]:
        print("[+] No historical changes detected.")
    else:
        print("[*] No historical comparison available (SecurityTrails key required).")

    print(f"\nRESULT_JSON: {json.dumps(result)}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
