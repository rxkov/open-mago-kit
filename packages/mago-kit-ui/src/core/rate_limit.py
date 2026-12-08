"""Simple thread-safe rate limiter for outbound operations."""
from __future__ import annotations

import threading
import time
from collections.abc import Callable


class RateLimiter:
    """Token-interval limiter.

    `rate` is allowed operations per second. `rate <= 0` disables limiting.
    """

    def __init__(self, rate: float, *, clock: Callable[[], float] | None = None, sleep: Callable[[float], None] | None = None):
        self.rate = float(rate)
        self._clock = clock or time.monotonic
        self._sleep = sleep or time.sleep
        self._lock = threading.Lock()
        self._next_at = 0.0

    @property
    def enabled(self) -> bool:
        return self.rate > 0

    def wait(self) -> float:
        """Block until the next slot is available. Returns waited seconds."""
        if not self.enabled:
            return 0.0
        interval = 1.0 / self.rate
        with self._lock:
            now = self._clock()
            scheduled = max(now, self._next_at)
            self._next_at = scheduled + interval
            wait_for = max(0.0, scheduled - now)
        if wait_for > 0:
            self._sleep(wait_for)
        return wait_for
