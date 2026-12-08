#!/usr/bin/env python3
"""
greynoise.py — Query GreyNoise for IP reputation and scanner detection.

Usage:
  python3 greynoise.py 8.8.8.8
  python3 greynoise.py 1.2.3.4 --api-key XXXX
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

GREYNOISE_COMMUNITY_URL = "https://api.greynoise.io/v3/community/"
GREYNOISE_API_URL = "https://api.greynoise.io/v2/noise/context/"


def query_greynoise(ip: str, api_key: str | None = None) -> dict:
    """Query GreyNoise for IP information."""
    cached = cache_get("greynoise", ip)
    if cached:
        return cached

    if api_key:
        url = f"{GREYNOISE_API_URL}{ip}"
        data = fetch_json(url, headers={"key": api_key})
    else:
        url = f"{GREYNOISE_COMMUNITY_URL}{ip}"
        data = fetch_json(url)

    if data:
        cache_set("greynoise", ip, data, "reputation")

    return data


def run_greynoise(target: str, api_key: str | None = None) -> dict:
    """Get GreyNoise reputation for IP."""
    api_key = api_key or os.environ.get("GREYNOISE_API_KEY")

    data = query_greynoise(target, api_key)

    if not data:
        return {"error": "No data from GreyNoise", "ip": target}

    if "error" in data:
        return {"error": data.get("message", "Unknown error"), "ip": target}

    classification = data.get("classification", data.get("noise", "unknown"))
    is_malicious = classification in ("malicious", True)
    is_scanner = data.get("riot", False) is False and data.get("noise", False)

    return {
        "ip": target,
        "classification": classification,
        "noise": data.get("noise", False),
        "riot": data.get("riot", False),
        "is_malicious": is_malicious,
        "is_scanner": is_scanner,
        "name": data.get("name"),
        "link": data.get("link"),
        "last_seen": data.get("last_seen"),
        "message": data.get("message"),
        "severity": "HIGH" if is_malicious else "INFO",
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="GreyNoise IP lookup")
    parser.add_argument("ip", help="IP address to query")
    parser.add_argument("--api-key", help="GreyNoise API key")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    data = run_greynoise(args.ip, args.api_key)

    if args.json:
        print(json.dumps(data, indent=2))
    else:
        if "error" in data:
            print(f"Error: {data['error']}")
            sys.exit(1)

        print(f"\n[ GREYNOISE ] — {data['ip']}")
        print(f"  Classification: {data['classification']}")
        print(f"  Noise: {data['noise']}")
        print(f"  RIOT: {data['riot']}")

        if data.get("name"):
            print(f"  Name: {data['name']}")
        if data.get("last_seen"):
            print(f"  Last seen: {data['last_seen']}")
        if data.get("link"):
            print(f"  Link: {data['link']}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
