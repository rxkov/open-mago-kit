"""
Module: packages/mago-kit-ui/tests/unit/test_dir_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.dir_discover import discover_paths


class _Resp:
    def __init__(self, status_code=200, content=b"ok"):
        self.status_code = status_code
        self.content = content
        self.headers = {}


def test_dir_discover_checkpoint_resume_and_rate_limit(monkeypatch, tmp_path):
    calls: list[str] = []
    waits: list[float] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate

        def wait(self):
            waits.append(1.0)
            return 1.0

    def fake_fetch(url, timeout=8, allow_redirects=False):
        calls.append(url)
        if url.endswith("/admin"):
            return _Resp(200, b"admin")
        return _Resp(404, b"")

    monkeypatch.setattr("web.dir_discover.RateLimiter", FakeLimiter)
    store = StateStore(db_path=tmp_path / "state.db")

    first = discover_paths(
        "https://example.com",
        paths=["admin", "login"],
        fetch=fake_fetch,
        threads=1,
        rate=2.0,
        checkpoint_id="dir-1",
        store=store,
        async_mode=True,
    )
    assert first["count"] == 1
    assert first["probed"] == 2
    assert first["resumed"] is False
    assert len(calls) == 2
    assert len(waits) == 2

    second = discover_paths(
        "https://example.com",
        paths=["admin", "login"],
        fetch=fake_fetch,
        threads=1,
        rate=2.0,
        checkpoint_id="dir-1",
        store=store,
        async_mode=True,
    )
    assert second["count"] == 1
    assert second["probed"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
    assert len(waits) == 2
    assert store.load_run("dir-1")["status"] == "done"

