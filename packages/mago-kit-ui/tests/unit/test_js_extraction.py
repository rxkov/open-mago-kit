"""T040 [US6] RED: JS endpoint extraction with context/dedupe."""
from __future__ import annotations

from web.js_secrets import extract


def test_extract_endpoints_from_minified_js():
    js = 'var a="/api/v1/users";fetch("/api/v1/users");const b="https://api.example.com/v2/token";'
    findings = extract(js, source="app.js")
    endpoints = [f for f in findings if f.kind == "endpoint"]
    values = {f.value for f in endpoints}
    assert "/api/v1/users" in values or any("api/v1/users" in v for v in values)
    # dedupe same endpoint
    assert sum(1 for v in values if "api/v1/users" in v) <= 1


def test_extract_has_context_and_source():
    js = 'const x = fetch("/api/internal/debug");'
    findings = extract(js, source="bundle.js")
    ep = next(f for f in findings if f.kind == "endpoint")
    assert ep.source == "bundle.js"
    assert ep.context is not None
    assert len(ep.context) <= 200


def test_extract_finds_secrets():
    js = 'const k="AKIAIOSFODNN7EXAMPLE";'
    findings = extract(js, source="bundle.js")
    assert any(f.kind == "secret" for f in findings)


def test_extract_relative_and_absolute_endpoints():
    js = 'axios.get("/rest/data"); fetch("https://example.com/graphql");'
    findings = extract(js, source="app.js")
    vals = [f.value for f in findings if f.kind == "endpoint"]
    assert any("/rest/data" in v for v in vals)
    assert any("graphql" in v for v in vals)


def test_extract_dedupes_same_value_kind_source():
    js = '"/api/v1/a";"/api/v1/a";"/api/v1/a";'
    findings = extract(js, source="app.js")
    eps = [f for f in findings if f.kind == "endpoint" and "/api/v1/a" in f.value]
    assert len(eps) == 1
