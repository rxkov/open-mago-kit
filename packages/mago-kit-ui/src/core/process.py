"""Safe subprocess execution and external-binary discovery.

All commands run with ``shell=False`` and an explicit argument list. No shell
is ever spawned, and no command string is parsed.
"""

from __future__ import annotations

import shutil
import subprocess
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from pathlib import Path

from core.config import DEFAULT_CMD_TIMEOUT, extra_bin_paths


class ProcessError(RuntimeError):
    """Raised when a subprocess invocation fails."""


@dataclass(frozen=True, slots=True)
class ProcessResult:
    """Captured result of a subprocess invocation."""

    returncode: int
    stdout: str
    stderr: str


def find_binary(name: str) -> str | None:
    """Return an executable path from PATH or common extra bin locations."""
    if not name:
        return None
    found = shutil.which(name)
    if found:
        return found
    for base in extra_bin_paths():
        candidate = base / name
        if candidate.exists() and candidate.is_file() and candidate.stat().st_mode & 0o111:
            return str(candidate)
    return None


def run_process(
    argv: Sequence[str],
    timeout: float = DEFAULT_CMD_TIMEOUT,
    *,
    cwd: str | Path | None = None,
    env: Mapping[str, str] | None = None,
    check: bool = False,
) -> ProcessResult:
    """Run an argument vector and capture stdout/stderr.

    Raises :class:`ProcessError` on timeout, OS-level failure, or a non-zero
    exit when ``check=True``.
    """
    if not argv:
        raise ValueError("argv must not be empty")
    if timeout <= 0:
        raise ValueError("timeout must be positive")

    try:
        proc = subprocess.run(
            [str(part) for part in argv],
            shell=False,
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
            cwd=str(cwd) if cwd is not None else None,
            env=dict(env) if env is not None else None,
        )
    except (OSError, subprocess.SubprocessError) as exc:
        raise ProcessError(f"failed to run {argv[0]!r}: {exc}") from exc

    result = ProcessResult(
        returncode=proc.returncode,
        stdout=proc.stdout or "",
        stderr=proc.stderr or "",
    )
    if check and result.returncode != 0:
        raise ProcessError(
            f"{argv[0]!r} exited {result.returncode}: {result.stderr.strip()}"
        )
    return result


def run_cmd(
    argv: Sequence[str],
    timeout: float = DEFAULT_CMD_TIMEOUT,
    *,
    cwd: str | Path | None = None,
    env: Mapping[str, str] | None = None,
    check: bool = False,
) -> str:
    """Run an argument vector and return stripped stdout.

    On execution failure this returns ``""`` unless ``check=True``, in which
    case :class:`ProcessError` is raised.
    """
    try:
        result = run_process(argv, timeout, cwd=cwd, env=env, check=check)
    except ProcessError:
        if check:
            raise
        return ""
    return result.stdout.strip()


__all__ = [
    "DEFAULT_CMD_TIMEOUT",
    "ProcessError",
    "ProcessResult",
    "find_binary",
    "run_cmd",
    "run_process",
]
