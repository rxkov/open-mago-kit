#!/usr/bin/env python3
"""
rpki_validate.py — Validate RPKI status of an IP prefix via RIPE Stat.

Usage:
  python3 rpki_validate.py <ip_or_prefix>
  python3 rpki_validate.py 189.7.40.0/21
  python3 rpki_validate.py 189.7.40.1
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

_SRC = Path(__file__).resolve().parents[2]
if str(_SRC) not in sys.path:
    sys.path.insert(0, str(_SRC))

from core.http.client import fetch_json  # noqa: E402


def get_prefix_for_ip(ip: str) -> dict | None:
    """Get the announced prefix containing an IP."""
    url = f"https://stat.ripe.net/data/network-info/data.json?resource={ip}"
    try:
        data = fetch_json(url)
        if data and data.get("data"):
            return data["data"]
    except Exception:
        pass
    return None


def get_rpki_status(resource: str) -> dict | None:
    """Get RPKI validation status."""
    url = f"https://stat.ripe.net/data/rpki-validation/data.json?resource={resource}"
    try:
        data = fetch_json(url)
        if data and data.get("data"):
            return data["data"]
    except Exception:
        pass
    return None


def run_rpki_validate(target: str) -> dict:
    """Validate RPKI status of IP or prefix."""
    if "/" not in target:
        net_info = get_prefix_for_ip(target)
        if not net_info or not net_info.get("prefix"):
            return {"error": f"Could not find announced prefix for {target}"}
        prefix = net_info["prefix"]
        asn = net_info.get("asns", [None])[0]
    else:
        prefix = target
        asn = None

    rpki = get_rpki_status(prefix)
    if not rpki:
        return {"error": "Could not fetch RPKI status from RIPE Stat"}

    validating_roas = rpki.get("validating_roas", [])
    status = rpki.get("status", "unknown")

    if validating_roas:
        validity = "valid"
    elif status == "invalid":
        validity = "invalid"
    else:
        validity = "not_found"

    return {
        "input": target,
        "prefix": prefix,
        "origin_asn": asn,
        "rpki_status": status,
        "validity": validity,
        "validating_roas": validating_roas,
        "roa_count": len(validating_roas),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate RPKI status of IP prefix")
    parser.add_argument("target", help="IP address or CIDR prefix")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    data = run_rpki_validate(args.target)

    if args.json:
        print(json.dumps(data, indent=2))
    else:
        if "error" in data:
            print(f"Error: {data['error']}", file=sys.stderr)
            sys.exit(1)

        print(f"\n[ RPKI VALIDATE ] — {data['input']}")
        print(f"  Prefix: {data['prefix']}")
        if data.get("origin_asn"):
            print(f"  Origin AS: AS{data['origin_asn']}")
        print(f"  RPKI Status: {data['rpki_status']}")
        print(f"  Validity: {data['validity'].upper()}")
        print(f"  ROAs: {data['roa_count']}")

        if data["validating_roas"]:
            print("\n  Validating ROAs:")
            for roa in data["validating_roas"][:5]:
                print(f"    {roa.get('prefix')} max:{roa.get('max_length')} origin:AS{roa.get('origin')}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
