"""
Module: packages/mago-kit-ui/tests/unit/test_upload_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.upload_audit import audit_upload_forms


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()


def test_upload_audit_flags_missing_controls():
    html = '<form method="POST" action="/up"><input type="file" name="f"></form>'
    res = audit_upload_forms("https://ex.test", fetch=lambda u, timeout=10: R(html))
    assert res["count"] == 1
    titles = {f["title"] for f in res["findings"]}
    assert "Upload form missing CSRF token hint" in titles
    assert "Upload form missing multipart enctype" in titles


def test_upload_audit_clean_form():
    html = '<form method="POST" enctype="multipart/form-data"><input type="hidden" name="csrf" value="x"><input type="file" name="f" accept=".png"></form>'
    res = audit_upload_forms("https://ex.test", fetch=lambda u, timeout=10: R(html))
    assert res["count"] == 1
    assert res["findings"] == []
