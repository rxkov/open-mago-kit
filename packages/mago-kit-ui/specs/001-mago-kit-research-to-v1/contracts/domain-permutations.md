# Contract: Domain Permutations

## Purpose
Generate deterministic domain typosquat/permutation candidates.

## Module
- Target: `src/recon/domain/permutations.py` or package.
- Public API:
  - `generate(domain: str, algorithms: list[str] | None = None, limit: int = 5000) -> list[DomainCandidate]`
  - `available_algorithms() -> list[str]`

## Algorithms (P0 target)
`addition`, `bitsquatting`, `homoglyph`, `hyphenation`, `insertion`, `omission`, `repetition`,
`replacement`, `subdomain`, `transposition`, `vowel_swap` (dictionary/tld optional if tested).

## Behavior
- Deterministic order for same input/options.
- Deduplicate candidates.
- Enforce hard limit; return/raise documented behavior.
- IDN/punycode normalized; invalid domains rejected with typed error.

## TDD
- >=10 algorithm-specific cases.
- IDN/punycode edge case.
- Limit/cap test.
