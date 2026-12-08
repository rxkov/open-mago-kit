#!/usr/bin/env python3
"""
exif_deep.py — Deep EXIF/metadata extraction from images.

Usage:
  python3 exif_deep.py <image_path>
  python3 exif_deep.py photo.jpg
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from core.process import ProcessError, run_process


def run_exiftool(image_path: str) -> dict | None:
    """Run exiftool and return parsed JSON."""
    try:
        result = run_process(
            ["exiftool", "-j", "-G", "-a", "-u", image_path], timeout=30
        )
    except ProcessError:
        return None
    if result.returncode != 0:
        return None
    try:
        data = json.loads(result.stdout)
    except json.JSONDecodeError:
        return None
    return data[0] if data else None


def extract_gps(metadata: dict) -> dict | None:
    """Extract GPS coordinates if available."""
    lat = metadata.get("EXIF:GPSLatitude") or metadata.get("Composite:GPSLatitude")
    lon = metadata.get("EXIF:GPSLongitude") or metadata.get("Composite:GPSLongitude")
    lat_ref = metadata.get("EXIF:GPSLatitudeRef", "N")
    lon_ref = metadata.get("EXIF:GPSLongitudeRef", "E")

    if lat and lon:
        try:
            lat_val = float(lat) if isinstance(lat, (int, float)) else _parse_dms(str(lat))
            lon_val = float(lon) if isinstance(lon, (int, float)) else _parse_dms(str(lon))

            if lat_ref == "S":
                lat_val = -lat_val
            if lon_ref == "W":
                lon_val = -lon_val

            return {
                "latitude": lat_val,
                "longitude": lon_val,
                "google_maps": f"https://www.google.com/maps?q={lat_val},{lon_val}",
                "osm": f"https://www.openstreetmap.org/?mlat={lat_val}&mlon={lon_val}&zoom=15",
            }
        except Exception:
            pass
    return None


def _parse_dms(dms_str: str) -> float:
    """Parse DMS string like '40 deg 26' 46.80"' to decimal."""
    import re
    parts = re.findall(r"[\d.]+", dms_str)
    if len(parts) >= 3:
        d, m, s = float(parts[0]), float(parts[1]), float(parts[2])
        return d + m / 60 + s / 3600
    if len(parts) == 1:
        return float(parts[0])
    return 0.0


def extract_camera(metadata: dict) -> dict:
    """Extract camera/device information."""
    return {
        "make": metadata.get("EXIF:Make") or metadata.get("XMP:Make"),
        "model": metadata.get("EXIF:Model") or metadata.get("XMP:Model"),
        "software": metadata.get("EXIF:Software") or metadata.get("XMP:CreatorTool"),
        "lens": metadata.get("EXIF:LensModel") or metadata.get("XMP:Lens"),
        "serial": metadata.get("EXIF:SerialNumber"),
    }


def extract_datetime(metadata: dict) -> dict:
    """Extract all datetime fields."""
    return {
        "original": metadata.get("EXIF:DateTimeOriginal") or metadata.get("XMP:DateCreated"),
        "digitized": metadata.get("EXIF:CreateDate"),
        "modified": metadata.get("File:FileModifyDate"),
        "timezone": metadata.get("EXIF:OffsetTime") or metadata.get("XMP:OffsetTime"),
    }


def extract_author(metadata: dict) -> dict:
    """Extract author/copyright information."""
    return {
        "artist": metadata.get("EXIF:Artist") or metadata.get("XMP:Creator"),
        "copyright": metadata.get("EXIF:Copyright") or metadata.get("XMP:Rights"),
        "credit": metadata.get("IPTC:Credit"),
        "source": metadata.get("IPTC:Source"),
    }


def run_exif_deep(image_path: str, include_raw: bool = False) -> dict:
    """Extract deep EXIF metadata from image."""
    if not Path(image_path).exists():
        return {"error": f"File not found: {image_path}"}

    raw_metadata = run_exiftool(image_path)
    if raw_metadata is None:
        return {"error": "exiftool not found or failed. Install: apt install libimage-exiftool-perl"}

    gps = extract_gps(raw_metadata)
    camera = extract_camera(raw_metadata)
    datetime_info = extract_datetime(raw_metadata)
    author = extract_author(raw_metadata)

    data = {
        "file": image_path,
        "file_type": raw_metadata.get("File:FileType"),
        "mime_type": raw_metadata.get("File:MIMEType"),
        "file_size": raw_metadata.get("File:FileSize"),
        "image_size": raw_metadata.get("Composite:ImageSize"),
        "gps": gps,
        "camera": camera,
        "datetime": datetime_info,
        "author": author,
    }

    if include_raw:
        data["raw_metadata"] = raw_metadata

    return data


def main() -> None:
    parser = argparse.ArgumentParser(description="Deep EXIF extraction from images")
    parser.add_argument("image", help="Image file to analyze")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    parser.add_argument("--raw", action="store_true", help="Include all raw metadata")
    args = parser.parse_args()

    data = run_exif_deep(args.image, include_raw=args.raw)

    if args.json:
        print(json.dumps(data, indent=2, default=str))
    else:
        if "error" in data:
            print(f"Error: {data['error']}", file=sys.stderr)
            sys.exit(1)

        print(f"\n[ EXIF DEEP ] — {data['file']}")
        print(f"  Type: {data['file_type']} ({data['mime_type']})")
        print(f"  Size: {data['file_size']} — {data['image_size']}")

        if data["gps"]:
            g = data["gps"]
            print("\n  GPS:")
            print(f"    Coordinates: {g['latitude']:.6f}, {g['longitude']:.6f}")
            print(f"    Google Maps: {g['google_maps']}")

        if any(data["camera"].values()):
            c = data["camera"]
            print("\n  Camera:")
            if c.get("make"):
                print(f"    Make: {c['make']}")
            if c.get("model"):
                print(f"    Model: {c['model']}")
            if c.get("lens"):
                print(f"    Lens: {c['lens']}")
            if c.get("serial"):
                print(f"    Serial: {c['serial']}")
            if c.get("software"):
                print(f"    Software: {c['software']}")

        if any(data["datetime"].values()):
            dt = data["datetime"]
            print("\n  Timestamps:")
            if dt.get("original"):
                print(f"    Original: {dt['original']}")
            if dt.get("digitized"):
                print(f"    Digitized: {dt['digitized']}")

        if any(data["author"].values()):
            a = data["author"]
            print("\n  Author:")
            if a.get("artist"):
                print(f"    Artist: {a['artist']}")
            if a.get("copyright"):
                print(f"    Copyright: {a['copyright']}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
