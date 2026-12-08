"""
Module: packages/mago-kit-ui/tests/unit/test_crtsh_enum_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.crtsh_enum import crtsh_enum


class _Resp:
    def __init__(self, status_code=200, text='[]'):
        self.status_code = status_code
        self.text = text
        self.headers = {}


def test_crtsh_enum_checkpoint_resume(tmp_path):
    calls = []

    def fake_fetch(url, timeout=20):
        calls.append(url)
        return _Resp(200, '[{"name_value":"a.example.com\\n*.b.example.com"}]')

    store = StateStore(db_path=tmp_path / 'state.db')
    first = crtsh_enum('example.com', fetch=fake_fetch, checkpoint_id='ct-1', store=store)
    assert first['count'] == 2
    assert first['resumed'] is False
    assert len(calls) == 1

    second = crtsh_enum('example.com', fetch=fake_fetch, checkpoint_id='ct-1', store=store)
    assert second['count'] == 2
    assert second['resumed'] is True
    assert len(calls) == 1
