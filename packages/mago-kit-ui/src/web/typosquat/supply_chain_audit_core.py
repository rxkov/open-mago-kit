"""Supply-chain audit for npm/PyPI packages.

Checks package inventories, known vulnerabilities via OSV, and name-similar
(possible typosquat) packages. Name similarity is never reported as verified
typosquatting.
"""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import quote

from core.http.client import fetch_json

TIMEOUT = 10
MAX_PACKAGES = 20
OSV_API = "https://api.osv.dev/v1/query"


def search_npm(org_name: str) -> list[dict]:
    """Search the npm registry for packages matching ``org_name``."""
    url = f"https://registry.npmjs.org/-/v1/search?text={quote(org_name, safe='')}&size={MAX_PACKAGES}"
    data = fetch_json(url, timeout=TIMEOUT)
    packages = []
    for obj in data.get("objects") or []:
        pkg = obj.get("package", {})
        packages.append(
            {
                "name": pkg.get("name", ""),
                "version": pkg.get("version", ""),
                "description": pkg.get("description", ""),
                "ecosystem": "npm",
            }
        )
    return packages


def search_pypi(org_name: str) -> list[dict]:
    """Search the PyPI JSON API for ``org_name``."""
    url = f"https://pypi.org/pypi/{quote(org_name, safe='')}/json"
    data = fetch_json(url, timeout=TIMEOUT)
    if data and "info" in data:
        info = data["info"]
        return [
            {
                "name": info.get("name", org_name),
                "version": info.get("version", ""),
                "description": (info.get("summary") or "")[:120],
                "ecosystem": "PyPI",
            }
        ]
    return []


def query_osv(name: str, version: str, ecosystem: str) -> list[dict]:
    """Query OSV for known vulnerabilities affecting a package version."""
    payload: dict = {"package": {"name": name, "ecosystem": ecosystem}}
    if version:
        payload["version"] = version
    data = fetch_json(OSV_API, method="POST", data=payload, timeout=TIMEOUT)
    vulns = []
    for vuln in data.get("vulns") or []:
        severity_list = vuln.get("severity", [])
        score = severity_list[0].get("score", "") if severity_list else ""
        affected_versions = []
        for affected in vuln.get("affected") or []:
            for rng in affected.get("ranges") or []:
                for event in rng.get("events") or []:
                    introduced = event.get("introduced", "")
                    fixed = event.get("fixed", "")
                    if introduced:
                        affected_versions.append(f">={introduced}" + (f",<{fixed}" if fixed else ""))
        vulns.append(
            {
                "id": vuln.get("id", ""),
                "summary": vuln.get("summary", ""),
                "severity_score": score,
                "affected_versions": affected_versions[:3],
            }
        )
    return vulns


def generate_typosquats(name: str) -> list[str]:
    candidates = []
    for i in range(len(name)):
        candidates.append(name[:i] + name[i + 1 :])
    for i in range(len(name)):
        candidates.append(name[:i] + name[i] + name[i:])
    subs = {"-": "_", "_": "-", "l": "1", "o": "0", "i": "1"}
    for old, new in subs.items():
        if old in name:
            candidates.append(name.replace(old, new, 1))
    for affix in ["py-", "python-", "node-", "-js", "-ts", "-lib", "-sdk"]:
        if not name.startswith(affix.lstrip("-")):
            candidates.append(f"{affix}{name}" if affix.endswith("-") else f"{name}{affix}")
    seen = set()
    result = []
    for candidate in candidates:
        if candidate and candidate != name and candidate not in seen and len(candidate) >= 2:
            seen.add(candidate)
            result.append(candidate)
    return result[:30]


def check_typosquat_npm(candidate: str) -> dict | None:
    url = f"https://registry.npmjs.org/{quote(candidate, safe='')}"
    data = fetch_json(url, timeout=6)
    if data and "name" in data:
        latest = (data.get("dist-tags") or {}).get("latest", "")
        return {
            "name": candidate,
            "version": latest,
            "ecosystem": "npm",
            "registry_url": f"https://www.npmjs.com/package/{candidate}",
        }
    return None


