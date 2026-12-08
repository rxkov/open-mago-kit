"""
Module: packages/mago-kit-ui/tests/unit/test_yara_lite.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.yara_lite import parse_rules, scan_bytes

RULE = r'''
rule TestRule {
  strings:
    $a = "hello" nocase
    $b = { 77 6f 72 6c 64 }
  condition:
    $a and $b
}
'''

def test_yara_lite_matches_strings():
    rules = parse_rules(RULE)
    matches = scan_bytes(rules, b"HELLO world")
    assert len(matches) == 1
    assert matches[0]['rule'] == 'TestRule'
