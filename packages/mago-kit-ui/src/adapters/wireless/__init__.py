from adapters.common.base import ExternalAdapter, SimpleRegistry


class WirelessAdapter(ExternalAdapter):
    mode='external-only'
class WirelessAdapterRegistry(SimpleRegistry):
    pass
__all__=['WirelessAdapter','WirelessAdapterRegistry']
