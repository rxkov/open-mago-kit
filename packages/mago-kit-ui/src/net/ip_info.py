"""IP address classification/normalization (stdlib ipaddress, native)."""
from __future__ import annotations

import ipaddress
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def ip_info(target: str) -> dict[str, Any]:
    ip = ipaddress.ip_address(target.strip())
    info: dict[str, Any] = {
        "input": target,
        "address": str(ip),
        "version": ip.version,
        "is_private": ip.is_private,
        "is_global": ip.is_global,
        "is_loopback": ip.is_loopback,
        "is_multicast": ip.is_multicast,
        "is_reserved": ip.is_reserved,
        "is_link_local": ip.is_link_local,
        "is_unspecified": ip.is_unspecified,
        "reverse_pointer": ip.reverse_pointer,
    }
    if ip.version == 4:
        info["is_private_rfc1918"] = ip.is_private
    return info


class IPInfo(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="ip_info", description="IP address classification and normalization (stdlib)", input_types=["ip"], category="network", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        try:
            res = ip_info(target)
            return ToolResult(score=0, flags=["ip_info"], data=res, report={"findings": [res]})
        except Exception as e:
            return ToolResult(score=0, flags=["ip_info", "error"], data={"error": str(e)}, report={"findings": []})


if __name__ == "__main__":  # pragma: no cover
    IPInfo().main()
