#!/usr/bin/env python3
"""Person Recon — automated OSINT for an email/name/username set.

Targets are supplied via CLI or environment; no personal data is hardcoded.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import time

from recon.person import person_sources
from recon.person.person_report import generate_report


async def run_profile_enum() -> None:
    from recon.person.person_checks import check_profile
    from recon.person.person_sources import PROFILE_PLATFORMS, TARGET_USERNAMES, _opsec_session

    if not TARGET_USERNAMES:
        return
    async with _opsec_session() as session:
        tasks = [
            check_profile(session, platform, url.format(username), exist, not_exist, username)
            for username in TARGET_USERNAMES
            for platform, url, exist, not_exist in PROFILE_PLATFORMS
        ]
        for outcome in await asyncio.gather(*tasks):
            kind = outcome[0]
            if kind in ("found", "maybe"):
                person_sources.results["profiles_found"].append(
                    {
                        "platform": outcome[1],
                        "username": outcome[2],
                        "url": outcome[3],
                        "status": outcome[4],
                        "snippet": outcome[5] if len(outcome) > 5 else "",
                    }
                )
            elif kind == "error":
                person_sources.results["errors"].append(f"{outcome[1]}: {outcome[4]}")


async def run_wayback_scan() -> None:
    from recon.person.person_checks import check_wayback
    from recon.person.person_sources import TARGET_USERNAMES, WAYBACK_PLATFORMS, _opsec_session

    if not TARGET_USERNAMES:
        return
    async with _opsec_session() as session:
        tasks = [
            check_wayback(session, pattern, username)
            for username in TARGET_USERNAMES
            for pattern in WAYBACK_PLATFORMS
        ]
        for hit in await asyncio.gather(*tasks):
            if hit:
                person_sources.results["wayback_hits"].append(hit)


async def run_breach_check() -> None:
    from recon.person.person_checks import (
        check_breachdirectory,
        check_emailrep,
        check_intelx,
        check_leakcheck,
    )
    from recon.person.person_sources import TARGET_EMAIL, _opsec_session

    if not TARGET_EMAIL:
        return
    async with _opsec_session() as session:
        found = await asyncio.gather(
            check_intelx(session, TARGET_EMAIL),
            check_emailrep(session, TARGET_EMAIL),
            check_leakcheck(session, TARGET_EMAIL),
            check_breachdirectory(session, TARGET_EMAIL),
        )
    person_sources.results["breach_data"].extend(found)


async def _run_async() -> None:
    await run_profile_enum()
    await run_wayback_scan()
    await run_breach_check()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Person Recon — Digital Exposure Audit")
    parser.add_argument("target", nargs="?", help="Username to enumerate (shorthand for --username)")
    parser.add_argument("--email", help="Target email address")
    parser.add_argument("--name", help="Target full name")
    parser.add_argument("--username", action="append", default=[], help="Username (repeatable)")
    args = parser.parse_args(argv)

    usernames = args.username or ([args.target] if args.target else [])
    if not (args.email or args.name or usernames):
        parser.error("provide --email, --name, or at least one username/target")

    if args.email:
        person_sources.TARGET_EMAIL = args.email
    if args.name:
        person_sources.TARGET_NAME = args.name
    if usernames:
        person_sources.TARGET_USERNAMES = usernames

    print("=" * 60)
    print("Person Recon — Digital Exposure Audit")
    print(f"Target: {person_sources.TARGET_EMAIL or '-'} / {person_sources.TARGET_NAME or '-'}")
    print(f"Usernames: {len(person_sources.TARGET_USERNAMES)}")
    print("=" * 60)

    started = time.time()
    asyncio.run(_run_async())
    print(f"\nCompleted in {time.time() - started:.1f}s")

    report_path = person_sources.SCROLL_DIR / f"RECON_AUTOMATED_{person_sources.DATE}.md"
    report_path.write_text(generate_report())
    print(f"Report saved: {report_path}")

    json_path = person_sources.SCROLL_DIR / f"RECON_RAW_{person_sources.DATE}.json"
    json_path.write_text(json.dumps(person_sources.results, indent=2, default=str))
    print(f"Raw data: {json_path}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    raise SystemExit(main())
