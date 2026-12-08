#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/recon/person/person_checks.py

Repository documentation for the Open MAGO Kit codebase.
"""

import asyncio
import os

from recon.person.person_sources import HEADERS, TIMEOUT


async def check_profile(session, platform_name, url, exist_str, not_exist_str, username):
    """Check if a profile exists on a platform."""
    try:
        async with session.get(url, headers=HEADERS, allow_redirects=True, timeout=TIMEOUT) as resp:
            status = resp.status
            if status in (404, 410):
                return ("not_found", platform_name, username, url, status)

            body = await resp.text()
            body_lower = body.lower() if body else ""

            if not_exist_str and not_exist_str.lower() in body_lower:
                return ("not_found", platform_name, username, url, status)

            if exist_str and exist_str.lower() in body_lower:
                snippet = ""
                idx = body_lower.find(exist_str.lower())
                if idx >= 0:
                    start = max(0, idx - 100)
                    end = min(len(body), idx + 200)
                    snippet = body[start:end].replace("\n", " ").strip()[:300]
                return ("found", platform_name, username, url, status, snippet)

            if status == 200 and len(body) > 5000 and not_exist_str is None and exist_str is None:
                return ("maybe", platform_name, username, url, status)

            return ("not_found", platform_name, username, url, status)
    except Exception as e:
        return ("error", platform_name, username, url, str(e))


async def check_wayback(session, url_pattern, username):
    """Check Wayback Machine CDX for archived snapshots."""
    url = url_pattern.format(username)
    cdx_url = f"https://web.archive.org/cdx/search/cdx?url={url}&output=json&limit=10"
    try:
        async with session.get(cdx_url, timeout=TIMEOUT) as resp:
            if resp.status != 200:
                return None
            data = await resp.json()
            if len(data) > 1:
                snapshots = data[1:]
                dates = [s[1] for s in snapshots]
                return {
                    "url": url,
                    "username": username,
                    "count": len(snapshots),
                    "first": dates[0] if dates else None,
                    "last": dates[-1] if dates else None,
                    "snapshots": [(s[1], s[4]) for s in snapshots[:5]],
                }
    except Exception:
        pass
    return None


async def check_intelx(session, email):
    """Search IntelX phonebook (free tier)."""
    try:
        api_key = os.environ.get("INTELX_API_KEY", "")
        if not api_key:
            return {"source": "IntelX", "status": "no_key"}
        payload = {"term": email, "maxresults": 20, "media": 0, "target": 1}
        headers = {**HEADERS, "Content-Type": "application/json", "x-key": api_key}
        async with session.post("https://2.intelx.io:443/phonebook/search", json=payload, headers=headers, timeout=TIMEOUT) as resp:
            data = await resp.json()
            search_id = data.get("id")
            if not search_id:
                return {"source": "IntelX", "status": "no_id", "raw": data}

            await asyncio.sleep(3)

            async with session.get(f"https://2.intelx.io:443/phonebook/search/result?id={search_id}&limit=20", headers=headers, timeout=TIMEOUT) as resp2:
                results_data = await resp2.json()
                selectors = results_data.get("selectors", [])
                return {
                    "source": "IntelX",
                    "status": "found" if selectors else "empty",
                    "count": len(selectors),
                    "selectors": [{"value": s.get("selectorvalue"), "type": s.get("selectortypeh")} for s in selectors[:20]],
                }
    except Exception as e:
        return {"source": "IntelX", "status": "error", "error": str(e)}


async def check_emailrep(session, email):
    """Check emailrep.io."""
    try:
        async with session.get(f"https://emailrep.io/{email}", headers=HEADERS, timeout=TIMEOUT) as resp:
            if resp.status == 200:
                return {"source": "emailrep", "data": await resp.json()}
            return {"source": "emailrep", "status": resp.status}
    except Exception as e:
        return {"source": "emailrep", "error": str(e)}


async def check_leakcheck(session, email):
    """Check leakcheck.io public endpoint."""
    try:
        async with session.get(f"https://leakcheck.io/api/public?check={email}", headers=HEADERS, timeout=TIMEOUT) as resp:
            return {"source": "leakcheck", "status": resp.status, "data": await resp.text()}
    except Exception as e:
        return {"source": "leakcheck", "error": str(e)}


async def check_breachdirectory(session, email):
    """Check breachdirectory.org."""
    import hashlib

    email_hash = hashlib.sha1(email.encode()).hexdigest()
    try:
        async with session.get(f"https://breachdirectory.org/api/email/{email_hash}", headers=HEADERS, timeout=TIMEOUT) as resp:
            return {"source": "breachdirectory", "status": resp.status, "data": await resp.text()[:500]}
    except Exception as e:
        return {"source": "breachdirectory", "error": str(e)}
