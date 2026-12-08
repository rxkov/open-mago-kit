"""Hash type identification (heuristic)."""
from __future__ import annotations

import re
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

HEX = re.compile(r"^[a-fA-F0-9]+$")
B64 = re.compile(r"^[A-Za-z0-9+/=]+$")


def identify_hash(value: str) -> dict[str, Any]:
    v = value.strip()
    cands = []
    if HEX.match(v):
        n = len(v)
        mapping = {32: "md5", 40: "sha1", 56: "sha224", 64: "sha256", 96: "sha384", 128: "sha512"}
        if n in mapping:
            cands.append({"name": mapping[n], "confidence": "high"})
    if v.startswith("$2a$") or v.startswith("$2b$") or v.startswith("$2y$"):
        cands.append({"name": "bcrypt", "confidence": "high"})
    if v.startswith("$6$"):
        cands.append({"name": "sha512crypt", "confidence": "high"})
    if re.match(r"^\$argon2", v):
        cands.append({"name": "argon2", "confidence": "high"})
    if not cands and B64.match(v) and len(v) % 4 == 0:
        cands.append({"name": "base64-or-unknown", "confidence": "low"})
    if not cands:
        cands.append({"name": "unknown", "confidence": "low"})
    return {"input": v, "candidates": cands}


class HashIdentify(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="hash_identify",
            description="Heuristic hash type identification",
            input_types=["hash", "text"],
            category="crypto",
            mode="passive",
            credit_cost=5,
        )
    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = identify_hash(target)
        score = 100 if res["candidates"][0]["name"] != "unknown" else 0
        return ToolResult(score=score, flags=["hash_identify"], data=res)
