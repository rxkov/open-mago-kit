"""Tests for typed runtime configuration."""

from __future__ import annotations

from pathlib import Path

from core import config


def test_env_path_expands_user(monkeypatch):
    monkeypatch.setenv("MAGO_TEST_PATH", "~/custom")
    assert config.env_path("MAGO_TEST_PATH", Path("/fallback")) == Path.home() / "custom"


def test_env_path_uses_default_when_unset(monkeypatch):
    monkeypatch.delenv("MAGO_TEST_PATH", raising=False)
    assert config.env_path("MAGO_TEST_PATH", Path("/fallback")) == Path("/fallback")


def test_workspace_root_follows_cwd(monkeypatch, tmp_path):
    monkeypatch.delenv("MAGO_WORKSPACE_ROOT", raising=False)
    monkeypatch.chdir(tmp_path)
    assert config.workspace_root() == tmp_path


def test_archive_and_scrolls_roots(monkeypatch, tmp_path):
    monkeypatch.setenv("MAGO_ARCHIVE_ROOT", str(tmp_path / "archive"))
    monkeypatch.delenv("MAGO_SCROLLS_ROOT", raising=False)
    assert config.archive_root() == tmp_path / "archive"
    assert config.scrolls_root() == tmp_path / "archive" / "scrolls"


def test_log_paths_parsing(monkeypatch):
    monkeypatch.setenv("MAGO_LOG_PATHS", " /a , /b ,, ")
    assert config.log_paths() == ["/a", "/b"]


def test_log_paths_defaults(monkeypatch):
    monkeypatch.delenv("MAGO_LOG_PATHS", raising=False)
    paths = config.log_paths()
    assert "/var/log/auth.log" in paths


def test_tor_proxy_precedence(monkeypatch):
    monkeypatch.setenv("SPY_TOR_PROXY", "socks5h://spy:9050")
    monkeypatch.delenv("ALL_PROXY", raising=False)
    assert config.tor_proxy() == "socks5h://spy:9050"
    monkeypatch.setenv("ALL_PROXY", "socks5h://all:9050")
    assert config.tor_proxy() == "socks5h://all:9050"


def test_extra_bin_paths(monkeypatch, tmp_path):
    monkeypatch.setenv("MAGO_EXTRA_BIN_PATHS", f"{tmp_path / 'a'}:{tmp_path / 'b'}")
    paths = config.extra_bin_paths()
    assert tmp_path / "a" in paths
    assert tmp_path / "b" in paths


def test_settings_snapshot(monkeypatch, tmp_path):
    monkeypatch.setenv("MAGO_ARCHIVE_ROOT", str(tmp_path / "archive"))
    monkeypatch.setenv("MAGO_CACHE_DIR", str(tmp_path / "cache"))
    monkeypatch.setenv("MAGO_TMP_DIR", str(tmp_path / "tmp"))
    monkeypatch.setenv("MAGO_LOG_PATHS", "/x,/y")
    monkeypatch.setenv("SPY_TOR_PROXY", "socks5h://proxy:9050")
    monkeypatch.delenv("ALL_PROXY", raising=False)

    settings = config.Settings.from_env()
    assert settings.archive_root == tmp_path / "archive"
    assert settings.scrolls_root == tmp_path / "archive" / "scrolls"
    assert settings.cache_dir == tmp_path / "cache"
    assert settings.tmp_dir == tmp_path / "tmp"
    assert settings.log_paths == ("/x", "/y")
    assert settings.tor_proxy == "socks5h://proxy:9050"
    assert isinstance(settings.extra_bin_paths, tuple)
