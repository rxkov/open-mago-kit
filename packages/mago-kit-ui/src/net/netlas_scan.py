#!/usr/bin/env python3
"""netlas_scan.py -- Response search via Netlas.io API."""



import os

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

NETLAS_KEY = os.environ.get("NETLAS_KEY", "")


class NetlasScan(ToolBase):
    def meta(self):
        return ToolMeta(
            name="netlas_scan",
            description="Netlas.io response search -- certificates, HTTP banners",
            input_types=["ip", "domain"],
            category="attack_surface",
            estimated_duration=10,
        )

    def execute(self, target, flags: list[str] | None = None):
        if not NETLAS_KEY:
            return ToolResult(score=0, data={"target": target, "status": "error", "error": "NETLAS_KEY not set"})
        data = fetch_json(f"https://app.netlas.io/api/responses/?q=host:{target}&source_type=include&start=0&indices=", timeout=15)
        if not isinstance(data, dict):
            return ToolResult(score=0, data={"target": target, "status": "error"})
        items = data.get("items", [])
        if not items:
            return ToolResult(score=0, data={"target": target, "status": "not_found"})
        ports = list({i.get("data", {}).get("port", 0) for i in items})
        protocols = list({i.get("data", {}).get("protocol", "") for i in items})
        score = min(10 + len(items) * 5, 60)
        return ToolResult(
            score=score,
            data={"target": target, "status": "found", "ports": sorted(ports), "protocols": [p for p in protocols if p], "result_count": len(items)},
            flags=["netlas_found"],
        )


if __name__ == "__main__":  # pragma: no cover
    NetlasScan().main()  # pragma: no cover
