#!/usr/bin/env python3
"""
overpass_cameras.py — Query OpenStreetMap for surveillance cameras in an area.

Usage:
  python3 overpass_cameras.py <lat,lon> [--radius 500]
  python3 overpass_cameras.py -23.5505,-46.6333 --radius 1000
  python3 overpass_cameras.py --bbox south,west,north,east
"""

from __future__ import annotations

import argparse
import json
import sys

from core.http.client import fetch_json_detailed

OVERPASS_URL = "https://overpass-api.de/api/interpreter"


def build_query_around(lat: float, lon: float, radius: int = 500) -> str:
    """Build Overpass query for cameras around a point."""
    return f"""
[out:json][timeout:30];
(
  node(around:{radius},{lat},{lon})["man_made"="surveillance"];
  way(around:{radius},{lat},{lon})["man_made"="surveillance"];
);
out body;
>;
out skel qt;
"""


def build_query_bbox(south: float, west: float, north: float, east: float) -> str:
    """Build Overpass query for cameras in a bounding box."""
    return f"""
[out:json][timeout:30];
(
  node["man_made"="surveillance"]({south},{west},{north},{east});
  way["man_made"="surveillance"]({south},{west},{north},{east});
);
out body;
>;
out skel qt;
"""


def query_overpass(query: str) -> dict | None:
    """Execute Overpass query."""
    data = fetch_json_detailed(
        OVERPASS_URL, method="POST", data={"data": query}, form=True, timeout=60
    )
    if isinstance(data, dict) and "_error" not in data:
        return data
    return None


def parse_camera(element: dict) -> dict:
    """Parse OSM element into camera info."""
    tags = element.get("tags", {})
    return {
        "osm_id": element.get("id"),
        "type": element.get("type"),
        "lat": element.get("lat"),
        "lon": element.get("lon"),
        "camera_type": tags.get("camera:type"),
        "camera_mount": tags.get("camera:mount"),
        "camera_direction": tags.get("camera:direction"),
        "surveillance_type": tags.get("surveillance:type"),
        "surveillance_zone": tags.get("surveillance:zone"),
        "operator": tags.get("operator"),
        "description": tags.get("description"),
        "osm_url": f"https://www.openstreetmap.org/{element.get('type')}/{element.get('id')}",
    }


def run_overpass_cameras(coords: str, radius: int = 500, bbox: str | None = None) -> dict:
    """Query OSM for surveillance cameras."""
    if bbox:
        parts = [float(x) for x in bbox.split(",")]
        if len(parts) != 4:
            return {"error": "bbox must be: south,west,north,east"}
        query = build_query_bbox(*parts)
        location_desc = f"bbox {bbox}"
    else:
        parts = coords.split(",")
        if len(parts) != 2:
            return {"error": "Target must be lat,lon"}
        lat, lon = float(parts[0]), float(parts[1])
        query = build_query_around(lat, lon, radius)
        location_desc = f"{lat},{lon} r={radius}m"

    result = query_overpass(query)
    if result is None:
        return {"error": "Overpass API query failed"}

    elements = result.get("elements", [])
    cameras = [parse_camera(e) for e in elements if e.get("type") in ("node", "way")]

    by_type = {}
    for cam in cameras:
        ct = cam.get("camera_type") or "unknown"
        by_type[ct] = by_type.get(ct, 0) + 1

    by_operator = {}
    for cam in cameras:
        op = cam.get("operator") or "unknown"
        by_operator[op] = by_operator.get(op, 0) + 1

    return {
        "location": location_desc,
        "total_cameras": len(cameras),
        "cameras": cameras,
        "by_type": by_type,
        "by_operator": by_operator,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Query OSM for surveillance cameras")
    parser.add_argument("coords", nargs="?", help="lat,lon coordinates")
    parser.add_argument("--radius", type=int, default=500, help="Search radius in meters")
    parser.add_argument("--bbox", help="Bounding box: south,west,north,east")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    if not args.coords and not args.bbox:
        parser.error("Either coords or --bbox required")

    data = run_overpass_cameras(args.coords or "", args.radius, args.bbox)

    if args.json:
        print(json.dumps(data, indent=2))
    else:
        if "error" in data:
            print(f"Error: {data['error']}", file=sys.stderr)
            sys.exit(1)

        print(f"\n[ OVERPASS CAMERAS ] — {data['location']}")
        print(f"  Total cameras: {data['total_cameras']}")

        if data["by_type"]:
            print("\n  By type:")
            for t, c in sorted(data["by_type"].items(), key=lambda x: -x[1]):
                print(f"    {t}: {c}")

        if data["by_operator"]:
            print("\n  By operator:")
            for op, c in sorted(data["by_operator"].items(), key=lambda x: -x[1])[:10]:
                print(f"    {op}: {c}")

        if data["cameras"]:
            print("\n  Cameras (first 20):")
            for cam in data["cameras"][:20]:
                t = cam.get("camera_type") or "?"
                m = cam.get("camera_mount") or "?"
                op = cam.get("operator") or "?"
                print(f"    [{t}] {cam['lat']:.6f},{cam['lon']:.6f} — mount:{m} op:{op}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
