"""
Module: packages/mago-kit-ui/tests/unit/test_http_request_tool.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web import http_request


class _FakeClient:
    def __init__(self, **kwargs):
        self.kwargs = kwargs

    def request_detailed(self, method, url, **kwargs):
        return {
            "ok": True,
            "url": url,
            "final_url": url,
            "method": method,
            "status": 200,
            "reason": "OK",
            "elapsed_ms": 12.3,
            "headers": {"content-type": "text/html", "x-frame-options": "DENY"},
            "cookies": [{"name": "sid", "value": "1", "domain": "example.com", "path": "/", "secure": True}],
            "redirect_chain": [],
            "redirect_count": 0,
            "content_type": "text/html",
            "content_length": 10,
            "body_preview": "hello",
            "body_truncated": False,
            "tls": {"scheme": "https", "verified": True},
        }


def test_perform_request_returns_analysis(monkeypatch):
    monkeypatch.setattr(http_request, "HTTPClient", _FakeClient)
    res = http_request.perform_request("https://example.com", method="GET", rate=5.0)
    assert res["ok"] is True
    assert res["analysis"]["security_headers"]["x-frame-options"] is True
    assert res["analysis"]["cookie_count"] == 1
    assert res["rate_limit"]["enabled"] is True


def test_perform_requests_batches_with_async_helper(monkeypatch):
    monkeypatch.setattr(http_request, "perform_request", lambda url, **kwargs: {"ok": True, "url": url, "status": 200})
    results = http_request.perform_requests(["https://a.example", "https://b.example"], concurrency=2)
    assert [r["url"] for r in results] == ["https://a.example", "https://b.example"]
    assert all(r["ok"] for r in results)
