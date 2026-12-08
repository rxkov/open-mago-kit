"""T059 [US9] RED: malformed framing tests."""
from __future__ import annotations

import pytest

from core.http.errors import HTTPProtocolError
from core.http.protocol import HTTPConnection


def test_malformed_header_raises():
    conn = HTTPConnection(role="client")
    with pytest.raises(HTTPProtocolError):
        conn.feed(b"HTTP/1.1 200 OK\r\nBad-Header\r\n\r\n")


def test_invalid_content_length_raises():
    conn = HTTPConnection(role="client")
    with pytest.raises(HTTPProtocolError):
        conn.feed(b"HTTP/1.1 200 OK\r\nContent-Length: nope\r\n\r\n")


def test_incomplete_body_does_not_crash():
    conn = HTTPConnection(role="client")
    events = conn.feed(b"HTTP/1.1 200 OK\r\nContent-Length: 10\r\n\r\nhello")
    # incomplete - should not raise; may return partial events
    assert isinstance(events, list)
