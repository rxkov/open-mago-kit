"""
Module: packages/mago-kit-ui/src/adapters/common/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(slots=True)
class AdapterCommand:
    argv: list[str]
    tool: str
    mode: str
    requires_confirmation: bool = True
    description: str = ""
    metadata: dict[str, str] = field(default_factory=dict)

class AdapterNotConfiguredError(RuntimeError):
    pass
