#!/usr/bin/env python3
"""screenshot_capture.py — Headless browser screenshot + page metadata capture.

Usage: python3 screenshot_capture.py <url> [--out-dir <dir>]

Core logic in screenshot_capture_core.py
"""

import argparse
from pathlib import Path

from osint.screenshot_capture_core import run_screenshot_capture


def main():
    parser = argparse.ArgumentParser(description="Headless browser screenshot capture")
    parser.add_argument("url", help="Target URL (e.g. https://example.com)")
    parser.add_argument(
        "--out-dir",
        help="Directory to save screenshots (default: scrolls/<target>/)",
        default=None,
    )
    args = parser.parse_args()

    out_dir = Path(args.out_dir) if args.out_dir else None
    run_screenshot_capture(args.url, scrolls_dir=out_dir)


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
