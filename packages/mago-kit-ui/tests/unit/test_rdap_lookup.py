"""
Module: packages/mago-kit-ui/tests/unit/test_rdap_lookup.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from recon.rdap_lookup import rdap_lookup


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_rdap_domain():
    data = {
        "objectClassName": "domain",
        "handle": "DOM123",
        "ldhName": "example.com",
        "status": ["active"],
        "nameservers": [{"ldhName": "ns1.example.com"}],
        "entities": [{"handle": "ENT1", "roles": ["registrar"], "vcardArray": ["vcard", [["fn", {}, "text", "Registrar Inc"]]]}],
    }
    def fetch(url, timeout=10):
        assert url == "https://rdap.org/domain/example.com"
        return R(json.dumps(data), 200)
    res = rdap_lookup("example.com", fetch=fetch)
    assert res["found"] is True
    assert res["handle"] == "DOM123"
    assert res["nameservers"] == ["ns1.example.com"]
    assert res["entities"][0]["fn"] == "Registrar Inc"

from core.store import StateStore
from recon.rdap_lookup import rdap_lookup_many


def test_rdap_lookup_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        name = url.rsplit('/', 1)[-1]
        data = {"handle": f"H-{name}", "ldhName": name, "status": ["active"], "nameservers": [], "entities": []}
        return R(json.dumps(data), 200)

    store = StateStore(db_path=tmp_path / 'state.db')
    targets = ['example.com', 'example.org']
    first = rdap_lookup_many(targets, fetch=fetch, checkpoint_id='rdap-1', store=store, async_mode=True)
    assert first['count'] == 2
    assert first['found_count'] == 2
    assert first['resumed'] is False
    assert len(calls) == 2

    second = rdap_lookup_many(targets, fetch=fetch, checkpoint_id='rdap-1', store=store, async_mode=True)
    assert second['count'] == 2
    assert second['found_count'] == 2
    assert second['resumed'] is True
    assert len(calls) == 2
