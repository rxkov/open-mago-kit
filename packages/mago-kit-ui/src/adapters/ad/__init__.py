"""
Module: packages/mago-kit-ui/src/adapters/ad/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from .base import ADAdapter
from .models import AdapterNotConfiguredError, ADCommand
from .registry import ADAdapterRegistry

__all__ = ["ADAdapter", "ADAdapterRegistry", "ADCommand", "AdapterNotConfiguredError"]
