"""
Module: packages/mago-kit-ui/tests/unit/test_form_extract.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.form_extract import extract_forms


def test_extract_forms():
    html = '''
    <form action="/login" method="POST" id="f1">
      <input type="text" name="user" />
      <input type="password" name="pass" />
      <button type="submit">Go</button>
    </form>
    '''
    res = extract_forms(html)
    assert res['count'] == 1
    f = res['forms'][0]
    assert f['action'] == '/login'
    assert f['method'] == 'POST'
    names = [i['name'] for i in f['inputs']]
    assert 'user' in names and 'pass' in names
