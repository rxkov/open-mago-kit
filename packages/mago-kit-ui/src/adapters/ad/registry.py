"""
Module: packages/mago-kit-ui/src/adapters/ad/registry.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from .base import ADAdapter
from .models import AdapterNotConfiguredError, ADCommand


class ADAdapterRegistry:
    def __init__(self) -> None:
        self._adapters: dict[str, ADAdapter] = {}

    def register(self, adapter: ADAdapter) -> None:
        self._adapters[adapter.name] = adapter

    def get(self, name: str) -> ADAdapter:
        try:
            return self._adapters[name]
        except KeyError as e:
            raise AdapterNotConfiguredError(name) from e

    def build(self, name: str, action: str, target: str, **kwargs) -> ADCommand:
        cmd = self.get(name).build_command(action, target, **kwargs)
        if not cmd.mode:
            cmd.mode = "external-wrapper"
        return cmd
