#!/usr/bin/env python3
"""
reddit_osint.py -- Reddit user OSINT via public JSON API (no auth).
Usage: python3 reddit_osint.py <username>
"""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


def _user_about(username: str) -> dict:
    data = fetch_json(f"https://www.reddit.com/user/{username}/about.json")
    return data.get("data", {}) if isinstance(data, dict) else {}


def _user_posts(username: str, limit: int = 10) -> list:
    data = fetch_json(f"https://www.reddit.com/user/{username}/submitted.json?limit={limit}&sort=top")
    if not isinstance(data, dict):
        return []
    children = data.get("data", {}).get("children", [])
    return [
        {
            "title": p.get("data", {}).get("title", ""),
            "subreddit": p.get("data", {}).get("subreddit", ""),
            "score": p.get("data", {}).get("score", 0),
            "url": p.get("data", {}).get("url", ""),
            "created_utc": p.get("data", {}).get("created_utc", 0),
        }
        for p in children
    ]


def _user_comments(username: str, limit: int = 10) -> list:
    data = fetch_json(f"https://www.reddit.com/user/{username}/comments.json?limit={limit}&sort=top")
    if not isinstance(data, dict):
        return []
    children = data.get("data", {}).get("children", [])
    return [
        {
            "body": c.get("data", {}).get("body", "")[:200],
            "subreddit": c.get("data", {}).get("subreddit", ""),
            "score": c.get("data", {}).get("score", 0),
            "created_utc": c.get("data", {}).get("created_utc", 0),
        }
        for c in children
    ]


class RedditOSINT(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="reddit_osint",
            description="Reddit user OSINT -- karma, posts, comments, subreddits",
            input_types=["username"],
            category="social",
            estimated_duration=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        about = _user_about(target)
        if not about:
            return ToolResult(score=0, data={"username": target, "status": "not_found"})

        posts = _user_posts(target)
        comments = _user_comments(target)

        karma_post = about.get("link_karma", 0)
        karma_comment = about.get("comment_karma", 0)
        created_utc = about.get("created_utc", 0)
        is_gold = about.get("is_gold", False)
        is_mod = about.get("is_mod", False)
        subreddits = list({p["subreddit"] for p in posts + comments if p.get("subreddit")})

        score = min(10 + len(posts) * 2 + len(subreddits) * 3, 60)
        result_flags = ["reddit_found"]
        if is_mod:
            result_flags.append("moderator")
        if karma_post + karma_comment > 10000:
            result_flags.append("high_karma")

        return ToolResult(
            score=score,
            data={
                "username": target,
                "status": "found",
                "karma_post": karma_post,
                "karma_comment": karma_comment,
                "karma_total": karma_post + karma_comment,
                "created_utc": created_utc,
                "is_gold": is_gold,
                "is_mod": is_mod,
                "subreddits": subreddits[:20],
                "top_posts": posts[:5],
                "top_comments": comments[:5],
            },
            flags=result_flags,
        )


if __name__ == "__main__":  # pragma: no cover
    RedditOSINT().main()  # pragma: no cover
