"""
Module: packages/mago-kit-ui/tests/unit/test_vuln_scan.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations


class R:
    def __init__(self, text="", status=200, headers=None, url=""):
        self.text = text
        self.status_code = status
        self.headers = headers or {}
        self.url = url
