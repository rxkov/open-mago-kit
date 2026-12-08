"""Shared constants for mago-kit tools.

Centralizes duplicated strings, user agents, timeouts, and paths.
Import from here instead of hardcoding in each module.
"""

import os
from pathlib import Path

from core.config import archive_root, scrolls_root, tor_proxy

# -- HTTP ---------------------------------------------------------------------

USER_AGENT: str = os.environ.get(
    "SPY_USER_AGENT",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
)

TOR_PROXY: str = tor_proxy()
TOR_SOCKS_HOST: str = os.environ.get("SPY_TOR_HOST", "127.0.0.1")


def _int_env(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, default))
    except (TypeError, ValueError):
        return default


TOR_SOCKS_PORT: int = _int_env("SPY_TOR_PORT", 9050)

# -- Paths --------------------------------------------------------------------

SCROLLS_ROOT: Path = scrolls_root()
ARCHIVE_ROOT: Path = archive_root()

PIPELINE_INPUT_ENV: str = "PIPELINE_LAST_OUTPUT"

# -- Scoring ------------------------------------------------------------------

TIER_THRESHOLDS: dict[str, range] = {
    "GREEK_FIRE": range(80, 101),
    "MERCURY": range(60, 80),
    "CUPRUM": range(40, 60),
    "FERRUM": range(20, 40),
    "PLUMBUM": range(20),
}

# -- BTC / Crypto patterns ----------------------------------------------------

BTC_CHARSET_BASE58: str = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
BTC_HEX_CHARSET: str = "0123456789abcdefABCDEF"
BTC_WIF_UNCOMPRESSED_LEN: int = 51
BTC_WIF_COMPRESSED_LEN: int = 52
BTC_HEX_PRIVKEY_LEN: int = 64
BTC_XPRV_LEN: int = 111
