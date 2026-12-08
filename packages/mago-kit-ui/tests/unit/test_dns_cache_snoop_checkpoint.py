"""
Module: packages/mago-kit-ui/tests/unit/test_dns_cache_snoop_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.dns_cache_snoop import dns_cache_snoop


def test_dns_cache_snoop_checkpoint_resume(tmp_path):
    calls = []

    def fake_query(resolver, name, rdtype='A', timeout=4.0):
        calls.append(name)
        if name == 'www.google.com':
            return {'ok': True, 'answers': ['1.2.3.4'], 'ra': False, 'aa': False, 'rcode': 0}
        return {'ok': True, 'answers': [], 'ra': False, 'aa': False, 'rcode': 0}

    store = StateStore(db_path=tmp_path / 'state.db')
    first = dns_cache_snoop('1.1.1.1', names=['www.google.com', 'www.example.com'], query=fake_query, checkpoint_id='snoop-1', store=store, async_mode=True)
    assert first['cached_count'] == 1
    assert first['resumed'] is False
    assert len(calls) == 2

    second = dns_cache_snoop('1.1.1.1', names=['www.google.com', 'www.example.com'], query=fake_query, checkpoint_id='snoop-1', store=store, async_mode=True)
    assert second['cached_count'] == 1
    assert second['resumed'] is True
    assert len(calls) == 2
