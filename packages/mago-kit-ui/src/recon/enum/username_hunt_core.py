"""
Core logic for username hunting — platform probing and concurrent execution.
CLI rendering and argument parsing live in username_hunt.py
"""
from __future__ import annotations

import json
import os
import re as _re
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from core.consts import USER_AGENT as _UA
from core.http.client import HTTPClient

PLATFORMS: list[dict] = [
    {"name": "github", "url": "https://github.com/{u}", "regexCheck": r"^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$"},
    {"name": "twitter", "url": "https://x.com/{u}", "errorType": "message", "errorMsg": ["This account doesn't exist", "This account doesn't exist"]},
    {"name": "instagram", "url": "https://www.instagram.com/{u}/", "errorType": "message", "errorMsg": ["Sorry, this page isn't available", "The link you followed may be broken"]},
    {"name": "reddit", "url": "https://www.reddit.com/user/{u}/", "errorType": "message", "errorMsg": ["Sorry, nobody on Reddit goes by that name", "page not found"]},
    {"name": "linkedin", "url": "https://www.linkedin.com/in/{u}/"},
    {"name": "medium", "url": "https://medium.com/@{u}", "errorType": "message", "errorMsg": ["404", "PAGE NOT FOUND"]},
    {"name": "gitlab", "url": "https://gitlab.com/{u}"},
    {"name": "keybase", "url": "https://keybase.io/{u}"},
    {"name": "hackernews", "url": "https://news.ycombinator.com/user?id={u}", "errorType": "message", "errorMsg": ["No such user."]},
    {"name": "pinterest", "url": "https://www.pinterest.com/{u}/"},
    {"name": "tumblr", "url": "https://{u}.tumblr.com/", "errorType": "message", "errorMsg": ["There's nothing here", "Whatever you were looking for"]},
    {"name": "flickr", "url": "https://www.flickr.com/people/{u}/"},
    {"name": "vimeo", "url": "https://vimeo.com/{u}"},
    {"name": "soundcloud", "url": "https://soundcloud.com/{u}"},
    {"name": "spotify", "url": "https://open.spotify.com/user/{u}"},
    {"name": "steam", "url": "https://steamcommunity.com/id/{u}", "errorType": "message", "errorMsg": ["The specified profile could not be found"]},
    {"name": "twitch", "url": "https://www.twitch.tv/{u}", "errorType": "message", "errorMsg": ["Sorry. Unless you've got a time machine", "content is unavailable"]},
    {"name": "tiktok", "url": "https://www.tiktok.com/@{u}", "errorType": "message", "errorMsg": ["Couldn't find this account", "couldn't find this account"]},
    {"name": "mastodon", "url": "https://mastodon.social/@{u}"},
    {"name": "telegram", "url": "https://t.me/{u}", "errorType": "message", "errorMsg": ["If you have <strong>Telegram</strong>, you can contact"]},
    {"name": "dockerhub", "url": "https://hub.docker.com/u/{u}/"},
    {"name": "npm", "url": "https://www.npmjs.com/~{u}"},
    {"name": "pypi", "url": "https://pypi.org/user/{u}/"},
    {"name": "rubygems", "url": "https://rubygems.org/profiles/{u}"},
    {"name": "bitbucket", "url": "https://bitbucket.org/{u}/"},
    {"name": "codepen", "url": "https://codepen.io/{u}"},
    {"name": "devto", "url": "https://dev.to/{u}"},
    {"name": "kaggle", "url": "https://www.kaggle.com/{u}"},
    {"name": "replit", "url": "https://replit.com/@{u}"},
    {"name": "hackthebox", "url": "https://app.hackthebox.com/profile/{u}"},
    {"name": "tryhackme", "url": "https://tryhackme.com/p/{u}"},
    {"name": "aboutme", "url": "https://about.me/{u}"},
    {"name": "gravatar", "url": "https://gravatar.com/{u}"},
    {"name": "wikipedia", "url": "https://en.wikipedia.org/wiki/User:{u}", "errorType": "message", "errorMsg": ["Wikipedia does not have a user page"]},
    {"name": "pastebin", "url": "https://pastebin.com/u/{u}", "errorType": "message", "errorMsg": ["Not Found (#404)"]},
    {"name": "bluesky", "url": "https://bsky.app/profile/{u}.bsky.social"},
]

