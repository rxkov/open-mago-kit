"""CIDR expansion utility (bounded, stdlib ipaddress)."""
from __future__ import annotations

import ipaddress

from core.contracts import ToolBase, ToolMeta, ToolResult


def expand_cidr(target: str, limit: int = 256) -> dict[str, object]:
    net = ipaddress.ip_network(target, strict=False)
    limit = max(1, min(int(limit), 4096))
    hosts = []
    # for /31,/32 or small nets, include network addresses appropriately
    iterable = net.hosts() if net.num_addresses > 2 else net
    for i, ip in enumerate(iterable):
        if i >= limit:
            break
        hosts.append(str(ip))
    return {
        "input": target,
        "network": str(net),
        "num_addresses": net.num_addresses,
        "limit": limit,
        "count": len(hosts),
        "truncated": net.num_addresses > limit,
        "hosts": hosts,
    }


class CIDRExpand(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="cidr_expand", description="Expand CIDR to host list (bounded, default 256 max 4096)", input_types=["cidr", "network"], category="network", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "256"))
        res = expand_cidr(target, limit=limit)
        return ToolResult(score=0, flags=["cidr_expand"], data=res, report={"findings": res["hosts"][:100]})


if __name__ == "__main__":  # pragma: no cover
    CIDRExpand().main()
