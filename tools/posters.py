"""Render a still poster (web/poster/<id>.jpg) for every scene with headless Chromium.

  python tools/posters.py            # all scenes
  python tools/posters.py sputter ald
Needs: pip install playwright pillow && playwright install chromium
"""
import io, pathlib, sys
from playwright.sync_api import sync_playwright
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _server import WEB, scene_ids, start

OUT = WEB / "poster"
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]  # software GL, works without a GPU


def main(ids):
    OUT.mkdir(exist_ok=True)
    srv, base = start()
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        pg = b.new_page(viewport={"width": 1280, "height": 800})
        for i in ids:
            pg.goto(f"{base}/view.html?scene={i}&step=1&k=.7&play=0")
            try:
                pg.wait_for_function("window.__fig && window.__fig.ready", timeout=90000)
            except Exception as e:
                print(i, "timeout", str(e)[:80]); continue
            pg.wait_for_timeout(1500)
            im = Image.open(io.BytesIO(pg.screenshot(full_page=True))).convert("RGB")
            im.thumbnail((1400, 1400))
            im.save(OUT / f"{i}.jpg", quality=82, optimize=True)
            print(i, im.size, (OUT / f"{i}.jpg").stat().st_size // 1024, "KB")
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    main(sys.argv[1:] or scene_ids())
