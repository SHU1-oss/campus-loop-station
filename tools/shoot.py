import argparse
import pathlib
import sys
from playwright.sync_api import sync_playwright


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8765/index.html")
    ap.add_argument("--view", default="hero")
    ap.add_argument("--out", required=True)
    ap.add_argument("--w", type=int, default=2400)
    ap.add_argument("--h", type=int, default=1600)
    ap.add_argument("--wait", type=int, default=1400)
    ap.add_argument("--night", action="store_true")
    ap.add_argument("--labels", action="store_true")
    ap.add_argument("--oh", type=float, default=0)
    args = ap.parse_args()

    q = f"?shot=1&view={args.view}&q=high"
    if args.night:
        q += "&night=1"
    if args.labels:
        q += "&labels=1"
    if args.oh:
        q += f"&oh={args.oh}"
    url = args.url + q

    out = pathlib.Path(args.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="msedge",
            headless=True,
            args=[
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--disable-gpu-sandbox",
                "--force-color-profile=srgb",
                "--hide-scrollbars",
            ],
        )
        page = browser.new_page(
            viewport={"width": args.w, "height": args.h},
            device_scale_factor=1,
        )
        errors = []
        page.on("console", lambda m: errors.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.goto(url, wait_until="networkidle", timeout=60000)
        try:
            page.wait_for_function("window.__READY__ === true", timeout=30000)
        except Exception:
            pass
        page.wait_for_timeout(args.wait)
        page.screenshot(path=str(out), type="png", timeout=120000)
        browser.close()

    if errors:
        print("CONSOLE:")
        for e in errors[:20]:
            print(" ", e)
    print("SAVED", out, out.stat().st_size)


if __name__ == "__main__":
    sys.exit(main())
