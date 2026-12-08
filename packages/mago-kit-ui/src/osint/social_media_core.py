"""
Core logic for social media OSINT — HTTP helpers and username extraction.
GitHub lookups and platform probing in _platforms.py
"""

from __future__ import annotations

import re


def extract_username(target: str) -> str:
    """If target looks like an email, use the local part as the base username."""
    if "@" in target:
        local = target.split("@", maxsplit=1)[0]
        return re.sub(r"[._\-]", "", local).lower()
    return target.strip().lower()


def candidate_usernames(target: str) -> list[str]:
    """Generate plausible username variants from email or username."""
    candidates = set()
    base = extract_username(target)
    candidates.add(base)
    if "@" in target:
        local = target.split("@", maxsplit=1)[0]
        candidates.add(local)
        clean = re.sub(r"[._\-]+", "", local)
        candidates.add(clean)
        parts = re.split(r"[._\-]", local)
        if len(parts) >= 2:
            candidates.add(parts[0])
            candidates.add(parts[0] + parts[-1])
    return [u for u in candidates if u]
