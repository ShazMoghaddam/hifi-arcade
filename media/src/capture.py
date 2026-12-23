"""Take the screenshots in media/screens: each look, mid-game, on a desktop and on a phone.

Needs Python 3 and Playwright (pip install playwright && playwright install chromium).
Run from the repo root with the app served on port 8123:  python3 -m http.server 8123
Then run render.py to rebuild the artwork that uses them.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image  # pip install pillow

# look: (power screen, game, radio frequency, TV channel)
LOOKS = {
    "dash": ("#ignition", "lane-runner", 88.1, 2),
    "tv": ("#tv-power", "brick-burst", 94.6, 4),
    "pocket": ("#pocket-power", "moon-hop", 101.3, 7),
}
# size: (width, height, pixel ratio). The wide and narrow pairs double as the manifest's install screenshots.
SIZES = {"desktop": (1440, 900, 1), "phone": (390, 844, 2)}
OUT = Path("media/screens")

with sync_playwright() as p:
    browser = p.chromium.launch()
    for look, (power, game, freq, channel) in LOOKS.items():
        for size, (w, h, scale) in SIZES.items():
            # bypass_csp lets the script below turn off transitions, so the rolling score digits are never caught mid-roll.
            ctx = browser.new_context(bypass_csp=True, viewport={"width": w, "height": h}, device_scale_factor=scale)
            page = ctx.new_page()
            page.add_init_script(
                "if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('hifi-arcade:v1', JSON.stringify("
                f"{{look: '{look}', freq: {freq}, channel: {channel}, pocketGame: '{game}',"
                " best: {'lane-runner': 4820, 'brick-burst': 2340, 'moon-hop': 975}})) }"
            )
            page.goto("http://localhost:8123/")
            page.wait_for_timeout(500)
            page.click(f"{power} [data-power-on]")
            page.wait_for_timeout(1500)
            page.evaluate("document.activeElement.blur()")
            page.add_style_tag(content="*, *::before, *::after { transition: none !important }")
            page.keyboard.press(" ")
            page.wait_for_timeout(300)
            if game == "brick-burst":
                page.keyboard.press(" ")
                page.wait_for_timeout(500)
            if game == "moon-hop":
                for _ in range(3):
                    page.keyboard.down("ArrowUp"); page.wait_for_timeout(350)
                    page.keyboard.up("ArrowUp"); page.wait_for_timeout(250)
            else:
                page.wait_for_timeout(1400)
            png = OUT / f"{look}-{size}.png"
            page.screenshot(path=str(png))
            Image.open(png).convert("RGB").save(png.with_suffix(".jpg"), quality=84, optimize=True, progressive=True)
            png.unlink()
            ctx.close()
    browser.close()
