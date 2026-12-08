"""IOC identification package."""
from intel.ioc.identifier import scan_file, scan_text
from intel.ioc.models import IOCMatch, IOCScanResult

__all__ = ["IOCMatch", "IOCScanResult", "scan_file", "scan_text"]
