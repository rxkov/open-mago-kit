"""
Module: packages/mago-kit-ui/tests/unit/test_suricata_rules.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.suricata_rules import parse_rules_text


def test_parse_suricata_rule():
    text = 'alert http any any -> any any (msg:"SURICATA HTTP invalid request"; flow:established; app-layer-event:http.invalid; sid:2221000; rev:1; classtype:protocol-command-decode;)\n# comment\n'
    res = parse_rules_text(text)
    assert res['count'] == 1
    r = res['rules'][0]
    assert r['msg'] == 'SURICATA HTTP invalid request'
    assert r['sid'] == 2221000
    assert r['rev'] == 1
    assert r['app_layer_event'] == 'http.invalid'
