"""
Module: packages/mago-kit-ui/src/intel/normalize/normalizer.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from typing import Any

from .models import TYPE_MAP, NormalizedIOC


def normalize_ioc(raw: dict[str, Any]) -> NormalizedIOC:
    t = str(raw.get("type", "unknown")).lower().strip()
    ioc_type = TYPE_MAP.get(t, t)
    value = str(raw.get("value", "")).strip()
    if ioc_type in {"domain", "email", "url"}:
        value = value.lower()
    conf = int(raw.get("confidence", 50) or 50)
    conf = max(0, min(100, conf))
    sources = raw.get("sources") or ([raw["source"]] if raw.get("source") else [])
    tags = list(raw.get("tags") or [])
    return NormalizedIOC(ioc_type=ioc_type, value=value, confidence=conf, sources=[str(s) for s in sources], tags=[str(t) for t in tags])


def dedupe_iocs(iocs: list[NormalizedIOC]) -> list[NormalizedIOC]:
    merged: dict[tuple[str, str], NormalizedIOC] = {}
    for ioc in iocs:
        k = ioc.key()
        if k not in merged:
            merged[k] = NormalizedIOC(ioc.ioc_type, ioc.value, ioc.confidence, list(ioc.sources), list(ioc.tags))
            continue
        m = merged[k]
        m.confidence = max(m.confidence, ioc.confidence)
        m.sources = sorted(set(m.sources) | set(ioc.sources))
        m.tags = sorted(set(m.tags) | set(ioc.tags))
    return list(merged.values())
