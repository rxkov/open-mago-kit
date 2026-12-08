"""Match IOC indicators against text/files (Maltrail/ThreatIntel-adjacent subset).

Native set/string matching with normalization. No external feeds required;
indicators are provided by the caller (file or inline list).
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _normalize_indicator(value: str) -> str:
    v = value.strip().lower()
    for prefix in ("http://", "https://"):
        if v.startswith(prefix):
            v = v[len(prefix):]
    return v.rstrip("/")


def load_indicators(source: str | Path | list[str]) -> list[str]:
    if isinstance(source, list):
        raw = source
    else:
        p = Path(source)
        if p.exists() and p.is_file():
            raw = p.read_text(encoding="utf-8", errors="replace").splitlines()
        else:
            raw = list(str(source).replace(",", "\n").splitlines())
    out: list[str] = []
    seen: set[str] = set()
    for line in raw:
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        n = _normalize_indicator(s)
        if n and n not in seen:
            seen.add(n)
            out.append(n)
    return out


def match_iocs(text: str, indicators: list[str] | str | Path) -> dict[str, Any]:
    inds = load_indicators(indicators)
    hay = text.lower()
    hits: list[dict[str, Any]] = []
    for ind in inds:
        if ind and ind in hay:
            hits.append({"indicator": ind, "matched": True})
    return {
        "indicator_count": len(inds),
        "hit_count": len(hits),
        "hits": hits,
        "miss_count": len(inds) - len(hits),
    }


class IOCMatch(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="ioc_match",
            description="Match IOC indicators against text or file content (native, no external feeds)",
            input_types=["file", "text"],
            category="intel",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        ind_arg = next((f.split("=", 1)[1] for f in flags if f.startswith("--iocs=")), None)
        if not ind_arg:
            return ToolResult(score=0, flags=["ioc_match"], data={"error": "missing --iocs=FILE_OR_CSV"}, report={"findings": []})
        p = Path(target)
        text = p.read_text(encoding="utf-8", errors="replace") if p.exists() and p.is_file() else target
        res = match_iocs(text, ind_arg)
        return ToolResult(score=min(res["hit_count"] * 20, 100), flags=["ioc_match"], data=res, report={"findings": res["hits"]})


if __name__ == "__main__":  # pragma: no cover
    IOCMatch().main()
