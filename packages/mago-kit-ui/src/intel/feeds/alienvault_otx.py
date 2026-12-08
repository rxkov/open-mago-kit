#!/usr/bin/env python3
"""
alienvault_otx.py — Query AlienVault OTX for threat intelligence.

Usage:
  python3 alienvault_otx.py 8.8.8.8 --type ip
  python3 alienvault_otx.py example.com --type domain
  python3 alienvault_otx.py abc123hash --type file
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

_SRC = Path(__file__).resolve().parents[2]
if str(_SRC) not in sys.path:
    sys.path.insert(0, str(_SRC))

from core.http.client import fetch_json  # noqa: E402
from core.intel_cache import cache_get, cache_set  # noqa: E402

OTX_BASE = "https://otx.alienvault.com/api/v1"


def query_otx(indicator: str, itype: str, api_key: str | None = None) -> dict:
    """Query OTX for indicator."""
    cache_key = f"{itype}:{indicator}"
    cached = cache_get("otx", cache_key)
    if cached:
        return cached

    endpoint_map = {
        "ip": f"/indicators/IPv4/{indicator}/general",
        "domain": f"/indicators/domain/{indicator}/general",
        "hostname": f"/indicators/hostname/{indicator}/general",
        "file": f"/indicators/file/{indicator}/general",
        "url": f"/indicators/url/{indicator}/general",
        "cve": f"/indicators/cve/{indicator}/general",
    }

    endpoint = endpoint_map.get(itype)
    if not endpoint:
        return {"error": f"Unknown indicator type: {itype}"}

    url = f"{OTX_BASE}{endpoint}"
    headers = {}
    if api_key:
        headers["X-OTX-API-KEY"] = api_key

    data = fetch_json(url, timeout=15)

    if data and "error" not in data:
        cache_set("otx", cache_key, data, "reputation")

    return data


def get_pulses(indicator: str, itype: str, api_key: str | None = None) -> list:
    """Get OTX pulses mentioning indicator."""
    endpoint_map = {
        "ip": f"/indicators/IPv4/{indicator}/general",
        "domain": f"/indicators/domain/{indicator}/general",
    }

    endpoint = endpoint_map.get(itype)
    if not endpoint:
        return []

    data = query_otx(indicator, itype, api_key)
    return data.get("pulse_info", {}).get("pulses", [])


def run_otx(target: str, itype: str = "ip", api_key: str | None = None) -> dict:
    """Query OTX for threat intelligence."""
    api_key = api_key or os.environ.get("OTX_API_KEY")

    data = query_otx(target, itype, api_key)

    if not data:
        return {"error": "No data from OTX", "indicator": target}

    if "error" in data:
        return {"error": data.get("detail", "Unknown error"), "indicator": target}

    pulse_info = data.get("pulse_info", {})
    pulses = pulse_info.get("pulses", [])

    malicious_count = sum(
        1 for p in pulses
        if any(t.get("slug") in ("malware", "apt", "ransomware", "phishing")
               for t in p.get("tags", []) if isinstance(t, dict))
    )

    return {
        "indicator": target,
        "type": itype,
        "pulse_count": pulse_info.get("count", 0),
        "pulses": [
            {
                "name": p.get("name"),
                "description": p.get("description", "")[:200],
                "created": p.get("created"),
                "tags": [t if isinstance(t, str) else t.get("name") for t in p.get("tags", [])[:5]],
                "adversary": p.get("adversary"),
            }
            for p in pulses[:10]
        ],
        "country": data.get("country_name"),
        "asn": data.get("asn"),
        "malicious_pulses": malicious_count,
        "severity": "HIGH" if malicious_count > 0 else "INFO",
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="AlienVault OTX lookup")
    parser.add_argument("indicator", help="Indicator to query")
    parser.add_argument("--type", "-t", default="ip",
                        choices=["ip", "domain", "hostname", "file", "url", "cve"],
                        help="Indicator type")
    parser.add_argument("--api-key", help="OTX API key")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    data = run_otx(args.indicator, args.type, args.api_key)

    if args.json:
        print(json.dumps(data, indent=2))
    else:
        if "error" in data:
            print(f"Error: {data['error']}")
            sys.exit(1)

        print(f"\n[ ALIENVAULT OTX ] — {data['indicator']} ({data['type']})")
        print(f"  Pulse count: {data['pulse_count']}")
        print(f"  Malicious pulses: {data['malicious_pulses']}")

        if data.get("country"):
            print(f"  Country: {data['country']}")
        if data.get("asn"):
            print(f"  ASN: {data['asn']}")

        if data.get("pulses"):
            print("\n  Recent pulses:")
            for p in data["pulses"][:5]:
                print(f"    - {p['name'][:60]}")
                if p.get("tags"):
                    print(f"      Tags: {', '.join(str(t) for t in p['tags'][:5])}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
