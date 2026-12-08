"""IOC identifier scanner."""
from __future__ import annotations

from collections import Counter
from pathlib import Path

from intel.ioc.models import IOCMatch, IOCScanResult
from intel.ioc.ranking import dedupe, mark_fragments, rank
from intel.ioc.rules import RULES


def _normalize(ioc_type: str, value: str) -> str:
    v = value.strip()
    if ioc_type in {"domain", "email", "cve"}:
        return v.lower().rstrip(".")
    if ioc_type == "url":
        return v.rstrip(").,;]")
    return v


def scan_text(text: str, *, types: list[str] | None = None, input_kind: str = "text") -> IOCScanResult:
    allowed = set(types) if types else None
    matches: list[IOCMatch] = []
    for rule in RULES:
        if allowed and rule["type"] not in allowed:
            continue
        for m in rule["pattern"].finditer(text):
            value = m.group(0)
            ioc_type = rule["type"]
            match = IOCMatch(
                type=ioc_type,
                value=value,
                normalized=_normalize(ioc_type, value),
                start=m.start(),
                end=m.end(),
                confidence=float(rule["confidence"]),
                rarity=float(rule.get("rarity", 0.5)),
                rule=str(rule["rule"]),
            )
            matches.append(match)

    mark_fragments(text, matches)
    matches = rank(dedupe(matches))
    stats = {
        "total": len(matches),
        "by_type": dict(Counter(m.type for m in matches)),
    }
    return IOCScanResult(input_kind=input_kind, matches=matches, stats=stats)


def scan_file(path: str | Path, **kwargs) -> IOCScanResult:
    p = Path(path)
    text = p.read_text(errors="replace")
    return scan_text(text, input_kind="file", **kwargs)
