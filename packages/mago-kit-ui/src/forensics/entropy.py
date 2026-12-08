"""File entropy analysis (packed/encrypted indicator, Binwalk/DIE-adjacent)."""
from __future__ import annotations

import math
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def shannon_entropy(data: bytes) -> float:
    if not data:
        return 0.0
    freq = [0] * 256
    for b in data:
        freq[b] += 1
    ent = 0.0
    ln = len(data)
    for c in freq:
        if c:
            p = c / ln
            ent -= p * math.log2(p)
    return round(ent, 4)


def analyze_entropy(path: str | Path, chunk_size: int = 4096, high_threshold: float = 7.2) -> dict[str, Any]:
    p = Path(path)
    data = p.read_bytes()
    overall = shannon_entropy(data)
    chunks = []
    for off in range(0, len(data), chunk_size):
        chunk = data[off:off + chunk_size]
        e = shannon_entropy(chunk)
        chunks.append({"offset": off, "size": len(chunk), "entropy": e, "high": e >= high_threshold})
    high_chunks = [c for c in chunks if c["high"]]
    return {
        "path": str(p),
        "size": len(data),
        "entropy": overall,
        "high_threshold": high_threshold,
        "chunk_size": chunk_size,
        "chunks": chunks[:500],
        "high_chunk_count": len(high_chunks),
        "high_entropy": overall >= high_threshold,
    }


class Entropy(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="entropy",
            description="Compute file Shannon entropy and flag high-entropy chunks (packed/encrypted indicator)",
            input_types=["file", "path"],
            category="forensics",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = analyze_entropy(target)
        score = int(res["entropy"] * 12.5)
        return ToolResult(score=min(score, 100), flags=["entropy"], data=res, report={"findings": [{"entropy": res["entropy"], "high_entropy": res["high_entropy"], "high_chunk_count": res["high_chunk_count"]}]})


if __name__ == "__main__":  # pragma: no cover
    Entropy().main()
