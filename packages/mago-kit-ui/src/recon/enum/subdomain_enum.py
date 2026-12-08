#!/usr/bin/env python3
"""Subdomain Enumeration Toolkit
Usage:
    python subdomain_enum.py enum zonetransfer.me
    python subdomain_enum.py google --sources crt,shodan,dns
"""

import argparse
import sys

from core.opsec.opsec import pipeline_targets
from recon.enum.subdomain_enum_core import enumerate as core_enumerate
from recon.enum.subdomain_enum_core import export_json, print_results


def main():
    parser = argparse.ArgumentParser(description="Subdomain Enumeration Toolkit")
    parser.add_argument("target", nargs="?", default=None, help="Target domain")
    parser.add_argument("--sources", nargs="+", default=["crt"], help="Sources: crt, vt, shodan, dns")
    parser.add_argument("--brute", action="store_true", help="Enable DNS bruteforce")
    parser.add_argument("--wordlist", type=str, help="Wordlist file for bruteforce")
    parser.add_argument("--output", "-o", help="Output JSON file")

    args = parser.parse_args()

    targets = [args.target] if args.target else pipeline_targets(prefer="domains")
    if not targets:
        print("[!] no target provided and PIPELINE_LAST_OUTPUT yields no domains", file=sys.stderr)
        sys.exit(2)

    wordlist = None
    if args.wordlist:
        with open(args.wordlist) as f:
            wordlist = [line.strip() for line in f if line.strip()]

    for target in targets:
        results = core_enumerate(target, sources=args.sources, wordlist=wordlist, brute=args.brute)
        print_results(results)
        if args.output:
            export_json(results, args.output)


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
