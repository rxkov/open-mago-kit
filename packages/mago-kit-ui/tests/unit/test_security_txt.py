"""
Module: packages/mago-kit-ui/tests/unit/test_security_txt.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.security_txt import fetch_security_txt


class R:
    def __init__(self, text, status=200, headers=None):
        self.text = text
        self.status_code = status
        self.headers = headers or {'content-type': 'text/plain'}
        self.content = text.encode()

def test_security_txt_parses():
    def fetch(url, timeout=10):
        if url.endswith('/.well-known/security.txt'):
            return R('Contact: mailto:sec@example.com\nExpires: 2027-01-01T00:00:00.000Z\n')
        return R('no', 404)
    res = fetch_security_txt('https://example.com', fetch=fetch)
    assert res['found'] is True
    assert res['fields']['contact'] == ['mailto:sec@example.com']

from core.store import StateStore
from web.security_txt import fetch_security_txt_many


def test_security_txt_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/.well-known/security.txt'):
            return R('Contact: mailto:sec@example.com\nExpires: 2027-01-01T00:00:00.000Z\n')
        return R('no', 404)

    store = StateStore(db_path=tmp_path / "state.db")
    first = fetch_security_txt_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="st-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = fetch_security_txt_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="st-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    # each target finds on first path => 1 fetch per target on first run
    assert len(calls) == 2
