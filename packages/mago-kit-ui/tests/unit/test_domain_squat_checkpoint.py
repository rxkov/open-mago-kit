"""
Module: packages/mago-kit-ui/tests/unit/test_domain_squat_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from types import SimpleNamespace

from core.store import StateStore
from recon.domain_squat_check import check_domain_squat


class _R:
    def __init__(self, records):
        self.records = records


def test_domain_squat_checkpoint_resume(monkeypatch, tmp_path):
    calls = []

    def fake_generate(domain, algorithms=None, limit=100):
        return [SimpleNamespace(domain='examp1e.com', algorithm='homoglyph'), SimpleNamespace(domain='exampl3.com', algorithm='homoglyph')]

    def fake_resolve(host, rdtype='A', timeout=3.0):
        calls.append((host, rdtype))
        if host == 'examp1e.com' and rdtype == 'A':
            return _R([{'value': '1.2.3.4'}])
        return _R([])

    monkeypatch.setattr('recon.domain.permutations.generate', fake_generate)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = check_domain_squat('example.com', limit=10, resolve=fake_resolve, threads=1, checkpoint_id='sq-1', store=store, async_mode=True)
    assert first['registered_count'] == 1
    assert first['resumed'] is False
    first_calls = len(calls)

    second = check_domain_squat('example.com', limit=10, resolve=fake_resolve, threads=1, checkpoint_id='sq-1', store=store, async_mode=True)
    assert second['registered_count'] == 1
    assert second['resumed'] is True
    assert len(calls) == first_calls
