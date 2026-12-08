"""
Module: packages/mago-kit-ui/tests/unit/test_ssl_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

import ssl

from web.ssl_audit import audit_ssl


def test_ssl_audit_flags_weak(monkeypatch):
    def probe(host, port, ctx, timeout):
        # accept TLSv1 and TLSv1.2
        if ctx.minimum_version == getattr(ssl.TLSVersion, 'TLSv1', None) and ctx.maximum_version == ctx.minimum_version:
            return {'accepted': True, 'protocol': 'TLSv1', 'cipher': 'AES128-SHA', 'bits': 128}
        if ctx.minimum_version == getattr(ssl.TLSVersion, 'TLSv1_2', None) and ctx.maximum_version == ctx.minimum_version:
            return {'accepted': True, 'protocol': 'TLSv1.2', 'cipher': 'ECDHE-RSA-AES128-GCM-SHA256', 'bits': 128}
        return {'accepted': False, 'error': 'handshake'}
    res = audit_ssl('example.com', probe=probe)
    assert 'TLSv1' in res['accepted']
    assert 'TLSv1.2' in res['accepted']
    assert any(f['title'] == 'Weak protocol accepted: TLSv1' for f in res['findings'])
