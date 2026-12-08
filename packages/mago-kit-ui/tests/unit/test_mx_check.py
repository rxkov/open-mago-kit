"""
Module: packages/mago-kit-ui/tests/unit/test_mx_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from osint.email.mx_check import check_mx


def test_mx_check_present():
    def resolver(name, rdtype="MX", timeout=8.0):
        return SimpleNamespace(records=[{"value": "10 mail.example.com."}])
    res = check_mx("example.com", resolver=resolver)
    assert res["has_mx"] is True
    assert res["count"] == 1


def test_mx_check_email_input_and_missing():
    def resolver(name, rdtype="MX", timeout=8.0):
        return SimpleNamespace(records=[])
    res = check_mx("user@example.com", resolver=resolver)
    assert res["domain"] == "example.com"
    assert res["has_mx"] is False
    assert any("No MX records" in f["title"] for f in res["findings"])
