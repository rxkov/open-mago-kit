"""
Module: packages/mago-kit-ui/tests/unit/test_doc_metadata_native.py

Repository documentation for the Open MAGO Kit codebase.
"""

import zipfile

from osint.email.doc_metadata import extract_metadata_native


def test_doc_metadata_ooxml(tmp_path):
    p = tmp_path / 'sample.docx'
    with zipfile.ZipFile(p, 'w') as z:
        z.writestr('docProps/core.xml', '''<?xml version="1.0"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:creator>Alice</dc:creator>
  <cp:lastModifiedBy>Bob</cp:lastModifiedBy>
</cp:coreProperties>''')
    res = extract_metadata_native(str(p))
    assert res['source'] == 'native_ooxml'
    assert res['metadata']['creator'] == 'Alice'

def test_doc_metadata_pdf(tmp_path):
    p = tmp_path / 'sample.pdf'
    p.write_bytes(b'%PDF-1.4\n1 0 obj << /Author (Alice) /Creator (Writer) >> endobj\n%%EOF')
    res = extract_metadata_native(str(p))
    assert res['source'] == 'native_pdf'
    assert res['metadata']['Author'] == 'Alice'
