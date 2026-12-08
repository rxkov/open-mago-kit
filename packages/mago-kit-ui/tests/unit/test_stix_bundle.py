"""
Module: packages/mago-kit-ui/tests/unit/test_stix_bundle.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.stix_bundle import build_stix_bundle


def test_build_stix_bundle():
    iocs = [{'type':'ipv4','value':'1.2.3.4'},{'type':'domain','value':'example.com'}]
    b = build_stix_bundle(iocs, name='t')
    assert b['type'] == 'bundle'
    assert len(b['objects']) == 2
    assert b['objects'][0]['pattern_type'] == 'stix'
    assert "ipv4-addr:value = '1.2.3.4'" in b['objects'][0]['pattern']