_FOUND_CODES = {200, 301, 302}


def load_manifest(path: str | None = None) -> dict[str, dict]:
    """Load local pinned username manifest. No remote fetch by default."""
    manifest_path = path or os.environ.get("MAGO_USERNAME_MANIFEST")
    if manifest_path:
        p = Path(manifest_path)
        if p.exists():
            data = json.loads(p.read_text())
            if isinstance(data, dict):
                return data
    # default built-in manifest (Sherlock/Maigret-style fields supported)
    out = {}
    for p in PLATFORMS:
        entry = {"url": p["url"]}
        for k in ("errorType", "errorMsg", "regexCheck", "headers", "request_method", "isNSFW"):
            if k in p:
                entry[k] = p[k]
        out[p["name"].capitalize()] = entry
    return out


def http_request(url: str, timeout: int = 8, method: str = "GET", headers: dict | None = None) -> tuple[int, str]:
    result = HTTPClient(timeout=timeout, user_agent=_UA, retries=1).request_raw(
        method.upper(), url, headers=headers
    )
    body = "" if method.upper() == "HEAD" else result.text[:65536]
    return result.status_code, body


def http_head(url: str, timeout: int = 8) -> int:
    status, _ = http_request(url, timeout=timeout, method="HEAD")
    return status


def probe_site(site: str, username: str, session=None, timeout: int = 8) -> dict:
    manifest = load_manifest()
    entry = manifest.get(site) or {"url": f"https://{site.lower()}.com/{{u}}"}
    url = str(entry.get("url", "")).replace("{u}", username).replace("{}", username)

    # regexCheck (Sherlock/Maigret-style)
    regex = entry.get("regexCheck")
    if regex and not _re.search(regex, username):
        return {"site": site, "url": url, "status": "invalid", "http_status": 0}

    error_type = str(entry.get("errorType", "status_code")).lower()
    error_msgs = entry.get("errorMsg") or []
    if isinstance(error_msgs, str):
        error_msgs = [error_msgs]
    method = "GET" if error_type == "message" else str(entry.get("request_method", "HEAD")).upper()
    status, body = http_request(url, timeout=timeout, method=method, headers=entry.get("headers"))
    exists = False
    if error_type == "message":
        msg_hit = any(msg.lower() in body.lower() for msg in error_msgs if msg)
        exists = status in _FOUND_CODES and not msg_hit
        if status in _FOUND_CODES and msg_hit:
            mapped = "available"
        elif exists:
            mapped = "claimed"
        elif status == 404:
            mapped = "available"
        elif status == 0:
            mapped = "error"
        else:
            mapped = "unknown"
    else:
        exists = status in _FOUND_CODES
        mapped = "claimed" if exists else "available" if status == 404 else "error" if status == 0 else "unknown"
    out = {"site": site, "url": url, "status": mapped, "http_status": status}
    if entry.get("isNSFW"):
        out["nsfw"] = True
    return out


def probe_platform(platform: dict, username: str) -> dict:
    """Backward-compatible probe returning legacy keys."""
    site = platform["name"]
    r = probe_site(site.capitalize() if site.islower() else site, username)
    return {
        "platform": platform["name"],
        "url": r["url"],
        "exists": r["status"] == "claimed",
        "status": r.get("http_status", 0),
    }


def hunt_username(username: str, max_workers: int = 10, timeout: int = 8) -> list[dict]:
    username = username.strip().lstrip("@")
    manifest = load_manifest()
    profiles: list[dict] = []

    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        futures = {pool.submit(probe_site, site, username, None, timeout): site for site in manifest}
        for future in as_completed(futures):
            site = futures[future]
            try:
                profiles.append(future.result())
            except Exception as exc:
                profiles.append({"site": site, "url": "", "status": "error", "error": str(exc)})

    profiles.sort(key=lambda r: r.get("site", ""))
    return profiles
