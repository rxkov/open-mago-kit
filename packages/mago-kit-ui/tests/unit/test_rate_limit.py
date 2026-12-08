"""
Module: packages/mago-kit-ui/tests/unit/test_rate_limit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.rate_limit import RateLimiter


def test_rate_limiter_waits_for_next_slot():
    now = {"t": 0.0}
    sleeps: list[float] = []

    def clock():
        return now["t"]

    def sleep(value: float):
        sleeps.append(value)
        now["t"] += value

    limiter = RateLimiter(2.0, clock=clock, sleep=sleep)  # 0.5s interval
    assert limiter.wait() == 0.0
    assert limiter.wait() == 0.5
    assert limiter.wait() == 0.5
    assert sleeps == [0.5, 0.5]
