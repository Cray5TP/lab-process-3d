// Inline metrology and inspection flow: fab line (FOUP -> CD-SEM -> OCD -> optical inspection -> review SEM) -> offline failure analysis (FIB -> TEM) -> process feedback
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, rod, ring, screen, swarm, chamber } from './sem.js';

const DIE = 18; // die grid (cells) on the wafer texture
function waferCanvas(defects) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#6d747e'; g.fillRect(0, 0, 512, 512);
  const cell = 512 / DIE;
  for (let i = 0; i < DIE; i++) for (let j = 0; j < DIE; j++) {
    const x = (i + .5) * cell - 256, y = (j + .5) * cell - 256; if (Math.hypot(Math.abs(x) + cell / 2, Math.abs(y) + cell / 2) > 250) continue;
    g.fillStyle = (i + j) % 2 ? '#7d6c98' : '#7a6a95'; g.fillRect(i * cell + 1.5, j * cell + 1.5, cell - 3, cell - 3);
    g.fillStyle = 'rgba(200,190,230,.35)'; g.fillRect(i * cell + 4, j * cell + 4, cell * .4, cell * .3); g.fillRect(i * cell + cell * .55, j * cell + cell * .5, cell * .35, cell * .35);
  }
  if (defects) for (const [x, y] of defects) { g.fillStyle = '#ff2a1a'; g.beginPath(); g.arc(256 + x * 240, 256 + y * 240, 6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const DEFECTS = [...Array(14)].map((_, i) => { const r = Math.sqrt(rnd(i + 3)) * .9, a = rnd(i + 17) * 6.28; return [Math.cos(a) * r, Math.sin(a) * r]; });

export default {
  title: 'Inline metrology · inspection -> failure analysis — fab line flow',
  spec: 'Sample: a product wafer (300 mm Si, patterned) measured whole without cutting · die (chip) = one piece that will come out of cutting the wafer · only failure analysis (FIB->TEM) cuts out that spot, a destructive analysis · instrument sizes exaggerated',
  view: { pos: [0, 9.5, 23], target: [0, 1.8, 0] },
  aspect: 1.75, shadowBox: 14, clipZ: 0, exposure: .95, maxDist: 80,
  build(ctx) {
    const { add, label, explode } = ctx;
    const XS = { foup: -8.4, cd: -5.2, ocd: -1.9, insp: 1.4, rev: 4.7, fa: 8.6 };
    const floor = ctx.box(21, .12, 6, M.plastic('#d9dde2', { roughness: .7 }), { cut: false }); floor.position.set(0, -.06, -.5); add(floor);
    const grid = new THREE.GridHelper(21, 70, '#b9c0c8', '#c9cfd6'); grid.position.set(0, .005, -.5); add(grid);
    const shell = (x, w, h, col = '#eef0f3') => { const g = new THREE.Group(); g.position.x = x; add(g); g.add(chamber(ctx, -w / 2, w / 2, .05, h, 2.6, .1, M.plastic(col, { roughness: .45 }))); return g; };
    // wafer (moving) + transfer rail
    const rail = ctx.box(17.5, .12, .25, M.steel(), { cut: false }); rail.position.set(-.2, .9, 1.5); add(rail);
    const wTexA = waferCanvas(null), wTexB = waferCanvas(DEFECTS);
    const wm = M.si(1.5, { map: wTexA });
    const carrier = add(new THREE.Group());
    const fork = ctx.box(.5, .04, 1.4, M.ceramic(), { cut: false }); fork.position.set(0, -.05, .55); carrier.add(fork);
    const sled = ctx.box(.6, .3, .4, M.plastic('#3a4250'), { cut: false, r: .05 }); sled.position.set(0, -.12, 1.5); carrier.add(sled);
    const wafer = ctx.cyl(.62, .02, wm, { cut: false, seg: 96 }); carrier.add(wafer);
    const wLb = new THREE.Object3D(); wLb.position.set(.45, .02, .3); carrier.add(wLb);

    // ===== FOUP =====
    const foup = new THREE.Group(); foup.position.set(XS.foup, 0, 0); add(foup);
    const lp = ctx.box(1.8, 1.0, 1.8, M.plastic('#d6dae0'), { cut: false, r: .05 }); lp.position.y = .5; foup.add(lp);
    const fBody = ctx.box(1.6, 1.3, 1.6, M.plastic('#8fb3d9', { transparent: true, opacity: .55, roughness: .2 }), { cut: false, r: .1 }); fBody.position.y = 1.67; foup.add(fBody);
    for (let i = 0; i < 8; i++) { const w = ctx.cyl(.62, .015, M.si(1.5, { color: '#7a7f88' }), { cut: false }); w.position.y = 1.15 + i * .13; foup.add(w); }
    const fHandle = ctx.box(.9, .12, .3, M.plastic('#2e3640'), { cut: false, r: .04 }); fHandle.position.y = 2.4; foup.add(fHandle);

    // ===== CD-SEM =====
    const cdS = shell(XS.cd, 2.6, 3.0);
    const cdCol = new THREE.Group(); cdS.add(cdCol);
    cdCol.add(ctx.lathe([[.06, 1.55], [.18, 1.55], [.36, 1.85], [.36, 3.2], [.06, 3.2], [.06, 1.55]], M.steel(), { capMat: M.section() }));
    cdCol.add(ctx.lathe([[.1, 2.1], [.33, 2.1], [.33, 2.45], [.1, 2.45], [.1, 2.1]], M.cu(), { capMat: M.cu() }));
    const cdBeam = rod(.02, .002, beamMat('#8fd3ff', .6)); cdS.add(cdBeam); cdBeam.userData.set(V(0, 1.55, 0), V(0, 1.02, 0));
    const cdStage = ctx.box(1.6, .1, 1.6, M.steelDark(), { cut: false }); cdStage.position.y = .92; cdS.add(cdStage);
    // ===== OCD =====
    const ocS = shell(XS.ocd, 2.6, 3.0);
    const lamp = ctx.box(.5, .4, .4, M.plastic('#3a3f47'), { cut: false, r: .04 }); lamp.position.set(-.85, 2.1, -.3); ocS.add(lamp);
    const spec = ctx.box(.6, .45, .45, M.plastic('#2f3a48'), { cut: false, r: .04 }); spec.position.set(.85, 2.1, -.3); ocS.add(spec);
    const ocIn = rod(.025, .025, beamMat('#fff1c2', .7)), ocOut = rod(.025, .025, beamMat('#fff1c2', .7)); ocS.add(ocIn, ocOut);
    ocIn.userData.set(V(-.6, 1.9, -.2), V(0, 1.03, 0)); ocOut.userData.set(V(0, 1.03, 0), V(.6, 1.9, -.2));
    const ocStage = ctx.box(1.6, .1, 1.6, M.steelDark(), { cut: false }); ocStage.position.y = .92; ocS.add(ocStage);
    // ===== optical inspection (brightfield + darkfield) =====
    const inS = shell(XS.insp, 2.6, 3.0);
    const obj = ctx.cyl(.18, .9, M.steel({ color: '#30353d' }), { cut: false }); obj.position.set(0, 1.85, 0); inS.add(obj);
    const objL = ctx.cyl(.12, .12, M.steel(), { cut: false }); objL.position.set(0, 1.35, 0); inS.add(objL);
    const bf = rod(.04, .04, beamMat('#fff1c2', .45)); bf.userData.set(V(0, 1.3, 0), V(0, 1.03, 0)); inS.add(bf);
    const laser = ctx.box(.45, .2, .2, M.plastic('#2c323b'), { cut: false, r: .03 }); laser.position.set(-.95, 1.35, -.2); laser.rotation.z = -.35; inS.add(laser);
    const df = rod(.012, .012, beamMat('#ff3b2f', .9, false)); df.userData.set(V(-.75, 1.27, -.15), V(0, 1.03, 0)); inS.add(df);
    const scat = swarm(10, .03, '#ffb0a8', '#ff3b2f'); inS.add(scat);
    const inStage = ctx.box(1.6, .1, 1.6, M.steelDark(), { cut: false }); inStage.position.y = .92; inS.add(inStage);
    // ===== review SEM =====
    const rvS = shell(XS.rev, 2.6, 3.0);
    rvS.add(ctx.lathe([[.06, 1.55], [.18, 1.55], [.36, 1.85], [.36, 3.2], [.06, 3.2], [.06, 1.55]], M.steel(), { capMat: M.section() }));
    const rvCoil = ctx.lathe([[.1, 2.1], [.33, 2.1], [.33, 2.45], [.1, 2.45], [.1, 2.1]], M.cu(), { capMat: M.cu() }); rvS.add(rvCoil);
    const rvBeam = rod(.02, .002, beamMat('#8fd3ff', .6)); rvS.add(rvBeam);
    const adc = ctx.box(.6, .5, .4, M.plastic('#2f3a48'), { cut: false, r: .04 }); adc.position.set(.85, 2.2, -.5); rvS.add(adc);
    const rvStage = ctx.box(1.6, .1, 1.6, M.steelDark(), { cut: false }); rvStage.position.y = .92; rvS.add(rvStage);
    // ===== failure-analysis lab (offline): partition + FIB + TEM =====
    const wall = ctx.box(.12, 3.4, 4.6, M.glass({ attenuationColor: '#cfe0ea' }), { cut: false }); wall.position.set(6.55, 1.7, -.5); add(wall);
    const faS = shell(XS.fa, 3.2, 3.6, '#e6e9ee');
    const fibC = ctx.cyl(.22, 1.4, M.steel(), { cut: false }); fibC.position.set(-.55, 2.3, -.3); fibC.rotation.z = .6; faS.add(fibC);
    const semC = ctx.cyl(.22, 1.3, M.steel({ color: '#d0d5db' }), { cut: false }); semC.position.set(-.85, 2.35, -.3); faS.add(semC);
    const temC = new THREE.Group(); temC.position.set(.85, 0, -.3); faS.add(temC);
    for (let i = 0; i < 6; i++) { const r = ctx.cyl(.26 - (i % 2) * .04, .4, i % 2 ? M.cu() : M.steel(), { cut: false }); r.position.y = 1.0 + i * .42; temC.add(r); }
    const die = ctx.box(.25, .05, .25, M.si(1.5, { color: '#5d6672' }), { cut: false }); die.position.set(-.7, 1.05, -.3); faS.add(die);
    const dieStage = ctx.box(.6, .08, .6, M.steelDark(), { cut: false }); dieStage.position.set(-.7, .99, -.3); faS.add(dieStage);
    // feedback arrow (FA -> earlier process)
    const fbPts = [V(8.6, 3.9, -1.6), V(8.6, 4.9, -1.6), V(-8.4, 4.9, -1.6), V(-8.4, 2.6, -1.6)];
    const fb = ctx.tube(fbPts.map((p) => p.toArray()), .045, M.plastic('#e2a400', { emissive: '#6a4a00' }), .4); add(fb);
    const fbHead = new THREE.Mesh(new THREE.ConeGeometry(.14, .3, 16), M.plastic('#e2a400', { emissive: '#6a4a00' })); fbHead.position.set(-8.4, 2.5, -1.6); fbHead.rotation.x = Math.PI; add(fbHead);
    const fbAt = new THREE.Object3D(); fbAt.position.set(0, 4.9, -1.6); add(fbAt);

    // ===== result screen per instrument =====
    const mk = (x) => { const s = screen(2.6, 1.55, 360); s.grp.position.set(x, 3.95, -.2); add(s.grp); return s; };
    const P = { cd: mk(XS.cd), ocd: mk(XS.ocd), insp: mk(XS.insp), rev: mk(XS.rev), fa: mk(XS.fa) };
    const T = (s, txt, y = 22) => { s.g.fillStyle = '#e8eef5'; s.g.font = '15px sans-serif'; s.g.fillText(txt, 10, y); };
    { // CD-SEM: top-down line + line-scan signal (edge peaks)
      const s = P.cd, g = s.g, W = s.c.width, H = s.c.height; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x++) { const u = (x % 60) / 60; let v = 70; if (u > .3 && u < .7) v = 115; const e = Math.min(Math.abs(u - .3), Math.abs(u - .7)); v += 120 * Math.exp(-((e / .03) ** 2)); g.fillStyle = `rgb(${v | 0},${v | 0},${v | 0})`; g.fillRect(x, 30, 1, H * .45); }
      g.strokeStyle = '#8fd3ff'; g.lineWidth = 2; g.beginPath();
      for (let x = 0; x < W; x++) { const u = (x % 60) / 60, e = Math.min(Math.abs(u - .3), Math.abs(u - .7)); const v = (u > .3 && u < .7 ? .3 : .1) + .6 * Math.exp(-((e / .035) ** 2)); const y = H - 14 - v * 60; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.strokeStyle = '#ffd166'; g.beginPath(); g.moveTo(60 * 2 + 18, H - 82); g.lineTo(60 * 2 + 42, H - 82); g.stroke();
      T(s, 'CD-SEM top view · line-scan signal'); g.fillStyle = '#ffd166'; g.fillText('CD', 60 * 2 + 20, H - 88); s.tex.needsUpdate = true;
    }
    { // OCD: measured reflection spectrum vs RCWA library + grating cross-section
      const s = P.ocd, g = s.g, W = s.c.width, H = s.c.height; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      const f = (x) => .5 + .25 * Math.sin(x * .045 + 1) * Math.exp(-x / 500) + .1 * Math.sin(x * .11);
      g.strokeStyle = '#ffd9a8'; g.lineWidth = 2; g.beginPath(); for (let x = 20; x < W - 10; x++) { const y = H - 30 - f(x) * (H - 80); x === 20 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      g.fillStyle = '#ffb347'; for (let x = 24; x < W - 10; x += 12) g.fillRect(x - 2, H - 30 - (f(x) + (rnd(x) - .5) * .03) * (H - 80) - 2, 4, 4);
      g.fillStyle = '#9aa6b4'; g.beginPath(); g.moveTo(W - 120, 92); g.lineTo(W - 104, 46); g.lineTo(W - 76, 46); g.lineTo(W - 60, 92); g.fill();
      g.fillStyle = '#e8eef5'; g.font = '12px sans-serif'; g.fillText('CD · height · sidewall angle', W - 140, 108);
      T(s, 'OCD: measured (dots) ↔ RCWA calculated (line)'); s.tex.needsUpdate = true;
    }
    const drawInsp = (f) => { // die-to-die comparison -> defect map
      const s = P.insp, g = s.g, W = s.c.width, H = s.c.height; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      const cx = W * .7, cy = H * .56, r = H * .4; g.strokeStyle = '#8a929c'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      const cl = r * 2 / 12; g.strokeStyle = '#3a4350'; g.lineWidth = 1; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx + i * cl, cy - r); g.lineTo(cx + i * cl, cy + r); g.stroke(); g.beginPath(); g.moveTo(cx - r, cy + i * cl); g.lineTo(cx + r, cy + i * cl); g.stroke(); }
      DEFECTS.forEach(([x, y], i) => { if (i / DEFECTS.length < f) { g.fillStyle = '#ff3b2f'; g.beginPath(); g.arc(cx + x * r, cy + y * r, 4, 0, 7); g.fill(); } });
      for (let i = 0; i < 3; i++) { g.fillStyle = '#6b5a88'; g.fillRect(14 + i * 42, 50, 36, 36); g.fillStyle = 'rgba(220,210,250,.5)'; g.fillRect(18 + i * 42, 56, 14, 10); g.fillRect(24 + i * 42, 70, 18, 10); }
      g.fillStyle = '#ff3b2f'; g.beginPath(); g.arc(14 + 42 + 28, 60, 3.5, 0, 7); g.fill();
      g.fillStyle = '#cfd8e3'; g.font = '12px sans-serif'; g.fillText('compare with neighbouring die', 14, 104); g.fillText('difference = defect candidate', 14, 120);
      T(s, 'brightfield/darkfield inspection -> defect map'); s.tex.needsUpdate = true;
    };
    { // review SEM: zoom on defect + automatic classification
      const s = P.rev, g = s.g, W = s.c.width, H = s.c.height; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      for (let x = 10; x < W * .62; x++) { const u = (x % 40) / 40; const v = u > .35 && u < .65 ? 150 : 70; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 32, 1, H - 44); }
      const gr = g.createRadialGradient(W * .32, H * .55, 2, W * .32, H * .55, 22); gr.addColorStop(0, '#f2f2f2'); gr.addColorStop(1, 'rgba(120,120,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(W * .32, H * .55, 22, 0, 7); g.fill();
      const tags = [['particle', '#ff6a5a', 1], ['bridge', '#3a4350', 0], ['residue', '#3a4350', 0], ['false call', '#3a4350', 0]];
      tags.forEach(([t, c, on], i) => { g.fillStyle = c; g.fillRect(W * .66, 40 + i * 28, W * .3, 22); g.fillStyle = on ? '#fff' : '#9aa6b4'; g.font = '14px sans-serif'; g.fillText(t, W * .68, 56 + i * 28); });
      T(s, 'review SEM + ADC automatic classification'); s.tex.needsUpdate = true;
    }
    { // failure analysis: TEM cross-section + cause
      const s = P.fa, g = s.g, W = s.c.width, H = s.c.height; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      const lay = [['#4b5260', .45], ['#9b93b8', .15], ['#c8784a', .12], ['#9b93b8', .1], ['#7d8590', .18]]; let y = 32;
      for (const [c, h] of lay) { g.fillStyle = c; g.fillRect(10, y, W * .6, (H - 44) * h); y += (H - 44) * h; }
      g.fillStyle = '#e8e8e8'; g.beginPath(); g.ellipse(10 + W * .3, 32 + (H - 44) * .62, 16, 10, 0, 0, 7); g.fill();
      g.fillStyle = '#cfd8e3'; g.font = '13px sans-serif'; g.fillText('FIB cross-section -> TEM/STEM', W * .66, 52); g.fillText('EDS/EELS composition', W * .66, 72); g.fillText('-> find the causing process', W * .66, 92);
      T(s, 'failure analysis (destructive): cross-section of a particle'); s.tex.needsUpdate = true;
    }
    const dim = (s, on) => { s.scr.material.color.setScalar(on ? 1 : .35); };

    // ===== labels =====
    label(fBody, 'FOUP', 'Box carrying 25 wafers', { dir: [-1, -.4], steps: [0] });
    label(wLb, 'Product wafer 300 mm', 'patterned · not cut', { dir: [1, .7], steps: [0, 2] });
    label(cdS, 'CD-SEM', 'low-voltage electron beam', { at: [-.3, 2.6, 0], sub: 'between edge peaks = linewidth', dir: [-1, -.3], steps: [0] });
    label(lamp, 'Broadband source', 'OCD', { dir: [-1, -.2], steps: [1] });
    label(spec, 'Spectrometer', 'Spectrometer', { dir: [1, -.2], steps: [1] });
    label(ocStage, 'grating pad', 'scribe lines only', { at: [.3, .05, .3], dir: [1, .5], steps: [1] });
    label(obj, 'Brightfield objective', 'BF · specular image', { dir: [1, -.3], steps: [2] });
    label(laser, 'Darkfield laser', 'DF · scattered light only', { dir: [-1, -.3], steps: [2] });
    label(rvS, 'Review SEM', 'Review SEM + ADC', { at: [-.3, 2.6, 0], sub: 'goes to the defect coordinate and magnifies', dir: [-1, -.3], steps: [3] });
    label(wall, 'Failure-analysis lab outside the fab', 'FA lab', { at: [0, 1.4, 1.6], dir: [-1, .3], steps: [4] });
    label(fibC, 'FIB cross-section · lamella', 'Dual-beam', { dir: [-1, -.3], steps: [4] });
    label(temC, 'TEM/STEM', 'EDS·EELS', { at: [.25, 2.4, 0], dir: [1, -.3], steps: [4] });
    label(die, 'Die (chip)', 'piece cut from the wafer', { dir: [-1, .5], steps: [4] });
    label(fbAt, 'Process feedback', 'Feedback', { dir: [0, -1], steps: [4] });

    const steps = [
      { name: 'CD-SEM linewidth', dur: 7, view: { pos: [-4.8, 4.6, 9.5], target: [-5.0, 2.4, 0] }, text: 'Some of the wafers that finished a process are sent to the metrology tools in their FOUP (non-destructive). The CD-SEM images the pattern from above with a low-voltage electron beam and measures the linewidth (CD) from the distance between the two edge peaks of the line-scan signal.' },
      { name: 'OCD scatterometry', dur: 7, view: { pos: [-1.6, 4.6, 9.5], target: [-1.8, 2.4, 0] }, text: 'Broadband light shines on a repeating grating pad in the scribe line, and the reflection spectrum is matched against a library pre-computed with RCWA to get CD, height, sidewall angle and film thickness all at once.' },
      { name: 'Optical inspection -> defect map', dur: 8, view: { pos: [1.7, 4.6, 9.5], target: [1.5, 2.4, 0] }, text: 'Brightfield gives a specular image with high resolution; darkfield receives only the scattered light of an oblique laser, so it is sensitive to particles and fast. Pixels that differ from the neighbouring die are marked as defect candidates to make a coordinate map.' },
      { name: 'Review SEM classification', dur: 7, view: { pos: [5.0, 4.6, 9.5], target: [4.8, 2.4, 0] }, text: 'The review SEM goes to the defect coordinates, images at high magnification and filters real defects such as particles, bridges and residue from false calls with automatic classification (ADC).' },
      { name: 'Failure analysis -> feedback', dur: 8, view: { pos: [6.2, 6.4, 14], target: [5.2, 2.8, -.4] }, text: 'When an anomaly is confirmed, the wafer is cut and that spot of the die (chip) is made into a cross-section or lamella with FIB, and the cause is found with TEM/STEM, EDS and EELS (destructive analysis). The result is sent back to earlier process conditions.' },
    ];
    const pos = [XS.cd, XS.ocd, XS.insp, XS.rev, XS.rev + 1.7];

    let lastF = -1, mapOn = false;
    return {
      steps,
      update({ step, k, time, e }) {
        // wafer movement: previous tool -> this tool (from the front of the rail inward)
        const from = step === 0 ? XS.foup : pos[step - 1], to = pos[step];
        const mv = sm(0, .25, k), inn = sm(.2, .35, k);
        const x = from + (to - from) * mv, z = 1.0 * (1 - inn) + 0 * inn;
        carrier.userData.base ? carrier.userData.base.set(x, 1.03, z) : carrier.position.set(x, 1.03, z);
        carrier.position.set(x, 1.03, z); carrier.visible = step < 4;
        // wafer defect markers (after inspection)
        const want = step > 2 || (step === 2 && k > .6);
        if (want !== mapOn) { wm.map = want ? wTexB : wTexA; wm.needsUpdate = true; mapOn = want; }
        // beam · scattering
        cdBeam.visible = step === 0 && inn > .9; ocIn.visible = ocOut.visible = step === 1 && inn > .9;
        bf.visible = df.visible = scat.visible = step === 2 && inn > .9;
        if (scat.visible) { for (let i = 0; i < 10; i++) { const u = (time * .9 + rnd(i)) % 1, a = rnd(i + 4) * 6.28; scat.userData.put(i, V(Math.cos(a) * u * .5, 1.04 + u * .6, Math.sin(a) * u * .5), 1 - u * .5); } scat.instanceMatrix.needsUpdate = true; }
        rvBeam.visible = step === 3 && inn > .9;
        if (rvBeam.visible) { const d = DEFECTS[Math.floor(k * 6) % DEFECTS.length]; rvBeam.userData.set(V(0, 1.55, 0), V(d[0] * .5, 1.04, d[1] * .5)); }
        // result screen: only this step is bright
        dim(P.cd, step === 0); dim(P.ocd, step === 1); dim(P.insp, step === 2); dim(P.rev, step === 3); dim(P.fa, step === 4);
        const f = step === 2 ? sm(.4, .95, k) : step > 2 ? 1 : 0;
        if (Math.round(f * 20) !== lastF) { drawInsp(f); lastF = Math.round(f * 20); }
        fb.visible = fbHead.visible = step === 4 && k > .5;
      },
    };
  },
};
