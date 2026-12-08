"""Export extracted IOCs to CSV/JSONL for pipeline integration (MISP/OpenCTI-adjacent)."""
from __future__ import annotations

import csv
import io
import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from intel.ioc_extract import extract_iocs


def export_iocs(text: str, fmt: str = "csv") -> dict[str, Any]:
    res = extract_iocs(text)
    iocs = res.get("iocs", [])
    fmt = (fmt or "csv").lower()
    if fmt == "jsonl":
        output = "\n".join(json.dumps(i, ensure_ascii=False) for i in iocs)
    else:
        buf = io.StringIO()
        fieldnames = ["type", "value", "confidence"]
        w = csv.DictWriter(buf, fieldnames=fieldnames, extrasaction="ignore")
        w.writeheader()
        for i in iocs:
            w.writerow(i)
        output = buf.getvalue()
        fmt = "csv"
    return {"format": fmt, "count": len(iocs), "output": output, "iocs": iocs}


class IOCExport(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="ioc_export",
            description="Extract and export IOCs as CSV or JSONL (pipeline integration)",
            input_types=["text", "file"],
            category="intel",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        fmt = next((f.split("=", 1)[1] for f in flags if f.startswith("--format=")), "csv")
        p = Path(target)
        text = p.read_text(errors="replace") if p.exists() else target
        res = export_iocs(text, fmt=fmt)
        return ToolResult(score=min(res["count"] * 10, 100), flags=["ioc_export"], data=res, report={"findings": res["iocs"]})


if __name__ == "__main__":  # pragma: no cover
    IOCExport().main()
