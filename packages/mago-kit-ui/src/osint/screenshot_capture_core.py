"""Core logic for headless browser screenshot capture.
CLI entry point stays in screenshot_capture.py
"""

import base64
import re
from datetime import UTC, datetime
from pathlib import Path

from core.consts import USER_AGENT

VIEWPORT_WIDTH = 1920
VIEWPORT_HEIGHT = 1080
TIMEOUT_MS = 30_000

try:
    from playwright.sync_api import Error as PlaywrightError
    from playwright.sync_api import sync_playwright
except ImportError:  # pragma: no cover
    sync_playwright = None  # type: ignore[assignment]
    PlaywrightError = Exception  # type: ignore[assignment,misc]

# Root of the spy project (two levels up from tools/)
PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCROLLS_ROOT = PROJECT_ROOT / "scrolls"


def _target_slug(url: str) -> str:
    """Convert a URL into a filesystem-safe slug for the scrolls directory."""
    slug = re.sub(r"https?://", "", url)
    slug = re.sub(r"[^\w\-.]", "_", slug)
    slug = slug.strip("_").lower()
    return slug or "unknown"


def capture(url: str, scrolls_dir: Path | None = None) -> dict:
    """
    Launch headless Chromium, navigate to *url*, capture a screenshot and
    collect page metadata.

    Returns a dict with keys:
        target, url, final_url, title, status_code,
        screenshot_base64, screenshot_path, redirects
    """
    if sync_playwright is None:
        return {
            "error": "playwright is required for screenshot capture. Install with: pip install mago-kit[browser] && python -m playwright install chromium"
        }

    if not url.startswith("http"):
        url = f"https://{url}"

    target_slug = _target_slug(url)

    if scrolls_dir is None:
        scrolls_dir = SCROLLS_ROOT / target_slug

    scrolls_dir.mkdir(parents=True, exist_ok=True)

    date_str = datetime.now(UTC).strftime("%Y%m%d_%H%M%S")
    screenshot_path = scrolls_dir / f"screenshot_{date_str}.png"

    redirects: list[str] = []
    final_url = url
    title = ""
    status_code = 0

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        try:
            context = browser.new_context(
                viewport={"width": VIEWPORT_WIDTH, "height": VIEWPORT_HEIGHT},
                user_agent=USER_AGENT,
            )
            page = context.new_page()

            # Track redirects
            def on_response(response):
                nonlocal status_code
                if response.url == page.url or not redirects:
                    status_code = response.status
                if response.status in (301, 302, 303, 307, 308):
                    redirects.append(response.url)

            page.on("response", on_response)

            try:
                response = page.goto(
                    url,
                    timeout=TIMEOUT_MS,
                    wait_until="networkidle",
                )
                if response:
                    status_code = response.status
            except PlaywrightError as exc:
                # Partial page load — still capture what we have
                status_code = status_code or 0
                _ = exc  # suppress unused-variable warning

            final_url = page.url
            title = page.title()

            page.screenshot(path=str(screenshot_path), full_page=False)

        finally:
            browser.close()

    with open(screenshot_path, "rb") as fh:
        screenshot_b64 = base64.b64encode(fh.read()).decode("utf-8")

    return {
        "target": target_slug,
        "url": url,
        "final_url": final_url,
        "title": title,
        "status_code": status_code,
        "screenshot_base64": screenshot_b64,
        "screenshot_path": str(screenshot_path),
        "redirects": redirects,
    }


def run_screenshot_capture(url: str, scrolls_dir: Path | None = None) -> None:
    """Entry point used by the tool runner and tests."""
    print(f"Screenshot Capture — {url}")
    print("=" * 70)

    result = capture(url, scrolls_dir=scrolls_dir)

    if "error" in result:
        print(f"ERROR: {result['error']}")
        from core.output import emit_result
        emit_result("screenshot_capture", url, result, status="error", error=str(result.get("error")))
        return

    print(f"  Target     : {result['target']}")
    print(f"  Final URL  : {result['final_url']}")
    print(f"  Title      : {result['title']}")
    print(f"  Status     : {result['status_code']}")
    print(f"  Saved to   : {result['screenshot_path']}")
    if result["redirects"]:
        print(f"  Redirects  : {len(result['redirects'])}")
        for r in result["redirects"]:
            print(f"    -> {r}")
    b64_len = len(result["screenshot_base64"])
    print(f"  Base64 size: {b64_len:,} chars ({b64_len * 3 // 4 // 1024} KB)")

    print(f"\n{'=' * 70}")
    # Omit base64 from console summary — it's in RESULT_JSON for machine use
    summary = {k: v for k, v in result.items() if k != "screenshot_base64"}
    summary["screenshot_base64"] = f"<{b64_len} chars>"
    for k, v in summary.items():
        print(f"  {k}: {v}")

    from core.output import emit_result
    emit_result("screenshot_capture", url, result)
