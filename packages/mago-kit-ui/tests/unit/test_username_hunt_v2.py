"""T034 [US5] RED: username hunt v2 mocked status behavior."""
from __future__ import annotations

from unittest.mock import patch

from recon.enum.username_hunt_core import hunt_username


def _mock_probe(site, username, session, timeout):
    status = {
        "GitHub": "claimed",
        "Twitter": "available",
        "BadSite": "error",
    }.get(site, "unknown")
    return {"site": site, "url": f"https://{site.lower()}.example/{username}", "status": status}


def test_hunt_username_returns_statuses():
    manifest = {
        "GitHub": {"url": "https://github.com/{}"},
        "Twitter": {"url": "https://twitter.com/{}"},
        "BadSite": {"url": "https://bad.example/{}"},
    }
    with patch("recon.enum.username_hunt_core.load_manifest", return_value=manifest), \
         patch("recon.enum.username_hunt_core.probe_site", side_effect=_mock_probe):
        results = hunt_username("alice", timeout=1)
    statuses = {r["site"]: r["status"] for r in results}
    assert statuses["GitHub"] == "claimed"
    assert statuses["Twitter"] == "available"
    assert statuses["BadSite"] == "error"
