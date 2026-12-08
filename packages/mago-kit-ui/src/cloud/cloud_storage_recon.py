#!/usr/bin/env python3
"""cloud-recon.py — S3/GCS/Azure blob discovery.

Probes common cloud-storage URL patterns for a target to find exposed buckets.
DRY-RUN by default: prints the candidate URLs. Stdlib only.
"""

from __future__ import annotations

import argparse
import json
from typing import Any

TOOL = "cloud-recon"
TECHNIQUE = "T1590"
TACTIC = "Reconnaissance"


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="cloud-recon.py", description="S3/GCS/Azure blob discovery")
    p.add_argument("--target", required=True, help="target domain/organization")
    p.add_argument(
        "--providers",
        default="s3,gcs,azure",
        help="comma-separated providers (s3,gcs,azure)",
    )
    p.add_argument("--go", action="store_true", help="mark as ready to execute")
    p.add_argument("--json", action="store_true", help="emit JSON")
    return p.parse_args(argv)


def candidate_urls(target: str, providers: str) -> list[str]:
    provs = [p.strip().lower() for p in providers.split(",") if p.strip()]
    slug = target.replace(".", "-")
    urls: list[str] = []
    if "s3" in provs:
        for name in (target, slug, f"{slug}-backup", f"{slug}-dev"):
            urls.append(f"https://{name}.s3.amazonaws.com")
            urls.append(f"https://s3.amazonaws.com/{name}")
    if "gcs" in provs:
        for name in (target, slug):
            urls.append(f"https://storage.googleapis.com/{name}")
    if "azure" in provs:
        for name in (target, slug):
            urls.append(f"https://{name}.blob.core.windows.net")
    return urls


def execute(target: str, providers: str, go: bool) -> dict[str, Any]:
    urls = candidate_urls(target, providers)
    result: dict[str, Any] = {
        "tool": TOOL,
        "target": target,
        "providers": providers,
        "go": go,
        "candidates": urls,
        "technique": TECHNIQUE,
        "tactic": TACTIC,
    }
    if not go:
        result["note"] = "dry-run: candidates printed, not probed"
        return result
    return result


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    result = execute(args.target, args.providers, args.go)
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        for u in result["candidates"]:
            print(u)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
