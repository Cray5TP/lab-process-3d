---
name: lab-process-scene
description: Add a new interactive three.js 3D explainer scene (a semiconductor / thin-film process step or a lab instrument) to lab-process-3d. Use when asked to "add a scene", "make a 3D explainer for <process or instrument>", or to fix a scene's labels, steps or camera.
---

# Adding a scene to lab-process-3d

`web/view.html?scene=<id>` loads `web/scenes/<id>.js` and hands its default export to `run(def)` in `web/core.js`. One scene = one file. **Do not edit `core.js`** (every scene shares it). If you really need a new option, add it without changing existing behaviour.

Good models to copy: `scenes/ald.js` (revolved chamber cross-section + molecule zoom), `scenes/hbm-bonding.js` (box cross-section + per-step camera), `scenes/sputter.js` (cathode, plasma, atom zoom).

## 1. Skeleton

```js
import { THREE, M, atom, bond, sio2Color } from '../core.js';
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default {
  title: 'Process or tool name — what the scene shows',   // top of the page
  spec: 'Substrate: Si wafer (p-type, (100)) + thermal SiO₂ 300 nm · sizes exaggerated',  // one line under the title; the substrate line is mandatory
  view: { pos: [x, y, z], target: [x, y, z] },   // first camera (for a 1.7:1 canvas; narrower canvases back off automatically)
  aspect: 1.7,        // aspect ratio `view` was tuned for
  shadowBox: 12,      // shadow range (about half the scene width)
  groundY: 0,         // height of the shadow-catching floor
  clipZ: 0,           // section plane: only z <= clipZ is kept (front half removed)
  clipSweep: 6,       // how far the plane sweeps when the section is toggled
  noCut: false,       // true hides the "Section" button
  exposure: 1, env: .9, key: 1.7, fov: 30, minDist: 2, maxDist: 60,  // optional light / camera tuning
  build(ctx) {
    // ... build objects, attach labels ...
    return {
      steps: [ { name: 'Step name', dur: 6, text: 'One or two sentences about what happens now', view: { pos, target } /* optional */ } ],
      update({ t, step, k, e, cut, time, dt }) { /* every frame */ },
    };
  },
};
```

`update` arguments: `step` current step index, `k` progress inside the step 0→1, `t` total time (s), `e` explode slider 0→1, `cut` section amount 0→1, `time` wall-clock seconds (for particles and spinning), `dt`.
**Compute state from `(step, k)` only** so rewinding and jumping between steps work. Use `const ph = n => step > n ? 1 : step < n ? 0 : k;` for "result of an earlier step".

## 2. `ctx` (passed to `build`)

| Name | Use |
|---|---|
| `ctx.add(obj)` | add to the scene, returns obj |
| `ctx.box(w,h,d, mat, o)` | box. By default it is cut by the section plane and **the cut face is capped with the same material**. `o.cut:false` no cutting · `o.r` rounded corners · `o.front:1..4` draw order among overlapping sections (things inside other boxes, like wiring or TSVs, use 1–2) · `o.capMat` cap material |
| `ctx.cyl(r,h, mat, o)` | y-axis cylinder (same options + `o.r2` top radius, `o.seg`) |
| `ctx.lathe([[r,y],...closed list], mat, o)` | solid of revolution (chamber wall, lid). The front quadrant (`o.face` default π/4, `o.span` π/2) is cut away; the cut face uses `o.capMat` (default `M.section`) |
| `ctx.tube([[x,y,z],...], r, mat, bend)` | bent pipe with rounded corners |
| `ctx.cutMat(mat)` | copy of a material that respects the section plane (for hand-made objects such as spheres; no cap) |
| `ctx.label(obj, 'Name', 'abbreviation', o)` | label. `o.at:[x,y,z]` position relative to obj · `o.sub` second line · `o.dir:[dx,dy]` direction on screen (right +x, down +y) · `o.dist` leader length (default 54 px) · `o.steps:[0,2]` only in those steps |
| `ctx.explode(obj, [dx,dy,dz])` | offset applied when the explode slider is 1. **Moving objects must change `obj.userData.base`** (core overwrites position with base + explode) |
| `ctx.onCut(f => ...)` | called when the section amount (0→1) changes (to open parts together with a revolved wall) |
| `ctx.clip`, `ctx.scene`, `ctx.THREE`, `ctx.V3([x,y,z])` | as named |

