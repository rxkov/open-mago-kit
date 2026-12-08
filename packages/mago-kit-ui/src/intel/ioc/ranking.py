"""Ranking/fragment helpers for IOC matches."""
from __future__ import annotations

from intel.ioc.models import IOCMatch


def _is_word_char(ch: str) -> bool:
    return ch.isalnum() or ch in "._-"


def inside_word(text: str, start: int, end: int) -> bool:
    left = start > 0 and _is_word_char(text[start - 1])
    right = end < len(text) and _is_word_char(text[end])
    return bool(left or right)


def mark_fragments(text: str, matches: list[IOCMatch]) -> None:
    spans = sorted((m.start, m.end, m.type) for m in matches)
    for m in matches:
        frag = inside_word(text, m.start, m.end)
        for s, e, t in spans:
            if (s, e, t) == (m.start, m.end, m.type):
                continue
            if s <= m.start and e >= m.end and (s < m.start or e > m.end):
                frag = True
                break
        m.fragment = frag
        if frag:
            m.confidence = min(m.confidence, 0.5)
            m.tags = list({*m.tags, "fragment"})


def dedupe(matches: list[IOCMatch]) -> list[IOCMatch]:
    seen: set[tuple[str, str, int, int]] = set()
    out: list[IOCMatch] = []
    for m in sorted(matches, key=lambda x: (x.start, -(x.end - x.start), -x.confidence)):
        key = (m.type, m.normalized, m.start, m.end)
        if key in seen:
            continue
        seen.add(key)
        out.append(m)
    return out


def rank(matches: list[IOCMatch]) -> list[IOCMatch]:
    return sorted(matches, key=lambda m: (m.fragment, -m.confidence, m.start, m.end, m.type))
