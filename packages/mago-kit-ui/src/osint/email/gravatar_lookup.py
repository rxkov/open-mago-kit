#!/usr/bin/env python3
"""
gravatar_lookup.py -- Resolve Gravatar profile from email address.
Usage: python3 gravatar_lookup.py <email>
"""

import hashlib

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


def _email_hash(email: str) -> str:
    return hashlib.md5(email.strip().lower().encode()).hexdigest()


def _fetch_profile(email_hash: str) -> dict:
    result = fetch_json(f"https://en.gravatar.com/{email_hash}.json")
    return result if isinstance(result, dict) else {}


class GravatarLookup(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="gravatar_lookup",
            description="Resolve Gravatar profile and avatar from email",
            input_types=["email"],
            category="osint",
            estimated_duration=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        h = _email_hash(target)
        profile_data = _fetch_profile(h)
        entries = profile_data.get("entry", [])

        if not entries:
            return ToolResult(
                score=0,
                data={"email": target, "hash": h, "status": "not_found", "avatar_url": f"https://gravatar.com/avatar/{h}?d=404"},
            )

        entry = entries[0]
        display_name = entry.get("displayName", "")
        preferred_username = entry.get("preferredUsername", "")
        profile_url = entry.get("profileUrl", "")
        thumbnail = entry.get("thumbnailUrl", "")
        photos = [p.get("value", "") for p in entry.get("photos", [])]
        accounts = [{"domain": a.get("domain", ""), "display": a.get("display", ""), "url": a.get("url", "")} for a in entry.get("accounts", [])]

        score = 15 + (10 if display_name else 0) + (5 * len(accounts))

        return ToolResult(
            score=min(score, 60),
            data={
                "email": target,
                "hash": h,
                "status": "found",
                "display_name": display_name,
                "username": preferred_username,
                "profile_url": profile_url,
                "avatar_url": thumbnail or f"https://gravatar.com/avatar/{h}",
                "photos": photos,
                "accounts": accounts,
            },
            flags=["gravatar_profile"] if display_name else [],
        )


if __name__ == "__main__":  # pragma: no cover
    GravatarLookup().main()  # pragma: no cover
