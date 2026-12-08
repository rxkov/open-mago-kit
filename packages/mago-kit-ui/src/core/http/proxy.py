"""Proxy discovery and reachability helpers.

The configured proxy is only probed when it is actually needed, and the result
is cached. Set ``MAGO_PROXY_PROBE=0`` to trust the configured proxy without a
network probe.
"""

from __future__ import annotations

import os
import socket
from functools import lru_cache
from urllib.parse import urlsplit

from core.config import tor_proxy


def proxy_reachable(host: str, port: int, timeout: float = 0.5) -> bool:
    """Return ``True`` when a TCP connection to ``host:port`` succeeds."""
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


@lru_cache(maxsize=16)
def _reachable_cached(host: str, port: int, timeout: float) -> bool:
    return proxy_reachable(host, port, timeout)


def _proxy_endpoint(proxy: str) -> tuple[str, int] | None:
    candidate = proxy if "://" in proxy else f"socks5h://{proxy}"
    parts = urlsplit(candidate)
    if not parts.hostname:
        return None
    try:
        port = parts.port
    except ValueError:
        return None
    return parts.hostname, port or (1080 if parts.scheme.startswith("socks") else 8080)


def resolve_proxy(explicit: str | None = None) -> str:
    """Resolve the proxy to use.

    ``explicit`` wins when provided (an empty string disables the proxy).
    Otherwise the configured proxy is used if it is reachable (or when probing
    is disabled via ``MAGO_PROXY_PROBE=0``).
    """
    if explicit is not None:
        return explicit

    configured = tor_proxy()
    if not configured:
        return ""
    if os.environ.get("MAGO_PROXY_PROBE", "1").strip() == "0":
        return configured

    endpoint = _proxy_endpoint(configured)
    if endpoint is None:
        return ""
    host, port = endpoint
    return configured if _reachable_cached(host, port, 0.5) else ""


def proxies_for(proxy: str | None) -> dict[str, str] | None:
    """Return a requests-style proxy mapping, or ``None`` when disabled."""
    if not proxy:
        return None
    return {"http": proxy, "https": proxy}


__all__ = ["proxies_for", "proxy_reachable", "resolve_proxy"]
