"""Extract IOCs from text using existing ioc identifier/rules."""
from __future__ import annotations

from core.contracts import ToolBase, ToolMeta, ToolResult
from intel.ioc.identifier import scan_text


def extract_iocs(text: str) -> dict:
    res = scan_text(text)
    iocs = [{"type": m.type, "value": m.normalized or m.value, "confidence": m.confidence} for m in res.matches]
    return {"iocs": iocs, "count": len(iocs), "stats": res.stats}

class IOCExtract(ToolBase):
    def meta(self):
        return ToolMeta(name="ioc_extract", description="Extract and normalize IOCs from text", input_types=["text", "file"], category="intel", mode="passive", credit_cost=5)

    def execute(self, target, flags: list[str] | None = None):
        from pathlib import Path
        p = Path(target)
        text = p.read_text(errors="replace") if p.exists() else target
        res = extract_iocs(text)
        return ToolResult(score=min(res["count"] * 10, 100), flags=["ioc_extract"], data=res, report={"findings": res["iocs"]})
