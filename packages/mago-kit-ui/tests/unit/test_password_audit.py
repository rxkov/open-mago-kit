"""
Module: packages/mago-kit-ui/tests/unit/test_password_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.password_audit import audit_password_forms


def test_password_audit_http_action():
    html = '<form action="http://ex.test/login" method="POST"><input type="password" name="p"/></form>'
    res = audit_password_forms(html)
    titles = [f['title'] for f in res['findings']]
    assert 'Password form submits over HTTP' in titles
    assert 'Password input detected' in titles
