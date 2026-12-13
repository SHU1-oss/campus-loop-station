from playwright.sync_api import sync_playwright

HTML = """
<!doctype html><meta charset="utf-8">
<canvas id="c" width="400" height="300"></canvas>
<script>
const gl = document.getElementById('c').getContext('webgl2');
document.title = gl ? 'WEBGL2_OK' : 'NO_WEBGL';
</script>
"""

with sync_playwright() as p:
    browser = p.chromium.launch(
        channel="msedge",
        headless=True,
        args=[
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--disable-gpu-sandbox",
        ],
    )
    page = browser.new_page(viewport={"width": 800, "height": 600})
    page.set_content(HTML)
    page.wait_for_timeout(500)
    print("TITLE", page.title())
    browser.close()
