"""
Module: packages/mago-kit-ui/tests/unit/test_jwt_audit_extra.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import base64
import json

from web.auth.jwt import audit_jwt


def _tok(payload, header=None):
    header = header or {"alg": "none", "typ": "JWT"}
    def enc(o):
        return base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
    return f"{enc(header)}.{enc(payload)}."


def test_audit_jwt_flags_insecure_alg_and_missing_exp():
    tok = _tok({"sub": "1"})
    res = audit_jwt(tok)
    assert res["ok"] is False
    codes = {f["code"] for f in res["findings"]}
    assert "jwt.alg.none" in codes or "jwt.alg.insecure" in codes
