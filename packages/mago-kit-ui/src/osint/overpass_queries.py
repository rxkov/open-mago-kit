#!/usr/bin/env python3
"""Overpass API queries and result processing for OSINT geospatial."""

import time
from datetime import UTC, datetime

from core.http.client import fetch_json_detailed

OVERPASS_URL = "https://overpass-api.de/api/interpreter"

QUERIES = {
    "cameras": '[out:json];(node["man_made"="surveillance"](around:{r},{lat},{lon});way["man_made"="surveillance"](around:{r},{lat},{lon}););out body;',
    "cell_towers": '[out:json];(node["man_made"="mast"](around:{r},{lat},{lon});node["man_made"="tower"]["tower:type"="communication"](around:{r},{lat},{lon});node["communication:mobile_phone"="yes"](around:{r},{lat},{lon}););out body;',
    "power_lines": '[out:json];(way["power"="line"](around:{r},{lat},{lon});way["power"="cable"](around:{r},{lat},{lon}););out body;',
    "substations": '[out:json];(node["power"="substation"](around:{r},{lat},{lon});way["power"="substation"](around:{r},{lat},{lon}););out body;',
    "pipelines": '[out:json];(way["man_made"="pipeline"](around:{r},{lat},{lon}););out body;',
    "antennas": '[out:json];(node["man_made"="antenna"](around:{r},{lat},{lon}););out body;',
    "police": '[out:json];(node["amenity"="police"](around:{r},{lat},{lon});way["amenity"="police"](around:{r},{lat},{lon}););out body;',
    "hospitals": '[out:json];(node["amenity"="hospital"](around:{r},{lat},{lon});way["amenity"="hospital"](around:{r},{lat},{lon}););out body;',
    "fuel": '[out:json];(node["amenity"="fuel"](around:{r},{lat},{lon}););out body;',
    "wifi": '[out:json];(node["internet_access"="wlan"](around:{r},{lat},{lon}););out body;',
    "atm": '[out:json];(node["amenity"="atm"](around:{r},{lat},{lon}););out body;',
    "military": '[out:json];(node["landuse"="military"](around:{r},{lat},{lon});way["landuse"="military"](around:{r},{lat},{lon});node["military"](around:{r},{lat},{lon}););out body;',
    "government": '[out:json];(node["office"="government"](around:{r},{lat},{lon});way["office"="government"](around:{r},{lat},{lon}););out body;',
    "bunkers": '[out:json];(node["building"="bunker"](around:{r},{lat},{lon});way["building"="bunker"](around:{r},{lat},{lon}););out body;',
}

INFRA_KEYS = ["cell_towers", "power_lines", "substations", "pipelines", "antennas", "military"]
ALL_KEYS = list(QUERIES.keys())


def overpass_query(query: str, timeout: int = 30, _attempt: int = 0) -> dict:
    result = fetch_json_detailed(
        OVERPASS_URL,
        method="POST",
        data={"data": query},
        form=True,
        timeout=timeout,
        user_agent="osint-toolkit/1.0",
    )
    if isinstance(result, dict) and result.get("_status") == 429:
        if _attempt >= 1:
            return {"error": "rate_limited", "elements": []}
        print("[!] Rate limit Overpass API — aguardando 15s...")
        time.sleep(15)
        return overpass_query(query, timeout, _attempt + 1)
    if isinstance(result, dict) and "_error" in result:
        return {"error": result["_error"], "elements": []}
    if isinstance(result, dict):
        return result
    return {"error": "invalid response", "elements": []}


def run_queries(lat: float, lon: float, radius: int, keys: list) -> dict:
    results = {}
    for key in keys:
        q = QUERIES[key].format(r=radius, lat=lat, lon=lon)
        print(f"  [{key}] consultando...", end=" ", flush=True)
        data = overpass_query(q)
        elements = data.get("elements", [])
        results[key] = elements
        print(f"{len(elements)} encontrados")
        time.sleep(1)
    return results


