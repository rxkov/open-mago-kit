"""
Module: packages/mago-kit-ui/tests/unit/test_git_exposure_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.git_exposure import detect_exposures


class _Resp:
    def __init__(self, status_code=404, text='', content=b'', headers=None):
        self.status_code = status_code
        self.text = text
        self.content = content or text.encode()
        self.headers = headers or {}


def test_git_exposure_checkpoint_resume(tmp_path):
    calls: list[str] = []

    def fake_fetch(url, timeout=8, allow_redirects=False):
        calls.append(url)
        if url.endswith('/.env'):
            return _Resp(200, 'API_KEY=secret\nDB_PASSWORD=x', headers={'content-type': 'text/plain'})
        return _Resp(404, 'not found')

    store = StateStore(db_path=tmp_path / 'state.db')
    first = detect_exposures('https://example.com', fetch=fake_fetch, threads=2, checkpoint_id='ge-1', store=store, async_mode=True)
    assert first['count'] == 1
    assert first['resumed'] is False
    first_calls = len(calls)

    second = detect_exposures('https://example.com', fetch=fake_fetch, threads=2, checkpoint_id='ge-1', store=store, async_mode=True)
    assert second['count'] == 1
    assert second['resumed'] is True
    assert len(calls) == first_calls

