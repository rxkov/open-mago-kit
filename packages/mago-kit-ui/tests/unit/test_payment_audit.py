"""
Module: packages/mago-kit-ui/tests/unit/test_payment_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.audit.payment_audit import PaymentAudit, _probe


class FakeResp:
    status_code = 200
    content = b"ok"
    text = "ok"


class FakeClient:
    def __init__(self, *a, **k):
        pass

    def request(self, method, url, **kwargs):
        assert method == "POST"
        return FakeResp()


def test_payment_audit_probe_uses_http_client(monkeypatch):
    import web.audit.payment_audit as mod

    monkeypatch.setattr(mod, "HTTPClient", FakeClient)
    res = _probe("http://127.0.0.1:9/checkout", {"amount": 0, "_note": "zero"}, timeout=1)
    assert res["status"] == 200
    assert res["potentially_vulnerable"] is True
    assert res["note"] == "zero"


def test_payment_audit_execute_bounded(monkeypatch):
    import web.audit.payment_audit as mod

    monkeypatch.setattr(mod, "HTTPClient", FakeClient)
    tool = PaymentAudit()
    res = tool.execute("http://127.0.0.1:9", flags=[])
    assert res.data["total_vulnerable"] > 0
