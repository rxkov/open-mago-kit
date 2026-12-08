"""IOC models."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class IOCMatch:
    type: str
    value: str
    normalized: str
    start: int
    end: int
    confidence: float
    rule: str
    rarity: float = 0.5
    fragment: bool = False
    tags: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "type": self.type,
            "value": self.value,
            "normalized": self.normalized,
            "start": self.start,
            "end": self.end,
            "confidence": self.confidence,
            "rule": self.rule,
            "rarity": self.rarity,
            "fragment": self.fragment,
            "tags": list(self.tags),
        }


@dataclass
class IOCScanResult:
    input_kind: str
    matches: list[IOCMatch] = field(default_factory=list)
    stats: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "input_kind": self.input_kind,
            "matches": [m.to_dict() for m in self.matches],
            "stats": dict(self.stats),
        }
