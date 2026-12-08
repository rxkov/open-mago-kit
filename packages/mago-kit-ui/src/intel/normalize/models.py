"""
Module: packages/mago-kit-ui/src/intel/normalize/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field

TYPE_MAP = {
    "ip": "ipv4", "ipv4": "ipv4", "ipv6": "ipv6", "domain": "domain", "hostname": "domain",
    "url": "url", "email": "email", "md5": "hash-md5", "sha1": "hash-sha1", "sha256": "hash-sha256",
    "cve": "vulnerability",
}


@dataclass(slots=True)
class NormalizedIOC:
    ioc_type: str
    value: str
    confidence: int = 50
    sources: list[str] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)

    def key(self) -> tuple[str, str]:
        return (self.ioc_type, self.value)

    def as_dict(self) -> dict[str, object]:
        return {"type": self.ioc_type, "value": self.value, "confidence": self.confidence, "sources": self.sources, "tags": self.tags}
