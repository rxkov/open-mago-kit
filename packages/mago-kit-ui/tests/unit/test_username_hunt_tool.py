"""
Module: packages/mago-kit-ui/tests/unit/test_username_hunt_tool.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.enum import username_hunt_core as core
from recon.username_hunt import UsernameHunt


def test_username_hunt_tool_execute(monkeypatch):
    import recon.username_hunt as uh
    manifest = {
        "GitHub": {"url": "https://github.com/{u}", "errorType": "status_code"},
        "Example": {"url": "https://example.test/{u}", "errorType": "message", "errorMsg": ["not found"]},
    }
    monkeypatch.setattr(core, "load_manifest", lambda path=None: manifest)
    monkeypatch.setattr(uh, "load_manifest", lambda path=None: manifest)
    def fake_req(url, timeout=8, method="GET", headers=None):
        if "github.com" in url:
            return 200, "ok"
        return 200, "not found"
    monkeypatch.setattr(core, "http_request", fake_req)

    tool = UsernameHunt()
    res = tool.execute("alice")
    assert res.data["found_count"] == 1
    assert res.data["platforms_found"] == ["GitHub"]
    assert res.data["manifest_size"] == 2


def test_builtin_manifest_has_sherlock_fields():
    m = core.load_manifest()
    assert "Github" in m or "GitHub" in m
    # telegram has message-based detection in built-in manifest
    tg = m.get("Telegram") or m.get("telegram")
    assert tg is not None
    assert tg.get("errorType") == "message"
    assert len(m) >= 30
