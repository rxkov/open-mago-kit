#!/usr/bin/env python3
"""
username_hunt.py — Hunt a username across 20 social platforms via concurrent HEAD probes.

Usage:
  python3 username_hunt.py <username>
  python3 username_hunt.py <username> --save
  python3 username_hunt.py <username> --json
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import UTC, datetime
from pathlib import Path

from recon.enum.username_hunt_core import hunt_username


def _render_text(result: dict) -> str:
    lines: list[str] = []
    lines.append(f"\n[ USERNAME HUNT ] — {result['username']}")
    lines.append(f"  Probed : {result['total_platforms']} platforms")
    lines.append(f"  Found  : {len(result['platforms_found'])}")
    lines.append(f"  Time   : {result['timestamp']}\n")

    lines.append("  FOUND:")
    found = [p for p in result["profiles"] if p["exists"]]
    if found:
        for p in found:
            lines.append(f"    [+] {p['platform']:<14} {p['url']}")
    else:
        lines.append("    (none)")

    lines.append("\n  NOT FOUND:")
    missing = [p for p in result["profiles"] if not p["exists"]]
    for p in missing:
        suffix = f"  (HTTP {p['status']})" if p["status"] else "  (error)"
        lines.append(f"    [-] {p['platform']:<14}{suffix}")

    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="Hunt a username across 20 platforms")
    parser.add_argument("username", help="Username to hunt")
    parser.add_argument("--save", action="store_true", help="Save JSON to scrolls/")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    result = hunt_username(args.username)
    # normalize for legacy renderer
    if isinstance(result, list):
        legacy = {
            "username": args.username,
            "total_platforms": len(result),
            "platforms_found": [r.get("site","").lower() for r in result if r.get("status") == "claimed"],
            "profiles": [{"platform": r.get("site","").lower(), "url": r.get("url",""), "exists": r.get("status")=="claimed", "status": r.get("http_status",0)} for r in result],
            "results": result,
            "timestamp": datetime.now(UTC).isoformat(),
        }
    else:
        legacy = result

    if args.json:
        print(json.dumps(legacy, indent=2))
    else:
        print(_render_text(legacy))

    if args.save:
        out_dir = Path(__file__).resolve().parent.parent / "scrolls" / args.username
        out_dir.mkdir(parents=True, exist_ok=True)
        date_str = datetime.now(UTC).strftime("%Y%m%d")
        out_file = out_dir / f"username_hunt_{args.username}_{date_str}.json"
        out_file.write_text(json.dumps(legacy, indent=2))
        print(f"\n  Saved to {out_file}", file=sys.stderr)


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
