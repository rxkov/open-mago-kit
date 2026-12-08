"""T016 [US2] RED: core.dns wrapper normalizes dnspython results/errors."""
from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import MagicMock, patch


def test_resolve_a_records_normalized():
    from core.dns import resolve

    fake_answer = [SimpleNamespace(address="1.2.3.4", ttl=60)]
    fake_rrset = SimpleNamespace(ttl=60)
    fake_answer = MagicMock()
    fake_answer.__iter__.return_value = [SimpleNamespace(to_text=lambda: "1.2.3.4")]
    fake_answer.rrset = fake_rrset

    with patch("core.dns.resolver._get_resolver") as get_res:
        resolver = MagicMock()
        resolver.resolve.return_value = fake_answer
        get_res.return_value = resolver
        result = resolve("example.com", "A")

    assert result.error is None
    assert result.name == "example.com"
    assert result.rdtype == "A"
    assert len(result.records) == 1
    assert result.records[0]["value"] == "1.2.3.4"


def test_resolve_nxdomain_normalized():
    import dns.resolver as dns_resolver

    from core.dns import resolve

    with patch("core.dns.resolver._get_resolver") as get_res:
        resolver = MagicMock()
        resolver.resolve.side_effect = dns_resolver.NXDOMAIN()
        get_res.return_value = resolver
        result = resolve("missing.example", "A")

    assert result.records == []
    assert result.error in {"nxdomain", "NXDOMAIN"}


def test_resolve_timeout_normalized():
    import dns.resolver as dns_resolver

    from core.dns import resolve

    with patch("core.dns.resolver._get_resolver") as get_res:
        resolver = MagicMock()
        resolver.resolve.side_effect = dns_resolver.Timeout()
        get_res.return_value = resolver
        result = resolve("slow.example", "A")

    assert result.records == []
    assert result.error is not None
