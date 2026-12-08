"""
Module: packages/mago-kit-ui/src/intel/normalize/stix.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import uuid

from .models import NormalizedIOC

_PATTERNS = {
    "ipv4": lambda v: f"[ipv4-addr:value = '{v}']",
    "ipv6": lambda v: f"[ipv6-addr:value = '{v}']",
    "domain": lambda v: f"[domain-name:value = '{v}']",
    "url": lambda v: f"[url:value = '{v}']",
    "email": lambda v: f"[email-addr:value = '{v}']",
}


def to_stix_bundle(iocs: list[NormalizedIOC]) -> dict[str, object]:
    objs = []
    for ioc in iocs:
        pat_fn = _PATTERNS.get(ioc.ioc_type)
        if not pat_fn:
            continue
        objs.append({
            "type": "indicator",
            "spec_version": "2.1",
            "id": f"indicator--{uuid.uuid5(uuid.NAMESPACE_URL, ioc.ioc_type+':'+ioc.value)}",
            "pattern_type": "stix",
            "pattern": pat_fn(ioc.value),
            "confidence": ioc.confidence,
            "labels": ioc.tags or ["ioc"],
        })
    return {"type": "bundle", "id": f"bundle--{uuid.uuid4()}", "objects": objs}
