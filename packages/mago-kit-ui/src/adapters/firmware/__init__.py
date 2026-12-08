"""
Module: packages/mago-kit-ui/src/adapters/firmware/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from adapters.common.base import ExternalAdapter, SimpleRegistry


class FirmwareAdapter(ExternalAdapter):
    mode='external-only'
class FirmwareAdapterRegistry(SimpleRegistry):
    pass
__all__=['FirmwareAdapter','FirmwareAdapterRegistry']
