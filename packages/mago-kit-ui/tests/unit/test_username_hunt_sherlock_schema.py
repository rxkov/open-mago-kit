"""
Module: packages/mago-kit-ui/tests/unit/test_username_hunt_sherlock_schema.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.enum import username_hunt_core as core


def test_probe_site_message_error_type(monkeypatch):
    manifest = {
        "SiteA": {"url": "https://example.test/{u}", "errorType": "message", "errorMsg": ["not found"]},
        "SiteB": {"url": "https://example.test/{u}", "errorType": "status_code"},
    }
    monkeypatch.setattr(core, "load_manifest", lambda path=None: manifest)
    monkeypatch.setattr(core, "http_request", lambda url, timeout=8, method="GET", headers=None: (200, "page says not found"))
    r = core.probe_site("SiteA", "alice")
    assert r["status"] == "available"
    monkeypatch.setattr(core, "http_request", lambda url, timeout=8, method="GET", headers=None: (404, ""))
    r2 = core.probe_site("SiteB", "alice")
    assert r2["status"] == "available"
