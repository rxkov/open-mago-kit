from web.alt_svc_audit import audit_alt_svc


class R:
    def __init__(self, headers=None):
        self.status_code = 200
        self.headers = headers or {}
        self.text = ''
        self.content = b''

def test_alt_svc_audit():
    def fetch(url, timeout=10):
        return R({'Alt-Svc': 'h3=":443"; ma=86400'})
    res = audit_alt_svc('https://ex.test', fetch=fetch)
    assert res['has_alt_svc'] is True
    assert 'h3' in res['advertised_protocols']
