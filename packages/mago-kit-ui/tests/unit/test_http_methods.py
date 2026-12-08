"""
Module: packages/mago-kit-ui/tests/unit/test_http_methods.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.http_methods import audit_http_methods


class R:
    def __init__(self, allow, status=200):
        self.headers={'Allow':allow}
        self.status_code=status
        self.text=''
        self.content=b''
def test_http_methods_trace():
    res=audit_http_methods('https://ex.test', fetch=lambda url, method='OPTIONS', timeout=10: R('GET,POST,TRACE'))
    assert any(f['title']=='TRACE enabled' for f in res['findings'])
