"""
Module: packages/mago-kit-ui/tests/unit/test_csrf_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.csrf_audit import audit_csrf


def test_csrf_audit_flags_missing():
    html = '<form action="/transfer" method="POST"><input name="amount"/></form>'
    res = audit_csrf(html)
    assert res['count'] == 1
    assert res['findings'][0]['severity'] == 'medium'

def test_csrf_audit_allows_token():
    html = '<form action="/transfer" method="POST"><input name="csrf_token" value="x"/><input name="amount"/></form>'
    res = audit_csrf(html)
    assert res['count'] == 0
