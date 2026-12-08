"""CIDR parsing and expansion utilities."""
from __future__ import annotations

import ipaddress
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def parse_cidr(cidr: str) -> dict[str, Any]:
    net = ipaddress.ip_network(cidr, strict=False)
    return {"cidr": str(net), "version": net.version, "size": net.num_addresses, "network": str(net.network_address), "broadcast": str(net.broadcast_address) if net.version == 4 else None}

def expand_cidr(cidr: str, limit: int = 1024) -> list[str]:
    net = ipaddress.ip_network(cidr, strict=False)
    out = []
    for i, ip in enumerate(net.hosts() if net.num_addresses > 2 else net):
        if i >= limit:
            break
        out.append(str(ip))
    return out

class CIDRUtils(ToolBase):
    def meta(self):
        return ToolMeta(name="cidr_utils", description="Parse and expand CIDR ranges", input_types=["cidr"], category="recon", mode="passive", credit_cost=5)

    def execute(self, target, flags: list[str] | None = None):
        flags = ToolBase.normalize_flags(flags)
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "256"))
        info = parse_cidr(target)
        ips = expand_cidr(target, limit=limit)
        return ToolResult(score=100, flags=["cidr_utils"], data={"info": info, "ips": ips, "count": len(ips)})
