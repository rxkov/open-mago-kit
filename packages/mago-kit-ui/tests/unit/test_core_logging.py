"""Tests for the structured logger."""

from __future__ import annotations

import io
import json

from core.logging import ToolLogger


class NonTTY(io.StringIO):
    def isatty(self) -> bool:
        return False


class TTY(io.StringIO):
    def isatty(self) -> bool:
        return True


def test_json_lines_on_non_tty():
    stream = NonTTY()
    logger = ToolLogger(module="mod", stream=stream)
    logger.info("hello", tool="t", target="example.com")

    payload = json.loads(stream.getvalue().strip())
    assert payload["level"] == "INFO"
    assert payload["msg"] == "hello"
    assert payload["tool"] == "t"
    assert payload["target"] == "example.com"


def test_human_readable_on_tty():
    stream = TTY()
    logger = ToolLogger(module="mod", stream=stream)
    logger.warn("careful", tool="t")
    assert "mod" in stream.getvalue()
    assert "[t] careful" in stream.getvalue()


def test_level_filtering():
    stream = NonTTY()
    logger = ToolLogger(module="mod", stream=stream, level="ERROR")
    logger.info("hidden")
    logger.error("shown")
    lines = [line for line in stream.getvalue().splitlines() if line]
    assert len(lines) == 1
    assert json.loads(lines[0])["msg"] == "shown"


def test_invalid_level_defaults_to_info():
    assert ToolLogger(level="NOPE").level == "INFO"


def test_file_sink_is_lazy_and_closes(tmp_path):
    log_file = tmp_path / "nested" / "tool.log"
    logger = ToolLogger(module="mod", stream=NonTTY(), log_file=log_file)
    assert not log_file.exists()
    logger.info("persisted")
    assert log_file.exists()
    payload = json.loads(log_file.read_text().strip())
    assert payload["msg"] == "persisted"
    logger.close()
    assert logger._file is None


def test_context_manager_closes(tmp_path):
    log_file = tmp_path / "tool.log"
    with ToolLogger(module="mod", stream=NonTTY(), log_file=log_file) as logger:
        logger.info("inside")
    assert logger._file is None


def test_tool_done_logs_elapsed():
    stream = NonTTY()
    logger = ToolLogger(module="mod", stream=stream)
    logger.tool_done("scan", "example.com", start=0.0, status="ok")
    payload = json.loads(stream.getvalue().strip())
    assert payload["msg"] == "scan finished: ok"
    assert "elapsed_s" in payload
