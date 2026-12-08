"""
Module: packages/mago-kit-ui/tests/unit/test_service_names.py

Repository documentation for the Open MAGO Kit codebase.
"""

from net.service_names import lookup_service


def test_service_names():
    assert lookup_service(22)['service'] == 'ssh'
    assert lookup_service(443)['service'] == 'https'
    assert lookup_service(99999)['known'] is False
