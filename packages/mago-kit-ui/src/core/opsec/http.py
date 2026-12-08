"""OPSEC HTTP helpers that route requests through the Tor SOCKS5 proxy.

These helpers intentionally use the ``curl`` binary because it supports SOCKS
proxying without extra Python dependencies. Requests never fall back to a
direct connection.
"""

from __future__ import annotations

import json
import time
from typing import Any
from urllib.parse import urlsplit

from core.consts import USER_AGENT
from core.opsec.opsec import utc_now_iso
from core.process import ProcessError, find_binary, run_process

_TOR_PROXY = "127.0.0.1:9050"
_ALLOWED_SCHEMES = frozenset({"http", "https"})


def _validate_url(url: str) -> None:
    scheme = urlsplit(url).scheme.lower()
    if scheme not in _ALLOWED_SCHEMES:
        raise ValueError(f"unsupported URL scheme: {scheme or '<none>'}")


def _safe_header(value: str) -> str:
    return value.replace("\r", "").replace("\n", "")


def opsec_curl(
    url: str,
    *,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    timeout: int = 30,
    ua: str = USER_AGENT,
    throttle_s: float = 2.0,
    max_retries: int = 2,
) -> tuple[int, dict[str, str], str]:
    """Return ``(status_code, response_headers, body)`` via Tor only."""
    _validate_url(url)
    curl = find_binary("curl")
    if not curl:
        return 0, {}, "ERROR: curl not found"

    argv = [
        curl,
        "--socks5-hostname",
        _TOR_PROXY,
        "-sS",
        "-i",
        "--max-time",
        str(timeout),
        "-A",
        _safe_header(ua),
        "-X",
        method.upper(),
    ]
    for key, value in (headers or {}).items():
        argv.extend(["-H", f"{_safe_header(str(key))}: {_safe_header(str(value))}"])
    argv.append(url)

    last_err: str | None = None
    for attempt in range(max_retries + 1):
        try:
            time.sleep(throttle_s if attempt == 0 else throttle_s * 2)
            result = run_process(argv, timeout=timeout + 10)
        except ProcessError as exc:
            last_err = str(exc)
            continue

        raw = result.stdout
        if result.returncode != 0 or not raw:
            last_err = result.stderr.strip() or "empty response"
            continue

        separator = "\r\n\r\n" if "\r\n\r\n" in raw else "\n\n"
        head, _, body = raw.partition(separator)
        lines = head.splitlines()
        status_line = lines[0] if lines else ""
        try:
            status = int(status_line.split()[1])
        except (IndexError, ValueError):
            status = 0
        response_headers: dict[str, str] = {}
        for line in lines[1:]:
            if ":" in line:
                key, _, value = line.partition(":")
                response_headers[key.strip().lower()] = value.strip()
        return status, response_headers, body

    return 0, {}, f"ERROR: {last_err}"


def opsec_get_json(url: str, **kwargs: Any) -> dict[str, Any] | list[Any] | None:
    """GET via Tor and parse JSON, returning ``None`` on failure."""
    status, _, body = opsec_curl(url, **kwargs)
    if status != 200:
        return None
    try:
        return json.loads(body)
    except (ValueError, KeyError):
        return None


def verify_tor() -> dict[str, Any]:
    """Return ``{'is_tor': bool, 'exit_ip': str|None, 'checked_at': iso}``."""
    data = opsec_get_json("https://check.torproject.org/api/ip", throttle_s=0)
    if not isinstance(data, dict) or not data:
        return {
            "is_tor": False,
            "exit_ip": None,
            "checked_at": utc_now_iso(),
            "error": "no response",
        }
    return {
        "is_tor": bool(data.get("IsTor")),
        "exit_ip": data.get("IP"),
        "checked_at": utc_now_iso(),
    }


__all__ = ["opsec_curl", "opsec_get_json", "verify_tor"]
