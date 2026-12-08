"""
Module: packages/mago-kit-ui/tests/unit/test_sast_rules_extra.py

Repository documentation for the Open MAGO Kit codebase.
"""

from defense.sast.scanner import scan_source


def test_extra_sast_rules():
    src = '''
import os, hashlib, tempfile, requests
os.system("ls")
hashlib.md5(b"x")
tempfile.mktemp()
requests.get("https://x", verify=False)
'''
    r = scan_source(src, "t.py")
    rule_ids = {f.rule_id for f in r.findings}
    assert "PY004" in rule_ids
    assert "PY005" in rule_ids
    assert "PY006" in rule_ids
    assert "PY007" in rule_ids
