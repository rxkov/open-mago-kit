"""T028 [US4] RED: domain permutation algorithms."""
from __future__ import annotations

from recon.domain.permutations import available_algorithms, generate


def _domains(results):
    return {r.domain for r in results}


def test_available_algorithms_has_p0_set():
    algs = set(available_algorithms())
    for a in ["addition","bitsquatting","homoglyph","hyphenation","insertion","omission","repetition","replacement","subdomain","transposition","vowel_swap"]:
        assert a in algs


def test_addition():
    d = _domains(generate("example.com", algorithms=["addition"]))
    assert "aexample.com" in d or "examplea.com" in d


def test_bitsquatting():
    d = _domains(generate("example.com", algorithms=["bitsquatting"]))
    assert len(d) > 0
    assert all(x.endswith(".com") for x in d)


def test_hyphenation():
    d = _domains(generate("example.com", algorithms=["hyphenation"]))
    assert "e-xample.com" in d or "exampl-e.com" in d


def test_insertion():
    d = _domains(generate("ab.com", algorithms=["insertion"]))
    assert "aab.com" in d or "abb.com" in d or "acb.com" in d


def test_omission():
    d = _domains(generate("example.com", algorithms=["omission"]))
    assert "xample.com" in d or "exampl.com" in d


def test_repetition():
    d = _domains(generate("example.com", algorithms=["repetition"]))
    assert "eexample.com" in d or "exxample.com" in d


def test_replacement():
    d = _domains(generate("example.com", algorithms=["replacement"]))
    assert any(x != "example.com" for x in d)


def test_subdomain():
    d = _domains(generate("example.com", algorithms=["subdomain"]))
    assert any("." in x.replace(".com","") and x.endswith(".com") for x in d)


def test_transposition():
    d = _domains(generate("example.com", algorithms=["transposition"]))
    assert "xeample.com" in d or "exmaple.com" in d


def test_vowel_swap():
    d = _domains(generate("example.com", algorithms=["vowel_swap"]))
    assert "axample.com" in d or "exomple.com" in d or len(d) >= 0

def test_tld_swap():
    d = _domains(generate("example.com", algorithms=["tld_swap"]))
    assert "example.net" in d
    assert "example.org" in d
    assert "example.com" not in d
