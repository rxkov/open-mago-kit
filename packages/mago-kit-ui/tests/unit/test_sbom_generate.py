"""
Module: packages/mago-kit-ui/tests/unit/test_sbom_generate.py

Repository documentation for the Open MAGO Kit codebase.
"""

from supplychain.sbom import generate_sbom


def test_generate_sbom_parses_requirements(tmp_path):
    (tmp_path / 'requirements.txt').write_text('requests==2.31.0\nflask>=2.0\n# comment\n')
    (tmp_path / 'package.json').write_text('{"dependencies":{"react":"^18.2.0"}}')
    res = generate_sbom(tmp_path)
    names = {c['name'] for c in res['components']}
    assert 'requests' in names
    assert 'react' in names
    assert res['component_count'] >= 2
