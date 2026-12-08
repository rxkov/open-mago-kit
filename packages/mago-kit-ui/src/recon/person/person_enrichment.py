#!/usr/bin/env python3
"""surface_enrich.py -- Combined attack surface analysis."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from net.binaryedge_scan import BinaryEdgeScan
from net.netlas_scan import NetlasScan
from net.zoomeye_scan import ZoomEyeScan


class SurfaceEnrich(ToolBase):
    def meta(self):
        return ToolMeta(
            name="surface_enrich",
            description="Combined attack surface scan (BinaryEdge + ZoomEye + Netlas)",
            input_types=["ip", "domain"],
            category="attack_surface",
            estimated_duration=25,
        )

    def execute(self, target, flags: list[str] | None = None):
        sources = {}
        all_flags = []
        total_score = 0
        all_ports = set()
        for name, cls in [("binaryedge", BinaryEdgeScan), ("zoomeye", ZoomEyeScan), ("netlas", NetlasScan)]:
            r = cls().execute(target, [])
            sources[name] = r.data
            all_flags.extend(r.flags)
            total_score += r.score
            all_ports.update(r.data.get("ports", []))
        return ToolResult(
            score=min(total_score, 100),
            data={"target": target, "status": "enriched", "all_ports": sorted(all_ports), "sources": list(sources.keys()), "source_data": sources},
            flags=list(set(all_flags)),
        )


if __name__ == "__main__":  # pragma: no cover
    SurfaceEnrich().main()  # pragma: no cover
