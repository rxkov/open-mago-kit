from adapters.common.base import ExternalAdapter, SimpleRegistry


class FirmwareAdapter(ExternalAdapter):
    mode='external-only'
class FirmwareAdapterRegistry(SimpleRegistry):
    pass
__all__=['FirmwareAdapter','FirmwareAdapterRegistry']
