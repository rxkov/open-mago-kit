#!/usr/bin/env python3
"""Certificate Transparency lookup via crt.sh (Tor).

Usage: crtsh.py <domain> [--out <file.json>]
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from urllib.parse import quote

from core.http.client import fetch_json_detailed
from core.opsec.http import opsec_get_json, verify_tor
from core.opsec.opsec import emit, pipeline_targets, utc_now_iso


def _fetch_direct(url: str, timeout: int = 60):
    """Direct HTTPS fetch (used with --skip-tor-check / when Tor is unavailable)."""
    data = fetch_json_detailed(url, timeout=timeout, proxy="")
    if isinstance(data, dict) and "_error" in data:
        return None
    return data


def _query(domain: str, *, direct: bool = False) -> dict:
    url = f"https://crt.sh/?q={quote(domain, safe='')}&output=json"
    data = _fetch_direct(url) if direct else opsec_get_json(url, timeout=60)
    certs = data if isinstance(data, list) else []
    distinct_names = set()
    for c in certs:
        name_value = c.get("name_value") or ""
        for n in name_value.split("\n"):
            n = n.strip().lower()
            if n:
                distinct_names.add(n)
    return {
        "tool": "crtsh",
        "domain": domain,
        "fetched_at": utc_now_iso(),
        "cert_count": len(certs),
        "distinct_name_count": len(distinct_names),
        "distinct_names": sorted(distinct_names),
        "certs": certs,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("domain", nargs="?", default=None)
    ap.add_argument("--out", type=Path, default=None)
    ap.add_argument("--skip-tor-check", action="store_true")
    args = ap.parse_args()

    domains = [args.domain] if args.domain else pipeline_targets(prefer="domains")
    if not domains:
        print("ERROR: no domain provided and PIPELINE_LAST_OUTPUT yields no domains", file=sys.stderr)
        return 2

    if not args.skip_tor_check:
        tor = verify_tor()
        if not tor["is_tor"]:
            print(f"ERROR: Tor not active: {tor}", file=sys.stderr)
            return 2

    for domain in domains:
        emit(_query(domain, direct=args.skip_tor_check), args.out if len(domains) == 1 else None)
    return 0


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())  # pragma: no cover
