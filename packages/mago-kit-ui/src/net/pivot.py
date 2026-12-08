#!/usr/bin/env python3
"""SSH SOCKS proxy / Protocol Tunneling (T1572).

Prints the tunnel command. Pass --go to mark it as ready to run. Stdlib only.
"""

from __future__ import annotations

import argparse
import json
from typing import Any

TOOL = "pivot"
TECHNIQUE = "T1572"
TACTIC = "Command and Control"


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="pivot.py",
        description="SSH SOCKS proxy / protocol tunnel (dry-run by default)",
    )
    p.add_argument("--target", required=True, help="target host (jump host)")
    p.add_argument(
        "--listen-port",
        type=int,
        default=1080,
        help="local SOCKS listen port",
    )
    p.add_argument(
        "--remote",
        default="22",
        help="remote SSH port on the target",
    )
    p.add_argument(
        "--user",
        default="root",
        help="SSH user on the target",
    )
    p.add_argument(
        "--go",
        action="store_true",
        help="mark as ready to execute",
    )
    p.add_argument("--json", action="store_true", help="emit JSON instead of the raw command")
    return p.parse_args(argv)


def command_for(
    target: str, listen_port: int = 1080, remote: str = "22", user: str = "root"
) -> str:
    return f"ssh -o StrictHostKeyChecking=no -D {listen_port} -p {remote} {user}@{target} -N"


def execute(
    target: str,
    listen_port: int = 1080,
    remote: str = "22",
    user: str = "root",
    go: bool = False,
) -> dict[str, Any]:
    result: dict[str, Any] = {
        "tool": TOOL,
        "target": target,
        "listen_port": listen_port,
        "remote": remote,
        "user": user,
        "go": go,
        "command": command_for(target, listen_port, remote, user),
        "technique": TECHNIQUE,
        "tactic": TACTIC,
    }
    if not go:
        result["note"] = "dry-run: command printed, not executed"
    return result


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    result = execute(args.target, args.listen_port, args.remote, args.user, args.go)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(result["command"])
        if not args.go:
            print("# dry-run: pass --go to execute")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
