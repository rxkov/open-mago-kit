"""
Module: packages/mago-kit-ui/src/adapters/binary/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from adapters.common.base import ExternalAdapter, SimpleRegistry
from adapters.common.models import AdapterCommand


def parse_elf_header(data: bytes) -> dict[str, object]:
    if data[:4] != b'\x7fELF':
        return {'format':'unknown'}
    bits = 64 if len(data)>4 and data[4]==2 else 32
    endian = 'little' if len(data)>5 and data[5]==1 else 'big'
    return {'format':'elf','bits':bits,'endian':endian}

class BinaryAdapter(ExternalAdapter):
    mode='external-adapter'
class BinaryAdapterRegistry(SimpleRegistry):
    pass
__all__=['AdapterCommand','BinaryAdapter','BinaryAdapterRegistry','parse_elf_header']
