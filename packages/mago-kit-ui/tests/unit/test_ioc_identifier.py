"""T022 [US3] RED: IOC identifier fixtures - >=15 cases."""
from __future__ import annotations


def _scan(text):
    from intel.ioc import scan_text
    return scan_text(text)


def test_ipv4_detected():
    r = _scan("contact 192.0.2.10 for info")
    assert any(m.type == "ipv4" and m.value == "192.0.2.10" for m in r.matches)


def test_ipv6_detected():
    r = _scan("addr 2001:db8::1 is test")
    assert any(m.type == "ipv6" and "2001:db8::1" in m.value for m in r.matches)


def test_domain_detected():
    r = _scan("visit example.com now")
    assert any(m.type == "domain" and m.value == "example.com" for m in r.matches)


def test_url_detected():
    r = _scan("see https://example.com/path?q=1")
    assert any(m.type == "url" and m.value.startswith("https://example.com/path") for m in r.matches)


def test_email_detected():
    r = _scan("mail admin@example.com please")
    assert any(m.type == "email" and m.value == "admin@example.com" for m in r.matches)


def test_md5_detected():
    r = _scan("md5 d41d8cd98f00b204e9800998ecf8427e")
    assert any(m.type == "md5" for m in r.matches)


def test_sha1_detected():
    r = _scan("sha1 da39a3ee5e6b4b0d3255bfef95601890afd80709")
    assert any(m.type == "sha1" for m in r.matches)


def test_sha256_detected():
    r = _scan("sha256 " + "a" * 64)
    assert any(m.type == "sha256" for m in r.matches)


def test_jwt_detected():
    token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U"
    r = _scan(f"token {token}")
    assert any(m.type == "jwt" for m in r.matches)


def test_cve_detected():
    r = _scan("patched CVE-2024-1234 yesterday")
    assert any(m.type == "cve" and m.value.upper() == "CVE-2024-1234" for m in r.matches)


def test_aws_access_key_detected():
    r = _scan("key AKIAIOSFODNN7EXAMPLE leaked")
    assert any(m.type == "aws_access_key" for m in r.matches)


def test_private_key_detected():
    r = _scan("-----BEGIN RSA PRIVATE KEY-----")
    assert any(m.type == "private_key" for m in r.matches)


def test_false_positive_plain_word_not_domain():
    r = _scan("this is notadomain just text")
    assert not any(m.type == "domain" and m.value == "notadomain" for m in r.matches)


def test_fragment_demotion_inside_longer_token():
    r = _scan("value 192.0.2.10.example.com in dns")
    # ipv4 may appear as fragment; if present it should be marked fragment or lower confidence
    ipv4 = [m for m in r.matches if m.type == "ipv4" and m.value == "192.0.2.10"]
    if ipv4:
        assert ipv4[0].fragment is True or ipv4[0].confidence < 0.8


def test_mixed_text_multiple_types():
    text = "Email admin@example.com from 192.0.2.1 see https://example.com CVE-2023-0001"
    r = _scan(text)
    types = {m.type for m in r.matches}
    assert {"email", "ipv4", "url", "cve"}.issubset(types)


def test_uuid_detected():
    r = _scan("id 550e8400-e29b-41d4-a716-446655440000 ok")
    assert any(m.type == "uuid" for m in r.matches)


def test_mac_address_detected():
    r = _scan("mac 00:1A:2B:3C:4D:5E found")
    assert any(m.type == "mac_address" for m in r.matches)


def test_eth_address_detected():
    r = _scan("addr 0x742d35Cc6634C0532925a3b844Bc454e4438f44e")
    assert any(m.type == "eth_address" for m in r.matches)


def test_sha512_detected():
    r = _scan("sha512 " + "b" * 128)
    assert any(m.type == "sha512" for m in r.matches)
