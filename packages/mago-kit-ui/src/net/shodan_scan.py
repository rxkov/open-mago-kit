"""
shodan_scan — Shodan OSINT Scanner (CLI).
"""

import argparse
import sys
from pathlib import Path

from net.shodan_logic import ShodanScanner


def main() -> None:
    parser = argparse.ArgumentParser(description="Shodan OSINT Scanner")
    subparsers = parser.add_subparsers(dest="command", required=True)

    scan_parser = subparsers.add_parser("scan", help="Scan IP or CIDR")
    scan_parser.add_argument("target", help="IP or CIDR range")
    scan_parser.add_argument("--tor", action="store_true", help="Route via Tor for OPSEC")
    scan_parser.add_argument("--output", "-o", type=Path, help="Output JSON file")

    search_parser = subparsers.add_parser("search", help="Search Shodan")
    search_parser.add_argument("query", help="Search query")
    search_parser.add_argument("--limit", "-n", type=int, default=100)
    search_parser.add_argument("--facets", help="Facet fields (e.g. country,org)")
    search_parser.add_argument("--output", "-o", type=Path, help="Output JSON file")

    vuln_parser = subparsers.add_parser("vuln", help="Search vulnerable hosts by CVE")
    vuln_parser.add_argument("cve", help="CVE ID (e.g. CVE-2021-44228)")
    vuln_parser.add_argument("--limit", "-n", type=int, default=100)
    vuln_parser.add_argument("--output", "-o", type=Path, help="Output JSON file")

    args = parser.parse_args()

    try:
        scanner = ShodanScanner()
    except ValueError as e:
        print(f"[!] {e}")
        sys.exit(1)

    if args.command == "scan":
        results = scanner.scan_cidr(args.target) if "/" in args.target else [scanner.scan_ip(args.target)]
        print(f"[*] {scanner.summary(results)}")
        if args.output:
            scanner.export_json(results, args.output)
    elif args.command == "search":
        results = scanner.search(args.query, limit=args.limit, facets=args.facets or "")
        print(f"[*] Found {len(results)} results")
        if args.output:
            scanner.export_json(results, args.output)
    elif args.command == "vuln":
        results = scanner.search_vulnerabilities(args.cve)
        print(f"[*] Found {len(results)} vulnerable hosts")
        if args.output:
            scanner.export_json(results, args.output)


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
