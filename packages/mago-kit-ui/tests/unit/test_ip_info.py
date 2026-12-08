"""
Module: packages/mago-kit-ui/tests/unit/test_ip_info.py

Repository documentation for the Open MAGO Kit codebase.
"""

from net.ip_info import ip_info


def test_ip_info_private():
    res = ip_info('192.168.0.1')
    assert res['version'] == 4
    assert res['is_private'] is True
    assert res['is_global'] is False

def test_ip_info_public():
    res = ip_info('8.8.8.8')
    assert res['is_global'] is True
    assert res['is_private'] is False
