<p align="center"><img src="assets/hero.png" alt="Look at the process step from inside the chamber. 28 interactive 3D scenes, 132 steps, 0 console errors." width="100%"></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-191919?style=flat-square" alt="MIT"></a>
  <img src="https://img.shields.io/badge/three.js-r170-338ced?style=flat-square" alt="three.js r170">
  <img src="https://img.shields.io/badge/python-3.12-00a888?style=flat-square" alt="Python 3.12">
  <img src="https://img.shields.io/badge/tests-4_passing-00a888?style=flat-square" alt="4 tests passing">
</p>

<h1 align="center">🧊 28 interactive 3D scenes of process steps<br>and lab instruments, 132 steps, 0 console errors.</h1>

<h3 align="center">Sputtering, ALD, PECVD, ICP-RIE, lithography, XPS, SEM, TEM and more, as three.js cross-sections you can orbit and step through. Plus 9 animated SVG instrument diagrams.<br>Counts and timings measured in headless Chromium, not estimated.</h3>

<br>

<table align="center"><tr>
<td align="center" width="33%"><h2>🎬 28</h2><b>3D scenes, 132 playable steps</b><br><sub>542 KB of scene code, no build step</sub></td>
<td align="center" width="33%"><h2>⏱️ 2.2 s</h2><b>median load to first frames</b><br><sub>max 3.1 s · software GL, no GPU</sub></td>
<td align="center" width="33%"><h2>🖼️ 9 SVGs</h2><b>animated instrument diagrams</b><br><sub>0 text overlaps in the overlap check</sub></td>
</tr></table>

<p align="center"><a href="#-run-it">🚀 Run it</a> · <a href="#-results">📊 Results</a> · <a href="#%EF%B8%8F-how-it-works">⚙️ How it works</a> · <a href="README.ko.md">🇰🇷 한국어</a></p>

<p align="center"><img src="assets/results.png" alt="Load time and playback fps for every scene" width="100%"></p>

<p align="center"><img src="assets/scene.gif" alt="The ALD scene playing its four steps, captured from the real page" width="70%"><br><sub>The <code>ald</code> scene, captured from the real page: TMA pulse, N₂ purge, H₂O pulse, N₂ purge.</sub></p>

<p align="center"><img src="assets/posters.png" alt="Poster stills of all 28 scenes" width="100%"></p>

> [!TIP]
> No build, no install for the viewer: `python -m http.server -d web 8000`, then open <http://localhost:8000/> and click a card, or go straight to `view.html?scene=sputter`.

<p align="center"><img src="assets/flow.gif" alt="Add a scene in four steps: write the file, build index and poster, look, run the checks" width="88%"></p>

## Before → After

<p align="center"><img src="assets/before-after.png" alt="Before and after" width="100%"></p>

The same sputtering scene at its first step (left, no film yet) and its last step (right, oxide film grown), screenshots from headless Chromium. Regenerate with `python analysis/before_after.py`.

## 🤔 Why

Textbook diagrams of a sputter chamber or a TEM column are flat, and the interesting part is *what happens in order*. Each scene here is one JavaScript file that builds a sectioned 3D model, labels the parts, and plays 4 to 6 short steps (for example TMA pulse, purge, H₂O pulse, purge). Everything runs from static files.

| What | Where | Command |
|---|---|---|
| 28 3D scenes (deposition, etch, patterning, metrology, analysis) | `web/scenes/` | `python -m http.server -d web 8000` |
| Scene index with poster thumbnails | `web/index.html` | open `/` |
| 9 animated SVG instrument diagrams + overlap checker | `equip_gen/` | `python equip_gen/run.py --out web/equip` |
| Poster stills (headless Chromium) | `tools/posters.py` | `python tools/posters.py [id ...]` |
| Claude Code skill: how to add a scene | `skills/lab-process-scene/` | copy to `~/.claude/skills/` |
| Embed a scene in your own page | `web/embed.js` | `el.innerHTML = fig3d('ald')` |

Scenes: `aes afm ald contact-angle eds-wds ellipso evap fib fourpp-hall ftir gaa-nanosheet hbm-bonding hybrid-metrology icp inline-metrology litho pecvd raman rie sem sims solgel sputter tem xps xrd xrf xrr`.

## 🚀 Run it

<p align="center"><img src="assets/terminal.gif" alt="Generating the SVGs, building the index, rendering posters and running a test, with real output" width="88%"></p>

```sh
git clone https://github.com/Cray5TP/lab-process-3d
cd lab-process-3d
python -m http.server -d web 8000     # or: npx serve web
# open http://localhost:8000/   or   http://localhost:8000/view.html?scene=sputter
```