def element_to_coords(el: dict) -> tuple | None:
    if el.get("type") == "node":
        return el.get("lat"), el.get("lon")
    if el.get("type") == "way" and el.get("center"):
        return el["center"].get("lat"), el["center"].get("lon")
    return None


def to_geojson(results: dict, lat: float, lon: float, radius: int) -> dict:
    features = []
    for category, elements in results.items():
        for el in elements:
            coords = element_to_coords(el)
            if not coords or coords[0] is None:
                continue
            feat = {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [coords[1], coords[0]]},
                "properties": {"category": category, "osm_id": el.get("id"), "osm_type": el.get("type"), **el.get("tags", {})},
            }
            features.append(feat)
    return {
        "type": "FeatureCollection",
        "metadata": {"center": [lat, lon], "radius_m": radius, "generated": datetime.now(UTC).isoformat() + "Z", "tool": "osint-toolkit overpass_osint"},
        "features": features,
    }


def to_kml(results: dict) -> str:
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<kml xmlns="http://www.opengis.net/kml/2.2">', "<Document>"]

    icons = {
        "cameras": "http://maps.google.com/mapfiles/kml/pal3/icon52.png",
        "cell_towers": "http://maps.google.com/mapfiles/kml/pal3/icon28.png",
        "power_lines": "http://maps.google.com/mapfiles/kml/pal4/icon49.png",
        "substations": "http://maps.google.com/mapfiles/kml/pal4/icon49.png",
        "police": "http://maps.google.com/mapfiles/kml/pal3/icon40.png",
        "hospitals": "http://maps.google.com/mapfiles/kml/pal3/icon56.png",
        "military": "http://maps.google.com/mapfiles/kml/pal3/icon21.png",
    }

    for category, elements in results.items():
        lines.append(f"  <Folder><name>{category}</name>")
        for el in elements:
            coords = element_to_coords(el)
            if not coords or coords[0] is None:
                continue
            lat_e, lon_e = coords
            tags = el.get("tags", {})
            name = tags.get("name", f"{category} {el.get('id', '')}")
            desc = " | ".join(f"{k}={v}" for k, v in tags.items())
            icon_url = icons.get(category, "http://maps.google.com/mapfiles/kml/pal3/icon48.png")
            lines.append(f"""    <Placemark>
      <name>{name}</name>
      <description>{desc}</description>
      <Style><IconStyle><Icon><href>{icon_url}</href></Icon></IconStyle></Style>
      <Point><coordinates>{lon_e},{lat_e},0</coordinates></Point>
    </Placemark>""")
        lines.append("  </Folder>")

    lines.append("</Document></kml>")
    return "\n".join(lines)


def print_report(results: dict, lat: float, lon: float, radius: int):
    total = sum(len(v) for v in results.values())
    ts = datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")

    print(f"\n{'=' * 60}")
    print("SPY — OVERPASS OSINT REPORT")
    print(f"{'=' * 60}")
    print(f"Centro:  {lat}, {lon}")
    print(f"Raio:    {radius}m")
    print(f"Data:    {ts}")
    print(f"Total:   {total} elementos")
    print(f"{'=' * 60}")

    for category, elements in results.items():
        if not elements:
            continue
        print(f"\n## {category.upper()} ({len(elements)})")
        for el in elements[:20]:
            tags = el.get("tags", {})
            name = tags.get("name", "")
            coords = element_to_coords(el)
            coord_str = f"({coords[0]:.6f}, {coords[1]:.6f})" if coords and coords[0] else ""
            extras = []
            for k in ["operator", "brand", "ref", "height", "note", "description"]:
                if k in tags:
                    extras.append(f"{k}={tags[k]}")
            extra_str = " | " + " | ".join(extras) if extras else ""
            print(f"  - {name or el.get('id')} {coord_str}{extra_str}")
        if len(elements) > 20:
            print(f"  ... +{len(elements) - 20} mais")
