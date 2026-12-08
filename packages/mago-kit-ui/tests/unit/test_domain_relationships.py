"""
Module: packages/mago-kit-ui/tests/unit/test_domain_relationships.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon.domain_relationships import build_domain_relationships


def test_build_domain_relationships_builds_graph():
    data = {
        'domain': 'example.com',
        'ips': ['1.2.3.4'],
        'name_servers': ['ns1.example.com'],
        'mx': ['mail.example.com'],
        'subdomains': ['api.example.com'],
        'registrar': 'Example Registrar',
        'cert': {'issuer': 'Let\'s Encrypt', 'san': ['example.com', 'www.example.com']},
    }
    res = build_domain_relationships(data)
    assert res['domain'] == 'example.com'
    assert res['edge_count'] >= 6
    rels = {(r['relation'], r['target']) for r in res['relationships']}
    assert ('resolves_to', '1.2.3.4') in rels
    assert ('uses_ns', 'ns1.example.com') in rels
    assert ('registered_with', 'Example Registrar') in rels
    assert ('cert_san', 'www.example.com') in rels
