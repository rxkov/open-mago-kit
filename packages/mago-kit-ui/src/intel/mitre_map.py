"""MITRE ATT&CK mapping lookup and Navigator layer export (native integration)."""
from __future__ import annotations

from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.mitre import MITRE


def mitre_lookup(target: str, mode: str = "tool") -> dict[str, Any]:
    target = target.strip()
    if mode == "technique" or target.upper().startswith("T"):
        tid = target.upper()
        tools = MITRE.tools_for_technique(tid)
        return {"query": target, "mode": "technique", "technique": tid, "tools": tools, "count": len(tools)}
    if mode == "layer":
        tools = [t.strip() for t in target.split(",") if t.strip()] if target else None
        layer = MITRE.navigator_layer(tools=tools, title="MAGO-KIT Coverage")
        return {"query": target, "mode": "layer", "layer": layer, "technique_count": len(layer.get("techniques", []))}
    # default: tool
    techs = MITRE.techniques_for_tool(target)
    return {
        "query": target,
        "mode": "tool",
        "techniques": [{"id": t.id, "name": t.name, "tactic": t.tactic} for t in techs],
        "count": len(techs),
    }


class MitreMap(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="mitre_map",
            description="Lookup MITRE ATT&CK mappings for tools/techniques or export Navigator layer",
            input_types=["text", "tool", "technique"],
            category="intel",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        mode = "tool"
        if "--technique" in flags:
            mode = "technique"
        elif "--layer" in flags:
            mode = "layer"
        mode_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--mode=")), None)
        if mode_flag:
            mode = mode_flag
        res = mitre_lookup(target, mode=mode)
        return ToolResult(score=res.get("count", res.get("technique_count", 0)), flags=["mitre_map"], data=res, report={"findings": res.get("techniques", res.get("tools", []))})


if __name__ == "__main__":  # pragma: no cover
    MitreMap().main()
