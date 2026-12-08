"""CVSS 4.0 base score calculator (simplified linear model)."""

from __future__ import annotations

from dataclasses import dataclass

# Weight tables for each metric (normalized so best-case = 1.0)
_AV = {"N": 1.0, "A": 0.73, "L": 0.65, "P": 0.24}
_AC = {"L": 1.0, "H": 0.57}
_AT = {"N": 1.0, "P": 0.73}
_PR = {"N": 1.0, "L": 0.73, "H": 0.32}
_UI = {"N": 1.0, "P": 0.73, "A": 0.51}
_VCI = {"N": 0.00, "L": 0.22, "H": 0.56}  # shared for C/I/A

_MAX_V_IMPACT = 0.56 * 3  # all vulnerable-system metrics = H
_MAX_S_IMPACT = 0.56 * 0.7 * 3  # all subsequent-system metrics = H


def _severity_band(score: float) -> str:
    if score >= 9.0:
        return "CRITICAL"
    if score >= 7.0:
        return "HIGH"
    if score >= 4.0:
        return "MEDIUM"
    if score > 0.0:
        return "LOW"
    return "NONE"


@dataclass
class CVSS4:
    av: str  # Attack Vector
    ac: str  # Attack Complexity
    at: str  # Attack Requirements
    pr: str  # Privileges Required
    ui: str  # User Interaction
    vc: str  # Confidentiality (Vulnerable system)
    vi: str  # Integrity (Vulnerable system)
    va: str  # Availability (Vulnerable system)
    sc: str = "N"  # Confidentiality (Subsequent)
    si: str = "N"  # Integrity (Subsequent)
    sa: str = "N"  # Availability (Subsequent)

    def numeric(self) -> float:
        # Exploitability: geometric mean of 5 metrics (0..1)
        exploit = (
            _AV.get(self.av, 0)
            * _AC.get(self.ac, 0)
            * _AT.get(self.at, 0)
            * _PR.get(self.pr, 0)
            * _UI.get(self.ui, 0)
        ) ** (1 / 5)

        # Impact: normalize vulnerable and subsequent system impacts separately
        v_impact = _VCI.get(self.vc, 0) + _VCI.get(self.vi, 0) + _VCI.get(self.va, 0)
        s_impact = (_VCI.get(self.sc, 0) + _VCI.get(self.si, 0) + _VCI.get(self.sa, 0)) * 0.7

        if v_impact == 0 and s_impact == 0:
            return 0.0

        v_norm = v_impact / _MAX_V_IMPACT
        s_norm = (s_impact / _MAX_S_IMPACT) if s_impact > 0 else 0.0
        impact = v_norm * 0.7 + s_norm * 0.3

        raw = exploit * 6.67 + impact * 3.33
        return max(0.0, min(10.0, round(raw, 1)))

    def severity(self) -> str:
        return _severity_band(self.numeric())

    def vector(self) -> str:
        return (
            f"CVSS:4.0/AV:{self.av}/AC:{self.ac}/AT:{self.at}"
            f"/PR:{self.pr}/UI:{self.ui}"
            f"/VC:{self.vc}/VI:{self.vi}/VA:{self.va}"
            f"/SC:{self.sc}/SI:{self.si}/SA:{self.sa}"
        )
