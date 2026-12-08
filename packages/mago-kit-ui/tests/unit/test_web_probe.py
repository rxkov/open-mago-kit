"""Tests for src/web/web_probe.py — header analysis, error handling."""

from __future__ import annotations

import json
from unittest import mock

from core.http.client import HTTPResult
from web import web_probe


def _result(body="", status=200, headers=None, url="https://x.test/", error=""):
    return HTTPResult(
        status_code=status,
        headers={k.lower(): v for k, v in (headers or {}).items()},
        text=body,
        url=url,
        error=error,
    )


def test_probe_reports_status_title_and_headers():
    body = "<html><head><title> Stripe Dashboard </title></head><body></body></html>"
    result = _result(body, headers={"Strict-Transport-Security": "max-age=1", "Server": "nginx"})
    with mock.patch.object(web_probe.HTTPClient, "request_raw", return_value=result):
        out = web_probe.probe("https://x.test/")
    assert out["status"] == 200
    assert out["title"] == "Stripe Dashboard"
    assert "strict-transport-security" in out["security_headers_present"]
    assert "content-security-policy" in out["security_headers_missing"]


def test_probe_http_error_still_returns_headers():
    result = _result("denied", status=403, headers={"Server": "cloudflare"})
    with mock.patch.object(web_probe.HTTPClient, "request_raw", return_value=result):
        out = web_probe.probe("https://x.test/")
    assert out["status"] == 403
    assert out["server"] == "cloudflare"
    assert out["error_body_snippet"] == "denied"


def test_probe_network_error_returns_error_field():
    result = _result(status=0, error="refused")
    with mock.patch.object(web_probe.HTTPClient, "request_raw", return_value=result):
        out = web_probe.probe("https://x.test/")
    assert out["error"] == "refused"


def test_main_emits_json(capsys):
    result = _result("<title>t</title>")
    with mock.patch.object(web_probe.HTTPClient, "request_raw", return_value=result):
        rc = web_probe.main(["https://x.test/"])
    assert rc == 0
    out = capsys.readouterr().out
    assert json.loads(out)["status"] == 200
