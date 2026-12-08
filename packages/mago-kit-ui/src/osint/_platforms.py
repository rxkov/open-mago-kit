"""
GitHub lookups and platform probing helpers for social media OSINT.
"""

from __future__ import annotations

from urllib import parse

from core.http.client import fetch_json_detailed, fetch_status


def github_user_lookup(username: str) -> dict:
    """Look up a GitHub user profile and their public repos."""
    profile = fetch_json_detailed(f"https://api.github.com/users/{parse.quote(username)}")
    if isinstance(profile, dict) and (profile.get("_status") == 404 or "_error" in profile):
        return {"found": False}
    if not isinstance(profile, dict) or "login" not in profile:
        return {"found": False}
    repos_data = fetch_json_detailed(
        f"https://api.github.com/users/{parse.quote(username)}/repos?sort=updated&per_page=10",
    )
    repos = []
    if isinstance(repos_data, list):
        for r in repos_data[:10]:
            repos.append(
                {
                    "name": r.get("name", ""),
                    "full_name": r.get("full_name", ""),
                    "description": (r.get("description") or "")[:120],
                    "language": r.get("language") or "",
                    "stars": r.get("stargazers_count", 0),
                    "forks": r.get("forks_count", 0),
                    "updated_at": r.get("updated_at", ""),
                    "url": r.get("html_url", ""),
                    "topics": r.get("topics", []),
                }
            )
    events_data = fetch_json_detailed(
        f"https://api.github.com/users/{parse.quote(username)}/events/public?per_page=10",
    )
    recent_activity: list[str] = []
    if isinstance(events_data, list):
        seen: set[str] = set()
        for ev in events_data[:10]:
            ev_type = ev.get("type", "")
            repo_name = ev.get("repo", {}).get("name", "")
            label = f"{ev_type} on {repo_name}"
            if label not in seen:
                seen.add(label)
                recent_activity.append(label)
    public_repos = profile.get("public_repos", 0)
    followers = profile.get("followers", 0)
    activity_score = min(100, public_repos * 2 + followers + len(recent_activity) * 3)
    return {
        "found": True,
        "platform": "github",
        "username": profile.get("login", ""),
        "url": profile.get("html_url", ""),
        "name": profile.get("name") or "",
        "bio": (profile.get("bio") or "")[:200],
        "location": profile.get("location") or "",
        "company": profile.get("company") or "",
        "blog": profile.get("blog") or "",
        "email": profile.get("email") or "",
        "public_repos": public_repos,
        "followers": followers,
        "following": profile.get("following", 0),
        "created_at": profile.get("created_at", ""),
        "updated_at": profile.get("updated_at", ""),
        "repos": repos,
        "recent_activity": recent_activity[:5],
        "activity_score": activity_score,
    }


def github_search_by_email(email: str) -> list[dict]:
    """Search GitHub for users whose public email matches."""
    enc = parse.quote(email)
    data = fetch_json_detailed(f"https://api.github.com/search/users?q={enc}+in:email&per_page=5")
    if not isinstance(data, dict) or "items" not in data:
        return []
    return [{"login": u.get("login", ""), "url": u.get("html_url", "")} for u in data.get("items", [])[:5]]


PLATFORMS = {
    "twitter": "https://twitter.com/{u}",
    "instagram": "https://www.instagram.com/{u}/",
    "reddit": "https://www.reddit.com/user/{u}",
    "linkedin": "https://www.linkedin.com/in/{u}/",
    "medium": "https://medium.com/@{u}",
    "gitlab": "https://gitlab.com/{u}",
    "keybase": "https://keybase.io/{u}",
    "hackernews": "https://news.ycombinator.com/user?id={u}",
    "producthunt": "https://www.producthunt.com/@{u}",
    "devto": "https://dev.to/{u}",
}
_FOUND_STATUSES = {200, 301, 302}


def probe_platform(platform: str, url_template: str, username: str) -> dict | None:
    url = url_template.format(u=parse.quote(username))
    status = fetch_status(url, method="HEAD")
    if status in _FOUND_STATUSES:
        return {"platform": platform, "url": url, "username": username, "bio": "", "status": status}
    return None


def probe_all_platforms(username: str) -> list[dict]:
    """Probe all known platforms for a username, return found entries."""
    from concurrent.futures import ThreadPoolExecutor, as_completed

    found = []
    with ThreadPoolExecutor(max_workers=8) as ex:
        futures = {ex.submit(probe_platform, platform, tmpl, username): platform for platform, tmpl in PLATFORMS.items()}
        for fut in as_completed(futures):
            result = fut.result()
            if result is not None:
                found.append(result)
    return sorted(found, key=lambda x: x["platform"])
