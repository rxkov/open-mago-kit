"""
Module: packages/mago-kit-ui/tests/unit/test_jwt_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

import base64
import hashlib
import hmac
import json

from web.jwt_audit import audit_jwt_token


def b64(x):
    return base64.urlsafe_b64encode(x).rstrip(b"=").decode()


def make_jwt(payload, secret="secret", alg="HS256", header_extra=None):
    header = {"alg": alg, "typ": "JWT"}
    if header_extra:
        header.update(header_extra)
    h = b64(json.dumps(header).encode())
    p = b64(json.dumps(payload).encode())
    signing = f"{h}.{p}".encode()
    if alg == "HS256":
        sig = b64(hmac.new(secret.encode(), signing, hashlib.sha256).digest())
    else:
        sig = b64(b"sig")
    return f"{h}.{p}.{sig}"


def test_jwt_audit_weak_secret():
    tok = make_jwt({"sub": "1"}, secret="secret")
    res = audit_jwt_token(tok, try_secrets=True)
    assert res["weak_secret_found"] is True
    assert any(f["title"] == "Weak HMAC secret" for f in res["findings"])


def test_jwt_audit_missing_claims():
    tok = make_jwt({"sub": "1"}, secret="notweak123!")
    res = audit_jwt_token(tok, try_secrets=False)
    titles = {f["title"] for f in res["findings"]}
    assert "Missing claim: exp" in titles
    assert "Missing aud" in titles
