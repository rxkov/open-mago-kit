"""Centralized runtime configuration for the kit.

Configuration is read from environment variables at call time. Use the
functional helpers for one-off lookups, or :meth:`Settings.from_env` when you
want a validated snapshot (e.g. at process start).

Avoid hardcoded absolute paths in modules; use these helpers/env vars instead.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

# Shared timeout defaults (seconds).
DEFAULT_CMD_TIMEOUT: int = 12
DEFAULT_CURL_TIMEOUT: int = 8
DEFAULT_HTTP_TIMEOUT: int = 30

_DEFAULT_LOG_PATHS: tuple[str, ...] = (
    "/var/log/auth.log",
    "/var/log/syslog",
    "/var/log/messages",
    "/var/log/secure",
    "/var/log/wtmp",
    "/var/log/nginx/access.log",
    "/var/log/apache2/access.log",
    "C:\\Windows\\System32\\winevt\\Logs\\Security.evtx",
)


def env_path(name: str, default: Path) -> Path:
    """Return an environment path (expanded) or ``default`` when unset."""
    value = os.environ.get(name)
    return Path(value).expanduser() if value else default


def workspace_root() -> Path:
    return env_path("MAGO_WORKSPACE_ROOT", Path.cwd())


def archive_root() -> Path:
    return env_path("MAGO_ARCHIVE_ROOT", Path.home() / "archive")


def scrolls_root() -> Path:
    return env_path("MAGO_SCROLLS_ROOT", archive_root() / "scrolls")


def cache_dir() -> Path:
    return env_path("MAGO_CACHE_DIR", Path.home() / ".cache" / "spy")


def tmp_dir() -> Path:
    return env_path("MAGO_TMP_DIR", Path(os.environ.get("TMPDIR", "/tmp")))


def log_paths() -> list[str]:
    raw = os.environ.get("MAGO_LOG_PATHS", "")
    if raw.strip():
        return [p.strip() for p in raw.split(",") if p.strip()]
    return list(_DEFAULT_LOG_PATHS)


def tor_proxy() -> str:
    return os.environ.get(
        "ALL_PROXY", os.environ.get("SPY_TOR_PROXY", "socks5h://127.0.0.1:9050")
    )


def extra_bin_paths() -> list[Path]:
    """Additional directories to search for external binaries."""
    defaults = [Path.home() / "go" / "bin", Path("/usr/local/bin"), Path("/usr/local/go/bin")]
    raw = os.environ.get("MAGO_EXTRA_BIN_PATHS", "")
    if raw:
        defaults.extend(Path(p).expanduser() for p in raw.split(os.pathsep) if p.strip())
    return defaults


@dataclass(frozen=True, slots=True)
class Settings:
    """Validated snapshot of the runtime configuration."""

    workspace_root: Path
    archive_root: Path
    scrolls_root: Path
    cache_dir: Path
    tmp_dir: Path
    log_paths: tuple[str, ...]
    tor_proxy: str
    extra_bin_paths: tuple[Path, ...]

    @classmethod
    def from_env(cls) -> Settings:
        """Build a snapshot from the current environment."""
        return cls(
            workspace_root=workspace_root(),
            archive_root=archive_root(),
            scrolls_root=scrolls_root(),
            cache_dir=cache_dir(),
            tmp_dir=tmp_dir(),
            log_paths=tuple(log_paths()),
            tor_proxy=tor_proxy(),
            extra_bin_paths=tuple(extra_bin_paths()),
        )


__all__ = [
    "DEFAULT_CMD_TIMEOUT",
    "DEFAULT_CURL_TIMEOUT",
    "DEFAULT_HTTP_TIMEOUT",
    "Settings",
    "archive_root",
    "cache_dir",
    "env_path",
    "extra_bin_paths",
    "log_paths",
    "scrolls_root",
    "tmp_dir",
    "tor_proxy",
    "workspace_root",
]
