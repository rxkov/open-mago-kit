"""
Module: packages/mago-kit-ui/tests/unit/test_rdns_sweep_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.rdns_sweep import rdns_sweep


def test_rdns_sweep_checkpoint_resume(tmp_path):
    calls = []

    def fake_resolver(ip: str) -> str:
        calls.append(ip)
        if ip.endswith('.1'):
            return 'one.example.com'
        return ''

    store = StateStore(db_path=tmp_path / 'state.db')
    first = rdns_sweep('192.0.2.0/30', resolver=fake_resolver, limit=4, checkpoint_id='rdns-1', store=store, async_mode=True, concurrency=2)
    assert first['count'] == 1
    assert first['resumed'] is False
    assert len(calls) == 2  # /30 has 2 hosts

    second = rdns_sweep('192.0.2.0/30', resolver=fake_resolver, limit=4, checkpoint_id='rdns-1', store=store, async_mode=True, concurrency=2)
    assert second['count'] == 1
    assert second['resumed'] is True
    assert len(calls) == 2
