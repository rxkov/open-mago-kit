"""Minimal sans-IO HTTP/1.1 protocol parser (h11-inspired contract)."""
from __future__ import annotations

from core.http.errors import HTTPProtocolError
from core.http.models import HTTPMessage


class HTTPConnection:
    def __init__(self, role: str = "client"):
        self.role = role
        self._buffer = bytearray()
        self._state = "headers"  # headers, body, chunk_size, chunk_data, chunk_crlf, done
        self._body_remaining = 0
        self._chunk_remaining = 0
        self._current: HTTPMessage | None = None

    def feed(self, data: bytes) -> list[HTTPMessage]:
        self._buffer.extend(data)
        events: list[HTTPMessage] = []
        while True:
            progressed = False
            if self._state == "headers":
                idx = self._buffer.find(b"\r\n\r\n")
                if idx == -1:
                    break
                head = bytes(self._buffer[:idx])
                del self._buffer[: idx + 4]
                msg = self._parse_headers(head)
                self._current = msg
                events.append(msg)
                te = self._header(msg, "transfer-encoding").lower()
                cl = self._header(msg, "content-length")
                if "chunked" in te:
                    self._state = "chunk_size"
                elif cl:
                    try:
                        self._body_remaining = int(cl)
                    except ValueError as e:
                        raise HTTPProtocolError(f"invalid content-length: {cl}") from e
                    if self._body_remaining < 0:
                        raise HTTPProtocolError("negative content-length")
                    self._state = "body" if self._body_remaining > 0 else "done"
                else:
                    self._state = "done"
                progressed = True
            elif self._state == "body":
                if self._body_remaining <= 0:
                    self._state = "done"
                    progressed = True
                elif self._buffer:
                    take = min(len(self._buffer), self._body_remaining)
                    chunk = bytes(self._buffer[:take])
                    del self._buffer[:take]
                    self._body_remaining -= take
                    if self._current is not None:
                        events.append(HTTPMessage(kind="data", body=chunk))
                    if self._body_remaining == 0:
                        self._state = "done"
                    progressed = True
            elif self._state == "chunk_size":
                line_idx = self._buffer.find(b"\r\n")
                if line_idx == -1:
                    break
                line = bytes(self._buffer[:line_idx]).split(b";", 1)[0].strip()
                del self._buffer[: line_idx + 2]
                try:
                    size = int(line, 16)
                except ValueError as e:
                    raise HTTPProtocolError(f"invalid chunk size: {line!r}") from e
                if size == 0:
                    # consume trailing CRLF if present
                    if self._buffer.startswith(b"\r\n"):
                        del self._buffer[:2]
                    self._state = "done"
                else:
                    self._chunk_remaining = size
                    self._state = "chunk_data"
                progressed = True
            elif self._state == "chunk_data":
                if len(self._buffer) < self._chunk_remaining:
                    break
                chunk = bytes(self._buffer[: self._chunk_remaining])
                del self._buffer[: self._chunk_remaining]
                events.append(HTTPMessage(kind="data", body=chunk))
                self._state = "chunk_crlf"
                progressed = True
            elif self._state == "chunk_crlf":
                if len(self._buffer) < 2:
                    break
                if bytes(self._buffer[:2]) != b"\r\n":
                    raise HTTPProtocolError("invalid chunk terminator")
                del self._buffer[:2]
                self._state = "chunk_size"
                progressed = True
            elif self._state == "done":
                if self._buffer.startswith(b"HTTP/") or self._buffer.startswith(b"GET ") or self._buffer.startswith(b"POST "):
                    self._state = "headers"
                    self._current = None
                    self._body_remaining = 0
                    self._chunk_remaining = 0
                    progressed = True
                else:
                    break
            if not progressed:
                break
        return events

    def _parse_headers(self, head: bytes) -> HTTPMessage:
        try:
            text = head.decode("iso-8859-1")
        except (UnicodeDecodeError, LookupError) as e:
            raise HTTPProtocolError("invalid header encoding") from e
        lines = text.split("\r\n")
        if not lines or not lines[0]:
            raise HTTPProtocolError("empty header block")
        start = lines[0]
        headers: list[tuple[str, str]] = []
        for line in lines[1:]:
            if ":" not in line:
                raise HTTPProtocolError(f"malformed header line: {line!r}")
            k, v = line.split(":", 1)
            headers.append((k.strip(), v.strip()))
        if start.startswith("HTTP/"):
            parts = start.split(" ", 2)
            if len(parts) < 2:
                raise HTTPProtocolError(f"malformed status line: {start!r}")
            version = parts[0].split("/", 1)[1]
            try:
                status = int(parts[1])
            except ValueError as e:
                raise HTTPProtocolError("invalid status code") from e
            reason = parts[2] if len(parts) > 2 else ""
            return HTTPMessage(kind="response", http_version=version, status_code=status, reason=reason, headers=headers)
        parts = start.split(" ", 2)
        if len(parts) != 3:
            raise HTTPProtocolError(f"malformed request line: {start!r}")
        method, target, version = parts
        ver = version.split("/", 1)[1] if "/" in version else "1.1"
        return HTTPMessage(kind="request", http_version=ver, method=method, target=target, headers=headers)

    @staticmethod
    def _header(msg: HTTPMessage, name: str) -> str:
        lname = name.lower()
        for k, v in msg.headers:
            if k.lower() == lname:
                return v
        return ""
