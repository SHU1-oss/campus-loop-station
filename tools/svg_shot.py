import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[1]
svg = (root / "assets" / "flow.svg").resolve().as_uri()
out = root / "assets" / "flow.png"

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True,
                          args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1520, "height": 940}, device_scale_factor=1)
    pg.goto(svg)
    pg.wait_for_timeout(600)
    pg.screenshot(path=str(out), timeout=60000)
    b.close()
print("SAVED", out, out.stat().st_size)
