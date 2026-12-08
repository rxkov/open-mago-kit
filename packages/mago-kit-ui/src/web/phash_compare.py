#!/usr/bin/env python3
"""
phash_compare.py — Compare images using perceptual hashing.

Usage:
  python3 phash_compare.py <image1> <image2>
  python3 phash_compare.py reference.png candidate1.png,candidate2.png
  python3 phash_compare.py reference.png --dir /path/to/candidates/
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

try:
    import imagehash
    from PIL import Image
    HAS_DEPS = True
except ImportError:
    HAS_DEPS = False

THRESHOLDS = {
    "same_image": 5,
    "similar": 15,
    "related": 25,
}


def compute_hashes(img_path: str) -> dict[str, str]:
    """Compute all perceptual hashes for an image."""
    if not HAS_DEPS:
        return {}
    img = Image.open(img_path)
    return {
        "ahash": str(imagehash.average_hash(img)),
        "dhash": str(imagehash.dhash(img)),
        "phash": str(imagehash.phash(img)),
        "whash": str(imagehash.whash(img)),
    }


def compare_hashes(ref_hashes: dict, cand_hashes: dict) -> dict:
    """Compare two sets of hashes and return distances."""
    if not HAS_DEPS:
        return {}
    distances = {}
    for k in ref_hashes:
        ref_h = imagehash.hex_to_hash(ref_hashes[k])
        cand_h = imagehash.hex_to_hash(cand_hashes[k])
        distances[k] = ref_h - cand_h
    return distances


def classify_distance(min_dist: int) -> str:
    """Classify the relationship based on minimum distance."""
    if min_dist <= THRESHOLDS["same_image"]:
        return "same_image"
    if min_dist <= THRESHOLDS["similar"]:
        return "similar"
    if min_dist <= THRESHOLDS["related"]:
        return "related"
    return "different"


def run_phash_compare(reference: str, candidates: list[str]) -> dict:
    """Compare reference image against candidates using perceptual hashing."""
    if not HAS_DEPS:
        return {"error": "Missing dependencies. Install with: pip install mago-kit[image]"}

    try:
        ref_hashes = compute_hashes(reference)
    except Exception as e:
        return {"error": f"Failed to process reference image: {e}"}

    comparisons = []
    summary = {"same_image": 0, "similar": 0, "related": 0, "different": 0}

    for cand in candidates:
        try:
            cand_hashes = compute_hashes(cand)
            distances = compare_hashes(ref_hashes, cand_hashes)
            min_dist = min(distances.values())
            verdict = classify_distance(min_dist)
            summary[verdict] += 1

            comparisons.append({
                "image": cand,
                "hashes": cand_hashes,
                "distances": distances,
                "min_distance": min_dist,
                "verdict": verdict,
            })
        except Exception as e:
            comparisons.append({
                "image": cand,
                "error": str(e),
                "verdict": "error",
            })

    return {
        "reference": reference,
        "reference_hashes": ref_hashes,
        "candidates_count": len(candidates),
        "comparisons": comparisons,
        "summary": summary,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Compare images using perceptual hashing")
    parser.add_argument("images", help="reference,candidate1,candidate2 or just reference")
    parser.add_argument("--dir", help="Directory of candidate images")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    if not HAS_DEPS:
        print("Error: Missing dependencies. Install with: pip install mago-kit[image]", file=sys.stderr)
        sys.exit(1)

    parts = args.images.split(",")
    reference = parts[0].strip()
    candidates = [p.strip() for p in parts[1:]] if len(parts) > 1 else []

    if args.dir:
        dir_path = Path(args.dir)
        if dir_path.is_dir():
            candidates.extend([
                str(f) for f in dir_path.iterdir()
                if f.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".gif"}
                and str(f) != reference
            ])

    if not candidates:
        print("Error: No candidate images provided", file=sys.stderr)
        sys.exit(1)

    data = run_phash_compare(reference, candidates)

    if args.json:
        print(json.dumps(data, indent=2))
    else:
        if "error" in data:
            print(f"Error: {data['error']}", file=sys.stderr)
            sys.exit(1)

        print(f"\n[ PHASH COMPARE ] — {data['reference']}")
        print("  Reference hashes:")
        for k, v in data["reference_hashes"].items():
            print(f"    {k}: {v}")

        print(f"\n  Compared against {data['candidates_count']} images:")
        for comp in data["comparisons"]:
            if "error" in comp:
                print(f"    [ERROR] {comp['image']}: {comp['error']}")
            else:
                verdict_icon = {
                    "same_image": "[=]",
                    "similar": "[~]",
                    "related": "[?]",
                    "different": "[X]",
                }.get(comp["verdict"], "[?]")
                print(f"    {verdict_icon} {Path(comp['image']).name} — dist:{comp['min_distance']} → {comp['verdict']}")

        print(f"\n  Summary: {data['summary']}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
