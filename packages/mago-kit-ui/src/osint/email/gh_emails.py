#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/osint/email/gh_emails.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

"""Harvest commit author/committer emails from a GitHub user's owned repos via Tor.

Public commits expose the email used at git config time. This tool enumerates
that exposure for reporting.

Usage: gh_emails.py <user> [--top N] [--per-repo N] [--out <file.json>]
"""

import argparse  # noqa: E402
import sys  # noqa: E402
from collections import defaultdict  # noqa: E402
from pathlib import Path  # noqa: E402
from typing import Any  # noqa: E402

from core.opsec.http import opsec_get_json, verify_tor  # noqa: E402
from core.opsec.opsec import emit, utc_now_iso  # noqa: E402

GH_API = "https://api.github.com"


def harvest(user: str, top: int, per_repo: int) -> dict[str, Any]:
    repos = opsec_get_json(f"{GH_API}/users/{user}/repos?per_page=100&sort=pushed") or []
    owned = [r for r in (repos if isinstance(repos, list) else []) if not r.get("fork")][:top]

    by_email: dict[str, dict[str, Any]] = defaultdict(lambda: {"count": 0, "repos": set(), "first_seen": None, "last_seen": None})
    repo_results: list[dict[str, Any]] = []

    for r in owned:
        full = r.get("full_name")
        commits = opsec_get_json(f"{GH_API}/repos/{full}/commits?per_page={per_repo}") or []
        repo_emails: list[str] = []
        for c in commits if isinstance(commits, list) else []:
            commit = c.get("commit") or {}
            for role in ("author", "committer"):
                person = commit.get(role) or {}
                email = (person.get("email") or "").lower()
                date = person.get("date")
                if not email:
                    continue
                rec = by_email[email]
                rec["count"] += 1
                rec["repos"].add(full)
                if date:
                    if rec["first_seen"] is None or date < rec["first_seen"]:
                        rec["first_seen"] = date
                    if rec["last_seen"] is None or date > rec["last_seen"]:
                        rec["last_seen"] = date
                repo_emails.append(email)
        repo_results.append(
            {
                "repo": full,
                "commits_seen": len(commits) if isinstance(commits, list) else 0,
                "distinct_emails": sorted(set(repo_emails)),
            }
        )

    flat = [
        {
            "email": e,
            "count": v["count"],
            "repos": sorted(v["repos"]),
            "first_seen": v["first_seen"],
            "last_seen": v["last_seen"],
            "is_github_noreply": e.endswith("@users.noreply.github.com"),
        }
        for e, v in by_email.items()
    ]
    flat.sort(key=lambda x: -x["count"])

    return {
        "tool": "gh_emails",
        "subject": user,
        "fetched_at": utc_now_iso(),
        "params": {"top_repos": top, "commits_per_repo": per_repo},
        "owned_repo_count": len(owned),
        "emails": flat,
        "real_email_count": sum(1 for x in flat if not x["is_github_noreply"]),
        "noreply_email_count": sum(1 for x in flat if x["is_github_noreply"]),
        "per_repo": repo_results,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("user")
    ap.add_argument("--top", type=int, default=10, help="top N owned repos to scan")
    ap.add_argument("--per-repo", type=int, default=30, help="commits per repo to scan")
    ap.add_argument("--out", type=Path, default=None)
    ap.add_argument("--skip-tor-check", action="store_true")
    args = ap.parse_args()

    if not args.skip_tor_check:
        tor = verify_tor()
        if not tor["is_tor"]:
            print(f"ERROR: Tor not active: {tor}", file=sys.stderr)
            return 2

    data = harvest(args.user, args.top, args.per_repo)
    emit(data, args.out)
    return 0


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())  # pragma: no cover
