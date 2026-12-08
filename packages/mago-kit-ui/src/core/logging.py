"""Structured logging — JSON-lines logger with context propagation.

The logger writes human-readable lines to a TTY and JSON lines otherwise. A
file sink can be added with ``log_file=...``; it is opened lazily and closed
via :meth:`ToolLogger.close` (or use the logger as a context manager).
"""

from __future__ import annotations

import json
import sys
import time
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path
from typing import Any, TextIO

_LEVEL_RANK: dict[str, int] = {
    "DEBUG": 0,
    "INFO": 1,
    "WARN": 2,
    "WARNING": 2,
    "ERROR": 3,
    "CRITICAL": 4,
}


@dataclass
class LogEntry:
    ts: str
    level: str
    module: str
    message: str
    tool: str = ""
    target: str = ""
    elapsed_s: float = 0.0
    extra: dict[str, Any] = field(default_factory=dict)

    def to_json(self) -> str:
        d: dict[str, Any] = {
            "ts": self.ts,
            "level": self.level,
            "module": self.module,
            "msg": self.message,
        }
        if self.tool:
            d["tool"] = self.tool
        if self.target:
            d["target"] = self.target
        if self.elapsed_s:
            d["elapsed_s"] = self.elapsed_s
        if self.extra:
            d["extra"] = self.extra
        return json.dumps(d, ensure_ascii=False, default=str)


class ToolLogger:
    """Structured logger that emits JSON-lines to stderr or a file."""

    def __init__(
        self,
        module: str = "tool",
        log_file: str | Path | None = None,
        level: str = "INFO",
        stream: TextIO | None = None,
    ) -> None:
        self.module = module
        self.level = level.upper() if level.upper() in _LEVEL_RANK else "INFO"
        self._log_file = Path(log_file) if log_file else None
        self._stream = stream
        self._file: TextIO | None = None

    # -- lifecycle ---------------------------------------------------------

    def _file_handle(self) -> TextIO:
        if self._file is None:
            if self._log_file is None:  # pragma: no cover - guarded by caller
                raise RuntimeError("log_file is not configured")
            self._log_file.parent.mkdir(parents=True, exist_ok=True)
            self._file = self._log_file.open("a", encoding="utf-8")
        return self._file

    def close(self) -> None:
        if self._file is not None:
            self._file.close()
            self._file = None

    def __enter__(self) -> ToolLogger:
        return self

    def __exit__(self, *exc_info: object) -> None:
        self.close()

    # -- emission ----------------------------------------------------------

    def _emit(self, entry: LogEntry) -> None:
        stream = self._stream if self._stream is not None else sys.stderr
        if stream.isatty():
            ts = entry.ts[:19]
            level = entry.level.ljust(5)
            msg = f"[{entry.tool}] {entry.message}" if entry.tool else entry.message
            print(f"{ts} {level} {self.module}: {msg}", file=stream)
        else:
            print(entry.to_json(), file=stream)
        if self._log_file is not None:
            self._file_handle().write(entry.to_json() + "\n")
            self._file_handle().flush()

    def _log(self, level: str, message: str, **kwargs: Any) -> None:
        if _LEVEL_RANK.get(level, 1) < _LEVEL_RANK.get(self.level, 1):
            return
        entry = LogEntry(
            ts=datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%S.%fZ"),
            level=level,
            module=self.module,
            message=message,
            tool=kwargs.get("tool", ""),
            target=kwargs.get("target", ""),
            elapsed_s=kwargs.get("elapsed_s", 0.0),
            extra={k: v for k, v in kwargs.items() if k not in ("tool", "target", "elapsed_s")},
        )
        self._emit(entry)

    # -- convenience -------------------------------------------------------

    def debug(self, msg: str, **kw: Any) -> None:
        self._log("DEBUG", msg, **kw)

    def info(self, msg: str, **kw: Any) -> None:
        self._log("INFO", msg, **kw)

    def warn(self, msg: str, **kw: Any) -> None:
        self._log("WARN", msg, **kw)

    warning = warn

    def error(self, msg: str, **kw: Any) -> None:
        self._log("ERROR", msg, **kw)

    def critical(self, msg: str, **kw: Any) -> None:
        self._log("CRITICAL", msg, **kw)

    def tool_start(self, tool: str, target: str, **kw: Any) -> float:
        """Log tool start, return start time for elapsed calculation."""
        self.info(f"starting {tool}", tool=tool, target=target, **kw)
        return time.monotonic()

    def tool_done(self, tool: str, target: str, start: float, status: str, **kw: Any) -> None:
        """Log tool completion with elapsed time."""
        elapsed = round(time.monotonic() - start, 2)
        level = "info" if status == "ok" else "warn" if status == "timeout" else "error"
        getattr(self, level)(f"{tool} finished: {status}", tool=tool, target=target, elapsed_s=elapsed, **kw)


# Default logger for modules that just want ``from core.logging import logger``.
logger = ToolLogger()

__all__ = ["LogEntry", "ToolLogger", "logger"]
