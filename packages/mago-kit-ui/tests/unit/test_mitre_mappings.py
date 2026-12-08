"""
Module: packages/mago-kit-ui/tests/unit/test_mitre_mappings.py

Repository documentation for the Open MAGO Kit codebase.
"""

from core.mitre import MITRE


def test_new_mitre_mappings():
    for tool in ['crlf_probe','ssrf_probe','xxe_probe','lfi_probe','http_probe','secrets_scan','vuln_match','rdap_lookup','defang']:
        techs = MITRE.techniques_for_tool(tool)
        assert techs, tool
    layer = MITRE.navigator_layer(['crlf_probe','sast_scan','defang'])
    ids = {t['techniqueID'] for t in layer['techniques']}
    assert 'T1190' in ids
    assert 'T1595.002' in ids
