"""
cloud — Cloud storage misconfiguration scanner core.
"""

import contextlib
from concurrent.futures import ThreadPoolExecutor, as_completed

from cloud._providers import check_azure, check_firebase, check_gcp, check_s3


def scan(target: str) -> dict:
    """Run all cloud misconfiguration checks concurrently."""
    target = target.lower().strip().rstrip("/")

    checks = {
        "s3": lambda: check_s3(target),
        "azure": lambda: check_azure(target),
        "gcp": lambda: check_gcp(target),
        "firebase": lambda: check_firebase(target),
    }

    all_findings: list[dict] = []
    with ThreadPoolExecutor(max_workers=4) as ex:
        futures = {ex.submit(fn): name for name, fn in checks.items()}
        for fut in as_completed(futures):
            with contextlib.suppress(Exception):
                all_findings.extend(fut.result())

    # Deduplicate by URL (some providers probe the same name twice).
    seen: set[str] = set()
    deduped: list[dict] = []
    for f in all_findings:
        if f["url"] in seen:
            continue
        seen.add(f["url"])
        deduped.append(f)
    all_findings = deduped

    # "Found" means the storage asset actually exists (403 = exists but denied).
    # 400/404/0 mean it does not exist and must not be counted as found.
    buckets_found = [f for f in all_findings if f.get("exists")]
    public_buckets = [f for f in all_findings if f.get("public")]

    summary_parts = [f"{len(all_findings)} checked, {len(buckets_found)} buckets/containers found"]
    if public_buckets:
        summary_parts.append(f"{len(public_buckets)} PUBLICLY ACCESSIBLE")
    else:
        summary_parts.append("none publicly accessible")

    return {
        "target": target,
        "checked": len(all_findings),
        "buckets_found": len(buckets_found),
        "public_buckets": len(public_buckets),
        "findings": all_findings,
        "summary": ", ".join(summary_parts),
    }