- Labels push each other apart automatically. Below 640 px width they become number badges plus a legend. If a view would hold more than 15–20 labels, split them across `steps`.
- Hidden objects (`visible=false`) hide their labels.
- `userData.noShadow = true` skips the shadow (turn it off for molecules and tiny parts).
- Shared helpers for analysis instruments live in `scenes/surf-kit.js` (beams, photons, atoms, optics mounts, spectrum plates); SEM-column helpers are exported from `scenes/sem.js`.

## 3. Materials `M` (all MeshPhysicalMaterial, override with the argument `o`)

| Name | What |
|---|---|
| `M.steel()` / `M.steelDark()` | stainless steel (hairline grain) / dark metal |
| `M.section()` | cut metal face (matte) |
| `M.quartz()` | quartz (transmissive) |
| `M.glass()` | glass substrate (transmissive, light green) |
| `M.si(oxideNm)` | polished Si wafer top. With `oxideNm>20` thin-film interference gives the real oxide colour (e.g. `M.si(300)`) |
| `M.siBulk()` | cut Si face (matte grey) |
| `M.cu()` | copper |
| `M.pi()` | PI (polyimide) film, amber translucent |
| `M.ceramic()` | AlN / alumina ceramic |
| `M.plastic(color)` | plastic, painted surface |
| `M.film(color)` | thin glossy film. Translucent: `M.film(c, {transparent:true, opacity:.6})` |

`sio2Color(nm)`: thermal SiO₂/Si interference colour (BYU chart: 100 nm deep purple, 300 nm blue to blue-violet), for legend chips.

Atoms: `atom('H'|'C'|'O'|'Al'|'Si'|'N')` (CPK colours), `bond(vecA, vecB, r)` (same parent coordinates). See `methyl()`, `methane()`, `water()` in `ald.js` for building molecules.

## 4. Content rules

- **Name the substrate exactly**: not just "wafer" but `Si wafer (p-type, (100))`, `+ native oxide SiO₂ ~1–2 nm`, `+ thermal SiO₂ 300 nm`, `glass`, `PI film`. A die (chip) is a piece cut from a wafer; a wafer is the 300 mm disc.
- If you exaggerated thickness or size, say "sizes exaggerated" in `spec`. If molecules and tools appear together, say "different scales".
- Labels: a short name plus an abbreviation. Captions: one or two plain sentences.
- Check facts against a source. Leave out any number you could not verify.
- A flat row of rectangles is a failed scene. Use real part shapes (revolved bodies, pipes, valves, pads, bumps) and cross-sections.

## 5. Add it to the project and check it

1. Save the file as `web/scenes/<id>.js` (the id uses `[a-z0-9-]` only).
2. `python tools/build_index.py` (refreshes `web/scenes.json`) and `python tools/posters.py <id>` (renders `web/poster/<id>.jpg`).
3. Serve and look: `python -m http.server -d web 8000`, then open `http://localhost:8000/view.html?scene=<id>`.
4. URL arguments: `step` and `k` (progress inside that step), `play=0` (paused), `ex=1` (exploded), `theme=dark|light`, `labels`, `nums`, `legend`.
5. Check two or three camera views per step, one narrow (phone-width) view and one dark-theme view. Look for overlapping or clipped labels, objects outside the frame and console errors.
6. `python -m unittest discover tests -v` must pass: it loads every scene, checks there are no console errors, steps advance and the poster is not blank.
