"""HTTP primitives: client, proxy helpers, and sans-IO protocol parser."""

from core.http.client import (
    HTTPClient,
    HTTPClientError,
    HTTPResult,
    fetch_headers,
    fetch_headers_raw,
    fetch_json,
    fetch_json_detailed,
    fetch_status,
    fetch_text,
)
from core.http.errors import HTTPProtocolError
from core.http.models import HTTPMessage
from core.http.protocol import HTTPConnection
from core.http.proxy import proxies_for, proxy_reachable, resolve_proxy

__all__ = [
    "HTTPClient",
    "HTTPClientError",
    "HTTPConnection",
    "HTTPMessage",
    "HTTPProtocolError",
    "HTTPResult",
    "fetch_headers",
    "fetch_headers_raw",
    "fetch_json",
    "fetch_json_detailed",
    "fetch_status",
    "fetch_text",
    "proxies_for",
    "proxy_reachable",
    "resolve_proxy",
]
