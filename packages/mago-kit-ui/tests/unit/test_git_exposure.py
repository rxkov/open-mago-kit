"""
Module: packages/mago-kit-ui/tests/unit/test_git_exposure.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.git_exposure import detect_exposures


class R:
    def __init__(self, text, status=200, headers=None):
        self.text = text
        self.content = text.encode()
        self.status_code = status
        self.headers = headers or {"content-type": "text/plain"}

def fake_fetch(url, **k):
    if url.endswith('/.git/HEAD'):
        return R('ref: refs/heads/main')
    if url.endswith('/.git/index'):
        r = R('DIRC....')
        r.content = b'DIRC' + b'\x00'*20
        return r
    if url.endswith('/.env'):
        return R('API_KEY=secret\nDB_PASSWORD=x')
    return R('not found', status=404)

def test_detect_exposures():
    res = detect_exposures('https://ex.test', fetch=fake_fetch)
    paths = {f['path'] for f in res['findings']}
    assert '.git/HEAD' in paths
    assert '.git/index' in paths
    assert '.env' in paths
