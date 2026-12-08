"""Native XML structure parser/summarizer (CLI tool)."""
from __future__ import annotations

import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _summarize(elem: ET.Element, depth: int = 0, max_depth: int = 4) -> dict[str, Any]:
    info: dict[str, Any] = {"tag": elem.tag, "attr_count": len(elem.attrib), "attrs": list(elem.attrib.keys())[:20]}
    text = (elem.text or '').strip()
    if text:
        info["has_text"] = True
        info["text_length"] = len(text)
    children = list(elem)
    info["child_count"] = len(children)
    if children:
        tags = [c.tag for c in children]
        info["child_tags"] = dict(Counter(tags).most_common(20))
        if depth < max_depth:
            # sample first child per tag
            seen = set()
            samples = []
            for c in children:
                if c.tag in seen:
                    continue
                seen.add(c.tag)
                samples.append(_summarize(c, depth + 1, max_depth))
                if len(samples) >= 10:
                    break
            info["children_sample"] = samples
    return info


def parse_xml_structure(text: str) -> dict[str, Any]:
    root = ET.fromstring(text)
    # count all elements
    total = sum(1 for _ in root.iter())
    tags = Counter(e.tag for e in root.iter())
    return {
        "valid": True,
        "root_tag": root.tag,
        "total_elements": total,
        "top_tags": dict(tags.most_common(30)),
        "structure": _summarize(root),
    }


class XmlStructure(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="xml_structure",
            description="Parse XML and summarize structure/tags/attributes (native parser)",
            input_types=["path", "file", "xml"],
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
            res = parse_xml_structure(raw)
        except Exception as e:
            return ToolResult(score=0, flags=['xml_structure'], data={'valid': False, 'error': str(e)}, error=str(e))
        return ToolResult(score=100, flags=['xml_structure'], data=res, report={'findings': [res]})


if __name__ == '__main__':  # pragma: no cover
    XmlStructure().main()
