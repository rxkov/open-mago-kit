#!/usr/bin/env python3
"""cloud_misconfig.py — CLI entry point for cloud storage misconfiguration scanner.

Usage: python3 cloud_misconfig.py <target>
"""

import argparse
import json

from cloud._core import scan


def main():
    parser = argparse.ArgumentParser(description="Cloud storage misconfiguration scanner")
    parser.add_argument("target", help="Company/project name to enumerate")
    args = parser.parse_args()

    result = scan(args.target)

    print(f"[*] Cloud Misconfiguration Scan — {result['target']}")
    print(f"[*] Buckets found: {result['buckets_found']} | Public: {result['public_buckets']}")
    print()

    if result["public_buckets"] > 0:
        print("[!] PUBLIC BUCKETS DETECTED:")
        for f in result["findings"]:
            if f.get("public"):
                print(f"  [CRITICAL] {f['provider']} — {f['url']}")
                print(f"             {f['note']}")

    if result["buckets_found"] > result["public_buckets"]:
        print("[+] OTHER FINDINGS:")
        for f in result["findings"]:
            if not f.get("public") and f["status"] not in (0, 404):
                print(f"  [{f['status']}] {f['provider']} — {f['url']}")

    print(f"\nRESULT_JSON: {json.dumps(result)}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
