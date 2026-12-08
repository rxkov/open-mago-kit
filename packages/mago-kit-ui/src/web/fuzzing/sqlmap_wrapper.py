#!/usr/bin/env python3
"""sqlmap-wrapper.py — Tor-aware SQLi scanner wrapper.

Wraps sqlmap with optional Tor proxying. DRY-RUN by default: prints the
sqlmap invocation. Does not ship sqlmap; requires it installed.
"""

from __future__ import annotations

import argparse
import json
import shutil
from typing import Any

TOOL_NAME = "sqlmap_wrapper"
TOOL = "sqlmap-wrapper"
TECHNIQUE = "T1190"
TACTIC = "Initial Access"


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="sqlmap-wrapper.py", description="Tor-aware SQLi scanner wrapper"
    )
    p.add_argument("--target", required=True, help="target URL to scan")
    p.add_argument("--tor", action="store_true", help="route through Tor proxy")
    p.add_argument("--level", type=int, default=1, help="sqlmap level (1-5)")
    p.add_argument("--risk", type=int, default=1, help="sqlmap risk (0-3)")
    p.add_argument("--go", action="store_true", help="mark as ready to execute")
    p.add_argument("--json", action="store_true", help="emit JSON")
    return p.parse_args(argv)


def command_for(target: str, tor: bool, level: int, risk: int) -> str:
    parts = ["sqlmap", "-u", f"'{target}'", f"--level={level}", f"--risk={risk}"]
    if tor:
        parts += ["--tor", "--tor-type=SOCKS5", "--tor-port=9050"]
    parts += ["--batch"]
    return " ".join(parts)


def execute(target: str, tor: bool, level: int, risk: int, go: bool) -> dict[str, Any]:
    cmd = command_for(target, tor, level, risk)
    result: dict[str, Any] = {
        "tool": TOOL,
        "target": target,
        "go": go,
        "command": cmd,
        "sqlmap_available": shutil.which("sqlmap") is not None,
        "technique": TECHNIQUE,
        "tactic": TACTIC,
    }
    if not go:
        result["note"] = "dry-run: command printed, not executed"
        return result
    return result


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    result = execute(args.target, args.tor, args.level, args.risk, args.go)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(result["command"])
        if not args.go:
            print("# dry-run: pass --go to run sqlmap")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
