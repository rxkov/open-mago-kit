"""
Module: packages/mago-kit-ui/src/net/packet/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(slots=True)
class PacketRecord:
    index: int
    ts: float
    src: str | None = None
    dst: str | None = None
    sport: int | None = None
    dport: int | None = None
    proto: str | None = None
    payload_len: int = 0
    dns: dict[str, Any] | None = None
    http: dict[str, Any] | None = None
    tls: dict[str, Any] | None = None
    extra: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        d = {
            "index": self.index, "ts": self.ts, "src": self.src, "dst": self.dst,
            "sport": self.sport, "dport": self.dport, "proto": self.proto,
            "payload_len": self.payload_len,
        }
        if self.dns:
            d["dns"] = self.dns
        if self.http:
            d["http"] = self.http
        if self.tls:
            d["tls"] = self.tls
        if self.extra:
            d["extra"] = self.extra
        return d
