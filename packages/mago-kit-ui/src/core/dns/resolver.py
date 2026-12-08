"""dnspython-backed DNS resolver wrapper with normalized output."""
from __future__ import annotations

from typing import Any

from core.dns.models import DNSResult

try:
    import dns.exception
    import dns.resolver
except ImportError:  # pragma: no cover - optional dependency
    dns = None  # type: ignore
    dns_resolver = None
else:
    dns_resolver = dns.resolver


SUPPORTED_TYPES = {"A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA", "PTR", "SRV"}


def _get_resolver(timeout: float = 8.0):
    if dns_resolver is None:
        raise ImportError(
            "dnspython is required for DNS resolution. Install with: pip install mago-kit[dns]"
        )
    resolver = dns_resolver.Resolver()
    resolver.timeout = timeout
    resolver.lifetime = timeout
    return resolver


def _normalize_error(exc: Exception) -> str:
    name = exc.__class__.__name__.lower()
    if "nxdomain" in name:
        return "nxdomain"
    if "noanswer" in name:
        return "noanswer"
    if "nonameservers" in name or "servfail" in name:
        return "servfail"
    if "timeout" in name or "lifetime" in name:
        return "timeout"
    return name or "error"


def _record_to_dict(rdata: Any, rdtype: str, ttl: int | None) -> dict[str, Any]:
    rdtype = rdtype.upper()
    rec: dict[str, Any] = {"ttl": ttl} if ttl is not None else {}
    if rdtype == "MX":
        rec.update({"preference": int(getattr(rdata, "preference", 0)), "value": str(getattr(rdata, "exchange", rdata)).rstrip(".")})
    elif rdtype == "SOA":
        rec.update({
            "mname": str(getattr(rdata, "mname", "")).rstrip("."),
            "rname": str(getattr(rdata, "rname", "")).rstrip("."),
            "serial": int(getattr(rdata, "serial", 0)),
        })
    elif rdtype == "SRV":
        rec.update({
            "priority": int(getattr(rdata, "priority", 0)),
            "weight": int(getattr(rdata, "weight", 0)),
            "port": int(getattr(rdata, "port", 0)),
            "value": str(getattr(rdata, "target", "")).rstrip("."),
        })
    elif rdtype == "TXT":
        txt = getattr(rdata, "strings", None)
        if txt:
            value = "".join(part.decode("utf-8", errors="replace") if isinstance(part, bytes) else str(part) for part in txt)
        else:
            value = str(rdata).strip('"')
        rec["value"] = value
    else:
        if hasattr(rdata, "to_text"):
            value = rdata.to_text()
        elif hasattr(rdata, "address"):
            value = str(rdata.address)
        else:
            value = str(rdata)
        rec["value"] = value.strip('"').rstrip(".") if rdtype in {"CNAME", "NS", "PTR"} else value.strip('"')
    return rec


def resolve(name: str, rdtype: str = "A", timeout: float = 8.0) -> DNSResult:
    rdtype = rdtype.upper()
    if rdtype not in SUPPORTED_TYPES:
        return DNSResult(name=name, rdtype=rdtype, error="unsupported_type")
    try:
        resolver = _get_resolver(timeout=timeout)
        answers = resolver.resolve(name, rdtype)
        ttl = getattr(getattr(answers, "rrset", None), "ttl", None)
        records = [_record_to_dict(r, rdtype, ttl) for r in answers]
        return DNSResult(name=name, rdtype=rdtype, records=records)
    except ImportError as e:
        return DNSResult(name=name, rdtype=rdtype, error=str(e))
    except Exception as e:
        return DNSResult(name=name, rdtype=rdtype, error=_normalize_error(e))
