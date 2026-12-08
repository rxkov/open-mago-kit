"""
cloud._providers — Cloud storage provider checks (S3, Azure, GCP, Firebase).
"""

from cloud._http import get_text, head


def check_s3(target: str) -> list[dict]:
    """Check common S3 bucket naming patterns for the target."""
    bucket_names = [
        target,
        f"{target}-backup",
        f"{target}-backups",
        f"{target}-data",
        f"{target}-prod",
        f"{target}-production",
        f"{target}-dev",
        f"{target}-staging",
        f"{target}-static",
        f"{target}-assets",
        f"{target}-media",
        f"{target}-logs",
        f"{target}-uploads",
        f"s3-{target}",
        f"s3.{target}",
    ]

    findings = []
    for bucket in bucket_names:
        url = f"https://{bucket}.s3.amazonaws.com"
        status, _headers = head(url)
        if status == 0:
            continue
        public = status == 200
        if status in (200, 403, 404):
            findings.append(
                {
                    "provider": "AWS S3",
                    "bucket": bucket,
                    "url": url,
                    "status": status,
                    "exists": status in (200, 403),
                    "public": public,
                    "note": "Bucket exists and is publicly readable" if public else "Bucket exists but access denied" if status == 403 else "Bucket not found",
                }
            )
    return findings


def check_azure(target: str) -> list[dict]:
    """Check Azure Blob storage containers for the target."""
    account_names = [
        target,
        target.replace("-", ""),
        target.replace("_", ""),
        f"{target}storage",
        f"{target}backup",
    ]

    findings = []
    for account in account_names:
        url = f"https://{account}.blob.core.windows.net"
        status, _ = head(url)
        if status == 0:
            continue
        public = status == 200
        if status in (200, 400, 403, 404):
            findings.append(
                {
                    "provider": "Azure Blob",
                    "bucket": account,
                    "url": url,
                    "status": status,
                    "exists": status in (200, 403),
                    "public": public,
                    "note": "Azure storage account found and accessible"
                    if public
                    else "Azure storage account found, access denied"
                    if status == 403
                    else "Azure storage account not found",
                }
            )
    return findings


def check_gcp(target: str) -> list[dict]:
    """Check GCP Cloud Storage buckets for the target."""
    bucket_names = [
        target,
        f"{target}-backup",
        f"{target}-data",
        f"{target}-media",
        f"{target}.appspot.com",
    ]

    findings = []
    for bucket in bucket_names:
        url = f"https://storage.googleapis.com/{bucket}"
        status, body = get_text(url)
        if status == 0:
            continue
        public = status == 200
        is_listing = "ListBucketResult" in body or "Contents" in body
        if status in (200, 403, 404):
            findings.append(
                {
                    "provider": "GCP Storage",
                    "bucket": bucket,
                    "url": url,
                    "status": status,
                    "exists": status in (200, 403),
                    "public": public,
                    "listing_enabled": is_listing,
                    "note": f"GCP bucket found{'with directory listing' if is_listing else ''}"
                    if public
                    else "GCP bucket found, access denied"
                    if status == 403
                    else "GCP bucket not found",
                }
            )
    return findings


def check_firebase(target: str) -> list[dict]:
    """Check Firebase Realtime Database for public read access."""
    project_names = [
        target,
        f"{target}-default-rtdb",
        target.replace("-", ""),
    ]

    findings = []
    for project in project_names:
        url = f"https://{project}.firebaseio.com/.json"
        status, body = get_text(url)
        if status == 0:
            continue
        public = status == 200 and body not in ("", "null")
        if status in (200, 401, 403, 404):
            findings.append(
                {
                    "provider": "Firebase RTDB",
                    "bucket": project,
                    "url": url,
                    "status": status,
                    "exists": status in (200, 401, 403),
                    "public": public,
                    "note": "Firebase RTDB is publicly readable"
                    if public
                    else "Firebase RTDB accessible but empty"
                    if status == 200
                    else "Firebase RTDB requires authentication"
                    if status in (401, 403)
                    else "Firebase project not found",
                }
            )
    return findings
