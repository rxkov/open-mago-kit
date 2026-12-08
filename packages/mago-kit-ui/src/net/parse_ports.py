"""Port range/list parser utility (native, bounded)."""
from __future__ import annotations

from core.contracts import ToolBase, ToolMeta, ToolResult


def parse_ports(spec: str, max_ports: int = 4096) -> list[int]:
    ports: set[int] = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            start, end = int(a), int(b)
            if start > end:
                start, end = end, start
            for p in range(start, end + 1):
                ports.add(p)
                if len(ports) >= max_ports:
                    return sorted(ports)
        else:
            ports.add(int(part))
            if len(ports) >= max_ports:
                break
    return sorted(p for p in ports if 1 <= p <= 65535)


class ParsePorts(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="parse_ports", description="Parse port list/ranges (e.g. 80,443,8000-8010)", input_types=["text"], category="network", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        ports = parse_ports(target)
        return ToolResult(score=0, flags=["parse_ports"], data={"spec": target, "ports": ports, "count": len(ports)}, report={"findings": ports[:200]})


if __name__ == "__main__":  # pragma: no cover
    ParsePorts().main()
