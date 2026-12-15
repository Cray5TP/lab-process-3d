"""Before/after for a process scene: the sputtering scene at step 1 (no film yet) and at its last step (film grown).

  python analysis/before_after.py        (needs: pip install playwright pillow && playwright install chromium; software GL, no GPU)
"""
import io
import sys
import textwrap
from pathlib import Path

import matplotlib
from PIL import Image, ImageDraw, ImageFont

W, PAD, PH = 1600, 40, 620  # canvas width, padding, panel image height
BG, PANEL, FG, DIM = (24, 24, 27), (39, 39, 42), (244, 244, 245), (161, 161, 170)


def _font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(str(Path(matplotlib.get_data_path()) / "fonts" / "ttf" / name), size)


def grid(imgs, cols=2, w=380, h=300):
    """Tile images into a grid of cells (each fitted into w x h on white)."""
    rows = -(-len(imgs) // cols)
    g = Image.new("RGB", (cols * w, rows * h), "white")
    for i, im in enumerate(imgs):
        im = im.convert("RGB")
        im.thumbnail((w - 8, h - 8))
        g.paste(im, ((i % cols) * w + (w - im.width) // 2, (i // cols) * h + (h - im.height) // 2))
    return g


def compose(before, after, cap_before, cap_after, out):
    """Two labelled panels on a dark background, a short caption under each."""
    pw = (W - 3 * PAD) // 2
    ims = []
    for im in (before, after):
        im = im.convert("RGB")
        im.thumbnail((pw - 24, PH - 24))
        ims.append(im)
    ph = max(im.height for im in ims) + 24
    canvas = Image.new("RGB", (W, PAD + 70 + ph + 120), BG)
    d = ImageDraw.Draw(canvas)
    for k, (im, label, cap, col) in enumerate(zip(ims, ("Before", "After"), (cap_before, cap_after),
                                                  ((239, 120, 70), (52, 211, 153)))):
        x = PAD + k * (pw + PAD)
        d.text((x, PAD), label, font=_font(34, True), fill=col)
        d.rounded_rectangle((x, PAD + 70, x + pw, PAD + 70 + ph), 12, fill=PANEL)
        canvas.paste(im, (x + (pw - im.width) // 2, PAD + 70 + (ph - im.height) // 2))
        d.multiline_text((x, PAD + 70 + ph + 18), "\n".join(textwrap.wrap(cap, 62)), font=_font(19), fill=DIM, spacing=6)
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out)

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from _server import start  # noqa: E402

SCENE = "sputter"
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def shot(b, base, step):
    pg = b.new_page(viewport={"width": 1280, "height": 800})  # a fresh page per shot: a reload never turned ready again
    pg.goto(f"{base}/view.html?scene={SCENE}&step={step}&k=.7&play=0")
    pg.wait_for_function("window.__fig && window.__fig.ready", timeout=90000)
    pg.wait_for_timeout(2500)  # let the step transition settle
    im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    n = pg.evaluate("window.__fig.steps.length")
    pg.close()
    return im, n


srv, base = start()
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    first, n = shot(b, base, 0)  # the step parameter is 0-based
    last, _ = shot(b, base, n - 1)
    b.close()
srv.shutdown()
compose(first, last, f"Sputtering scene, step 1 of {n}: discharge, no film on the substrate yet",
        f"Same scene, step {n} of {n}: reactive growth, oxide film built up (headless Chromium)",
        ROOT / "assets" / "before-after.png")
