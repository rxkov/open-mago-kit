#!/usr/bin/env python3
"""Leak scanner for local commits and current working tree.

Usage:
    python3 tools/commit_leak_scanner.py                    # Scan commits
    python3 tools/commit_leak_scanner.py --staged         # Scan staged files only
    python3 tools/commit_leak_scanner.py --uncommitted    # Scan uncommitted changes
    python3 tools/commit_leak_scanner.py --validate <key>    # Validate a found key
"""

import argparse
import base64
import sys

from core.http.client import HTTPClient
from defense.commit_leak_scanner_logic import (
    get_staged_files,
    get_uncommitted_files,
    scan_commit_history,
    scan_file,
)


def _validate_key(key, allow_network=False):
    if not allow_network:
        print("Network validation disabled. Re-run with --allow-network-validation to perform active checks.")
        return
    client = HTTPClient(timeout=10, retries=0)
    if key.startswith("sk_live_"):
        print(f"Testing Stripe key: {key[:15]}...")
        credentials = base64.b64encode(f"{key}:".encode()).decode()
        result = client.request_raw(
            "POST",
            "https://api.stripe.com/v1/charges",
            data={"amount": "0", "currency": "usd"},
            form=True,
            headers={"Authorization": f"Basic {credentials}"},
        )
        body = result.text[:200]
        if "api_key_expired" in body or "API密钥已过期" in body:
            print("EXPIRED")
        elif "Invalid API Keys provided" in body or "无效" in body:
            print("INVALID")
        else:
            print("Response received (redacted)")
    elif key.startswith("AKIA"):
        print("AWS key validation requires AWS CLI or IAM endpoint")
    elif key.startswith("sk-ant-"):
        print(f"Testing Anthropic key: {key[:15]}...")
        result = client.request_raw(
            "POST",
            "https://api.anthropic.com/v1/messages",
            data={
                "model": "claude-3-haiku-20240307",
                "max_tokens": 10,
                "messages": [{"role": "user", "content": "hi"}],
            },
            headers={
                "x-api-key": key,
                "anthropic-version": "2023-06-01",
            },
        )
        _ = result.text[:200]
        print("Response received (redacted)")


def main():
    parser = argparse.ArgumentParser(description="Local commit/worktree leak scanner")
    parser.add_argument("target", nargs="?", default=None, help="Ignored — scans local repo")
    parser.add_argument("--staged", action="store_true", help="Scan staged files")
    parser.add_argument("--uncommitted", action="store_true", help="Scan uncommitted files")
    parser.add_argument("--validate", help="Validate a suspected key with curl")
    parser.add_argument("--allow-network-validation", action="store_true", help="Allow active network validation (off by default)")
    parser.add_argument("--commits", type=int, default=50, help="Number of commits to scan")
    args = parser.parse_args()

    if args.validate:
        _validate_key(args.validate, allow_network=args.allow_network_validation)
        return

    all_findings = []

    if args.staged:
        files = get_staged_files()
        print(f"Scanning {len(files)} staged files...")
        for f in files:
            all_findings.extend(scan_file(f))

    if args.uncommitted:
        files = get_uncommitted_files()
        print(f"Scanning {len(files)} uncommitted files...")
        for f in files:
            all_findings.extend(scan_file(f))

    if not args.staged and not args.uncommitted:
        files = get_uncommitted_files()
        print(f"Scanning {len(files)} uncommitted files...")
        for f in files:
            all_findings.extend(scan_file(f))

        print("\nScanning commits...")
        commit_findings = scan_commit_history(args.commits)
        all_findings.extend(commit_findings)

    if not all_findings:
        print("\nNo secrets found!")
        sys.exit(0)

    print(f"\n=== FINDINGS: {len(all_findings)} ===")
    by_pattern = {}
    for f in all_findings:
        p = f["pattern"]
        if p not in by_pattern:
            by_pattern[p] = []
        by_pattern[p].append(f)

    for pattern, findings in by_pattern.items():
        print(f"\n[{pattern}] ({len(findings)} occurrences)")
        for f in findings[:3]:
            print(f"  {f.get('file', 'unknown')}: {f.get('value', '?')}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
