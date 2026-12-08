"""
Module: packages/mago-kit-ui/tests/unit/test_port_scan_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from net.port_scan import scan_ports, scan_ports_async


def test_scan_ports_resumes_from_checkpoint(tmp_path):
    calls: list[int] = []

    def connector(host, port, timeout):
        calls.append(port)
        return (port == 80, "banner" if port == 80 else "")

    store = StateStore(db_path=tmp_path / "state.db")
    ports = [22, 80, 443]

    first = scan_ports("127.0.0.1", ports, connector=connector, timeout=0.1, workers=2, checkpoint_id="scan-1", store=store)
    assert first["counts"]["open"] == 1
    assert first["counts"]["scanned"] == 3
    assert first["resumed"] is False
    assert len(calls) == 3

    second = scan_ports("127.0.0.1", ports, connector=connector, timeout=0.1, workers=2, checkpoint_id="scan-1", store=store)
    assert second["counts"]["open"] == 1
    assert second["counts"]["scanned"] == 3
    assert second["resumed"] is True
    assert len(calls) == 3  # no new connector calls

    run = store.load_run("scan-1")
    assert run["status"] == "done"


def test_scan_ports_rate_limited(monkeypatch):
    waits: list[float] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate

        def wait(self):
            waits.append(1.0)
            return 1.0

    monkeypatch.setattr("net.port_scan.RateLimiter", FakeLimiter)

    def connector(host, port, timeout):
        return (False, "")

    res = scan_ports("127.0.0.1", [1, 2, 3], connector=connector, timeout=0.1, workers=1, rate=10.0)
    assert res["counts"]["scanned"] == 3
    assert len(waits) == 3
    assert res["rate_limit"]["enabled"] is True


def test_scan_ports_async_bounded_execution():
    calls: list[int] = []

    def connector(host, port, timeout):
        calls.append(port)
        return (port == 53, "dns")

    res = scan_ports_async("127.0.0.1", [53, 54, 55], connector=connector, timeout=0.1, concurrency=2)
    assert res["mode"] == "async"
    assert res["counts"]["scanned"] == 3
    assert res["counts"]["open"] == 1
    assert sorted(calls) == [53, 54, 55]
