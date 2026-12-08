"""IOC defang/refang utilities (MISP/OpenCTI/CTI workflow subset, native)."""
from __future__ import annotations

import re
from pathlib import Path

from core.contracts import ToolBase, ToolMeta, ToolResult


def defang(text: str) -> str:
    out = text
    # URLs
    def _url(m: re.Match[str]) -> str:
        u = m.group(0)
        u = u.replace("https://", "hxxps[://]", 1).replace("http://", "hxxp[://]", 1)
        return u.replace(".", "[.]")
    out = re.sub(r"https?://[^\s\'\"<>]+", _url, out)
    # IPv4
    out = re.sub(r"\b((?:\d{1,3}\.){3}\d{1,3})\b", lambda m: m.group(1).replace(".", "[.]"), out)
    # emails
    return re.sub(r"\b([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b",
                 lambda m: m.group(1).replace(".", "[.]") + "[@]" + m.group(2).replace(".", "[.]"), out)


def refang(text: str) -> str:
    out = text
    out = out.replace("hxxp", "http").replace("hXXp", "http")
    out = out.replace("[://]", "://").replace("[:]", ":")
    out = out.replace("[.]", ".").replace("(.)", ".").replace("{.}", ".")
    out = out.replace("[@]", "@").replace("(@)", "@")
    return out.replace("[:\\/\\/]", "://")


class Defang(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="defang", description="Defang/refang IOCs for safe sharing (CTI workflow)", input_types=["text", "file"], category="intel", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        mode = "refang" if "--refang" in flags else "defang"
        p = Path(target)
        text = p.read_text(encoding="utf-8", errors="ignore") if p.exists() and p.is_file() else target
        result = refang(text) if mode == "refang" else defang(text)
        return ToolResult(score=0, flags=["defang", mode], data={"mode": mode, "input": text, "output": result}, report={"findings": [{"mode": mode, "output": result}]})


if __name__ == "__main__":  # pragma: no cover
    Defang().main()
