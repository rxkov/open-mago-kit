"""
Module: packages/mago-kit-ui/tests/unit/test_csp_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.csp_audit import audit_csp


class R:
    def __init__(self, headers):
        self.headers = headers
        self.status_code = 200
        self.text = ''

def test_csp_audit_flags_unsafe_inline():
    res = audit_csp('https://ex.test', fetch=lambda u, timeout=10: R({'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'"}))
    assert any('unsafe-inline' in f['title'] for f in res['findings'])


def test_csp_audit_flags_missing_directives():
    res = audit_csp('https://ex.test', fetch=lambda u, timeout=10: R({'Content-Security-Policy': "script-src 'self'"}))
    titles = [f['title'] for f in res['findings']]
    assert 'Missing frame-ancestors' in titles
    assert 'Missing base-uri' in titles
    assert 'Missing form-action' in titles


def test_csp_audit_report_only_only():
    res = audit_csp('https://ex.test', fetch=lambda u, timeout=10: R({'Content-Security-Policy-Report-Only': "default-src 'self'"}))
    titles = [f['title'] for f in res['findings']]
    assert 'Only report-only CSP' in titles
    assert res['report_only_present'] is True

from core.store import StateStore
from web.csp_audit import audit_csp_many


def test_csp_audit_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(u, timeout=10):
        calls.append(u)
        return R({'Content-Security-Policy': "default-src 'self'"})

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_csp_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="csp-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_csp_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="csp-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
