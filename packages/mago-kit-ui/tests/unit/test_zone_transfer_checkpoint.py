"""
Module: packages/mago-kit-ui/tests/unit/test_zone_transfer_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.zone_transfer import attempt_zone_transfer


def test_zone_transfer_checkpoint_resume(tmp_path):
    calls = []

    def fake_axfr(domain, ns, timeout=5.0):
        calls.append(ns)
        if ns == 'ns1.example.com':
            return [{'name': '@', 'type': 'A', 'value': '1.2.3.4', 'ttl': 300}]
        return []

    store = StateStore(db_path=tmp_path / 'state.db')
    first = attempt_zone_transfer('example.com', nameservers=['ns1.example.com', 'ns2.example.com'], query_fn=fake_axfr, checkpoint_id='axfr-1', store=store, async_mode=True)
    assert first['vulnerable'] is True
    assert first['resumed'] is False
    assert len(calls) == 2

    second = attempt_zone_transfer('example.com', nameservers=['ns1.example.com', 'ns2.example.com'], query_fn=fake_axfr, checkpoint_id='axfr-1', store=store, async_mode=True)
    assert second['vulnerable'] is True
    assert second['resumed'] is True
    assert len(calls) == 2
