"""Tests for the canonical HTTP client and proxy helpers."""

from __future__ import annotations

import json

import pytest
import requests

from core.http import client as client_module
from core.http.client import (
    HTTPClient,
    HTTPClientError,
    fetch_headers,
    fetch_json,
    fetch_json_detailed,
    fetch_status,
    fetch_text,
)
from core.http.proxy import proxies_for, resolve_proxy


class FakeResponse:
    def __init__(self, status_code=200, text="", headers=None, reason=""):
        self.status_code = status_code
        self.text = text
        self.headers = headers or {}
        self.reason = reason

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(f"{self.status_code} Client Error", response=self)


class FakeSession:
    def __init__(self, responses):
        self._responses = list(responses)
        self.calls = []

    def request(self, method, url, **kwargs):
        self.calls.append((method, url, kwargs))
        item = self._responses.pop(0)
        if isinstance(item, Exception):
            raise item
        return item


@pytest.fixture(autouse=True)
def _no_sleep(monkeypatch):
    monkeypatch.setattr(client_module.time, "sleep", lambda _seconds: None)


# -- proxy helpers -------------------------------------------------------------


def test_proxies_for_disabled():
    assert proxies_for("") is None
    assert proxies_for(None) is None


def test_proxies_for_maps_both_schemes():
    assert proxies_for("socks5h://127.0.0.1:9050") == {
        "http": "socks5h://127.0.0.1:9050",
        "https": "socks5h://127.0.0.1:9050",
    }


def test_resolve_proxy_explicit_wins(monkeypatch):
    monkeypatch.setenv("ALL_PROXY", "socks5h://127.0.0.1:9999")
    assert resolve_proxy("http://proxy:8080") == "http://proxy:8080"
    assert resolve_proxy("") == ""


def test_resolve_proxy_probe_disabled(monkeypatch):
    monkeypatch.setenv("ALL_PROXY", "socks5h://127.0.0.1:9050")
    monkeypatch.setenv("MAGO_PROXY_PROBE", "0")
    assert resolve_proxy() == "socks5h://127.0.0.1:9050"


def test_resolve_proxy_unreachable_is_disabled(monkeypatch):
    from core.http import proxy as proxy_module

    monkeypatch.setenv("MAGO_PROXY_PROBE", "1")
    monkeypatch.setattr(proxy_module, "tor_proxy", lambda: "socks5h://127.0.0.1:9050")
    monkeypatch.setattr(proxy_module, "_reachable_cached", lambda *a, **k: False)
    assert resolve_proxy() == ""


def test_resolve_proxy_reachable_is_used(monkeypatch):
    from core.http import proxy as proxy_module

    monkeypatch.setenv("MAGO_PROXY_PROBE", "1")
    monkeypatch.setattr(proxy_module, "tor_proxy", lambda: "socks5h://127.0.0.1:9050")
    monkeypatch.setattr(proxy_module, "_reachable_cached", lambda *a, **k: True)
    assert resolve_proxy() == "socks5h://127.0.0.1:9050"


# -- URL validation ------------------------------------------------------------


@pytest.mark.parametrize("url", ["ftp://example.com", "file:///etc/passwd", "example.com"])
def test_client_rejects_unsupported_schemes(url):
    with pytest.raises(HTTPClientError):
        HTTPClient(proxy="").request_json(url)


# -- request helpers -----------------------------------------------------------


def test_fetch_json_parses_dict():
    session = FakeSession([FakeResponse(text=json.dumps({"ok": True}))])
    client = HTTPClient(session=session, proxy="")
    assert client.request_json("https://example.com") == {"ok": True}


def test_fetch_json_wraps_non_dict_payloads():
    session = FakeSession([FakeResponse(text=json.dumps([1, 2]))])
    client = HTTPClient(session=session, proxy="")
    assert client.request_json("https://example.com") == {"value": [1, 2]}


def test_fetch_json_returns_empty_on_http_error():
    session = FakeSession([FakeResponse(status_code=500, text="boom")])
    client = HTTPClient(session=session, retries=0, proxy="")
    assert client.request_json("https://example.com") == {}


