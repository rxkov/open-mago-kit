"""
Module: packages/mago-kit-ui/tests/unit/test_sigma_lite.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.sigma_lite import match_rule

RULE = {
    'title': 'Suspicious cmd.exe',
    'detection': {
        'selection': {'Image|endswith': 'cmd.exe', 'CommandLine|contains': 'whoami'},
        'condition': 'selection'
    }
}


def test_sigma_lite_match():
    assert match_rule(RULE, {'Image': 'C:\\Windows\\System32\\cmd.exe', 'CommandLine': 'cmd.exe /c whoami'})
    assert not match_rule(RULE, {'Image': 'C:\\Windows\\System32\\cmd.exe', 'CommandLine': 'cmd.exe /c dir'})
