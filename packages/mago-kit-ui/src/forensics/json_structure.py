"""Native JSON structure parser/summarizer (CLI tool)."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _summarize(value: Any, depth: int = 0, max_depth: int = 4) -> dict[str, Any]:
    if depth >= max_depth:
        return {"type": type(value).__name__, "truncated": True}
    if isinstance(value, dict):
        keys = list(value.keys())
        sample = {}
        for k in keys[:20]:
            sample[str(k)] = _summarize(value[k], depth + 1, max_depth)
        return {"type": "object", "key_count": len(keys), "keys": keys[:50], "sample": sample}
    if isinstance(value, list):
        item_types = []
        sample_items = []
        for item in value[:5]:
            s = _summarize(item, depth + 1, max_depth)
            item_types.append(s.get("type", type(item).__name__))
            sample_items.append(s)
        return {"type": "array", "length": len(value), "item_types": sorted(set(item_types)), "sample_items": sample_items}
    if isinstance(value, bool):
        return {"type": "boolean"}
    if isinstance(value, int):
        return {"type": "integer"}
    if isinstance(value, float):
        return {"type": "number"}
    if isinstance(value, str):
        return {"type": "string", "length": len(value)}
    if value is None:
        return {"type": "null"}
    return {"type": type(value).__name__}


def parse_json_structure(text: str) -> dict[str, Any]:
    data = json.loads(text)
    return {
        "valid": True,
        "root_type": type(data).__name__,
        "structure": _summarize(data),
        "top_level_keys": list(data.keys())[:100] if isinstance(data, dict) else None,
    }


class JsonStructure(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="json_structure",
            description="Parse JSON and summarize structure/types/keys (native parser)",
            input_types=["path", "file", "json"],
            category="forensics",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        raw = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            raw = p.read_text(encoding='utf-8', errors='replace')
        try:
            res = parse_json_structure(raw)
        except Exception as e:
            return ToolResult(score=0, flags=['json_structure'], data={'valid': False, 'error': str(e)}, error=str(e))
        return ToolResult(score=100, flags=['json_structure'], data=res, report={'findings': [res]})


if __name__ == '__main__':  # pragma: no cover
    JsonStructure().main()
