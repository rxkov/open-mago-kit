#!/usr/bin/env python3
"""paste-hunter.py — Pastebin/Gist credential monitor.

Scans paste services for credential-looking content tied to a target domain.
DRY-RUN by default: prints the queries it would run. Stdlib only.
"""

from __future__ import annotations

import argparse
import json
from typing import Any

TOOL = "paste-hunter"
TECHNIQUE = "T1552"
TACTIC = "Credential Access"


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="paste-hunter.py", description="Pastebin/Gist credential monitor"
    )
    p.add_argument("--target", required=True, help="target domain to hunt pastes for")
    p.add_argument(
        "--services",
        default="pastebin.com,gist.github.com",
        help="comma-separated paste services",
    )
    p.add_argument("--go", action="store_true", help="mark as ready to execute")
    p.add_argument("--json", action="store_true", help="emit JSON")
    return p.parse_args(argv)


def queries_for(target: str, services: str) -> list[str]:
    svcs = [s.strip() for s in services.split(",") if s.strip()]
    out: list[str] = []
    for s in svcs:
        out.append(f'site:{s} "{target}" password')
        out.append(f'site:{s} "{target}" "BEGIN RSA PRIVATE KEY"')
        out.append(f'site:{s} "{target}" AWS_ACCESS_KEY_ID')
    return out


def execute(target: str, services: str, go: bool) -> dict[str, Any]:
    qs = queries_for(target, services)
    result: dict[str, Any] = {
        "tool": TOOL,
        "target": target,
        "services": services,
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
    result = execute(args.target, args.services, args.go)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        for q in result["queries"]:
            print(q)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
