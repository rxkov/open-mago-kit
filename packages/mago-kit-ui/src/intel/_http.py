"""HTTP helpers and IOC type detection for threat actor lookup."""

from __future__ import annotations

from typing import Literal

from core.http.client import fetch_json_detailed

IOC_TYPE = Literal["ip", "domain", "md5", "sha256", "sha1", "url"]

_HASH_LENGTHS: dict[int, str] = {32: "md5", 40: "sha1", 64: "sha256"}


def detect_ioc_type(ioc: str) -> IOC_TYPE:
    clean = ioc.strip().lower()
    if len(clean) in _HASH_LENGTHS and all(c in "0123456789abcdef" for c in clean):
        return _HASH_LENGTHS[len(clean)]
    parts = clean.split(".")
    if len(parts) == 4:
        try:
            if all(0 <= int(p) <= 255 for p in parts):
                return "ip"
        except ValueError:
            pass
    if "." in clean and "/" not in clean:
        return "domain"
    return "url"


def _tagged(data: dict, url: str) -> dict:
    if "_error" in data:
        data.setdefault("_url", url)
    return data


def http_get(url: str, timeout: int = 15) -> dict:
    """GET JSON, surfacing failures as ``_error``/``_status`` keys."""
    data = fetch_json_detailed(url, timeout=timeout)
    if isinstance(data, dict):
        return _tagged(data, url)
    return {"value": data, "_url": url}


def http_post(url: str, payload: dict, timeout: int = 15) -> dict:
    """POST a JSON payload, surfacing failures as ``_error``/``_status`` keys."""
    data = fetch_json_detailed(url, method="POST", data=payload, timeout=timeout)
    if isinstance(data, dict):
        return _tagged(data, url)
    return {"value": data, "_url": url}


__all__ = ["IOC_TYPE", "detect_ioc_type", "http_get", "http_post"]
