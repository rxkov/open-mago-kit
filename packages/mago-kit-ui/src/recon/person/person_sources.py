#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/recon/person/person_sources.py

Repository documentation for the Open MAGO Kit codebase.
"""

import os
from datetime import datetime

import aiohttp

from core.config import scrolls_root
from core.consts import USER_AGENT as UA

try:
    from aiohttp_socks import ProxyConnector

    HAS_PROXY = True
except ImportError:
    HAS_PROXY = False


def _opsec_session(**kwargs):
    """Create aiohttp session with OPSEC proxy + UA."""
    proxy = os.environ.get("ALL_PROXY", "")
    ua = os.environ.get("MAGO_USER_AGENT") or os.environ.get("SPY_USER_AGENT", "Mozilla/5.0")
    connector = None
    if proxy and HAS_PROXY:
        connector = ProxyConnector.from_url(proxy)
    headers = {"User-Agent": ua}
    return aiohttp.ClientSession(connector=connector, headers=headers, **kwargs)


TARGET_EMAIL = os.environ.get("PERSON_TARGET_EMAIL", "")
TARGET_NAME = os.environ.get("PERSON_TARGET_NAME", "")
TARGET_USERNAMES = [
    u.strip() for u in os.environ.get("PERSON_TARGET_USERNAMES", "").split(",") if u.strip()
]
TARGET_NAME_VARIANTS = [
    n.strip() for n in os.environ.get("PERSON_TARGET_NAME_VARIANTS", "").split(",") if n.strip()
]

DATE = datetime.now().strftime("%Y%m%d")

SCROLL_DIR = scrolls_root() / "person_recon"
SCROLL_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": UA}
TIMEOUT = aiohttp.ClientTimeout(total=15)

PROFILE_PLATFORMS = [
    ("XVideos", "https://www.xvideos.com/profiles/{}", None, "error404"),
    ("Pornhub", "https://www.pornhub.com/users/{}", "user-avatar", "Page Not Found"),
    ("Pornhub-model", "https://www.pornhub.com/model/{}", "user-avatar", "Page Not Found"),
    ("XHamster", "https://xhamster.com/users/{}", "user-profile", None),
    ("RedTube", "https://www.redtube.com/users/{}", "profile-head", "Page Not Found"),
    ("XNXX", "https://www.xnxx.com/search-profile/{}", "profile-title", None),
    ("Reddit", "https://old.reddit.com/user/{}", "userkarma", "page not found"),
    ("Pinterest", "https://www.pinterest.com/{}/", "pinterestapp:followers", "404"),
    ("Tumblr", "https://{}.tumblr.com", "tumblr_blog", "There's nothing here"),
    ("YouTube", "https://www.youtube.com/@{}", "channel-header", "404 Not Found"),
    ("Kwai", "https://www.kwai.com/@{}", "user-name", "404"),
    ("SoundCloud", "https://soundcloud.com/{}", "usermodel", "We can't find that"),
    ("Flickr", "https://www.flickr.com/people/{}/", "person-profile", "member not found"),
    ("Badoo", "https://badoo.com/profile/{}", "profile-header", "page_not_found"),
    ("MySpace", "https://myspace.com/{}", "profileContent", "Page Not Found"),
    ("Quora", "https://www.quora.com/profile/{}", "profile_photo", None),
    ("Chaturbate", "https://chaturbate.com/api/biocontext/{}/", '"display_name"', '"error"'),
    ("BongaCams", "https://pt.bongacams.com/profile/{}", "profile-info", "404"),
    ("CamSoda", "https://www.camsoda.com/{}", "bio-content", None),
    ("Stripchat", "https://stripchat.com/api/front/v2/models/username/{}/cam", '"id"', '"code"'),
    ("MyFreeCams", "https://share.myfreecams.com/{}", "profile_section", "This model is not available"),
]

WAYBACK_PLATFORMS = [
    "chaturbate.com/{}",
    "cam4.com/{}",
    "stripchat.com/{}",
    "myfreecams.com/{}",
    "xvideos.com/profiles/{}",
    "pornhub.com/users/{}",
    "pornhub.com/model/{}",
    "xhamster.com/users/{}",
    "redtube.com/users/{}",
    "bongacams.com/profile/{}",
    "onlyfans.com/{}",
    "twitter.com/{}",
    "instagram.com/{}",
    "facebook.com/{}",
    "tiktok.com/@{}",
    "youtube.com/@{}",
    "tumblr.com/{}",
    "badoo.com/profile/{}",
    "myspace.com/{}",
]

results = {
    "profiles_found": [],
    "profiles_not_found": [],
    "wayback_hits": [],
    "breach_data": [],
    "name_results": [],
    "errors": [],
}
