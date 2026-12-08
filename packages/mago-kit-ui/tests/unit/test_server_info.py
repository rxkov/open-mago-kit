"""
Module: packages/mago-kit-ui/tests/unit/test_server_info.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from web.server_info import audit_server_info


class R:
    status_code = 200
    text = "ok"
    content = b"ok"
    headers: ClassVar[dict[str, str]] = {"Server": "nginx/1.18.0", "X-Powered-By": "PHP/8.1"}


def test_server_info():
    res = audit_server_info("https://ex.test", fetch=lambda url, timeout=10: R())
    assert any(f["header"] == "server" for f in res["findings"])

from core.store import StateStore
from web.server_info import audit_server_info_many


def test_server_info_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R()

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_server_info_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="si-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_server_info_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="si-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
