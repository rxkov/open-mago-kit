"""
Module: packages/mago-kit-ui/tests/unit/test_graphql_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.graphql_audit import audit_graphql


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status

def fake_post(url, payload, timeout=10):
    q = str(payload)
    if "__schema" in q:
        return R('{"data":{"__schema":{"queryType":{"name":"Query"}}}}', 200)
    if "__invalid_field_for_audit" in q:
        return R('{"errors":[{"message":"Cannot query field","extensions":{"exception":{"stacktrace":["x"]}}}]}', 200)
    if isinstance(payload, list):
        return R('[{"data":{"__typename":"Query"}},{"data":{"__typename":"Query"}}]', 200)
    if "a:__typename" in q:
        return R('{"data":{"a":"Query","b":"Query","c":"Query"}}', 200)
    return R('{"data":{"__typename":"Query"}}', 200)

def fake_get(url, params, timeout=10):
    return R('{"data":{"__typename":"Query"}}', 200)

def test_graphql_audit_flags_common_issues():
    res = audit_graphql("https://ex.test/graphql", post=fake_post, get=fake_get)
    titles = {f["title"] for f in res["findings"]}
    assert "Introspection enabled" in titles
    assert "GET query enabled" in titles
    assert "Batch queries accepted" in titles


def test_graphql_audit_field_suggestions():
    def post(url, payload, timeout=10):
        q = str(payload)
        if "__typenamex" in q:
            return R('{"errors":[{"message":"Cannot query field \"__typenamex\". Did you mean \"__typename\"?"}]}', 200)
        return R('{"data":{"__typename":"Query"}}', 200)
    def get(url, params, timeout=10):
        return R('{"data":{"__typename":"Query"}}', 404)
    res = audit_graphql("https://ex.test/graphql", post=post, get=get)
    titles = {f["title"] for f in res["findings"]}
    assert "Field suggestions enabled" in titles

