"""T052 [US8] RED: Python AST SAST rules."""
from __future__ import annotations

from defense.sast.scanner import scan_source


def test_detects_eval():
    r = scan_source('eval("1+1")\n', filename="a.py")
    assert any(f.rule_id == "PY001" for f in r.findings)


def test_detects_subprocess_shell_true():
    code = 'import subprocess\nsubprocess.run("ls", shell=True)\n'
    r = scan_source(code, filename="a.py")
    assert any(f.rule_id == "PY002" for f in r.findings)


def test_detects_unsafe_yaml_load():
    code = 'import yaml\nyaml.load(data)\n'
    r = scan_source(code, filename="a.py")
    assert any(f.rule_id == "PY003" for f in r.findings)


def test_safe_code_has_no_py001_py002_py003():
    code = 'import subprocess\nsubprocess.run(["ls"], check=True)\n'
    r = scan_source(code, filename="a.py")
    assert not any(f.rule_id in {"PY001","PY002","PY003"} for f in r.findings)


def test_safe_yaml_safe_load():
    code = 'import yaml\nyaml.safe_load(data)\n'
    r = scan_source(code, filename="a.py")
    assert not any(f.rule_id == "PY003" for f in r.findings)
