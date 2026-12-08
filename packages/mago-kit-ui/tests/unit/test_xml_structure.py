"""
Module: packages/mago-kit-ui/tests/unit/test_xml_structure.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from forensics.xml_structure import parse_xml_structure


def test_parse_xml_structure_summarizes_document():
    xml = '''<root id="1"><item name="a">hello</item><item name="b"/><meta><k>v</k></meta></root>'''
    res = parse_xml_structure(xml)
    assert res['valid'] is True
    assert res['root_tag'] == 'root'
    assert res['total_elements'] == 5
    assert res['structure']['child_tags']['item'] == 2
