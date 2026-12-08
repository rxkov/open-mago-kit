"""DNS models for mago-kit core DNS wrapper."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class DNSRecord:
    value: str
    ttl: int | None = None
    extra: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        d: dict[str, Any] = {"value": self.value}
        if self.ttl is not None:
            d["ttl"] = self.ttl
        if self.extra:
            d.update(self.extra)
        return d


@dataclass
class DNSResult:
    name: str
    rdtype: str
    records: list[dict[str, Any]] = field(default_factory=list)
    error: str | None = None
    source: str = "dnspython"

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "rdtype": self.rdtype,
            "records": self.records,
            "error": self.error,
            "source": self.source,
        }
