"""
Module: packages/mago-kit-ui/tests/unit/test_cidr_info.py

Repository documentation for the Open MAGO Kit codebase.
"""

from net.cidr_info import cidr_info


def test_cidr_info():
    res = cidr_info('192.168.1.0/24')
    assert res['num_addresses'] == 256
    assert res['is_private'] is True
    assert res['broadcast'] == '192.168.1.255'
