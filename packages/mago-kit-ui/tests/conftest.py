"""
Module: packages/mago-kit-ui/tests/conftest.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import pytest


@pytest.fixture
def project(tmp_path, monkeypatch):
    """A throwaway project directory used as CWD."""
    path = tmp_path / "proj"
    path.mkdir()
    monkeypatch.chdir(path)
    return path


@pytest.fixture
def user_home(tmp_path, monkeypatch):
    """Isolated HOME so user-level config never leaks between tests."""
    home = tmp_path / "home"
    home.mkdir()
    monkeypatch.setenv("HOME", str(home))
    return home
