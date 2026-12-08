#!/usr/bin/env python3
"""zoomeye_scan.py -- Host and web search via ZoomEye API."""



import os

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

ZE_KEY = os.environ.get("ZOOMEYE_KEY", "")


class ZoomEyeScan(ToolBase):
    def meta(self):
        return ToolMeta(
            name="zoomeye_scan",
            description="ZoomEye host+web search -- services, banners",
            input_types=["ip", "domain"],
            category="attack_surface",
            estimated_duration=10,
        )

    def execute(self, target, flags: list[str] | None = None):
        if not ZE_KEY:
            return ToolResult(score=0, data={"target": target, "status": "error", "error": "ZOOMEYE_KEY not set"})
        data = fetch_json(f"https://api.zoomeye.org/host/search?query=ip:{target}", timeout=15)
        if not isinstance(data, dict):
            return ToolResult(score=0, data={"target": target, "status": "error"})
        matches = data.get("matches", [])
        if not matches:
            return ToolResult(score=0, data={"target": target, "status": "not_found"})
        ports = list({m.get("portinfo", {}).get("port", 0) for m in matches})
        services = list({m.get("portinfo", {}).get("service", "") for m in matches})
        os_name = matches[0].get("portinfo", {}).get("os", "") if matches else ""
        score = min(10 + len(ports) * 3, 70)
        return ToolResult(
            score=score,
            data={
                "target": target,
                "status": "found",
                "ports": sorted(ports),
                "services": [s for s in services if s],
                "os": os_name,
                "match_count": len(matches),
            },
            flags=["zoomeye_found"],
        )


if __name__ == "__main__":  # pragma: no cover
    ZoomEyeScan().main()  # pragma: no cover
