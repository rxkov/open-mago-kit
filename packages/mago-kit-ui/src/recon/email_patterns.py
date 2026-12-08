#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/recon/email_patterns.py

Repository documentation for the Open MAGO Kit codebase.
"""

import re

DISPOSABLE_DOMAINS = {
    "mailinator.com",
    "guerrillamail.com",
    "10minutemail.com",
    "throwam.com",
    "tempmail.com",
    "yopmail.com",
    "sharklasers.com",
    "spam4.me",
    "trashmail.com",
    "trashmail.me",
    "dispostable.com",
    "maildrop.cc",
    "fakeinbox.com",
    "airmail.cc",
    "spamgourmet.com",
    "getairmail.com",
    "tempr.email",
    "discard.email",
}

COMMON_PROVIDERS = {
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "icloud.com",
    "proton.me",
    "protonmail.com",
    "tutanota.com",
    "live.com",
    "msn.com",
    "me.com",
    "mac.com",
}


def check_disposable(email: str) -> dict:
    domain = email.rsplit("@", maxsplit=1)[-1].lower() if "@" in email else ""
    return {
        "domain": domain,
        "is_disposable": domain in DISPOSABLE_DOMAINS,
        "is_common_provider": domain in COMMON_PROVIDERS,
        "is_org": domain not in DISPOSABLE_DOMAINS and domain not in COMMON_PROVIDERS,
    }


def infer_org_patterns(email: str) -> list[str]:
    if "@" not in email:
        return []
    local, domain = email.split("@", 1)
    parts = re.split(r"[._\-]", local)
    if len(parts) < 2:
        return []
    first, last = parts[0], parts[-1]
    candidates = [
        f"{first}.{last}@{domain}",
        f"{first[0]}.{last}@{domain}",
        f"{first}{last}@{domain}",
        f"{first[0]}{last}@{domain}",
        f"{last}.{first}@{domain}",
    ]
    return [p for p in candidates if p.lower() != email.lower()][:4]


SCORE_RULES: dict[str, tuple[int, str]] = {
    "malicious": (40, "malicious_activity"),
    "blacklisted": (30, "blacklisted"),
    "data_breach": (25, "data_breach"),
    "spam": (20, "spam"),
    "suspicious": (15, "suspicious"),
}

REPUTATION_SCORES: dict[str, int] = {"none": 10, "low": 8}


def calculate_score(results: dict) -> tuple[int, list[str]]:
    er = results.get("emailrep", {})
    score = 0
    flags: list[str] = []

    for field, (points, label) in SCORE_RULES.items():
        if er.get(field):
            score += points
            flags.append(label)

    rep = er.get("reputation", "unknown")
    score += REPUTATION_SCORES.get(rep, 0)
    if rep == "none":
        flags.append("no_reputation")

    refs = er.get("references", 0)
    if refs > 50:
        score += 10
        flags.append("high_exposure")
    elif refs > 10:
        score += 5

    if results.get("disposable", {}).get("is_disposable"):
        score += 35
        flags.append("disposable_email")

    gh = results.get("github", {})
    if gh.get("total_commits", 0) > 0:
        score += 5
        flags.append("github_activity")
    if gh.get("users"):
        flags.append("github_user_found")

    if results.get("gravatar", {}).get("found"):
        score += 5
        flags.append("gravatar_found")

    profiles = er.get("profiles", [])
    if len(profiles) > 3:
        score += 10
        flags.append(f"profiles:{','.join(profiles[:4])}")
    elif profiles:
        flags.append(f"profiles:{','.join(profiles)}")

    return min(score, 100), flags
