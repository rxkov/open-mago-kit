#!/usr/bin/env python3
"""asn-pivot.py — company -> BGP -> netblocks.

Maps an organization to its ASN and announced netblocks via WHOIS (Team
Cymru / IRR style) and DNS. DRY-RUN by default: prints the queries.
Stdlib only.
"""

from __future__ import annotations

import argparse
import json
from typing import Any

TOOL = "asn-pivot"
TECHNIQUE = "T1590"
TACTIC = "Reconnaissance"


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="asn-pivot.py", description="company -> BGP -> netblocks pivot"
    )
    p.add_argument("--target", required=True, help="organization or domain name")
    p.add_argument("--source", default="whois", help="data source (whois|cymru|irr)")
    p.add_argument("--go", action="store_true", help="mark as ready to execute")
    p.add_argument("--json", action="store_true", help="emit JSON")
    return p.parse_args(argv)


def queries_for(target: str, source: str) -> list[str]:
    if source == "cymru":
        return [f"whois -h whois.cymru.com ' -v {target}'"]
    if source == "irr":
        return [f"whois -h whois.radb.net '!g{target}'"]
    return [
        f"whois {target}",
        f"dig +short {target} ANY",
        f"whois -h whois.radb.net -- '-i org -T route {target}'",
    ]


def execute(target: str, source: str, go: bool) -> dict[str, Any]:
    qs = queries_for(target, source)
    result: dict[str, Any] = {
        "tool": TOOL,
        "target": target,
        "source": source,
        "go": go,
        "queries": qs,
        "technique": TECHNIQUE,
        "tactic": TACTIC,
    }
    if not go:
        result["note"] = "dry-run: queries printed, not executed"
        return result
    return result


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    result = execute(args.target, args.source, args.go)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        for q in result["queries"]:
            print(q)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
