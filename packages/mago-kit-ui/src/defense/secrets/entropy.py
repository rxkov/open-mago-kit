"""
Module: packages/mago-kit-ui/src/defense/secrets/entropy.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import math
import re

_TOKEN_RE = re.compile(r"[A-Za-z0-9+/=_\-]{20,}")


def shannon_entropy(value: str) -> float:
    if not value:
        return 0.0
    freq: dict[str, int] = {}
    for ch in value:
        freq[ch] = freq.get(ch, 0) + 1
    length = len(value)
    return -sum((count / length) * math.log2(count / length) for count in freq.values())


def looks_like_secret_token(value: str, threshold: float, min_length: int) -> bool:
    if len(value) < min_length:
        return False
    if value.islower() or value.isupper() or value.isdigit():
        return False
    classes = sum([bool(re.search(r"[a-z]", value)), bool(re.search(r"[A-Z]", value)), bool(re.search(r"[0-9]", value)), bool(re.search(r"[^A-Za-z0-9]", value))])
    if classes < 2:
        return False
    return shannon_entropy(value) >= threshold


def iter_entropy_candidates(text: str) -> list[tuple[str, int]]:
    return [(m.group(0), m.start()) for m in _TOKEN_RE.finditer(text)]
