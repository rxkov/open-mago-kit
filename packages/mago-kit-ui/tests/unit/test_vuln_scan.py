from __future__ import annotations


class R:
    def __init__(self, text="", status=200, headers=None, url=""):
        self.text = text
        self.status_code = status
        self.headers = headers or {}
        self.url = url
