"""Error handling framework — typed errors, retry with backoff, circuit breaker."""

from __future__ import annotations

import random
import time
from dataclasses import dataclass, field
from enum import Enum
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Callable


class ErrorSeverity(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class ErrorCategory(Enum):
    NETWORK = "network"
    TIMEOUT = "timeout"
    AUTH = "auth"
    PARSING = "parsing"
    PERMISSION = "permission"
    NOT_FOUND = "not_found"
    RATE_LIMIT = "rate_limit"
    TOOL_ERROR = "tool_error"
    UNKNOWN = "unknown"


@dataclass
class ToolError:
    """Typed description of a failure, safe to serialize into a result envelope."""

    category: ErrorCategory
    severity: ErrorSeverity
    message: str
    tool: str = ""
    target: str = ""
    details: dict[str, Any] = field(default_factory=dict)
    retryable: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "category": self.category.value,
            "severity": self.severity.value,
            "message": self.message,
            "tool": self.tool,
            "target": self.target,
            "details": self.details,
            "retryable": self.retryable,
        }


# -- Error classification (dict dispatch) ---------------------------------------

_ERROR_CLASSIFIERS: dict[str, tuple[ErrorCategory, ErrorSeverity, bool]] = {
    "timeout": (ErrorCategory.TIMEOUT, ErrorSeverity.MEDIUM, True),
    "empty response": (ErrorCategory.NETWORK, ErrorSeverity.MEDIUM, True),
    "connection refused": (ErrorCategory.NETWORK, ErrorSeverity.MEDIUM, True),
    "connection reset": (ErrorCategory.NETWORK, ErrorSeverity.MEDIUM, True),
    "dns resolution": (ErrorCategory.NETWORK, ErrorSeverity.HIGH, True),
    "rate limit": (ErrorCategory.RATE_LIMIT, ErrorSeverity.MEDIUM, True),
    "429": (ErrorCategory.RATE_LIMIT, ErrorSeverity.MEDIUM, True),
    "401": (ErrorCategory.AUTH, ErrorSeverity.HIGH, False),
    "403": (ErrorCategory.PERMISSION, ErrorSeverity.HIGH, False),
    "404": (ErrorCategory.NOT_FOUND, ErrorSeverity.LOW, False),
    "json decode": (ErrorCategory.PARSING, ErrorSeverity.LOW, False),
    "syntaxerror": (ErrorCategory.PARSING, ErrorSeverity.MEDIUM, False),
    "permission denied": (ErrorCategory.PERMISSION, ErrorSeverity.HIGH, False),
}


def classify_error(error_msg: str, tool: str = "", target: str = "") -> ToolError:
    """Classify an error message into a typed :class:`ToolError`."""
    lower = error_msg.lower()
    for pattern, (cat, sev, retryable) in _ERROR_CLASSIFIERS.items():
        if pattern in lower:
            return ToolError(
                category=cat,
                severity=sev,
                message=error_msg,
                tool=tool,
                target=target,
                retryable=retryable,
            )
    return ToolError(
        category=ErrorCategory.UNKNOWN,
        severity=ErrorSeverity.MEDIUM,
        message=error_msg,
        tool=tool,
        target=target,
        retryable=False,
    )


# -- Retry with exponential backoff --------------------------------------------


@dataclass
class RetryConfig:
    max_retries: int = 2
    base_delay_s: float = 1.0
    max_delay_s: float = 30.0
    backoff_factor: float = 2.0
    jitter: bool = True


def compute_delay(attempt: int, config: RetryConfig) -> float:
    """Return the backoff delay for ``attempt`` (0-based), including jitter."""
    delay = min(config.base_delay_s * (config.backoff_factor**attempt), config.max_delay_s)
    if config.jitter:
        delay *= random.uniform(0.5, 1.5)
    return delay


def retry_with_backoff(
    fn: Callable[..., Any],
    *args: Any,
    config: RetryConfig | None = None,
    sleep: Callable[[float], None] = time.sleep,
    **kwargs: Any,
) -> Any:
    """Execute ``fn`` with retry + exponential backoff.

    Returns the first successful result or re-raises the last error. ``sleep``
    is injectable so callers/tests can make retries deterministic.
    """
    cfg = config or RetryConfig()
    last_error: Exception | None = None

    for attempt in range(cfg.max_retries + 1):
        try:
            return fn(*args, **kwargs)
        except Exception as exc:
            last_error = exc
            if attempt == cfg.max_retries:
                break
            sleep(compute_delay(attempt, cfg))

    if last_error is not None:
        raise last_error
    raise RuntimeError("retry_with_backoff exhausted without an exception")


# -- Circuit breaker -----------------------------------------------------------


@dataclass
class CircuitBreaker:
    """Simple circuit breaker: closed -> open -> half-open -> closed."""

    failure_threshold: int = 5
    recovery_timeout_s: float = 60.0
    _failure_count: int = 0
    _last_failure_time: float = 0.0
    _state: str = "closed"  # closed = normal, open = blocking, half_open = testing

    def record_failure(self) -> None:
        self._failure_count += 1
        self._last_failure_time = time.monotonic()
        if self._failure_count >= self.failure_threshold:
            self._state = "open"

    def record_success(self) -> None:
        self._failure_count = 0
        self._state = "closed"

    def allow_request(self) -> bool:
        if self._state == "closed":
            return True
        if self._state == "open":
            if time.monotonic() - self._last_failure_time > self.recovery_timeout_s:
                self._state = "half_open"
                return True
            return False
        # half_open: allow one request
        return True

    @property
    def state(self) -> str:
        return self._state


__all__ = [
    "CircuitBreaker",
    "ErrorCategory",
    "ErrorSeverity",
    "RetryConfig",
    "ToolError",
    "classify_error",
    "compute_delay",
    "retry_with_backoff",
]
