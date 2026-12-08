"""HTTP protocol models."""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class HTTPMessage:
    kind: str  # request, response, data, end, error
    http_version: str = "1.1"
    status_code: int | None = None
    reason: str | None = None
    method: str | None = None
    target: str | None = None
    headers: list[tuple[str, str]] = field(default_factory=list)
    body: bytes = b""