ES modules do not load from `file://`, so use any static server. URL options: `step=2&k=.5` (jump to a step), `play=0` (paused), `ex=1` (exploded), `theme=dark`, `labels`, `nums`, `legend`.

Tools and tests need `pip install playwright pillow && playwright install chromium`:

```sh
python tools/build_index.py                 # web/scenes.json
python tools/posters.py                     # web/poster/*.jpg
python equip_gen/run.py --out web/equip     # SVGs + overlap check (add --png for screenshots)
python -m unittest discover tests -v        # 4 tests
python analysis/bench.py                    # rewrites analysis/results.json
```

## 📊 Results

Measured on one machine on 2026-12-14: AMD Ryzen 9 7950X3D (32 threads), Windows 11, headless Chromium 156 with **software GL (SwiftShader, no GPU)**, 1280×800. Raw numbers per scene are in [analysis/results.json](analysis/results.json).

- **Load:** median of 3 fresh loads per scene until the third rendered frame. Median across scenes 2.2 s, slowest scene 3.1 s. Scenes fall into two groups on this renderer: 10 load in 0.6 to 1.0 s, 18 in 1.9 to 3.1 s.
- **Playback:** `requestAnimationFrame` calls per second over 3 s of step playback, one run per scene. Median 9.0 fps, range 3.2 to 18.1. This is a CPU-rendering number, **not** what you get in a normal browser with a GPU (not measured here).
- **Tests:** every scene loads with no console errors, steps advance when you press next, and the render is not blank; every SVG is valid XML, has no Hangul left and passes the overlap check.

<table><tr>
<td width="50%"><img src="assets/sizes.png" alt="Fig. 1 scene code size and steps"><br><sub><b>Fig. 1</b> 541.6 KB of scene code in total, 18.4 KB median per scene; 132 steps.</sub></td>
<td width="50%"><img src="assets/svg-xrr.png" alt="Fig. 2 XRR SVG diagram"><br><sub><b>Fig. 2</b> <code>xrr.svg</code>, one of 9 generated diagrams (234.8 KB in total). The reflectivity curve is computed (Parratt), not drawn by hand.</sub></td>
</tr><tr>
<td><img src="assets/svg-sem.png" alt="Fig. 3 SEM SVG diagram"><br><sub><b>Fig. 3</b> <code>sem.svg</code>. Beams, electrons and the scan animate with CSS only.</sub></td>
<td><img src="web/poster/xps.jpg" alt="Fig. 4 XPS scene poster"><br><sub><b>Fig. 4</b> The <code>xps</code> scene at step 2 (photoelectron emission), rendered by <code>tools/posters.py</code>.</sub></td>
</tr></table>

## ⚙️ How it works

- **One file per scene.** `web/scenes/<id>.js` exports `{ title, spec, view, build(ctx) }`; `build` returns `steps` and an `update({step, k, ...})` that computes state from the step and its progress only, so rewinding works. `web/core.js` is the shared viewer (section plane, labels, step bar, theme, explode slider).
- **No build step.** The viewer imports one vendored three.js build through an import map. Posters are rendered once and shown first; 3D loads on click in `embed.js`.
- **SVG generator.** `equip_gen/f_*.py` build self-contained SVG strings with CSS animation; `common.py` estimates text widths and `Fig.check()` flags overlapping or off-canvas text.
- **Add a scene:** see `skills/lab-process-scene/SKILL.md` (written as a Claude Code skill, readable as a normal guide).

## ⚠️ Limits

- These are schematic teaching models, not simulators. Sizes and angles are exaggerated (each scene's subtitle says so), and some curves are computed (Parratt reflectivity, Bragg geometry) while most motion is illustrative.
- I have not had the physics and chemistry text reviewed by a domain expert or a native English speaker. The text was machine-translated from my own Korean notes and edited by hand; please open an issue for errors.
- Only headless Chromium was tested, with software GL. Firefox, Safari, phones and real GPUs were not measured.
- `file://` does not work (ES modules). Scenes with many labels get crowded on narrow screens; below 640 px they switch to numbered badges.
- Sample materials are generic (Si wafer, SiO₂, an oxide film, glass); numbers in the captions come from textbooks and tool documentation and were not re-checked against primary sources one by one.

## ⭐ If this helped

Star the repo, and open an issue with the instrument or process step you would like to see next.

## 📄 License

MIT, see [LICENSE](LICENSE). three.js is MIT too, see [THIRD_PARTY.md](THIRD_PARTY.md).
