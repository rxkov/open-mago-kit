"""URL normalization helpers for Wayback mining."""
from __future__ import annotations

from urllib.parse import parse_qs, urlencode, urlsplit, urlunsplit

NOISY_EXTENSIONS = {".jpg",".jpeg",".png",".gif",".svg",".webp",".css",".js",".woff",".woff2",".ttf",".eot",".ico",".mp4",".mp3",".pdf"}


def is_noisy_path(path: str) -> bool:
    lower = path.lower()
    return any(lower.endswith(ext) for ext in NOISY_EXTENSIONS)


def normalize_url(url: str, placeholder: str = "FUZZ") -> str | None:
    try:
        parts = urlsplit(url.strip())
    except Exception:
        return None
    if parts.scheme not in {"http", "https"} or not parts.netloc:
        return None
    if is_noisy_path(parts.path):
        return None
    qs = parse_qs(parts.query, keep_blank_values=True)
    if not qs:
        clean = parts._replace(query="")
        return urlunsplit(clean)
    replaced = {k: [placeholder for _ in v] for k, v in sorted(qs.items())}
    query = urlencode(replaced, doseq=True)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, query, ""))
