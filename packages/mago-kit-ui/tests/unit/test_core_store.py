"""
Module: packages/mago-kit-ui/tests/unit/test_core_store.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore


def test_state_store_checkpoint_roundtrip(tmp_path):
    store = StateStore(db_path=tmp_path / "state.db")
    store.start_run("run-1", target="example.com", tool="port_scan", meta={"ports": [80]})
    store.set("run-1", "cursor", {"index": 3})
    store.set("run-1", "seen", ["a", "b"])

    assert store.get("run-1", "cursor") == {"index": 3}
    assert store.get("run-1", "seen") == ["a", "b"]
    assert store.get("run-1", "missing", "default") == "default"
    assert store.list_keys("run-1") == ["cursor", "seen"]

    run = store.load_run("run-1")
    assert run["run_id"] == "run-1"
    assert run["target"] == "example.com"
    assert run["tool"] == "port_scan"
    assert run["status"] == "running"
    assert run["meta"] == {"ports": [80]}

    store.finish_run("run-1", status="done")
    assert store.load_run("run-1")["status"] == "done"
