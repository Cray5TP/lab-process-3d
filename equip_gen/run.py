"""Build the animated equipment SVGs and run the text-overlap check.

  python run.py                 # all figures -> ./out/*.svg
  python run.py xrr sem --out d # selected figures, custom folder
  python run.py --png           # also screenshot each SVG (needs `pip install playwright`)
"""
import argparse, glob, importlib, os, sys
sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from common import write

ap = argparse.ArgumentParser()
ap.add_argument("names", nargs="*", help="figure names (f_<name>.py); default: all")
ap.add_argument("--out", default=os.path.join(HERE, "out"))
ap.add_argument("--png", action="store_true", help="also write a PNG screenshot via Playwright")
a = ap.parse_args()
a.out = os.path.abspath(a.out)

names = a.names or sorted(os.path.basename(f)[2:-3] for f in glob.glob(os.path.join(HERE, "f_*.py")))
os.makedirs(a.out, exist_ok=True)
index = []
for name in names:
    fig = importlib.import_module("f_" + name).build()
    p = os.path.join(a.out, fig.fid + ".svg")
    bad = write(fig, p)
    index.append({"id": fig.fid, "title": fig.title})
    print(fig.fid, "overlaps:", bad if bad else "none", os.path.getsize(p) // 1024, "KB")
    if a.png:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b = pw.chromium.launch(); pg = b.new_page(viewport={"width": 1200, "height": 750})
            pg.goto("file:///" + p.replace("\\", "/")); pg.screenshot(path=p[:-4] + ".png"); b.close()

if not a.names:  # index.json feeds web/index.html
    import json
    with open(os.path.join(a.out, "index.json"), "w", encoding="utf-8") as fh:
        json.dump(index, fh, ensure_ascii=False, indent=1)
