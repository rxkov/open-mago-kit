"""Static string extraction (FLOSS/strings-inspired subset, native).

Extracts ASCII and UTF-16LE printable strings from binary data. No decoding/emulation.
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

_ASCII_RE = re.compile(rb"[\x20-\x7e\t]{%d,}")
_UTF16LE_RE = re.compile(rb"(?:[\x20-\x7e]\x00){%d,}")


def extract_strings(data: bytes, min_len: int = 4, limit: int = 2000) -> dict[str, Any]:
    ascii_pat = re.compile(rb"[\x20-\x7e\t]{%d,}" % min_len)
    utf16_pat = re.compile(rb"(?:[\x20-\x7e]\x00){%d,}" % min_len)
    strings: list[dict[str, Any]] = []
    seen = set()
    for m in ascii_pat.finditer(data):
        s = m.group(0).decode("ascii", errors="ignore")
        if s not in seen:
            seen.add(s)
            strings.append({"offset": m.start(), "encoding": "ascii", "value": s[:500]})
        if len(strings) >= limit:
            break
    if len(strings) < limit:
        for m in utf16_pat.finditer(data):
            raw = m.group(0)
            try:
                s = raw.decode("utf-16-le", errors="ignore")
            except Exception:
                continue
            if s not in seen:
                seen.add(s)
                strings.append({"offset": m.start(), "encoding": "utf-16le", "value": s[:500]})
            if len(strings) >= limit:
                break
    strings.sort(key=lambda x: x["offset"])
    return {"count": len(strings), "strings": strings, "min_len": min_len}


def extract_strings_from_file(path: str | Path, min_len: int = 4, limit: int = 2000) -> dict[str, Any]:
    p = Path(path)
    data = p.read_bytes()
    res = extract_strings(data, min_len=min_len, limit=limit)
    res["path"] = str(p)
    res["size"] = len(data)
    return res


class StringsExtract(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="strings_extract", description="Extract ASCII/UTF-16LE strings from files (FLOSS/strings-inspired subset)", input_types=["file", "path"], category="forensics", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        min_len = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--min-len=")), "4"))
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "2000"))
        res = extract_strings_from_file(target, min_len=min_len, limit=limit)
        return ToolResult(score=min(res["count"], 100), flags=["strings_extract"], data=res, report={"findings": [{"string": s["value"], "offset": s["offset"], "encoding": s["encoding"]} for s in res["strings"][:200]]})


if __name__ == "__main__":  # pragma: no cover
    StringsExtract().main()
