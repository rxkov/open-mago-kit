#!/usr/bin/env python3
"""
bgp_baseline.py — BGP baseline capture via RIPE Stat
Uso: python3 bgp_baseline.py <ASN>
Ex:  python3 bgp_baseline.py AS15169
     python3 bgp_baseline.py 15169
"""

import json
import sys
from datetime import UTC, datetime

from core.http.client import fetch_json


def _ripe(endpoint: str, timeout: int = 10) -> dict:
    return fetch_json(
        f"https://stat.ripe.net/data/{endpoint}", timeout=timeout
    )


def _normalise_asn(raw: str) -> str | None:
    """Accept AS15169 or 15169, return bare integer string or None."""
    s = raw.strip().upper().lstrip("AS")
    return s if s.isdigit() else None


def routing_status(asn: str) -> dict:
    """GET /data/routing-status/data.json?resource=AS{asn}"""
    d = _ripe(f"routing-status/data.json?resource=AS{asn}")
    data = d.get("data", {})
    return {
        "announced": data.get("announced", False),
        "first_seen": data.get("first_seen"),
        "last_seen": data.get("last_seen"),
        "visibility": data.get("visibility", {}),
    }


def announced_prefixes(asn: str) -> dict:
    """GET /data/announced-prefixes/data.json?resource=AS{asn}"""
    d = _ripe(f"announced-prefixes/data.json?resource=AS{asn}")
    raw = d.get("data", {}).get("prefixes", [])
    ipv4 = sorted(p["prefix"] for p in raw if ":" not in p.get("prefix", ""))
    ipv6 = sorted(p["prefix"] for p in raw if ":" in p.get("prefix", ""))
    return {
        "total": len(raw),
        "ipv4": ipv4,
        "ipv6": ipv6,
    }


def as_path_length(asn: str) -> dict:
    """GET /data/as-path-length/data.json?resource=AS{asn}"""
    d = _ripe(f"as-path-length/data.json?resource=AS{asn}")
    data = d.get("data", {})
    stats = data.get("stats", [])
    # stats is a list of {percentile, value} dicts
    by_pct: dict[str, float] = {}
    for entry in stats:
        pct = str(entry.get("percentile", ""))
        val = entry.get("value")
        if pct and val is not None:
            by_pct[pct] = val
    return {
        "avg": data.get("avg"),
        "min": data.get("min"),
        "max": data.get("max"),
        "stats": by_pct,
    }


def origin_as_info(asn: str) -> dict:
    """GET /data/as-overview/data.json?resource=AS{asn}"""
    d = _ripe(f"as-overview/data.json?resource=AS{asn}")
    data = d.get("data", {})
    return {
        "asn": asn,
        "holder": data.get("holder", ""),
        "block": data.get("block", {}),
        "announced": data.get("announced", False),
    }


def capture(raw_asn: str) -> dict:
    """
    Main entry point. Returns structured baseline JSON:
    {
      asn, timestamp,
      origin_as: {...},
      routing_status: {...},
      prefixes: {total, ipv4: [...], ipv6: [...]},
      paths: {avg, min, max, stats: {...}}
    }
    """
    asn = _normalise_asn(raw_asn)
    if not asn:
        return {"error": f"Invalid ASN: {raw_asn!r}"}

    timestamp = datetime.now(UTC).isoformat()

    status = routing_status(asn)
    origin = origin_as_info(asn)
    prefixes = announced_prefixes(asn)
    paths = as_path_length(asn)

    return {
        "asn": f"AS{asn}",
        "timestamp": timestamp,
        "origin_as": origin,
        "routing_status": status,
        "prefixes": prefixes,
        "paths": paths,
    }


if __name__ == "__main__":  # pragma: no cover
    if len(sys.argv) < 2:  # pragma: no cover
        print("Uso: python3 bgp_baseline.py <ASN>")  # pragma: no cover
        sys.exit(1)  # pragma: no cover
    result = capture(sys.argv[1])  # pragma: no cover
    print(json.dumps(result, indent=2, ensure_ascii=False))  # pragma: no cover
