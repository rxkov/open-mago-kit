#!/usr/bin/env python3
"""
dark_web_monitor.py — Dark web & breach monitoring for a target

Usage:
  python3 dark_web_monitor.py <email|domain|username>
  python3 dark_web_monitor.py target@example.com
"""

import argparse
import json

from osint.dark_web.dark_web_monitor_core import run_dark_web_monitor


def main():
    parser = argparse.ArgumentParser(description="Dark web & breach monitor")
    parser.add_argument("target", help="Email, domain, or username to investigate")
    args = parser.parse_args()

    target = args.target.strip()
    result = run_dark_web_monitor(target)

    print(f"\n[+] Total dark web mentions : {result['mentions_found']}")
    print(f"[+] Breach count (HIBP)     : {result['breach_count']}")
    if result["sources"]:
        print(f"[+] Source entries collected: {len(result['sources'])}")
    print(f"\nRESULT_JSON: {json.dumps(result)}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
