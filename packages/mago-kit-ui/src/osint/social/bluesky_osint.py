#!/usr/bin/env python3
"""
bluesky_osint.py -- Bluesky/AT Protocol user OSINT via public API.
Usage: python3 bluesky_osint.py <handle.bsky.social>
"""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

BSKY_API = "https://public.api.bsky.app"


def _get_profile(handle: str) -> dict:
    data = fetch_json(f"{BSKY_API}/xrpc/app.bsky.actor.getProfile?actor={handle}")
    return data if isinstance(data, dict) and data.get("did") else {}


def _get_feed(handle: str, limit: int = 10) -> list:
    data = fetch_json(f"{BSKY_API}/xrpc/app.bsky.feed.getAuthorFeed?actor={handle}&limit={limit}")
    if not isinstance(data, dict):
        return []
    return data.get("feed", [])


class BlueskyOSINT(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="bluesky_osint",
            description="Bluesky/AT Protocol user OSINT -- profile, posts, followers",
            input_types=["username"],
            category="social",
            estimated_duration=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        handle = target if "." in target else f"{target}.bsky.social"
        profile = _get_profile(handle)

        if not profile:
            return ToolResult(score=0, data={"handle": handle, "status": "not_found"})

        feed = _get_feed(handle)

        display_name = profile.get("displayName", "")
        description = profile.get("description", "")
        did = profile.get("did", "")
        followers = profile.get("followersCount", 0)
        following = profile.get("followsCount", 0)
        posts_count = profile.get("postsCount", 0)
        avatar = profile.get("avatar", "")
        created_at = profile.get("createdAt", "")

        posts = [
            {
                "text": p.get("post", {}).get("record", {}).get("text", "")[:200],
                "created_at": p.get("post", {}).get("record", {}).get("createdAt", ""),
                "likes": p.get("post", {}).get("likeCount", 0),
                "reposts": p.get("post", {}).get("repostCount", 0),
            }
            for p in feed
        ]

        score = min(10 + (5 if display_name else 0) + min(followers, 50) + len(posts) * 2, 70)
        result_flags = ["bluesky_found"]
        if followers > 1000:
            result_flags.append("high_followers")

        return ToolResult(
            score=score,
            data={
                "handle": handle,
                "did": did,
                "status": "found",
                "display_name": display_name,
                "description": description[:300],
                "followers": followers,
                "following": following,
                "posts_count": posts_count,
                "avatar": avatar,
                "created_at": created_at,
                "recent_posts": posts[:5],
            },
            flags=result_flags,
        )


if __name__ == "__main__":  # pragma: no cover
    BlueskyOSINT().main()  # pragma: no cover
