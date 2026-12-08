"""
Module: packages/mago-kit-ui/tests/unit/test_target_normalize.py

Repository documentation for the Open MAGO Kit codebase.
"""

from foundations.target_normalize import normalize_target


def test_target_normalize():
    assert normalize_target('HTTPS://EXAMPLE.com:443/Path?q=1')['type'] == 'url'
    assert normalize_target('example.com')['type'] == 'domain'
    assert normalize_target('8.8.8.8')['type'] == 'ip'
    assert normalize_target('10.0.0.0/24')['type'] == 'cidr'
    assert normalize_target('not a target')['valid'] is False
