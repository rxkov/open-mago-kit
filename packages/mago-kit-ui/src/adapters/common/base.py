"""
Module: packages/mago-kit-ui/src/adapters/common/base.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from .models import AdapterCommand


class ExternalAdapter:
    name: str = ""
    tool: str = ""
    mode: str = "external-adapter"

    def build_command(self, action: str, target: str, **kwargs) -> AdapterCommand:
        return AdapterCommand(argv=[self.tool, action, target], tool=self.tool, mode=self.mode, requires_confirmation=True, description=f"{self.name}:{action}")

class SimpleRegistry:
    def __init__(self) -> None:
        self._items = {}
    def register(self, item):
        self._items[item.name] = item
    def get(self, name):
        if name not in self._items:
            from .models import AdapterNotConfiguredError
            raise AdapterNotConfiguredError(name)
        return self._items[name]
    def build(self, name, action, target, **kwargs):
        return self.get(name).build_command(action, target, **kwargs)
