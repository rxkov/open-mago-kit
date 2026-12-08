"""Domain permutation models."""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class DomainCandidate:
    domain: str
    ascii_domain: str
    algorithm: str
    base_domain: str
    fuzzer: str = ""
    risk_hints: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not self.fuzzer:
            self.fuzzer = self.algorithm
