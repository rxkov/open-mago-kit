"""
Module: packages/mago-kit-ui/src/adapters/mobile/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from adapters.common.base import ExternalAdapter, SimpleRegistry
from adapters.common.models import AdapterCommand


class MobileAdapter(ExternalAdapter):
    mode='external-adapter'
class MobileAdapterRegistry(SimpleRegistry):
    pass
__all__=['AdapterCommand','MobileAdapter','MobileAdapterRegistry']
