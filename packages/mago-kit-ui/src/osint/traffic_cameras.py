#!/usr/bin/env python3
"""
traffic_cameras.py — Scrape public traffic camera portals

Usage:
  python3 traffic_cameras.py <lat>,<lon> --radius 5000
  python3 traffic_cameras.py -23.5505,-46.6333 --portal cet-sp
  python3 traffic_cameras.py --list-portals
"""

import argparse
import sys

from osint.traffic_cameras_core import PORTALS, print_report, query_cameras


def main():
    _args = sys.argv[1:]
    if _args and "," in _args[0] and not _args[0].startswith("--"):
        parts = _args[0].split(",", 1)
        sys.argv = [sys.argv[0], parts[0].strip(), parts[1].strip(), *_args[1:]]

    parser = argparse.ArgumentParser(
        description="Aggregate public traffic camera feeds from government portals",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("lat", type=float, nargs="?", help="Latitude")
    parser.add_argument("lon", type=float, nargs="?", help="Longitude")
    parser.add_argument("--radius", type=int, default=5000, help="Radius in meters (default: 5000)")
    parser.add_argument("--portal", choices=list(PORTALS.keys()), help="Query specific portal")
    parser.add_argument("--list-portals", action="store_true", help="List available portals")

    args = parser.parse_args()

    if args.list_portals:
        print("\n[*] Available Traffic Camera Portals:\n")
        for key, portal in PORTALS.items():
            api = "API" if portal["type"] == "api" else "scrape"
            print(f"  {key:12} | {portal['name']:30} | {portal['city']:15} | {api}")
        return

    if args.lat is None or args.lon is None:
        parser.error("lat and lon are required (or use --list-portals)")

    print(f"\n[*] Traffic Cameras — {args.lat}, {args.lon} | radius {args.radius}m")
    cameras = query_cameras(args.lat, args.lon, args.radius, args.portal)
    print_report(cameras, args.lat, args.lon, args.radius)

    osm_features = []
    for cam in cameras:
        osm_features.append(
            {
                "lat": cam["lat"],
                "lon": cam["lon"],
                "category": "traffic_cameras",
                "name": cam.get("name", ""),
                "source": cam["source"],
                "feed_url": cam.get("feed_url", ""),
                "feed_type": cam.get("feed_type", ""),
                "tags": {"portal": cam.get("portal", ""), "id": cam.get("id", "")},
            }
        )

    from core.output import emit_result

    emit_result(
        "traffic_cameras",
        f"{args.lat},{args.lon}",
        {
            "geo": {"lat": args.lat, "lon": args.lon},
            "total_cameras": len(cameras),
            "radius_m": args.radius,
            "osm_features": osm_features,
        },
    )


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
