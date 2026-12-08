"""
Module: packages/mago-kit-ui/src/adapters/wireless/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from adapters.common.base import ExternalAdapter, SimpleRegistry


class WirelessAdapter(ExternalAdapter):
    mode='external-only'
class WirelessAdapterRegistry(SimpleRegistry):
    pass
__all__=['WirelessAdapter','WirelessAdapterRegistry']
