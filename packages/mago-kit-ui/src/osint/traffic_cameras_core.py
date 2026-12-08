"""
traffic_cameras_core — Portal data, HTTP helpers, and camera queries.
Reporting in _camera_report.py
"""

import math

from core.http.client import fetch_json_detailed, fetch_text

PORTALS = {
    "cet-sp": {
        "name": "CET São Paulo",
        "country": "BR",
        "city": "São Paulo",
        "center": (-23.5505, -46.6333),
        "url": "http://cameras.cetsp.com.br/",
        "api_url": None,
        "type": "scrape",
        "description": "Companhia de Engenharia de Tráfego - SP",
    },
    "cor-rio": {
        "name": "COR Rio de Janeiro",
        "country": "BR",
        "city": "Rio de Janeiro",
        "center": (-22.9068, -43.1729),
        "url": "https://cor.rio/",
        "api_url": None,
        "type": "scrape",
        "description": "Centro de Operações Rio",
    },
    "tfl-uk": {
        "name": "Transport for London",
        "country": "UK",
        "city": "London",
        "center": (51.5074, -0.1278),
        "url": "https://tfl.gov.uk/",
        "api_url": "https://api.tfl.gov.uk/Place/Type/JamCam",
        "type": "api",
        "description": "TfL JamCam network (~900 cameras)",
    },
    "nyc-dot": {
        "name": "NYC DOT Traffic Cameras",
        "country": "US",
        "city": "New York",
        "center": (40.7128, -74.0060),
        "url": "https://webcams.nyctmc.org/",
        "api_url": None,
        "type": "scrape",
        "description": "NYC Traffic Management Center",
    },
}


def haversine_distance(lat1, lon1, lat2, lon2):
    earth_radius_m = 6371000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return earth_radius_m * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def http_get(url, timeout=15):
    text = fetch_text(url, timeout=timeout, user_agent="osint-toolkit/1.0")
    return text or None


def http_get_json(url, timeout=15):
    data = fetch_json_detailed(url, timeout=timeout, user_agent="osint-toolkit/1.0")
    if isinstance(data, dict) and "_error" in data:
        return None
    return data


def query_tfl_cameras(lat, lon, radius):
    cameras = []
    data = http_get_json(PORTALS["tfl-uk"]["api_url"])
    if not data or not isinstance(data, list):
        return cameras
    for place in data:
        cam_lat = place.get("lat")
        cam_lon = place.get("lon")
        if cam_lat is None or cam_lon is None:
            continue
        dist = haversine_distance(lat, lon, cam_lat, cam_lon)
        if dist > radius:
            continue
        image_url = ""
        for prop in place.get("additionalProperties", []):
            if prop.get("key") == "imageUrl":
                image_url = prop.get("value", "")
                break
        cameras.append(
            {
                "lat": cam_lat,
                "lon": cam_lon,
                "name": place.get("commonName", ""),
                "source": "tfl-uk",
                "portal": "Transport for London",
                "feed_url": image_url,
                "feed_type": "snapshot",
                "distance_m": round(dist),
                "id": place.get("id", ""),
            }
        )
    return cameras


def query_generic_portal(portal_key, lat, lon, radius):
    portal = PORTALS[portal_key]
    print(f"  [{portal_key}] Portal type: {portal['type']} — requires manual scraping")
    print(f"  [{portal_key}] URL: {portal['url']}")
    print(f"  [{portal_key}] Coverage: {portal['city']}, {portal['country']}")
    return []


def find_nearby_portals(lat, lon, max_distance_km=100):
    nearby = []
    for key, portal in PORTALS.items():
        center = portal["center"]
        dist = haversine_distance(lat, lon, center[0], center[1]) / 1000
        if dist <= max_distance_km:
            nearby.append((key, dist))
    return sorted(nearby, key=lambda x: x[1])


def query_cameras(lat, lon, radius, portal_filter=None):
    all_cameras = []
    portals_to_query = [(portal_filter, 0)] if portal_filter else find_nearby_portals(lat, lon, max_distance_km=200)
    if not portals_to_query:
        return all_cameras
    for portal_key, dist in portals_to_query:
        portal = PORTALS[portal_key]
        print(f"\n  [{portal_key}] {portal['name']} ({portal['city']}) — {dist:.0f}km away")
        if portal_key == "tfl-uk" and portal["type"] == "api":
            cameras = query_tfl_cameras(lat, lon, radius)
            print(f"  [{portal_key}] {len(cameras)} cameras in radius")
            all_cameras.extend(cameras)
        else:
            cameras = query_generic_portal(portal_key, lat, lon, radius)
            all_cameras.extend(cameras)
    return all_cameras


def print_report(cameras, lat, lon, radius):
    print("\n=== Traffic Cameras Report ===")
    print(f"Center: {lat}, {lon}  Radius: {radius}m")
    print(f"Found: {len(cameras)} cameras\n")
    for c in cameras[:50]:
        name = c.get("name") or c.get("id") or "unknown"
        url = c.get("url") or c.get("image") or ""
        print(f"- {name}  {url}")
