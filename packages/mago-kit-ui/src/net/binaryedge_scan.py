#!/usr/bin/env python3
"""binaryedge_scan.py -- Host search via BinaryEdge API."""



import os

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

BE_KEY = os.environ.get("BINARYEDGE_KEY", "")


class BinaryEdgeScan(ToolBase):
    def meta(self):
        return ToolMeta(
            name="binaryedge_scan",
            description="BinaryEdge host search -- open ports, services, CVEs",
            input_types=["ip", "domain"],
            category="attack_surface",
            estimated_duration=10,
        )

    def execute(self, target, flags: list[str] | None = None):
        if not BE_KEY:
            return ToolResult(score=0, data={"target": target, "status": "error", "error": "BINARYEDGE_KEY not set"})
        data = fetch_json(f"https://api.binaryedge.io/v2/query/ip/{target}", timeout=15)
        if not isinstance(data, dict) or "events" not in data:
            return ToolResult(score=0, data={"target": target, "status": "not_found"})
        events = data.get("events", [])
        ports = list({e.get("port", 0) for e in events if e.get("port")})
        services = list({e.get("results", [{}])[0].get("origin", {}).get("module", "") for e in events if e.get("results")})
        score = min(10 + len(ports) * 3 + len(events) * 2, 80)
        return ToolResult(
            score=score,
            data={"target": target, "status": "found", "ports": sorted(ports), "services": [s for s in services if s], "event_count": len(events)},
            flags=["binaryedge_found"] if events else [],
        )


if __name__ == "__main__":  # pragma: no cover
    BinaryEdgeScan().main()  # pragma: no cover
