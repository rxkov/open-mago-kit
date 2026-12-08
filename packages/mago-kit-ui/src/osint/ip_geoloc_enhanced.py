#!/usr/bin/env python3
"""ip_geoloc_enhanced.py -- Multi-source IP geolocation."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


def _ipapi(ip):
    return fetch_json(f"http://ip-api.com/json/{ip}?fields=status,country,countryCode,region,city,lat,lon,isp,org,as,proxy,hosting")


def _ipinfo(ip):
    return fetch_json(f"https://ipinfo.io/{ip}/json", timeout=8)


class IpGeolocEnhanced(ToolBase):
    def meta(self):
        return ToolMeta(
            name="ip_geoloc_enhanced",
            description="Multi-source IP geolocation (ip-api + ipinfo)",
            input_types=["ip"],
            category="geolocation",
            estimated_duration=8,
        )

    def execute(self, target, flags: list[str] | None = None):
        api1 = _ipapi(target)
        api2 = _ipinfo(target)
        if api1.get("status") == "fail" and not api2.get("ip"):
            return ToolResult(score=0, data={"ip": target, "status": "not_found"})
        lat = api1.get("lat", 0) or float((api2.get("loc", "0,0").split(","))[0])
        lon = api1.get("lon", 0) or float((api2.get("loc", "0,0").split(","))[1])
        country = api1.get("country", "") or api2.get("country", "")
        city = api1.get("city", "") or api2.get("city", "")
        isp = api1.get("isp", "") or api2.get("org", "")
        is_proxy = api1.get("proxy", False)
        is_hosting = api1.get("hosting", False)
        asn = api1.get("as", "") or api2.get("org", "")
        score = 10 + (10 if is_proxy else 0) + (5 if is_hosting else 0)
        result_flags = ["geo_resolved"]
        if is_proxy:
            result_flags.append("proxy_detected")
        if is_hosting:
            result_flags.append("hosting_ip")
        return ToolResult(
            score=score,
            data={
                "ip": target,
                "status": "found",
                "lat": lat,
                "lon": lon,
                "country": country,
                "city": city,
                "isp": isp,
                "asn": asn,
                "is_proxy": is_proxy,
                "is_hosting": is_hosting,
                "sources": ["ip-api", "ipinfo"],
            },
            flags=result_flags,
            geo={"lat": lat, "lon": lon, "country": country, "city": city},
        )


if __name__ == "__main__":  # pragma: no cover
    IpGeolocEnhanced().main()  # pragma: no cover
