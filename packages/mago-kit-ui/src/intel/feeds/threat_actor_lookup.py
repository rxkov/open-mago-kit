#!/usr/bin/env python3
"""Threat actor lookup tool.

Usage: python3 threat_actor_lookup.py <ioc> [<ioc> ...]
"""

import json
import sys

from intel.feeds.threat_actor_lookup_logic import lookup, lookup_bulk


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: threat_actor_lookup.py <ioc> [<ioc> ...]")
        sys.exit(1)

    iocs = sys.argv[1:]
    print("[*[*] Threat Actor Lookup")
    print(f"[*] IOCs: {', '.join(iocs)}")
    print()

    result = lookup(iocs[0]) if len(iocs) == 1 else lookup_bulk(iocs)

    print("=" * 60)
    print("THREAT ACTOR LOOKUP RESULTS")
    print("=" * 60)
    print(f"Summary: {result['summary']}")

    actors = result.get("actors_found", [])
    if actors:
        print(f"\nActors identified: {', '.join(actors)}")

    for attr in result.get("attributions", []):
        print(f"\n  [{attr['source']}] actor={attr['actor']} | family={attr.get('family')} | confidence={attr['confidence']}")
        if attr.get("tags"):
            print(f"    tags: {', '.join(attr['tags'][:8])}")

    print(f"\nRESULT_JSON: {json.dumps(result)}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
