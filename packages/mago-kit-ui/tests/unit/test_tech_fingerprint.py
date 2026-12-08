"""
Module: packages/mago-kit-ui/tests/unit/test_tech_fingerprint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.tech_fingerprint import fingerprint_headers_body


def test_fingerprint_detects_common_tech():
    headers = {"server": "nginx/1.25", "x-powered-by": "PHP/8.2"}
    body = "<html><head><meta name='generator' content='WordPress 6.5'></head><body>wp-content</body></html>"
    res = fingerprint_headers_body(headers=headers, body=body, url="https://example.test")
    names = {t["name"] for t in res["technologies"]}
    assert "nginx" in names
    assert "PHP" in names
    assert "WordPress" in names


def test_fingerprint_detects_cookie_tech():
    headers = {"server": "IIS/10.0"}
    body = "<html></html>"
    res = fingerprint_headers_body(headers=headers, body=body, url="https://example.test", cookies={"PHPSESSID":"abc"})
    names = {t["name"] for t in res["technologies"]}
    assert "IIS" in names
    assert "PHP" in names

from core.store import StateStore
from web.tech_fingerprint import fingerprint_many


class R:
    def __init__(self):
        self.status_code = 200
        self.text = "<html>wp-content</html>"
        self.headers = {"server": "nginx/1.25", "x-powered-by": "PHP/8.2"}


def test_fingerprint_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R()

    store = StateStore(db_path=tmp_path / "state.db")
    first = fingerprint_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="tf-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = fingerprint_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="tf-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
