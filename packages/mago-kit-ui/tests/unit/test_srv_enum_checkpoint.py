"""
Module: packages/mago-kit-ui/tests/unit/test_srv_enum_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.srv_enum import enum_srv


class _R:
    def __init__(self, records):
        self.records = records


def test_srv_enum_checkpoint_resume(tmp_path):
    calls = []

    def fake_resolver(name, rdtype='SRV', timeout=5.0):
        calls.append(name)
        if name.startswith('_sip._tcp.'):
            return _R([{'value': '10 60 5060 sip.example.com.'}])
        return _R([])

    store = StateStore(db_path=tmp_path / 'state.db')
    names = ['_sip._tcp', '_imap._tcp']
    first = enum_srv('example.com', names=names, resolver=fake_resolver, checkpoint_id='srv-1', store=store, async_mode=True)
    assert first['count'] == 1
    assert first['resumed'] is False
    assert len(calls) == 2

    second = enum_srv('example.com', names=names, resolver=fake_resolver, checkpoint_id='srv-1', store=store, async_mode=True)
    assert second['count'] == 1
    assert second['resumed'] is True
    assert len(calls) == 2
