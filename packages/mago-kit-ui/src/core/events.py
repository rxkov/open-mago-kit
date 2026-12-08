"""Event bus — pub/sub system for tool lifecycle hooks."""

from __future__ import annotations

import contextlib
import time
from collections import defaultdict
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Callable


@dataclass
class Event:
    name: str
    data: dict[str, Any] = field(default_factory=dict)
    timestamp: float = field(default_factory=time.monotonic)


# Event names
TOOL_BEFORE = "tool.before"
TOOL_AFTER = "tool.after"
TOOL_ERROR = "tool.error"
PIPELINE_START = "pipeline.start"
PIPELINE_END = "pipeline.end"
RESULT_EMITTED = "result.emitted"


class EventBus:
    """Simple synchronous event bus with priority ordering."""

    def __init__(self, max_history: int = 1000) -> None:
        self._handlers: dict[str, list[tuple[int, Callable[[Event], None]]]] = defaultdict(list)
        self._history: list[Event] = []
        self._max_history = max_history

    def on(self, event_name: str, handler: Callable[[Event], None], priority: int = 0) -> None:
        """Register a handler for an event. Lower priority = runs first."""
        self._handlers[event_name].append((priority, handler))
        self._handlers[event_name].sort(key=lambda x: x[0])

    def off(self, event_name: str, handler: Callable[[Event], None]) -> None:
        """Remove a handler."""
        self._handlers[event_name] = [(p, h) for p, h in self._handlers[event_name] if h is not handler]

    def emit(self, event_name: str, data: dict[str, Any] | None = None) -> Event:
        """Emit an event, running all registered handlers."""
        event = Event(name=event_name, data=data or {})
        self._history.append(event)
        if len(self._history) > self._max_history:
            self._history = self._history[-self._max_history :]
        for _, handler in self._handlers.get(event_name, []):
            with contextlib.suppress(Exception):
                handler(event)
        return event

    def history(self, event_name: str | None = None, limit: int = 50) -> list[Event]:
        """Return recent events, optionally filtered by name."""
        events = self._history
        if event_name:
            events = [e for e in events if e.name == event_name]
        return events[-limit:]


# Global event bus
bus = EventBus()
