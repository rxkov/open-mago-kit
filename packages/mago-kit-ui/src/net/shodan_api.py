#!/usr/bin/env python3
"""Standalone Shodan API recon tool.

Queries Shodan for host information, domain info, and general search.
Requires SHODAN_API_KEY env var or --api-key. Emits JSON lines / pretty JSON.
"""

from __future__ import annotations

import argparse
import json
import os
import urllib.parse
from typing import Any

from core.http.client import HTTPClient

BASE = "https://api.shodan.io"


def _get(api_key: str, path: str, params: dict[str, str]) -> Any:
    query = urllib.parse.urlencode({**params, "key": api_key})
    url = f"{BASE}{path}?{query}"
    result = HTTPClient(timeout=30).request_raw(
        "GET", url, headers={"Accept": "application/json"}
    )
    if result.status_code == 0:
        raise SystemExit(f"shodan request failed: {result.error}")
    if result.status_code >= 400:
        raise SystemExit(f"shodan API error {result.status_code}: {result.text}")
    return json.loads(result.text)


def cmd_host(api_key: str, ip: str) -> None:
    data = _get(api_key, f"/shodan/host/{ip}", {})
    print(json.dumps(data, indent=2))


def cmd_domain(api_key: str, domain: str) -> None:
    data = _get(api_key, f"/shodan/domain/{domain}", {})
    print(json.dumps(data, indent=2))


def cmd_search(api_key: str, query: str, limit: int) -> None:
    data = _get(api_key, "/shodan/host/search", {"query": query, "limit": str(limit)})
    for match in data.get("matches", []):
        print(json.dumps(match, default=str))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="shodan-scan.py", description="Standalone Shodan recon tool"
    )
    parser.add_argument(
        "--api-key",
        default=os.environ.get("SHODAN_API_KEY"),
        help="Shodan API key (env SHODAN_API_KEY)",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_host = sub.add_parser("host", help="host lookup by IP")
    p_host.add_argument("ip")
    p_host.set_defaults(func=lambda a: cmd_host(a.api_key, a.ip))

    p_domain = sub.add_parser("domain", help="domain information")
    p_domain.add_argument("domain")
    p_domain.set_defaults(func=lambda a: cmd_domain(a.api_key, a.domain))

    p_search = sub.add_parser("search", help="general Shodan search")
    p_search.add_argument("query")
    p_search.add_argument("--limit", type=int, default=100)
    p_search.set_defaults(func=lambda a: cmd_search(a.api_key, a.query, a.limit))

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if not args.api_key:
        parser.error("Shodan API key required (--api-key or SHODAN_API_KEY)")
    args.func(args)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
