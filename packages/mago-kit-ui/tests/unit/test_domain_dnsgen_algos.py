"""
Module: packages/mago-kit-ui/tests/unit/test_domain_dnsgen_algos.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.domain.permutations import available_algorithms, generate


def test_dnsgen_inspired_algos_present_and_generate():
    algs = set(available_algorithms())
    assert "number_suffix" in algs
    assert "word_affix" in algs
    domains = {r.domain for r in generate("api1.example.com", algorithms=["number_suffix", "word_affix"], limit=200)}
    assert any("dev-api1.example.com" in d or "api1-dev.example.com" in d for d in domains)
    assert any("api0.example.com" in d or "api2.example.com" in d for d in domains)
