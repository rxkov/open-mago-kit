#!/usr/bin/env python3
"""geo_enrich.py -- Combined geolocation enrichment (self-contained)."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class VpnDetect:
    """Lightweight VPN/proxy heuristic (no external deps)."""
    def execute(self, target: str, flags: list[str] | None = None):
        data = {"ip": target, "vpn": False, "proxy": False, "tor": False, "source": "ip-api"}
        score = 0
        f = []
        try:
            r = fetch_json(f"http://ip-api.com/json/{target}?fields=status,proxy,hosting,query")
            if isinstance(r, dict):
                data["proxy"] = bool(r.get("proxy"))
                data["hosting"] = bool(r.get("hosting"))
                if r.get("proxy") or r.get("hosting"):
                    score = 40
                    f.append("proxy-or-hosting")
        except Exception:
            pass
        return type("R", (), {"score": score, "data": data, "flags": f, "geo": None})()


class IpGeolocEnhanced:
    """Lightweight geo lookup."""
    def execute(self, target: str, flags: list[str] | None = None):
        data = {"ip": target}
        geo = None
        score = 10
        f = []
        try:
            r = fetch_json(f"http://ip-api.com/json/{target}?fields=status,country,countryCode,regionName,city,lat,lon,isp,org,as,query")
            if isinstance(r, dict) and r.get("status") == "success":
                data.update(r)
                geo = {"lat": r.get("lat"), "lon": r.get("lon"), "country": r.get("country"), "city": r.get("city")}
        except Exception:
            f.append("geo-lookup-failed")
        return type("R", (), {"score": score, "data": data, "flags": f, "geo": geo})()


class GeoEnrich(ToolBase):
    def meta(self):
        return ToolMeta(name="geo_enrich", description="Combined geolocation + VPN detection", input_types=["ip"], category="geolocation", estimated_duration=15)

    def execute(self, target, flags: list[str] | None = None):
        geo = IpGeolocEnhanced().execute(target, [])
        vpn = VpnDetect().execute(target, [])
        return ToolResult(
            score=min(geo.score + vpn.score, 100),
            data={"ip": target, "status": "enriched", "geo": geo.data, "vpn": vpn.data, "sources": ["ip-api"]},
            flags=list(set(geo.flags + vpn.flags)),
            geo=geo.geo,
        )


if __name__ == "__main__":  # pragma: no cover
    GeoEnrich().main()  # pragma: no cover
