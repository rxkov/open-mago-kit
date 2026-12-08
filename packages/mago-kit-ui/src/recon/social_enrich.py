#!/usr/bin/env python3
"""social_enrich.py -- Combined social media enrichment from username."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.contracts import ToolBase, ToolMeta, ToolResult

# Local imports (toolkit layout)
try:
    from osint.reddit_osint import RedditOSINT
except Exception:
    RedditOSINT = None
try:
    from osint.bluesky_osint import BlueskyOSINT
except Exception:
    BlueskyOSINT = None


class SocialEnrich(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="social_enrich",
            description="Combined social media enrichment across platforms",
            input_types=["username"],
            category="social",
            estimated_duration=30,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        sources: dict[str, dict] = {}
        all_flags: list[str] = []
        total_score = 0
        platforms_found: list[str] = []

        if RedditOSINT:
            try:
                reddit = RedditOSINT().execute(target, [])
                sources["reddit"] = reddit.data
                all_flags.extend(reddit.flags)
                total_score += reddit.score
                if reddit.data.get("status") == "found":
                    platforms_found.append("reddit")
            except Exception as e:
                sources["reddit"] = {"status": "error", "error": str(e)[:200]}

        if BlueskyOSINT:
            try:
                bluesky = BlueskyOSINT().execute(target, [])
                sources["bluesky"] = bluesky.data
                all_flags.extend(bluesky.flags)
                total_score += bluesky.score
                if bluesky.data.get("status") == "found":
                    platforms_found.append("bluesky")
            except Exception as e:
                sources["bluesky"] = {"status": "error", "error": str(e)[:200]}

        return ToolResult(
            score=min(total_score, 100),
            data={
                "username": target,
                "status": "enriched",
                "platforms_found": platforms_found,
                "platforms_checked": [p for p in ["reddit","bluesky"] if (p=="reddit" and RedditOSINT) or (p=="bluesky" and BlueskyOSINT)],
                "source_count": len(platforms_found),
                "sources": sources,
            },
            flags=list(set(all_flags)),
        )


if __name__ == "__main__":  # pragma: no cover
    SocialEnrich().main()  # pragma: no cover
