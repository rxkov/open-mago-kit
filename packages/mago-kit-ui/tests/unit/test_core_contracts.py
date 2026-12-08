"""Tests for the canonical core contracts, envelope, and error framework."""

from __future__ import annotations

import json

import pytest

from core.contracts import ToolResult, resolve_tier
from core.errors import (
    CircuitBreaker,
    ErrorCategory,
    RetryConfig,
    classify_error,
    compute_delay,
    retry_with_backoff,
)
from core.output import SCHEMA, emit_result, envelope, from_raw


def test_resolve_tier_boundaries():
    assert resolve_tier(0) == "PLUMBUM"
    assert resolve_tier(19) == "PLUMBUM"
    assert resolve_tier(20) == "FERRUM"
    assert resolve_tier(40) == "CUPRUM"
    assert resolve_tier(60) == "MERCURY"
    assert resolve_tier(80) == "GREEK_FIRE"
    assert resolve_tier(100) == "GREEK_FIRE"


def test_tool_result_serialization_rules():
    result = ToolResult(score=0, flags=[], data={"empty": "", "zero": 0})
    assert result.to_dict()["score"] == 0
    assert "flags" not in result.to_dict()
    assert result.to_payload()["flags"] == []
    assert result.to_payload()["data"] == {"empty": "", "zero": 0}


def test_envelope_sets_schema_and_tier():
    payload = envelope("tool", "example.com", score=85)
    assert payload["schema"] == SCHEMA
    assert payload["tier"] == "GREEK_FIRE"
    assert payload["status"] == "ok"
    assert payload["data"] == {}


def test_envelope_error_forces_error_status():
    payload = envelope("tool", "example.com", error="boom")
    assert payload["status"] == "error"
    assert payload["error"] == "boom"


def test_from_raw_wraps_legacy_dict():
    payload = from_raw({"domain": "example.com", "score": 10, "flags": ["x"]}, tool="legacy")
    assert payload["tool"] == "legacy"
    assert payload["target"] == "example.com"
    assert payload["tier"] == "PLUMBUM"


def test_from_raw_passes_through_canonical_envelope():
    original = envelope("tool", "example.com", score=5)
    assert from_raw(original) is original


def test_emit_result_prints_line_and_writes_file(tmp_path, capsys):
    out_file = tmp_path / "nested" / "result.json"
    payload = emit_result("tool", "example.com", {"a": 1}, to_file=out_file)

    captured = capsys.readouterr().out
    assert captured.startswith("RESULT_JSON: ")
    parsed = json.loads(captured.split("RESULT_JSON: ", 1)[1])
    assert parsed["tool"] == "tool"
    assert json.loads(out_file.read_text())["data"] == {"a": 1}
    assert payload["data"] == {"a": 1}


def test_retry_with_backoff_retries_then_succeeds():
    calls = {"n": 0}
    delays: list[float] = []

    def flaky():
        calls["n"] += 1
        if calls["n"] < 3:
            raise RuntimeError("transient")
        return "ok"

    cfg = RetryConfig(max_retries=3, jitter=False, base_delay_s=0.01)
    assert retry_with_backoff(flaky, config=cfg, sleep=delays.append) == "ok"
    assert calls["n"] == 3
    assert delays == [0.01, 0.02]


def test_retry_with_backoff_raises_last_error():
    def always_fail():
        raise ValueError("nope")

    with pytest.raises(ValueError, match="nope"):
        retry_with_backoff(always_fail, config=RetryConfig(max_retries=1), sleep=lambda _: None)


def test_compute_delay_is_bounded():
    cfg = RetryConfig(base_delay_s=10, max_delay_s=15, backoff_factor=2, jitter=False)
    assert compute_delay(0, cfg) == 10
    assert compute_delay(5, cfg) == 15


def test_classify_error_maps_known_patterns():
    assert classify_error("connection refused").category is ErrorCategory.NETWORK
    assert classify_error("429 Too Many Requests").category is ErrorCategory.RATE_LIMIT
    assert classify_error("weird").category is ErrorCategory.UNKNOWN


def test_circuit_breaker_opens_and_recovers(monkeypatch):
    breaker = CircuitBreaker(failure_threshold=2, recovery_timeout_s=10)
    breaker.record_failure()
    assert breaker.allow_request() is True
    breaker.record_failure()
    assert breaker.state == "open"
    assert breaker.allow_request() is False

    now = [1000.0]
    monkeypatch.setattr("core.errors.time.monotonic", lambda: now[0])
    breaker._last_failure_time = 1000.0
    now[0] = 1011.0
    assert breaker.allow_request() is True
    assert breaker.state == "half_open"
    breaker.record_success()
    assert breaker.state == "closed"
