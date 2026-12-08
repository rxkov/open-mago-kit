#!/usr/bin/env python3
"""Screen capture (MITRE T1113 Screen Capture).

DRY-RUN by default: prints the capture command. With --go, marks it ready to
run using the first available of:
scrot, import (ImageMagick), ffmpeg, screencapture (macOS), or /dev/fb0.
Stdlib only for the decision/print logic; the actual capture binary is
invoked by the operator.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
from typing import Any

TOOL = "screen"
TECHNIQUE = "T1113"
TACTIC = "Collection"


CAPTURE_BINS = ["scrot", "import", "ffmpeg", "screencapture"]


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="screen.py",
        description="Screen capture (dry-run by default; prints command)",
    )
    p.add_argument("--target", required=True, help="target host")
    p.add_argument(
        "--output",
        default="/tmp/screen_$(date +%s).png",
        help="capture output path",
    )
    p.add_argument(
        "--go",
        action="store_true",
        help="mark as ready to execute",
    )
    p.add_argument("--json", action="store_true", help="emit JSON instead of the raw command")
    return p.parse_args(argv)


def available_capture_bin() -> str | None:
    for b in CAPTURE_BINS:
        if shutil.which(b):
            return b
    return None


def command_for(target: str, output: str) -> str:
    bin_name = available_capture_bin()
    if bin_name == "scrot":
        return f"scrot '{output}'  # screen capture on {target}"
    if bin_name == "import":
        return f"import -window root '{output}'  # screen capture on {target}"
    if bin_name == "ffmpeg":
        return f"ffmpeg -f x11grab -i :0.0 -frames:v 1 '{output}'  # screen capture on {target}"
    if bin_name == "screencapture":
        return f"screencapture '{output}'  # screen capture on {target}"
    if os.path.exists("/dev/fb0"):
        return f"cat /dev/fb0 > '{output}'  # raw fb0 capture on {target}"
    return f"# no screen-capture binary found; install scrot/imagemagick/ffmpeg  # {target}"


def execute(target: str, output: str, go: bool) -> dict[str, Any]:
    result: dict[str, Any] = {
        "tool": TOOL,
        "target": target,
        "output": output,
        "go": go,
        "command": command_for(target, output),
        "technique": TECHNIQUE,
        "tactic": TACTIC,
        "capture_bin": available_capture_bin(),
    }
    if not go:
        result["note"] = "dry-run: command printed, not executed"
        return result
    return result


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    result = execute(args.target, args.output, args.go)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(result["command"])
        if not args.go:
            print("# dry-run: pass --go to execute")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
