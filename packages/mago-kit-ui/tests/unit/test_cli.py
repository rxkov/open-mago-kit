"""
Module: packages/mago-kit-ui/tests/unit/test_cli.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import subprocess
import sys


def test_cli_help_runs():
    r = subprocess.run([sys.executable, "-m", "mago.cli", "--help"], capture_output=True, text=True)
    assert r.returncode == 0
    assert "mago" in r.stdout.lower() or "usage" in r.stdout.lower()


def test_cli_list_tools_runs():
    r = subprocess.run([sys.executable, "-m", "mago.cli", "list"], capture_output=True, text=True)
    assert r.returncode == 0
    assert "web_probe" in r.stdout or "js_secrets" in r.stdout


def test_cli_run_tool_json():
    r = subprocess.run([sys.executable, "-m", "mago.cli", "run", "web_probe", "https://example.invalid"], capture_output=True, text=True, timeout=60)
    # tool may error on network, but CLI should emit JSON envelope or structured error
    assert r.returncode in (0, 1, 2)
    out = r.stdout.strip().splitlines()
    assert any(line.startswith("RESULT_JSON:") or line.startswith("{") for line in out)


def test_run_tool_instantiates_toolbase_class():
    from mago.cli import _run_tool

    class Tool:
        def execute(self, target, flags):
            return {"target": target, "flags": flags}

    assert _run_tool(Tool, "example.com", ["--x"]) == {"target": "example.com", "flags": ["--x"]}


def test_run_tool_accepts_script_adapter_instance():
    from mago.cli import _run_tool
    from mago.registry import ScriptToolAdapter

    adapter = ScriptToolAdapter("demo", "fake.module")
    seen = []

    def execute(target, flags):
        seen.append((target, flags))
        return {"ok": True}

    adapter.execute = execute  # type: ignore[method-assign]
    assert _run_tool(adapter, "example.com", ["--x"]) == {"ok": True}
    assert seen == [("example.com", ["--x"])]
