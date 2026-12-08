#!/usr/bin/env python3
"""
temporal_osint.py — Temporal OSINT via Wayback Machine CDX API
Uso: python3 temporal_osint.py <target>

Passive. Queries web.archive.org/cdx for snapshot history and checks
for exposed .git directories via a HEAD request.
"""

import json
import sys
from collections import defaultdict
from datetime import datetime
from urllib.parse import quote

from core.http.client import HTTPClient, fetch_text


def cdx_fetch(target: str, timeout: int = 20) -> list:
    """Fetch CDX API snapshot index for target. Returns list of rows."""
    url = (
        "https://web.archive.org/cdx/search/cdx"
        f"?url={quote(target, safe='')}&output=json&fl=timestamp,statuscode"
        "&limit=100000&collapse=timestamp:6"
    )
    raw = fetch_text(url, timeout=timeout + 5)
    try:
        data = json.loads(raw)
    except (json.JSONDecodeError, ValueError):
        return []
    # First row is the header ["timestamp","statuscode"]
    if isinstance(data, list) and len(data) > 1:
        return data[1:]
    return []


def check_git_exposed(target: str, timeout: int = 8) -> bool:
    """HEAD request to /.git/HEAD — passive (no crawling, single request)."""
    host = target.strip()
    for prefix in ("https://", "http://"):
        if host.startswith(prefix):
            host = host[len(prefix) :]
    host = host.split("/", 1)[0].strip()
    if not host or any(ch.isspace() for ch in host):
        return False

    url = f"https://{host}/.git/HEAD"
    status = HTTPClient(timeout=timeout).request_status(url, method="HEAD")
    return status == 200


def analyse_snapshots(rows: list) -> dict:
    """Derive first_seen, last_seen, total_snapshots, yearly_counts from CDX rows."""
    if not rows:
        return {
            "total_snapshots": 0,
            "first_seen": None,
            "last_seen": None,
            "yearly_counts": {},
        }

    timestamps = []
    for row in rows:
        ts = row[0] if isinstance(row, (list, tuple)) else None
        if ts and len(ts) >= 4:
            timestamps.append(ts)

    if not timestamps:
        return {
            "total_snapshots": 0,
            "first_seen": None,
            "last_seen": None,
            "yearly_counts": {},
        }

    timestamps.sort()
    yearly: dict = defaultdict(int)
    for ts in timestamps:
        year = ts[:4]
        yearly[year] += 1

    def fmt(ts: str) -> str:
        try:
            return datetime.strptime(ts[:8], "%Y%m%d").strftime("%Y-%m-%d")
        except Exception:
            return ts[:8]

    return {
        "total_snapshots": len(timestamps),
        "first_seen": fmt(timestamps[0]),
        "last_seen": fmt(timestamps[-1]),
        "yearly_counts": dict(sorted(yearly.items())),
    }


def run_temporal_osint(target: str) -> dict:
    """Main entry point. Returns temporal OSINT result dict."""
    rows = cdx_fetch(target)
    snapshot_data = analyse_snapshots(rows)
    git_exposed = check_git_exposed(target)

    return {
        "target": target,
        "total_snapshots": snapshot_data["total_snapshots"],
        "first_seen": snapshot_data["first_seen"],
        "last_seen": snapshot_data["last_seen"],
        "yearly_counts": snapshot_data["yearly_counts"],
        "git_exposed": git_exposed,
    }


def main():
    if len(sys.argv) < 2:
        print("Uso: python3 temporal_osint.py <target>")
        sys.exit(1)

    target = sys.argv[1]
    result = run_temporal_osint(target)

    print(f"\n[Temporal OSINT] {target}")
    print(f"  Total snapshots : {result['total_snapshots']}")
    print(f"  First seen      : {result['first_seen'] or 'N/A'}")
    print(f"  Last seen       : {result['last_seen'] or 'N/A'}")
    print(f"  .git exposed    : {'YES (HIGH RISK)' if result['git_exposed'] else 'no'}")
    if result["yearly_counts"]:
        print("  Yearly captures :")
        for year, count in result["yearly_counts"].items():
            bar = "#" * min(count // 5 + 1, 40)
            print(f"    {year}: {count:4d}  {bar}")

    print(json.dumps(result, indent=2))


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
