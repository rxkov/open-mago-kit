"""T035 [US5] RED: manifest local default, no remote fetch by default."""
from __future__ import annotations

from unittest.mock import patch

from recon.enum.username_hunt_core import load_manifest


def test_load_manifest_no_remote_by_default(tmp_path, monkeypatch):
    manifest = tmp_path / "sites.json"
    manifest.write_text('{"Example":{"url":"https://example.com/{}"}}')
    monkeypatch.setenv("MAGO_USERNAME_MANIFEST", str(manifest))
    with patch("recon.enum.username_hunt_core.HTTPClient.request_raw") as mock_request:
        data = load_manifest()
    mock_request.assert_not_called()
    assert "Example" in data
