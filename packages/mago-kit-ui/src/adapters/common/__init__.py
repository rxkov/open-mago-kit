"""
Module: packages/mago-kit-ui/src/adapters/common/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from .base import ExternalAdapter, SimpleRegistry
from .models import AdapterCommand, AdapterNotConfiguredError

__all__=['AdapterCommand','AdapterNotConfiguredError','ExternalAdapter','SimpleRegistry']
