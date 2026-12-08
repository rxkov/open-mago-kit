"""HTTP helpers for cloud misconfiguration scanning."""

from __future__ import annotations

from core.http.client import HTTPClient

TIMEOUT = 10
USER_AGENT = "mago-kit/0.1.0"
HEADERS = {"User-Agent": USER_AGENT}

_MAX_BODY_BYTES = 4096


def head(url: str) -> tuple[int, dict]:
    """Send HEAD; return ``(status_code, headers)``, or ``(0, {})`` on failure."""
    result = HTTPClient(timeout=TIMEOUT, user_agent=USER_AGENT, retries=1).request_raw(
        "HEAD", url, headers=HEADERS
    )
    return result.status_code, result.headers


def get_text(url: str) -> tuple[int, str]:
    """Send GET; return ``(status_code, body_text)``, or ``(0, "")`` on failure."""
    result = HTTPClient(timeout=TIMEOUT, user_agent=USER_AGENT, retries=1).request_raw(
        "GET", url, headers=HEADERS
    )
    return result.status_code, result.text[:_MAX_BODY_BYTES]


__all__ = ["HEADERS", "TIMEOUT", "USER_AGENT", "get_text", "head"]
