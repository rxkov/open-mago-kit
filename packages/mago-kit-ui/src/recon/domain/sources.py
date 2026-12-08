"""
Module: packages/mago-kit-ui/src/recon/domain/sources.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Protocol


@dataclass(slots=True)
class SourceResult:
    source: str
    domain: str
    subdomains: set[str] = field(default_factory=set)
    provenance: dict[str, Any] = field(default_factory=dict)
    error: str | None = None


class PassiveSource(Protocol):
    name: str
    def collect(self, domain: str) -> SourceResult: ...
