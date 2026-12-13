"""Measure the scenes in headless Chromium and the SVG generator. Writes analysis/results.json.

  python analysis/bench.py            # all scenes, 3 loads each + a 3 s playback window
  python analysis/bench.py --quick    # first 3 scenes only (smoke test)

Everything is measured, nothing simulated. Caveat: headless Chromium here renders with SOFTWARE GL
(SwiftShader), so fps is a CPU-rendering number, not what a GPU browser gives.
"""
import argparse, time, datetime, importlib, json, os, pathlib, platform, statistics, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "equip_gen"))
from _server import WEB, scene_ids, start  # noqa: E402
from common import write  # noqa: E402

ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
FPS_JS = """() => new Promise(res => { let n = 0; const t0 = performance.now();
  const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); };
  requestAnimationFrame(f); })"""


def cpu_name():
    try:  # Windows: readable CPU model
        out = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-CimInstance Win32_Processor).Name"], capture_output=True, text=True, timeout=20).stdout.strip()
        if out:
            return out
    except Exception:
        pass
    return platform.processor() or platform.machine()


def measure_scene(browser, base, sid, loads=3):
    times, errs, info = [], 0, {}
    for k in range(loads):
        ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        pg = ctx.new_page()
        errors = []
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        s = time.perf_counter()
        pg.goto(f"{base}/view.html?scene={sid}&play=1")
        pg.wait_for_function("window.__fig && window.__fig.ready", timeout=120000)
        times.append((time.perf_counter() - s) * 1000)
        errs += len(errors)
        if k == 0:
            info["steps"] = pg.evaluate("window.__fig.steps.length")
            info["play_seconds"] = round(pg.evaluate("window.__fig.steps.reduce((a, s) => a + (s.dur ?? 6), 0)"), 1)
            info["fps_playback"] = round(pg.evaluate(FPS_JS), 1)
        ctx.close()
    size = (WEB / "scenes" / f"{sid}.js").stat().st_size
    poster = WEB / "poster" / f"{sid}.jpg"
    return {"id": sid, "load_ms_median": round(statistics.median(times)), "load_ms_all": [round(t) for t in times],
            "console_errors": errs, "js_kb": round(size / 1024, 1), "poster_kb": round(poster.stat().st_size / 1024, 1) if poster.exists() else None, **info}


def svg_stats():
    rows = []
    with tempfile.TemporaryDirectory() as d:
        for f in sorted((ROOT / "equip_gen").glob("f_*.py")):
            fig = importlib.import_module(f.stem).build()
            p = os.path.join(d, fig.fid + ".svg")
            bad = write(fig, p)
            rows.append({"id": fig.fid, "kb": round(os.path.getsize(p) / 1024, 1), "overlaps": len(bad)})
    return rows


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--quick", action="store_true"); a = ap.parse_args()
    ids = scene_ids()[:3] if a.quick else scene_ids()
    srv, base = start()
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        res = []
        for i in ids:
            r = measure_scene(b, base, i); res.append(r); print(r["id"], r["load_ms_median"], "ms", r["fps_playback"], "fps", r["console_errors"], "errors", flush=True)
        chromium = b.version
        b.close()
    srv.shutdown()
    svgs = svg_stats()
    med = lambda k: round(statistics.median([r[k] for r in res]), 1)
    out = {
        "measured_on": {"date": datetime.date.today().isoformat(), "os": platform.platform(), "cpu": cpu_name(), "cpu_threads": os.cpu_count(),
                        "python": platform.python_version(), "chromium": chromium, "renderer": "headless Chromium, software GL (SwiftShader) — no GPU",
                        "viewport": "1280x800"},
        "method": {"load_ms": "median of 3 fresh-context loads, view.html?scene=<id> until window.__fig.ready (3 rendered frames), local http server",
                   "fps_playback": "requestAnimationFrame callbacks per second over 3 s while the step animation plays (software GL), one run per scene"},
        "scenes_total": len(res),
        "scenes": res,
        "summary": {"load_ms_median": med("load_ms_median"), "load_ms_max": max(r["load_ms_median"] for r in res), "fps_median": med("fps_playback"),
                    "fps_min": min(r["fps_playback"] for r in res), "fps_max": max(r["fps_playback"] for r in res),
                    "scene_js_kb_total": round(sum(r["js_kb"] for r in res), 1), "scene_js_kb_median": med("js_kb"),
                    "steps_total": sum(r["steps"] for r in res), "console_errors_total": sum(r["console_errors"] for r in res)},
        "svg": {"count": len(svgs), "kb_total": round(sum(s["kb"] for s in svgs), 1), "overlaps_total": sum(s["overlaps"] for s in svgs), "figures": svgs},
    }
    if not a.quick:
        (ROOT / "analysis" / "results.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
        print("wrote analysis/results.json")
    print(json.dumps(out["summary"]))


if __name__ == "__main__":
    main()
