"""
Module: packages/mago-kit-ui/tests/unit/test_cidr_match.py

Repository documentation for the Open MAGO Kit codebase.
"""

from net.cidr_match import cidr_match


def test_cidr_match():
    res = cidr_match('192.168.1.5', ['10.0.0.0/8', '192.168.1.0/24'])
    assert res['in_scope'] is True
    assert '192.168.1.0/24' in res['matches']
    res2 = cidr_match('8.8.8.8', ['10.0.0.0/8'])
    assert res2['in_scope'] is False
