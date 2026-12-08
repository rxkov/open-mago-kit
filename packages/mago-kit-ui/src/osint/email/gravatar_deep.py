#!/usr/bin/env python3
"""
gravatar_deep.py — Deep Gravatar OSINT from email hash.

Usage:
  python3 gravatar_deep.py <email>
  python3 gravatar_deep.py johndoe@gmail.com
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

_SRC = Path(__file__).resolve().parents[2]
if str(_SRC) not in sys.path:
    sys.path.insert(0, str(_SRC))

from core.http.client import fetch_json, fetch_status  # noqa: E402


def email_to_hash(email: str) -> str:
    """Convert email to Gravatar MD5 hash."""
    return hashlib.md5(email.strip().lower().encode()).hexdigest()


def gravatar_profile(email_hash: str) -> dict | None:
    """Fetch Gravatar profile JSON."""
    url = f"https://en.gravatar.com/{email_hash}.json"
    data = fetch_json(url)
    if isinstance(data, dict) and data.get("entry"):
        entry = data["entry"]
        if isinstance(entry, list) and entry:
            return entry[0]
    return None


def gravatar_avatar_url(email_hash: str, size: int = 256) -> str:
    """Get avatar URL."""
    return f"https://www.gravatar.com/avatar/{email_hash}?s={size}&d=404"


def check_avatar_exists(email_hash: str) -> bool:
    """Check if custom avatar exists (not default)."""
    return fetch_status(gravatar_avatar_url(email_hash), method="HEAD") == 200


def run_gravatar_deep(email: str) -> dict:
    """Run full Gravatar OSINT on email."""
    email = email.strip().lower()
    email_hash = email_to_hash(email)

    data = {
        "email": email,
        "hash": email_hash,
        "avatar_url": gravatar_avatar_url(email_hash),
        "profile_url": f"https://gravatar.com/{email_hash}",
        "has_custom_avatar": check_avatar_exists(email_hash),
        "profile": None,
        "accounts": [],
        "name": None,
        "display_name": None,
        "location": None,
        "about": None,
        "urls": [],
    }

    profile = gravatar_profile(email_hash)
    if profile:
        data["profile"] = profile
        data["name"] = profile.get("name", {})
        data["display_name"] = profile.get("displayName")
        data["location"] = profile.get("currentLocation")
        data["about"] = profile.get("aboutMe")

        # Extract linked accounts
        accounts = profile.get("accounts", [])
        for acc in accounts:
            data["accounts"].append({
                "service": acc.get("shortname"),
                "url": acc.get("url"),
                "username": acc.get("username"),
                "verified": acc.get("verified", False),
            })

        # Extract URLs
        urls = profile.get("urls", [])
        for u in urls:
            data["urls"].append({"title": u.get("title"), "url": u.get("value")})

        # Extract photos
        photos = profile.get("photos", [])
        if photos:
            data["avatar_url"] = photos[0].get("value", data["avatar_url"])

    return data


def main() -> None:
    parser = argparse.ArgumentParser(description="Deep Gravatar OSINT from email")
    parser.add_argument("email", help="Email address to lookup")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    data = run_gravatar_deep(args.email)

    if args.json:
        print(json.dumps(data, indent=2, default=str))
    else:
        print(f"\n[ GRAVATAR DEEP ] — {data['email']}")
        print(f"  Hash         : {data['hash']}")
        print(f"  Avatar       : {'Yes' if data['has_custom_avatar'] else 'No'}")
        print(f"  Profile URL  : {data['profile_url']}")

        if data["profile"]:
            print(f"\n  Display Name : {data['display_name']}")
            if data["location"]:
                print(f"  Location     : {data['location']}")
            if data["about"]:
                print(f"  About        : {data['about'][:100]}...")

            if data["accounts"]:
                print("\n  Linked Accounts:")
                for acc in data["accounts"]:
                    print(f"    [{acc['service']}] {acc.get('username', '')} — {acc.get('url', '')}")

            if data["urls"]:
                print("\n  URLs:")
                for u in data["urls"]:
                    print(f"    {u['title']}: {u['url']}")
        else:
            print("\n  No profile data available")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
