#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/osint/cpf/cpf_lookup.py

Repository documentation for the Open MAGO Kit codebase.
"""


FISCAL_REGIONS = {
    0: "RS",
    1: "DF/GO/MS/MT/TO",
    2: "AC/AM/AP/PA/RO/RR",
    3: "CE/MA/PI",
    4: "AL/PB/PE/RN",
    5: "BA/SE",
    6: "MG",
    7: "ES/RJ",
    8: "SP",
    9: "PR/SC",
}


def strip_cpf(raw: str) -> str:
    return "".join(c for c in raw if c.isdigit())


def format_cpf(digits: str) -> str:
    return f"{digits[:3]}.{digits[3:6]}.{digits[6:9]}-{digits[9:]}"


def validate_cpf(raw: str) -> dict:
    digits = strip_cpf(raw)
    if len(digits) != 11:
        return {"valid": False, "cpf": raw, "error": "must be 11 digits"}
    ns = list(map(int, digits))
    if len(set(ns)) == 1:
        return {"valid": False, "cpf": format_cpf(digits), "error": "all same digits"}
    weights_1 = range(10, 1, -1)
    weights_2 = range(11, 1, -1)
    def calc_digit(s):
        return 0 if (d := 11 - s % 11) >= 10 else d
    d1 = calc_digit(sum(n * w for n, w in zip(ns[:9], weights_1, strict=False)))
    d2 = calc_digit(sum(n * w for n, w in zip(ns[:10], weights_2, strict=False)))
    valid = ns[9] == d1 and ns[10] == d2
    region = FISCAL_REGIONS.get(ns[8], "unknown")
    return {
        "valid": valid,
        "cpf": format_cpf(digits),
        "cpf_raw": digits,
        "fiscal_digit": ns[8],
        "fiscal_region": region,
    }
