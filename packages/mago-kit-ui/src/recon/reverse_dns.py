"""Native reverse DNS lookup."""
from __future__ import annotations

import socket
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

Resolver = Callable[[str], str]


def _default_resolver(ip: str) -> str:
    try:
        host, _, _ = socket.gethostbyaddr(ip)
        return host
    except Exception:
        return ""


def reverse_lookup(ip: str, resolver: Resolver | None = None) -> dict[str, Any]:
    resolver = resolver or _default_resolver
    hostname = resolver(ip) or ""
    return {"ip": ip, "hostname": hostname, "found": bool(hostname)}


class ReverseDNS(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="reverse_dns",
            description="Reverse DNS (PTR) lookup",
            input_types=["ip"],
            category="recon",
            mode="passive",
            credit_cost=5,
        )
    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = reverse_lookup(target)
        return ToolResult(score=100 if res["found"] else 0, flags=["reverse_dns"], data=res)


if __name__ == "__main__":  # pragma: no cover
    ReverseDNS().main()
