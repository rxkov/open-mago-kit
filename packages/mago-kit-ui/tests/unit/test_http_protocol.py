"""T058 [US9] RED: HTTP/1.1 protocol framing tests."""
from __future__ import annotations

from core.http.protocol import HTTPConnection


def test_parse_simple_response_content_length():
    conn = HTTPConnection(role="client")
    events = conn.feed(b"HTTP/1.1 200 OK\r\nContent-Length: 5\r\n\r\nhello")
    types = [e.kind for e in events]
    assert "response" in types
    assert "data" in types or any(getattr(e, "body", b"") == b"hello" for e in events)


def test_parse_chunked_response():
    conn = HTTPConnection(role="client")
    raw = b"HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n5\r\nhello\r\n0\r\n\r\n"
    events = conn.feed(raw)
    assert any(e.kind == "response" for e in events)
    bodies = b"".join(e.body for e in events if e.kind == "data" and e.body)
    assert b"hello" in bodies


def test_keep_alive_sequence():
    conn = HTTPConnection(role="client")
    raw = b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nokHTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok"
    events = conn.feed(raw)
    assert sum(1 for e in events if e.kind == "response") >= 2
