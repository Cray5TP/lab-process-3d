"""Capture a REAL scene animating: drives view.html in headless Chromium, steps the scene clock, screenshots, ffmpeg -> GIF.
  python scene_gif.py ald 8     # scene id, gif fps
Software GL is slow, so frames are rendered one by one at fixed scene times (reduced-motion makes the camera jump instantly)."""
import pathlib, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE.parents[1] / "tools"))
from _server import start  # noqa: E402

FFMPEG = shutil.which("ffmpeg") or r"C:\ffmpeg\ffmpeg.exe"
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
sid = sys.argv[1] if len(sys.argv) > 1 else "ald"
fps = float(sys.argv[2]) if len(sys.argv) > 2 else 8
W, H = 960, 600

srv, base = start()
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    pg = b.new_context(viewport={"width": W, "height": H}, reduced_motion="reduce").new_page()
    pg.goto(f"{base}/view.html?scene={sid}&play=0&labels")
    pg.wait_for_function("window.__fig && window.__fig.ready", timeout=120000)
    total = pg.evaluate("window.__fig.steps.reduce((a, s) => a + (s.dur ?? 6), 0)")
    n = int(total * fps)
    for i in range(n):
        pg.evaluate("t => { window.__fig.st.t = t; document.dispatchEvent(new Event('pointerdown')); }", i / fps)
        pg.wait_for_timeout(260)
        pg.screenshot(path=f"{tmp}/f{i:04d}.png")
    b.close()
    out = HERE.parent / "scene.gif"
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-framerate", str(fps), "-i", f"{tmp}/f%04d.png",
                    "-vf", "scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
                    "-loop", "0", str(out)], check=True)
    print("wrote", out, out.stat().st_size // 1024, "KB;", n, "frames,", round(total, 1), "s of scene time")
srv.shutdown()
