"""
Module: packages/mago-kit-ui/tests/unit/test_dns_records.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.dns_records import enum_records


class R:
    def __init__(self, records, error=None):
        self.records = records
        self.error = error

def test_enum_records():
    def resolve(name, rdtype='A', timeout=5.0):
        if rdtype == 'A':
            return R([{'value': '1.2.3.4'}])
        if rdtype == 'MX':
            return R([{'preference': 10, 'value': 'mail.example.com'}])
        return R([], error='noanswer')
    res = enum_records('example.com', types=['A','MX','TXT'], resolve=resolve)
    assert res['total_records'] == 2
    assert res['records']['A']['count'] == 1
    assert res['records']['MX']['records'][0]['value'] == 'mail.example.com'

from core.store import StateStore


def test_dns_records_checkpoint_resume(tmp_path):
    calls = []

    def resolve(name, rdtype='A', timeout=5.0):
        calls.append(rdtype)
        if rdtype == 'A':
            return R([{'value': '1.2.3.4'}])
        return R([])

    store = StateStore(db_path=tmp_path / 'state.db')
    first = enum_records('example.com', types=['A', 'MX'], resolve=resolve, checkpoint_id='dnsr-1', store=store, async_mode=True)
    assert first['total_records'] == 1
    assert first['resumed'] is False
    assert len(calls) == 2

    second = enum_records('example.com', types=['A', 'MX'], resolve=resolve, checkpoint_id='dnsr-1', store=store, async_mode=True)
    assert second['total_records'] == 1
    assert second['resumed'] is True
    assert len(calls) == 2
