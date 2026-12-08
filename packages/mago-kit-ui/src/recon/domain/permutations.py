"""Deterministic domain permutation generator."""
from __future__ import annotations

import contextlib
import re

from recon.domain._algorithms import ALGOS, _split
from recon.domain.models import DomainCandidate

_DOMAIN_RE = re.compile(r"^(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$")


def available_algorithms() -> list[str]:
    return sorted(ALGOS.keys())


def _normalize_domain(domain: str) -> str:
    d = domain.strip().lower().rstrip(".")
    with contextlib.suppress(Exception):
        d = d.encode("idna").decode("ascii")
    return d


def generate(domain: str, algorithms: list[str] | None = None, limit: int = 5000) -> list[DomainCandidate]:
    base = _normalize_domain(domain)
    if not _DOMAIN_RE.match(base):
        raise ValueError(f"invalid domain: {domain}")
    name, tld = _split(base)
    algos = algorithms or available_algorithms()
    unknown = [a for a in algos if a not in ALGOS]
    if unknown:
        raise ValueError(f"unknown algorithms: {unknown}")

    out: list[DomainCandidate] = []
    seen: set[str] = set()
    for algo in algos:
        candidates = sorted(ALGOS[algo](name, tld))
        for cand in candidates:
            c = cand.lower()
            if c == base or c in seen:
                continue
            seen.add(c)
            out.append(
                DomainCandidate(
                    domain=c,
                    ascii_domain=c,
                    algorithm=algo,
                    base_domain=base,
                    fuzzer=algo,
                )
            )
            if len(out) >= limit:
                return out
    return out
