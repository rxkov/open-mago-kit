"""
Module: packages/mago-kit-ui/tests/unit/test_jwt_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import base64
import json

from web.jwt_parse import parse_jwt_token


def _b64url(obj):
    raw = json.dumps(obj, separators=(',', ':')).encode()
    return base64.urlsafe_b64encode(raw).rstrip(b'=').decode()


def test_parse_jwt_token_decodes_claims():
    token = _b64url({"alg":"HS256","typ":"JWT"}) + '.' + _b64url({"sub":"user1","iss":"issuer","aud":"api","exp":2000000000}) + '.sig'
    res = parse_jwt_token(token)
    assert res['algorithm'] == 'HS256'
    assert res['payload']['sub'] == 'user1'
    assert res['claims']['iss'] == 'issuer'
    assert res['signature_present'] is True
