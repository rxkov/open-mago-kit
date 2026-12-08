"""Tests for the canonical subprocess helpers in :mod:`core.process`."""

from __future__ import annotations

import sys

import pytest

from core.process import ProcessError, find_binary, run_cmd, run_process


def test_find_binary_empty_returns_none():
    assert find_binary("") is None


def test_find_binary_known_interpreter():
    found = find_binary(sys.executable.split("/")[-1])
    assert found is not None


def test_run_process_captures_stdout():
    result = run_process([sys.executable, "-c", "print('hello')"])
    assert result.returncode == 0
    assert result.stdout.strip() == "hello"
    assert result.stderr == ""


def test_run_process_captures_nonzero_exit_without_raising():
    result = run_process([sys.executable, "-c", "import sys; sys.exit(3)"])
    assert result.returncode == 3


def test_run_process_rejects_empty_argv():
    with pytest.raises(ValueError):
        run_process([])


def test_run_process_rejects_non_positive_timeout():
    with pytest.raises(ValueError):
        run_process([sys.executable, "-c", "pass"], timeout=0)


def test_run_process_missing_binary_raises_process_error():
    with pytest.raises(ProcessError):
        run_process(["definitely-not-a-real-binary-xyz"])


def test_run_cmd_returns_stripped_stdout():
    assert run_cmd([sys.executable, "-c", "print('  spaced  ')"]) == "spaced"


def test_run_cmd_swallows_failure_by_default():
    assert run_cmd(["definitely-not-a-real-binary-xyz"]) == ""


def test_run_cmd_check_raises_on_missing_binary():
    with pytest.raises(ProcessError):
        run_cmd(["definitely-not-a-real-binary-xyz"], check=True)


def test_run_cmd_check_raises_on_nonzero_exit():
    with pytest.raises(ProcessError):
        run_cmd([sys.executable, "-c", "import sys; sys.exit(2)"], check=True)


def test_run_cmd_never_uses_a_shell():
    # Shell metacharacters must be treated as literal arguments.
    out = run_cmd([sys.executable, "-c", "import sys; print(sys.argv[1])", "a;b|c"])
    assert out == "a;b|c"

def test_run_process_check_raises_on_nonzero_exit():
    with pytest.raises(ProcessError):
        run_process([sys.executable, "-c", "import sys; sys.exit(3)"], check=True)


def test_run_process_cwd_and_env(tmp_path):
    import os

    result = run_process(
        [sys.executable, "-c", "import os; print(os.getcwd()); print(os.environ.get('MAGO_TEST_X'))"],
        cwd=tmp_path,
        env={**os.environ, "MAGO_TEST_X": "ok"},
    )
    lines = result.stdout.strip().splitlines()
    assert lines[-2] == str(tmp_path.resolve())
    assert lines[-1] == "ok"
