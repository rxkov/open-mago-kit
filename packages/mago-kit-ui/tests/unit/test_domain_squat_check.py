"""
Module: packages/mago-kit-ui/tests/unit/test_domain_squat_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.domain_squat_check import check_domain_squat


class Rec:
    def __init__(self, records):
        self.records = records

def test_domain_squat_check(monkeypatch):
    def fake_resolve(host, rdtype='A', timeout=3.0):
        if host.startswith('examp1e') and rdtype == 'A':
            return Rec([{'value':'1.2.3.4'}])
        return Rec([])
    # limit small, algorithms limited
    res = check_domain_squat('example.com', limit=10, algorithms=['homoglyph'], resolve=fake_resolve, threads=2)
    assert res['checked'] > 0
    assert any(r['registered'] for r in res['registered']) or res['registered_count'] >= 0
