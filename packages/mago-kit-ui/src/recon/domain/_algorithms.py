"""Domain permutation algorithms (dnstwist-inspired, reimplemented)."""
from __future__ import annotations

import string


def _split(domain: str) -> tuple[str, str]:
    labels = domain.split(".")
    if len(labels) < 2:
        raise ValueError("invalid domain")
    return labels[0], ".".join(labels[1:])


def addition(name: str, tld: str) -> set[str]:
    out = set()
    for ch in string.ascii_lowercase + string.digits:
        out.add(f"{ch}{name}.{tld}")
        out.add(f"{name}{ch}.{tld}")
    return out


def bitsquatting(name: str, tld: str) -> set[str]:
    masks = [1, 2, 4, 8, 16, 32, 64, 128]
    allowed = set(string.ascii_lowercase + string.digits + "-")
    out = set()
    for i, ch in enumerate(name):
        o = ord(ch)
        for m in masks:
            c = chr(o ^ m)
            if c.lower() in allowed:
                candidate = (name[:i] + c.lower() + name[i + 1 :]).strip("-")
                if candidate:
                    out.add(f"{candidate}.{tld}")
    return out


def homoglyph(name: str, tld: str) -> set[str]:
    glyphs = {"0": "o", "o": "0", "1": "l", "l": "1", "i": "l", "s": "5", "5": "s", "b": "d", "d": "b"}
    out = set()
    for i, ch in enumerate(name.lower()):
        g = glyphs.get(ch)
        if g:
            out.add(f"{name[:i]}{g}{name[i+1:]}.{tld}")
    return out


def hyphenation(name: str, tld: str) -> set[str]:
    return {f"{name[:i]}-{name[i:]}.{tld}" for i in range(1, len(name))}


def insertion(name: str, tld: str) -> set[str]:
    out = set()
    chars = string.ascii_lowercase + string.digits
    for i in range(len(name) + 1):
        for ch in chars:
            out.add(f"{name[:i]}{ch}{name[i:]}.{tld}")
    return out


def omission(name: str, tld: str) -> set[str]:
    return {f"{name[:i]}{name[i+1:]}.{tld}" for i in range(len(name)) if len(name) > 1}


def repetition(name: str, tld: str) -> set[str]:
    return {f"{name[:i]}{ch}{name[i:]}.{tld}" for i, ch in enumerate(name) if ch.isalnum()}


def replacement(name: str, tld: str) -> set[str]:
    adjacent = {
        "a":"sqwz","b":"vghn","c":"xdfv","d":"serfcx","e":"wsdr","f":"drtgvc","g":"ftyhbv","h":"gyujnb","i":"ujko","j":"huikmn","k":"jiolm","l":"kop","m":"njk","n":"bhjm","o":"iklp","p":"ol","q":"asw","r":"edft","s":"wedxza","t":"rfgy","u":"yhji","v":"cfgb","w":"qase","x":"zsdc","y":"tghu","z":"asx"
    }
    out = set()
    for i, ch in enumerate(name.lower()):
        for r in adjacent.get(ch, ""):
            out.add(f"{name[:i]}{r}{name[i+1:]}.{tld}")
    return out


def subdomain(name: str, tld: str) -> set[str]:
    return {f"{name[:i]}.{name[i:]}.{tld}" for i in range(1, len(name))}


def transposition(name: str, tld: str) -> set[str]:
    out = set()
    for i in range(len(name)-1):
        if name[i] != name[i+1]:
            lst = list(name)
            lst[i], lst[i+1] = lst[i+1], lst[i]
            out.add(f"{''.join(lst)}.{tld}")
    return out


def vowel_swap(name: str, tld: str) -> set[str]:
    vowels = "aeiou"
    out = set()
    for i, ch in enumerate(name.lower()):
        if ch in vowels:
            for v in vowels:
                if v != ch:
                    out.add(f"{name[:i]}{v}{name[i+1:]}.{tld}")
    return out


def number_suffix(name: str, tld: str) -> set[str]:
    # dnsgen-inspired: increment/decrement embedded numbers and append common suffixes
    import re
    out = set()
    for n in range(0, 4):
        out.add(f"{name}{n}.{tld}")
        out.add(f"{name}-{n}.{tld}")
    for m in re.finditer(r"\d+", name):
        d = m.group(0)
        val = int(d)
        for delta in (-2, -1, 1, 2):
            nv = val + delta
            if nv >= 0:
                repl = str(nv).zfill(len(d))
                out.add(f"{name[:m.start()]}{repl}{name[m.end():]}.{tld}")
    return out


def word_affix(name: str, tld: str, words: list[str] | None = None) -> set[str]:
    # dnsgen-inspired: insert common env/service words around labels
    words = words or ["dev", "staging", "prod", "test", "api", "internal", "cloud", "aws", "k8s"]
    out = set()
    for w in words:
        out.add(f"{w}.{name}.{tld}")
        out.add(f"{w}-{name}.{tld}")
        out.add(f"{name}-{w}.{tld}")
    return out


def tld_swap(name: str, tld: str, tlds: list[str] | None = None) -> set[str]:
    # dnstwist-inspired: swap TLD with common alternatives
    common = tlds or [
        "com", "net", "org", "io", "co", "app", "dev", "info", "biz", "xyz",
        "online", "site", "cloud", "ai", "br", "com.br", "net.br", "org.br",
    ]
    out = set()
    for t in common:
        t = t.lstrip(".").lower()
        if t and t != tld.lower():
            out.add(f"{name}.{t}")
    return out


ALGOS = {
    "addition": addition,
    "bitsquatting": bitsquatting,
    "homoglyph": homoglyph,
    "hyphenation": hyphenation,
    "insertion": insertion,
    "omission": omission,
    "repetition": repetition,
    "replacement": replacement,
    "subdomain": subdomain,
    "transposition": transposition,
    "vowel_swap": vowel_swap,
    "number_suffix": number_suffix,
    "word_affix": word_affix,
    "tld_swap": tld_swap,
}
