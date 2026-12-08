#!/usr/bin/env python3
"""Subdomain enumeration via crt.sh and optional amass.

Queries crt.sh certificate transparency logs and (optionally) the amass binary
for subdomains, then attempts DNS resolution to confirm live hosts.
Emits JSON lines.
"""

from __future__ import annotations

import argparse
import json
import socket
from typing import Any
from urllib.parse import urlencode

from core.http.client import fetch_json_detailed
from core.process import ProcessError, find_binary, run_process

CRTSH = "https://crt.sh"


def _crt_sh(domain: str) -> list[dict[str, Any]]:
    query = urlencode({"q": f"%.{domain}", "output": "json"})
    data = fetch_json_detailed(
        f"{CRTSH}/?{query}", timeout=30, headers={"Accept": "application/json"}
    )
    return data if isinstance(data, list) else []


def _resolve(host: str) -> str | None:
    try:
        return socket.gethostbyname(host)
    except OSError:
        return None


def _amass(domain: str) -> list[str]:
    binary = find_binary("amass")
    if not binary:
        return []
    try:
        result = run_process(
            [binary, "enum", "-passive", "-d", domain, "-json"], timeout=120
        )
    except ProcessError:
        return []
    subs: set[str] = set()
    for line in result.stdout.splitlines():
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            continue
        name = obj.get("name")
        if name:
            subs.add(name)
    return sorted(subs)


def cmd_enum(domain: str, resolve: bool, use_amass: bool) -> None:
    found: set[str] = set()

    for entry in _crt_sh(domain):
        name = (entry.get("name_value") or "").strip().lower()
        for candidate in name.split("\n"):
            host = candidate.strip().lstrip("*.")
            if host and host.endswith("." + domain) and host != domain:
                found.add(host)

    if use_amass:
        for host in _amass(domain):
            if host.endswith("." + domain):
                found.add(host)

    for sub in sorted(found):
        ip = _resolve(sub) if resolve else None
        print(json.dumps({"subdomain": sub, "ip": ip}, default=str))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="subdomain-enum.py", description="Subdomain enumeration (crt.sh + amass)"
    )
    parser.add_argument("domain", help="target domain")
    parser.add_argument("--resolve", action="store_true", help="DNS-resolve each subdomain")
    parser.add_argument("--amass", action="store_true", help="also run amass if installed")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    cmd_enum(args.domain, args.resolve, args.amass)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
