"""
Module: packages/mago-kit-ui/tests/unit/test_whois_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon.whois_parse import parse_whois_text


def test_parse_whois_text_extracts_common_fields():
    text = """
Domain Name: EXAMPLE.COM
Registry Domain ID: 2336799_DOMAIN_COM-VRSN
Registrar: Example Registrar
Creation Date: 1995-08-14T04:00:00Z
Updated Date: 2024-08-13T07:01:38Z
Registry Expiry Date: 2025-08-13T04:00:00Z
Domain Status: clientDeleteProhibited https://icann.org/epp#clientDeleteProhibited
Domain Status: clientTransferProhibited https://icann.org/epp#clientTransferProhibited
Name Server: A.IANA-SERVERS.NET
Name Server: B.IANA-SERVERS.NET
DNSSEC: signedDelegation
Registrar Abuse Contact Email: abuse@example-registrar.test
"""
    res = parse_whois_text(text)
    assert res['domain'] == 'EXAMPLE.COM'
    assert res['registrar'] == 'Example Registrar'
    assert res['creation_date'].startswith('1995-')
    assert res['expiry_date'].startswith('2025-')
    assert len(res['statuses']) == 2
    assert 'a.iana-servers.net' in res['name_servers']
    assert 'abuse@example-registrar.test' in res['emails']
