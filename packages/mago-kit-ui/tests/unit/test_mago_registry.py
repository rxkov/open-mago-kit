"""Tests for CLI tool discovery and invocation."""

from __future__ import annotations

from dataclasses import dataclass

import pytest

from mago.registry import (
    discover_tools,
    invoke_script_module,
    result_to_dict,
    tool_description,
)


class _Module:
    def __init__(self, **attrs):
        self.__dict__.update(attrs)
        self.__name__ = attrs.get("__name__", "fake.module")


def test_execute_with_flags_receives_flags():
    seen = {}

    def execute(target, flags):
        seen["args"] = (target, flags)
        return {"ok": True}

    assert invoke_script_module(_Module(execute=execute), "example.com", ["--x"]) == {"ok": True}
    assert seen["args"] == ("example.com", ["--x"])


def test_execute_single_argument_receives_target_only():
    seen = []

    def execute(target):
        seen.append(target)
        return {}

    invoke_script_module(_Module(execute=execute), "example.com", ["--x"])
    assert seen == ["example.com"]


def test_scan_with_optional_timeout_is_not_passed_flags():
    seen = {}

    def scan(target, timeout=15):
        seen["args"] = (target, timeout)
        return {}

    invoke_script_module(_Module(scan=scan), "example.com", ["--x"])
    assert seen["args"] == ("example.com", 15)


def test_main_receives_argv_list():
    seen = {}

    def main(argv):
        seen["argv"] = argv
        return 0

    invoke_script_module(_Module(main=main), "example.com", ["--x"])
    assert seen["argv"] == ["example.com", "--x"]


def test_entry_point_precedence_prefers_execute():
    calls = []
    module = _Module(
        execute=lambda target, flags: calls.append("execute"),
        run=lambda target: calls.append("run"),
    )
    invoke_script_module(module, "example.com", [])
    assert calls == ["execute"]


def test_missing_entry_point_raises():
    with pytest.raises(RuntimeError):
        invoke_script_module(_Module(), "example.com", [])


@dataclass
class _Result:
    score: int = 10
    tier: str = "CUPRUM"
    flags: list[str] | None = None
    data: dict | None = None


def test_result_to_dict_dataclass():
    out = result_to_dict(_Result(flags=["a"], data={"k": 1}))
    assert out["score"] == 10
    assert out["flags"] == ["a"]
    assert out["data"] == {"k": 1}


def test_result_to_dict_dict_passthrough():
    payload = {"score": 1}
    assert result_to_dict(payload) is payload


def test_result_to_dict_object():
    class Obj:
        def __init__(self):
            self.score = 5
            self.data = {"x": 1}

    out = result_to_dict(Obj())
    assert out["score"] == 5
    assert out["data"] == {"x": 1}


def test_tool_description_from_meta():
    class Tool:
        def meta(self):
            return type("M", (), {"description": "does a thing"})()

    assert tool_description(Tool) == "does a thing"


def test_tool_description_falls_back_to_empty():
    class Broken:
        def __init__(self):
            raise RuntimeError("boom")

    assert tool_description(Broken) == ""


def test_discover_tools_finds_known_tool():
    tools = discover_tools()
    assert "target_normalize" in tools
    assert len(tools) > 100


def test_flags_bind_to_named_parameters():
    seen = {}

    def execute(target, source, go=False):
        seen.update(target=target, source=source, go=go)
        return {"ok": True}

    module = _Module(execute=execute)
    out = invoke_script_module(module, "example.com", ["--source=whois", "--go"])
    assert out == {"ok": True}
    assert seen == {"target": "example.com", "source": "whois", "go": True}


def test_missing_required_option_has_clear_error():
    def execute(target, source):
        return {}

    with pytest.raises(ValueError, match=r"--source=VALUE"):
        invoke_script_module(_Module(execute=execute), "example.com", [])


def test_flags_list_parameter_still_receives_raw_flags():
    seen = {}

    def execute(target, flags):
        seen.update(target=target, flags=flags)
        return {}

    invoke_script_module(_Module(execute=execute), "example.com", ["--x=1"])
    assert seen == {"target": "example.com", "flags": ["--x=1"]}


def test_adapter_captures_script_stdout_and_injects_argv(monkeypatch):
    import json as _json
    import sys

    from mago.registry import ScriptToolAdapter

    seen = {}

    def main():
        seen["argv"] = list(sys.argv)
        print(_json.dumps({"target": "example.com", "found": 1}))
        print("human line")
        return 0

    monkeypatch.setitem(sys.modules, "fake.module", _Module(main=main))
    adapter = ScriptToolAdapter("demo", "fake.module")

    payload = adapter.execute("example.com", ["--x=1"])

    assert payload["data"]["results"] == [{"target": "example.com", "found": 1}]
    assert payload["data"]["count"] == 1
    assert payload["data"]["stdout"] == "human line"
    assert seen["argv"] == ["mago-kit-demo", "example.com", "--x=1"]
    assert sys.argv is not seen["argv"]
