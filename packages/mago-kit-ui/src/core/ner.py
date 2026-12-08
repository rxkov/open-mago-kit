"""
NER extraction post-processor (#1167).

Regex-based Named Entity Recognition for OSINT-relevant IOC types.
Pure function — no external dependencies.
"""

import re
from typing import TypedDict

# ---------------------------------------------------------------------------
# Compiled patterns
# ---------------------------------------------------------------------------

_PATTERNS: list[tuple[str, re.Pattern]] = [
    ("sha256", re.compile(r"\b[0-9a-fA-F]{64}\b")),
    ("sha1", re.compile(r"\b[0-9a-fA-F]{40}\b")),
    ("md5", re.compile(r"\b[0-9a-fA-F]{32}\b")),
    ("cve", re.compile(r"\bCVE-\d{4}-\d{4,7}\b", re.IGNORECASE)),
    ("email", re.compile(r"\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b")),
    ("ip", re.compile(r"\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b")),
    (
        "domain",
        re.compile(
            r"\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)"
            r"+(?:com|net|org|edu|gov|io|co|uk|de|ru|cn|fr|jp|br|au|info|biz|xyz|onion|mil)\b",
            re.IGNORECASE,
        ),
    ),
]

# Hashes must not overlap — sha256 wins over sha1 over md5 (longer match first)
_HASH_TYPES = {"sha256", "sha1", "md5"}


class Entity(TypedDict):
    type: str
    value: str
    start: int
    end: int


def extract_entities(text: str) -> list[Entity]:
    """
    Extract IOC entities from text using regex-based NER.

    Returns a deduplicated, sorted list of Entity dicts with keys:
      type  — "ip" | "domain" | "email" | "md5" | "sha1" | "sha256" | "cve"
      value — matched string (original casing)
      start — start byte offset in text
      end   — end byte offset in text

    Hash patterns are mutually exclusive: a 64-char hex is sha256 only,
    40-char is sha1, 32-char is md5.
    """
    occupied: set[tuple[int, int]] = set()
    results: list[Entity] = []

    for entity_type, pattern in _PATTERNS:
        for m in pattern.finditer(text):
            span = (m.start(), m.end())
            if _overlaps(span, occupied):
                continue
            occupied.add(span)
            results.append(Entity(type=entity_type, value=m.group(), start=m.start(), end=m.end()))

    results.sort(key=lambda e: e["start"])
    return results


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------


def _overlaps(span: tuple[int, int], occupied: set[tuple[int, int]]) -> bool:
    s, e = span
    return any(not (e <= os or s >= oe) for os, oe in occupied)
