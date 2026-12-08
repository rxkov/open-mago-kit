#!/usr/bin/env python3
"""
social_media_osint.py — Social media OSINT for an email or username

Usage:
  python3 social_media_osint.py <email|username>
  python3 social_media_osint.py johndoe
  python3 social_media_osint.py johndoe@example.com
"""

from __future__ import annotations

import argparse
import json

from osint.social.social_media_osint_core import (
    PLATFORMS,
    candidate_usernames,
    github_search_by_email,
    github_user_lookup,
    probe_all_platforms,
)

# ── Aggregate ─────────────────────────────────────────────────────────────────


def run_social_media_osint(target: str) -> dict:
    print(f"\n[*] Social Media OSINT — {target}")

    usernames = candidate_usernames(target)
    primary = usernames[0] if usernames else target
    print(f"[*] Primary username candidate: {primary}")
    if len(usernames) > 1:
        print(f"[*] Also trying: {', '.join(usernames[1:])}")

    platforms_found: list[dict] = []
    repos: list[dict] = []
    activity_score = 0
    github_result: dict = {}

    # --- GitHub: try each username variant, take first hit ---
    print("\n[github] searching...")
    for uname in usernames:
        gh = github_user_lookup(uname)
        if gh.get("found"):
            github_result = gh
            platforms_found.append(
                {
                    "platform": "github",
                    "url": gh["url"],
                    "username": gh["username"],
                    "bio": gh["bio"],
                }
            )
            repos = gh.get("repos", [])
            activity_score = max(activity_score, gh.get("activity_score", 0))
            print(f"  [github] found: {gh['username']} — {gh['public_repos']} repos, {gh['followers']} followers")
            break

    # If target is email, also try the email search endpoint
    if "@" in target and not github_result.get("found"):
        email_hits = github_search_by_email(target)
        for hit in email_hits[:2]:
            gh = github_user_lookup(hit["login"])
            if gh.get("found"):
                github_result = gh
                platforms_found.append(
                    {
                        "platform": "github",
                        "url": gh["url"],
                        "username": gh["username"],
                        "bio": gh["bio"],
                    }
                )
                repos = gh.get("repos", [])
                activity_score = max(activity_score, gh.get("activity_score", 0))
                print(f"  [github] found via email: {gh['username']}")
                break

    if not github_result.get("found"):
        print("  [github] no profile found")

    # --- Platform probing for primary username ---
    print(f"\n[platforms] probing {len(PLATFORMS)} platforms for '{primary}'...")
    platform_hits = probe_all_platforms(primary)
    for hit in platform_hits:
        # Avoid duplicate if GitHub already added
        if hit["platform"] != "github":
            platforms_found.append(hit)
        print(f"  [{hit['platform']}] found: {hit['url']}")

    if not platform_hits:
        print("  [platforms] no profiles found")

    return {
        "target": target,
        "username": primary,
        "platforms_found": platforms_found,
        "repos": repos,
        "activity_score": activity_score,
        "github": github_result,
    }


# ── Main ──────────────────────────────────────────────────────────────────────


def main():
    parser = argparse.ArgumentParser(description="Social media OSINT for email or username")
    parser.add_argument("target", help="Email or username to investigate")
    args = parser.parse_args()

    target = args.target.strip()
    result = run_social_media_osint(target)

    print(f"\n[+] Platforms found    : {len(result['platforms_found'])}")
    print(f"[+] Repos found        : {len(result['repos'])}")
    print(f"[+] Activity score     : {result['activity_score']}/100")

    print(f"\nRESULT_JSON: {json.dumps(result)}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
