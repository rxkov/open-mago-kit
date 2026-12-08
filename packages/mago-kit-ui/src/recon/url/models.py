"""Wayback URL mining models."""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class WaybackParamRecord:
    original: str
    normalized: str
    host: str
    path: str
    params: dict[str, list[str]] = field(default_factory=dict)
    has_params: bool = False
    source: str = "wayback"
    timestamp: str | None = None
