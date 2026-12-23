"""Render the launch artwork in media/ from media/src/poster.html.

Needs Python 3 and Playwright (pip install playwright && playwright install chromium).
Run from the repo root with the app served on port 8123:  python3 -m http.server 8123
"""
from playwright.sync_api import sync_playwright

# social-preview.jpg: the README banner and the GitHub social preview (GitHub asks for 1280x640, under 1 MB; JPEGs keep both small).
# og-preview.jpg: the link preview for chat apps and social sites (1200x630).
SIZES = {"social-preview.jpg": (1280, 640), "og-preview.jpg": (1200, 630)}

with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, (w, h) in SIZES.items():
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto("http://localhost:8123/media/src/poster.html")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(300)
        page.screenshot(path=f"media/{name}", **({"quality": 90} if name.endswith(".jpg") else {}))
        page.close()
    browser.close()
