"""Playwright check: every scene loads without console errors, its steps advance, and a poster still renders.

  python -m unittest tests.test_scenes -v
Needs: pip install playwright pillow && playwright install chromium
"""
import io, pathlib, sys, unittest
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from _server import WEB, scene_ids, start  # noqa: E402

ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


class Scenes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv, cls.base = start()
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(args=ARGS)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close(); cls.pw.stop(); cls.srv.shutdown()

    def test_index_lists_every_scene(self):
        import json
        ids = scene_ids()
        self.assertGreaterEqual(len(ids), 28)
        self.assertEqual([r["id"] for r in json.loads((WEB / "scenes.json").read_text(encoding="utf-8"))], ids)
        for i in ids:
            self.assertTrue((WEB / "poster" / f"{i}.jpg").exists(), f"missing poster {i}")

    def test_every_scene(self):
        for sid in scene_ids():
            with self.subTest(scene=sid):
                pg = self.browser.new_page(viewport={"width": 1280, "height": 800})
                errors = []
                pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
                pg.on("pageerror", lambda e: errors.append(str(e)))
                pg.goto(f"{self.base}/view.html?scene={sid}&step=0&k=.5&play=0")
                pg.wait_for_function("window.__fig && window.__fig.ready", timeout=120000)
                n = pg.evaluate("window.__fig.steps.length")
                self.assertGreaterEqual(n, 2, "a scene needs at least 2 steps")
                self.assertTrue(pg.inner_text("#ttl").strip(), "empty title")
                # steps advance: press next, the caption counter must change
                before = pg.inner_text("#sn")
                pg.click("#bNext")
                pg.wait_for_function("(b) => document.querySelector('#sn').textContent !== b", arg=before, timeout=10000)
                self.assertNotEqual(pg.inner_text("#sn"), before)
                # poster-style still is not blank
                pg.wait_for_timeout(800)
                im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
                self.assertGreater(sum(ImageStat.Stat(im).stddev) / 3, 8, "blank render")
                pg.close()
                self.assertEqual(errors, [], f"console errors: {errors[:3]}")

    def test_no_korean_in_web(self):
        for f in list(WEB.glob("*.js")) + list(WEB.glob("*.html")) + list(WEB.glob("scenes/*.js")):
            t = f.read_text(encoding="utf-8")
            self.assertFalse(any(0xAC00 <= ord(c) <= 0xD7A3 for c in t), f"Hangul in {f.name}")


if __name__ == "__main__":
    unittest.main()
