"""dark_web_monitor_core — Dark web & breach monitoring logic.
Source-specific searches (ahmia, intelx, hibp) in _sources.py
"""

from __future__ import annotations


def _print_source_summary(name, result):
    if result.get("skipped"):
        print(f"  [{name}] skipped — {result.get('reason', '')}")
        return
    if result.get("error"):
        print(f"  [{name}] error — {result['error']}")
        return
    if name == "ahmia":
        print(f"  [ahmia] {result.get('mentions_found', 0)} mentions found on dark web index")
    elif name == "intelx":
        print(f"  [intelx] {result.get('mentions_found', 0)} paste/leak records")
    elif name == "hibp":
        if result.get("clean"):
            print("  [hibp] No breaches found")
        else:
            print(f"  [hibp] {result.get('breach_count', 0)} breach(es) found")


def run_dark_web_monitor(target):
    from concurrent.futures import ThreadPoolExecutor, as_completed

    from osint._sources import ahmia_search, hibp_check, intelx_search

    print(f"\n[*] Dark Web Monitor — {target}")
    print("[*] Running concurrent checks...\n")
    tasks = {"ahmia": lambda: ahmia_search(target), "intelx": lambda: intelx_search(target), "hibp": lambda: hibp_check(target)}
    raw = {}
    with ThreadPoolExecutor(max_workers=3) as ex:
        futures = {ex.submit(fn): name for name, fn in tasks.items()}
        for fut in as_completed(futures):
            name = futures[fut]
            try:
                raw[name] = fut.result()
                _print_source_summary(name, raw[name])
            except Exception as exc:
                raw[name] = {"error": str(exc)}
                print(f"  [{name}] error: {exc}")
    all_sources = []
    for _name, result in raw.items():
        if isinstance(result, dict):
            all_sources.extend(result.get("sources", []))
    total_mentions = sum(r.get("mentions_found", 0) for r in raw.values() if isinstance(r, dict) and not r.get("skipped"))
    return {
        "target": target,
        "mentions_found": total_mentions,
        "breach_count": raw.get("hibp", {}).get("breach_count", 0),
        "sources": all_sources,
        "raw": {"ahmia": raw.get("ahmia", {}), "intelx": raw.get("intelx", {}), "hibp": raw.get("hibp", {})},
    }
