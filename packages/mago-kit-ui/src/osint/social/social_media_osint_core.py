"""
social_media_osint_core — Social media OSINT helpers for email/username.
CLI entry point. Core logic in social_media_core.py
"""

from osint._platforms import (
    PLATFORMS,
    github_search_by_email,
    github_user_lookup,
    probe_all_platforms,
    probe_platform,
)
from osint.social_media_core import candidate_usernames, extract_username

__all__ = [
    "PLATFORMS",
    "candidate_usernames",
    "extract_username",
    "github_search_by_email",
    "github_user_lookup",
    "probe_all_platforms",
    "probe_platform",
]
