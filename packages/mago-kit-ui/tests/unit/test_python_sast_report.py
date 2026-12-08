"""T053 [US8] RED: report/schema and syntax error handling."""
from __future__ import annotations

from defense.sast.scanner import scan_source


def test_syntax_error_reported_not_crash():
    r = scan_source('def bad(:\n  pass', filename="bad.py")
    assert r.errors
    assert r.scanned_files == 1


def test_report_shape():
    r = scan_source('print(1)\n', filename="ok.py")
    assert hasattr(r, "findings")
    assert hasattr(r, "errors")
    assert hasattr(r, "scanned_files")
