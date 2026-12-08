from __future__ import annotations

from abc import ABC, abstractmethod

from .models import ADCommand


class ADAdapter(ABC):
    name: str
    tool: str
    mode: str = "external-wrapper"

    @abstractmethod
    def build_command(self, action: str, target: str, **kwargs) -> ADCommand:
        raise NotImplementedError

    def describe(self) -> dict[str, str]:
        return {"name": self.name, "tool": self.tool, "mode": self.mode}
