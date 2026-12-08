"""
Module: packages/mago-kit-ui/tests/unit/test_http_client.py

Repository documentation for the Open MAGO Kit codebase.
"""

from core.http.client import HTTPClient


class FakeBackend:
    def request(self, method, url, **kwargs):
        return {
            "method": method,
            "url": url,
            "headers": kwargs.get("headers"),
            "timeout": kwargs.get("timeout"),
        }


def test_http_client_adapter():
    client = HTTPClient(
        session=FakeBackend(),  # type: ignore[arg-type]
        timeout=5,
        user_agent="mago-kit/0.1",
        proxy="",
    )
    res = client.request("GET", "https://example.com", headers={"X": "1"}, raise_for_status=False)
    assert res["method"] == "GET"
    assert res["headers"]["X"] == "1"
    assert res["headers"]["User-Agent"] == "mago-kit/0.1"
    assert res["timeout"] == 5
