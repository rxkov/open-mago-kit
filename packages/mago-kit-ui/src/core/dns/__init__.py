"""Core DNS wrapper for mago-kit."""
from core.dns.models import DNSRecord, DNSResult
from core.dns.resolver import resolve

__all__ = ["DNSRecord", "DNSResult", "resolve"]
