"""
Module: packages/mago-kit-ui/src/adapters/ad/models.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(slots=True)
class ADCommand:
    argv: list[str]
    requires_confirmation: bool = True
    description: str = ""
    mode: str = "external-wrapper"
    env: dict[str, str] = field(default_factory=dict)


class AdapterNotConfiguredError(RuntimeError):
    pass
