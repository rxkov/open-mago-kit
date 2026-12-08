"""
Module: packages/mago-kit-ui/tests/unit/test_dns_permute_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.dns_permute import resolve_candidates


class _R:
    def __init__(self, records):
        self.records = records


def test_dns_permute_checkpoint_resume(monkeypatch, tmp_path):
    calls = []

    def fake_resolve(host, rtype, timeout=4.0):
        calls.append((host, rtype))
        if host == 'api.example.com' and rtype == 'A':
            return _R([{'value': '1.2.3.4'}])
        return _R([])

    monkeypatch.setattr('core.dns.resolver.resolve', fake_resolve)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = resolve_candidates(['api.example.com', 'dev.example.com'], timeout=1, workers=1, checkpoint_id='dp-1', store=store)
    assert len(first) == 1
    assert first[0]['host'] == 'api.example.com'
    first_calls = len(calls)

    second = resolve_candidates(['api.example.com', 'dev.example.com'], timeout=1, workers=1, checkpoint_id='dp-1', store=store)
    assert len(second) == 1
    assert len(calls) == first_calls
