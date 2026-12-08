"""
Module: packages/mago-kit-ui/tests/unit/test_security_headers.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from web.security_headers import audit_headers


class R:
    status_code = 200
    headers: ClassVar[dict[str, str]] = {
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Server": "nginx",
    }
    text = ""
    content = b""


def test_security_headers_audit():
    res = audit_headers(
        "https://ex.test", fetch=lambda url, timeout=10, allow_redirects=True: R()
    )
    assert any(m["header"] == "content-security-policy" for m in res["missing"])
    assert any(f["header"] == "server" for f in res["findings"])
    assert "recommended_missing" in res
    assert "value_findings" in res


class R2:
    status_code = 200
    headers: ClassVar[dict[str, str]] = {
        "Content-Security-Policy": "default-src 'self'",
        "Strict-Transport-Security": "max-age=100",
        "X-Frame-Options": "ALLOW-FROM https://evil.test",
        "X-Content-Type-Options": "nope",
        "Referrer-Policy": "unsafe-url",
        "Permissions-Policy": "camera=()",
    }
    text = ""
    content = b""


def test_security_headers_value_findings():
    res = audit_headers(
        "https://ex.test", fetch=lambda url, timeout=10, allow_redirects=True: R2()
    )
    reasons = [f["reason"] for f in res.get("value_findings", [])]
    assert any("unsafe-url" in r for r in reasons)
    assert any("nosniff" in r for r in reasons)
    assert any("max-age" in r for r in reasons)
    assert any("ALLOW-FROM" in r for r in reasons)

from core.store import StateStore
from web.security_headers import audit_headers_many


def test_security_headers_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10, allow_redirects=True):
        calls.append(url)
        return R()

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_headers_many(
        ["https://a.test", "https://b.test"],
        fetch=fetch,
        rate=0.0,
        checkpoint_id="sh-1",
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_headers_many(
        ["https://a.test", "https://b.test"],
        fetch=fetch,
        rate=0.0,
        checkpoint_id="sh-1",
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
