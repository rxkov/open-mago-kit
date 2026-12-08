"""CIDR/subnet info utility (network foundation, native stdlib ipaddress)."""
from __future__ import annotations

import ipaddress
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def cidr_info(target: str) -> dict[str, Any]:
    net = ipaddress.ip_network(target, strict=False)
    hosts = list(net.hosts()) if net.num_addresses <= 65536 else []
    return {
        "input": target,
        "network": str(net.network_address),
        "prefixlen": net.prefixlen,
        "netmask": str(net.netmask),
        "broadcast": str(net.broadcast_address) if net.version == 4 else None,
        "num_addresses": net.num_addresses,
        "is_private": net.is_private,
        "is_global": net.is_global,
        "version": net.version,
        "sample_hosts": [str(h) for h in hosts[:10]],
    }


class CIDRInfo(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="cidr_info", description="CIDR/subnet info (stdlib ipaddress)", input_types=["cidr", "ip", "network"], category="network", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        try:
            res = cidr_info(target)
            return ToolResult(score=0, flags=["cidr_info"], data=res, report={"findings": [res]})
        except Exception as e:
            return ToolResult(score=0, flags=["cidr_info", "error"], data={"error": str(e)}, report={"findings": []})


if __name__ == "__main__":  # pragma: no cover
    CIDRInfo().main()
