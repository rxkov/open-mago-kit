"""Tests for src/cloud/cloud_storage_recon.py — S3/GCS/Azure discovery (T1590)."""

from __future__ import annotations

import json

import pytest

from cloud import cloud_storage_recon as c


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        c.parse_args([])


def test_candidate_urls_all_providers():
    urls = c.candidate_urls("acme.com", "s3,gcs,azure")
    assert any(u.endswith(".s3.amazonaws.com") for u in urls)
    assert any("storage.googleapis.com" in u for u in urls)
    assert any("blob.core.windows.net" in u for u in urls)


def test_candidate_urls_provider_filter():
    gcs = c.candidate_urls("acme.com", "gcs")
    assert gcs and all("googleapis" in u for u in gcs)


def test_execute_dry_run_and_go():
    dry = c.execute("acme.com", "s3", go=False)
    assert "dry-run" in dry["note"]
    ready = c.execute("acme.com", "s3", go=True)
    assert "note" not in ready


def test_main_emits_json(capsys):
    rc = c.main(["--target", "acme.com", "--providers", "s3", "--json"])
    assert rc == 0
    out = json.loads(capsys.readouterr().out)
    assert out["tool"] == "cloud-recon"
    assert out["candidates"]
