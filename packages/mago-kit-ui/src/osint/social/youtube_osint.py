#!/usr/bin/env python3
"""
youtube_osint.py -- YouTube channel OSINT via Data API v3.
Requires YOUTUBE_API_KEY env var (free: 10K units/day).
Usage: python3 youtube_osint.py <channel_name_or_id>
"""

import os

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

YT_KEY = os.environ.get("YOUTUBE_API_KEY", "")
YT_API = "https://www.googleapis.com/youtube/v3"


def _search_channel(query: str) -> dict:
    if not YT_KEY:
        return {}
    data = fetch_json(f"{YT_API}/search?part=snippet&type=channel&q={query}&maxResults=1&key={YT_KEY}")
    if not isinstance(data, dict):
        return {}
    items = data.get("items", [])
    return items[0] if items else {}


def _get_channel(channel_id: str) -> dict:
    if not YT_KEY:
        return {}
    data = fetch_json(f"{YT_API}/channels?part=snippet,statistics,brandingSettings&id={channel_id}&key={YT_KEY}")
    if not isinstance(data, dict):
        return {}
    items = data.get("items", [])
    return items[0] if items else {}


def _get_videos(channel_id: str, limit: int = 5) -> list:
    if not YT_KEY:
        return []
    data = fetch_json(f"{YT_API}/search?part=snippet&channelId={channel_id}&order=date&maxResults={limit}&type=video&key={YT_KEY}")
    if not isinstance(data, dict):
        return []
    return [
        {
            "title": v.get("snippet", {}).get("title", ""),
            "video_id": v.get("id", {}).get("videoId", ""),
            "published_at": v.get("snippet", {}).get("publishedAt", ""),
            "description": v.get("snippet", {}).get("description", "")[:150],
        }
        for v in data.get("items", [])
    ]


class YoutubeOSINT(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="youtube_osint",
            description="YouTube channel OSINT -- subscribers, videos, activity",
            input_types=["username", "channel"],
            category="social",
            estimated_duration=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        if not YT_KEY:
            return ToolResult(score=0, data={"target": target, "status": "error", "error": "YOUTUBE_API_KEY not set"})

        # If target looks like a channel ID (UC...), use directly
        channel_id = target if target.startswith("UC") else None

        if not channel_id:
            search = _search_channel(target)
            channel_id = search.get("snippet", {}).get("channelId") or search.get("id", {}).get("channelId")

        if not channel_id:
            return ToolResult(score=0, data={"target": target, "status": "not_found"})

        channel = _get_channel(channel_id)
        if not channel:
            return ToolResult(score=0, data={"target": target, "channel_id": channel_id, "status": "not_found"})

        snippet = channel.get("snippet", {})
        stats = channel.get("statistics", {})
        videos = _get_videos(channel_id)

        title = snippet.get("title", "")
        description = snippet.get("description", "")
        country = snippet.get("country", "")
        published_at = snippet.get("publishedAt", "")
        thumbnail = snippet.get("thumbnails", {}).get("default", {}).get("url", "")
        subscribers = int(stats.get("subscriberCount", 0))
        view_count = int(stats.get("viewCount", 0))
        video_count = int(stats.get("videoCount", 0))

        score = min(10 + min(subscribers // 100, 40) + len(videos) * 2, 80)
        result_flags = ["youtube_found"]
        if subscribers > 10000:
            result_flags.append("popular_channel")

        return ToolResult(
            score=score,
            data={
                "target": target,
                "channel_id": channel_id,
                "status": "found",
                "title": title,
                "description": description[:300],
                "country": country,
                "published_at": published_at,
                "thumbnail": thumbnail,
                "subscribers": subscribers,
                "view_count": view_count,
                "video_count": video_count,
                "recent_videos": videos,
            },
            flags=result_flags,
        )


if __name__ == "__main__":  # pragma: no cover
    YoutubeOSINT().main()  # pragma: no cover
