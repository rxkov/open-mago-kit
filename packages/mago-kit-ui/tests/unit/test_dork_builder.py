"""
Module: packages/mago-kit-ui/tests/unit/test_dork_builder.py

Repository documentation for the Open MAGO Kit codebase.
"""

from osint.dork_builder import build_dorks


def test_build_dorks_generates_categories():
    res = build_dorks('example.com')
    assert 'github' in res['dorks']
    assert 'google' in res['dorks']
    assert any('example.com' in d for d in res['dorks']['github'])
    assert res['count'] > 10