def test_fetch_text_returns_body():
    session = FakeSession([FakeResponse(text="<html>hi</html>")])
    client = HTTPClient(session=session, proxy="")
    assert client.request_text("https://example.com") == "<html>hi</html>"


def test_fetch_headers_lowercases_keys():
    session = FakeSession([FakeResponse(headers={"Content-Type": "text/html"})])
    client = HTTPClient(session=session, proxy="")
    assert client.request_headers("https://example.com") == {"content-type": "text/html"}


def test_fetch_status_returns_code_and_zero_on_transport_failure():
    session = FakeSession([FakeResponse(status_code=204)])
    client = HTTPClient(session=session, proxy="")
    assert client.request_status("https://example.com") == 204

    failing = FakeSession([requests.ConnectionError("connection refused")])
    client = HTTPClient(session=failing, retries=0, proxy="")
    assert client.request_status("https://example.com") == 0


def test_module_level_helpers_use_client(monkeypatch):
    calls = {}

    def fake_request_json(self, url, method="GET", data=None, **kwargs):
        calls["url"] = url
        return {"ok": True}

    monkeypatch.setattr(HTTPClient, "request_json", fake_request_json)
    assert fetch_json("https://example.com") == {"ok": True}
    assert calls["url"] == "https://example.com"

    monkeypatch.setattr(HTTPClient, "request_text", lambda self, url, **kw: "body")
    assert fetch_text("https://example.com") == "body"

    monkeypatch.setattr(HTTPClient, "request_headers", lambda self, url, **kw: {"x": "1"})
    assert fetch_headers("https://example.com") == {"x": "1"}

    monkeypatch.setattr(HTTPClient, "request_status", lambda self, url, **kw: 200)
    assert fetch_status("https://example.com") == 200


def test_fetch_json_detailed_maps_404(monkeypatch):
    def fake_execute(self, method, url, **kwargs):
        return FakeResponse(status_code=404)

    monkeypatch.setattr(HTTPClient, "_execute", fake_execute)
    assert fetch_json_detailed("https://example.com") == {"_status": 404}


def test_fetch_json_detailed_returns_list(monkeypatch):
    def fake_execute(self, method, url, **kwargs):
        return FakeResponse(text=json.dumps([{"a": 1}]))

    monkeypatch.setattr(HTTPClient, "_execute", fake_execute)
    assert fetch_json_detailed("https://example.com") == [{"a": 1}]


# -- retries -------------------------------------------------------------------


def test_client_retries_retryable_timeout():
    session = FakeSession(
        [requests.Timeout("timeout"), FakeResponse(text=json.dumps({"ok": True}))]
    )
    client = HTTPClient(session=session, retries=1, proxy="")
    assert client.request_json("https://example.com") == {"ok": True}
    assert len(session.calls) == 2


def test_client_does_not_retry_non_retryable_error():
    session = FakeSession([requests.ConnectionError("permission denied")])
    client = HTTPClient(session=session, retries=3, proxy="")
    assert client.request_json("https://example.com") == {}
    assert len(session.calls) == 1


def test_client_posts_json_payload():
    session = FakeSession([FakeResponse(text=json.dumps({"ok": True}))])
    client = HTTPClient(session=session, proxy="")
    client.request_json("https://example.com", method="POST", data={"a": 1})
    _, _, kwargs = session.calls[0]
    assert kwargs["json"] == {"a": 1}


def test_request_raw_captures_status_headers_and_body():
    session = FakeSession(
        [FakeResponse(status_code=200, text="body", headers={"X-Test": "1"}, reason="OK")]
    )
    client = HTTPClient(session=session, proxy="")
    result = client.request_raw("GET", "https://example.com")
    assert result.status_code == 200
    assert result.headers == {"x-test": "1"}
    assert result.text == "body"
    assert result.reason == "OK"


def test_request_raw_returns_zero_status_on_transport_failure():
    session = FakeSession([requests.ConnectionError("connection refused")])
    client = HTTPClient(session=session, retries=0, proxy="")
    result = client.request_raw("GET", "https://example.com")
    assert result.status_code == 0
    assert "connection refused" in result.error
