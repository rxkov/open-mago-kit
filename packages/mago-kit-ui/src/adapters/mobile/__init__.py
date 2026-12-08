from adapters.common.base import ExternalAdapter, SimpleRegistry
from adapters.common.models import AdapterCommand


class MobileAdapter(ExternalAdapter):
    mode='external-adapter'
class MobileAdapterRegistry(SimpleRegistry):
    pass
__all__=['AdapterCommand','MobileAdapter','MobileAdapterRegistry']