def check_typosquat_pypi(candidate: str) -> dict | None:
    url = f"https://pypi.org/pypi/{quote(candidate, safe='')}/json"
    data = fetch_json(url, timeout=6)
    if data and "info" in data:
        info = data["info"]
        return {
            "name": candidate,
            "version": info.get("version", ""),
            "ecosystem": "PyPI",
            "registry_url": f"https://pypi.org/project/{candidate}/",
        }
    return None


def audit(target: str) -> dict:
    """Run a full supply-chain audit for a target domain/org."""
    org_name = target.split(".", maxsplit=1)[0] if "." in target else target
    with ThreadPoolExecutor(max_workers=2) as pool:
        npm_fut = pool.submit(search_npm, org_name)
        pypi_fut = pool.submit(search_pypi, org_name)
        npm_packages, pypi_packages = npm_fut.result(), pypi_fut.result()
    all_packages = npm_packages + pypi_packages
    findings = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        vuln_futures = {
            pool.submit(query_osv, pkg["name"], pkg["version"], pkg["ecosystem"]): pkg
            for pkg in all_packages
        }
        for fut in as_completed(vuln_futures):
            pkg = vuln_futures[fut]
            try:
                vulns = fut.result()
            except Exception:
                vulns = []
            findings.append(
                {
                    "package": pkg["name"],
                    "version": pkg["version"],
                    "ecosystem": pkg["ecosystem"],
                    "description": pkg.get("description", ""),
                    "vulns": vulns,
                    "vuln_count": len(vulns),
                }
            )
    vulnerable = [f for f in findings if f["vuln_count"] > 0]
    typosquats: list[dict] = []
    typo_targets = all_packages[:5]
    typo_candidates: list[tuple[str, str]] = []
    for pkg in typo_targets:
        for candidate in generate_typosquats(pkg["name"]):
            typo_candidates.append((candidate, pkg["ecosystem"]))
    with ThreadPoolExecutor(max_workers=8) as pool:
        typo_futures = {}
        for candidate, eco in typo_candidates[:40]:
            fn = check_typosquat_npm if eco == "npm" else check_typosquat_pypi
            typo_futures[pool.submit(fn, candidate)] = (candidate, eco)
        for fut in as_completed(typo_futures):
            try:
                result = fut.result()
                if result:
                    # Name similarity is not proof of typosquatting: no download,
                    # age, or maintainer verification is performed here.
                    result.setdefault("verified", False)
                    result.setdefault("confidence", "name-similarity")
                    typosquats.append(result)
            except Exception:
                pass
    total_vulns = sum(f["vuln_count"] for f in findings)
    critical_pkgs = [
        f
        for f in findings
        if any(
            v.get("severity_score", "") and float(v["severity_score"]) >= 9.0
            for v in f["vulns"]
            if v.get("severity_score", "").replace(".", "").isdigit()
        )
    ]
    summary = (
        f"{len(all_packages)} packages found ({len(npm_packages)} npm, {len(pypi_packages)} PyPI). "
        f"{len(vulnerable)} vulnerable, {total_vulns} total CVEs. "
        f"{len(typosquats)} name-similar package(s) (unverified, not proof of typosquatting)."
    )
    return {
        "target": target,
        "org_name": org_name,
        "packages_found": len(all_packages),
        "npm_count": len(npm_packages),
        "pypi_count": len(pypi_packages),
        "vulnerable_count": len(vulnerable),
        "total_vulns": total_vulns,
        "critical_packages": [f["package"] for f in critical_pkgs],
        "typosquats": typosquats,
        "typosquats_verified": [t for t in typosquats if t.get("verified")],
        "findings": sorted(findings, key=lambda f: f["vuln_count"], reverse=True),
        "summary": summary,
    }
