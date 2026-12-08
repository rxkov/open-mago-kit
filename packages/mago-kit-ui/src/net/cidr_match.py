"""CIDR/IP scope matching utility (stdlib ipaddress, pipeline)."""
from __future__ import annotations

import ipaddress
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def cidr_match(ip: str, cidrs: list[str]) -> dict[str, Any]:
    addr = ipaddress.ip_address(ip.strip())
    matches = []
    for c in cidrs:
        try:
            net = ipaddress.ip_network(c.strip(), strict=False)
            if addr in net:
                matches.append(str(net))
        except Exception:
            continue
    return {"ip": str(addr), "cidrs": cidrs, "matches": matches, "in_scope": bool(matches)}


class CIDRMatch(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="cidr_match", description="Check if IP belongs to any CIDR in a list (scope/pipeline utility)", input_types=["ip"], category="network", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        cidrs = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--cidrs=")), [])
        res = cidr_match(target, cidrs)
        return ToolResult(score=100 if res["in_scope"] else 0, flags=["cidr_match"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    CIDRMatch().main()
