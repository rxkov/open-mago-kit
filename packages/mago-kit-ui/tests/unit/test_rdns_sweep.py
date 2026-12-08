"""
Module: packages/mago-kit-ui/tests/unit/test_rdns_sweep.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.rdns_sweep import rdns_sweep


def test_rdns_sweep():
    def resolver(ip):
        return 'host.example.com' if ip.endswith('.1') else ''
    res = rdns_sweep('192.168.0.0/30', resolver=resolver, limit=10)
    assert res['count'] == 1
    assert res['found'][0]['hostname'] == 'host.example.com'
