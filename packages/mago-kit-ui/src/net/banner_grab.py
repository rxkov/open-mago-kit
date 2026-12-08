"""Native TCP banner grabber."""
from __future__ import annotations

import socket
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

Connector = Callable[[str, int, float], tuple[bool, bytes]]


def _default_connector(host: str, port: int, timeout: float) -> tuple[bool, bytes]:
    try:
        with socket.create_connection((host, port), timeout=timeout) as s:
            s.settimeout(min(timeout, 1.0))
            try:
                data = s.recv(512)
            except Exception:
                data = b""
            return True, data
    except Exception:
        return False, b""


def grab_banner(host: str, port: int, connector: Connector | None = None, timeout: float = 2.0) -> dict[str, Any]:
    connector = connector or _default_connector
    ok, data = connector(host, port, timeout)
    banner = data.decode("utf-8", errors="replace").strip() if ok else ""
    return {"host": host, "port": port, "open": ok, "banner": banner}


class BannerGrab(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="banner_grab",
            description="TCP banner grab",
            input_types=["host"],
            category="network",
            mode="active",
            credit_cost=8,
        )
    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        port = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--port=")), "80"))
        res = grab_banner(target, port)
        return ToolResult(score=100 if res["open"] else 0, flags=["banner_grab"], data=res)
