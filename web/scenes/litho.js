// ArF immersion scanner (light source -> illuminator -> reticle -> 4:1 projection lens -> immersion -> wafer stage, dual stage) + zoom on PR exposure · PEB · development cross-section
import { THREE, M } from '../core.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- helpers in this file ----
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const glowM = (color, opacity = 1, map = null) => new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
function textTex(lines, o = {}) {
  const w = o.w ?? 256, h = o.h ?? 128;
  return canvasTex(w, h, (g) => { g.fillStyle = o.bg ?? '#0b1611'; g.fillRect(0, 0, w, h); g.fillStyle = o.fg ?? '#5df59a'; g.font = o.font ?? 'bold 40px Pretendard, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((s, i) => g.fillText(s, w / 2, h * (i + 1) / (lines.length + 1))); });
}
function shell(ctx, w, h, d, t, mat) {
  const g = new THREE.Group();
  for (const [a, b, c, x, y, z] of [[w, t, d, 0, (h - t) / 2, 0], [w, t, d, 0, -(h - t) / 2, 0], [t, h, d, (w - t) / 2, 0, 0], [t, h, d, -(w - t) / 2, 0, 0], [w, h, t, 0, 0, -(d - t) / 2], [w, h, t, 0, 0, (d - t) / 2]]) { const m = ctx.box(a, b, c, mat); m.position.set(x, y, z); g.add(m); }
  return g;
}
// one lens (solid of revolution): top/bottom curvature s1, s2 (positive = convex)
function lensProfile(y0, R, t, s1, s2) {
  const p = [];
  for (let i = 0; i <= 12; i++) { const r = R * i / 12; p.push([r, y0 + t / 2 + s1 * (1 - (r / R) ** 2)]); }
  for (let i = 12; i >= 0; i--) { const r = R * i / 12; p.push([r, y0 - t / 2 - s2 * (1 - (r / R) ** 2)]); }
  p.push(p[0].slice()); return p;
}

// wafer top surface (PR coated) + shot (field) grid, exposed shots bright
const WR = 1.5, FW = .26, FL = .33; // wafer radius · field width (z) · scan length (x)
const fields = [];
for (let iz = -6; iz <= 6; iz++) { const row = []; for (let ix = -5; ix <= 5; ix++) { const x = ix * FL, z = iz * FW; if (Math.hypot(Math.abs(x) + FL / 2, Math.abs(z) + FW / 2) < WR - .06) row.push([x, z]); } if (iz & 1) row.reverse(); fields.push(...row); }
function drawWafer(g, n) {
  const S = 512, k = S / (2 * WR);
  g.clearRect(0, 0, S, S); g.fillStyle = '#7a5a4a'; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, TAU); g.fill();
  fields.forEach(([x, z], i) => { g.fillStyle = i < n ? '#c99a7a' : '#8c6a58'; g.fillRect(S / 2 + (x - FL / 2) * k + 1, S / 2 + (z - FW / 2) * k + 1, FL * k - 2, FW * k - 2); });
}

export default {
  title: 'Photolithography — ArF immersion scanner and PR exposure · development',
  spec: 'Substrate: Si wafer (300 mm, p-type (100), notch) + film to be patterned + BARC + chemically amplified positive PR · ArF 193 nm, 4:1 reduction, immersion NA 1.35 · light drawn in purple (real UV is invisible) · sizes and spacing exaggerated, molecules and tool on different scales',
  view: { pos: [1.2, 8.6, 23], target: [.6, 3.4, 0] },
  exposure: .95, aspect: 1.75, shadowBox: 13, clipZ: 0, clipSweep: 5,
  build(ctx) {
    const { add, label, explode } = ctx;
    const LX = 1.0; // lens axis x

    // ===== granite base + two stages =====
    const base = ctx.box(8.6, .6, 4.4, M.plastic('#3b3e44', { roughness: .85, clearcoat: 0 }), { cut: false, r: .05 }); base.position.set(-1.1, .3, 0); add(base);
    const mkStage = (x) => {
      const g = new THREE.Group(); g.position.set(x, 0, 0); add(g);
      const tbl = ctx.box(3.1, .32, 3.1, M.ceramic({ color: '#cfd2d6' }), { cut: false, r: .05 }); tbl.position.y = .78; g.add(tbl);
      const mir = ctx.box(3.1, .32, .04, M.steel({ color: '#eef2f6', roughness: .05, roughnessMap: null }), { cut: false }); mir.position.set(0, .78, -1.57); g.add(mir);
      const chuck = ctx.cyl(1.55, .05, M.ceramic({ color: '#e4e6e8' }), { cut: false, seg: 72 }); chuck.position.y = .965; g.add(chuck);
      const c = document.createElement('canvas'); c.width = c.height = 512; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      drawWafer(c.getContext('2d'), 0);
      const wafer = ctx.cyl(WR, .03, M.si(1.5, { map: tex, color: '#ffffff', metalness: .35, roughness: .18 }), { cut: false, seg: 96 }); wafer.position.y = 1.005; g.add(wafer);
      const notch = ctx.box(.08, .032, .06, M.ceramic({ color: '#e4e6e8' }), { cut: false }); notch.position.set(0, 1.005, WR - .02); g.add(notch);
      return { g, tbl, wafer, ctx2: c.getContext('2d'), tex };
    };
    const ES = mkStage(LX), MS = mkStage(-3.2);

    // ===== projection lens (cross-section) + immersion hood =====
    const lensG = new THREE.Group(); add(lensG); lensG.position.x = LX;
    const barrel = ctx.lathe([[.95, 1.55], [1.12, 1.55], [1.12, 5.15], [1.25, 5.15], [1.25, 5.3], [.95, 5.3], [.95, 1.55]], M.steel({ color: '#d5d9de' }), { capMat: M.section() });
    lensG.add(barrel);
    const nose = ctx.lathe([[.32, 1.17], [.5, 1.17], [1.12, 1.55], [.95, 1.55], [.36, 1.25], [.32, 1.17]], M.steel({ color: '#cfd4da' }), { capMat: M.section() }); lensG.add(nose);
    const glassM = M.quartz({ color: '#eef7ff' }), glassCap = M.quartz({ color: '#cfe6ff', roughness: .1 });
    const lenses = [[4.85, .9, .1, .08, .05], [4.3, .9, .12, -.06, .1], [3.7, .9, .14, .1, .1], [3.1, .88, .1, .07, -.04], [2.5, .8, .12, .09, .06], [1.95, .66, .1, .06, .05], [1.45, .42, .1, .05, .01]];
    lenses.forEach(([y, R, t, a, b]) => lensG.add(ctx.lathe(lensProfile(y, R, t, a, b), glassM, { capMat: glassCap })));
    const hood = ctx.lathe([[.5, 1.08], [.95, 1.08], [.95, 1.2], [.55, 1.2], [.5, 1.08]], M.steel({ color: '#9aa1aa' }), { capMat: M.section() }); lensG.add(hood);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .06, 48, 1, false, 0, Math.PI * 1.5), new THREE.MeshPhysicalMaterial({ color: '#7fc8ff', transmission: .6, transparent: true, opacity: .7, roughness: .05, ior: 1.44 })); water.position.y = 1.05; water.userData.noShadow = true; lensG.add(water);
    // ===== reticle stage + reticle =====
    const rs = new THREE.Group(); rs.position.set(LX, 5.62, 0); add(rs);
    const rsFrame = new THREE.Group(); rs.add(rsFrame);
    for (const [w, d, x, z] of [[2.6, .45, 0, -.98], [2.6, .45, 0, .98], [.45, 1.5, -1.08, 0], [.45, 1.5, 1.08, 0]]) { const b = ctx.box(w, .16, d, M.ceramic({ color: '#d6d8db' }), { cut: false }); b.position.set(x, 0, z); rsFrame.add(b); }
    const retTex = canvasTex(256, 256, (g) => { g.fillStyle = '#2a2c30'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(220,240,255,.85)'; for (let x = 30; x < 226; x += 22) g.fillRect(x, 30, 9, 196); g.fillStyle = '#2a2c30'; g.fillRect(30, 120, 196, 14); });
    const reticle = ctx.box(1.7, .06, 1.5, M.quartz({ color: '#ffffff', map: retTex, transmission: .3 }), { cut: false }); reticle.position.y = .06; rs.add(reticle);
    const rail = ctx.box(5.2, .12, .25, M.steelDark(), { cut: false }); rail.position.set(LX, 5.45, -1.25); add(rail);
    const rail2 = rail.clone(); rail2.position.z = 1.25; add(rail2);
    // ===== illuminator (cross-section box) =====
    const ill = new THREE.Group(); ill.position.set(LX, 6.75, -.2); add(ill);
    ill.add(shell(ctx, 2.2, 1.0, 1.9, .06, M.plastic('#e8ebee', { metalness: .2 })));
    for (const [x, r] of [[-.6, .32], [.0, .36], [.55, .3]]) { const l = ctx.cyl(r, .07, glassM, { cut: false }); l.rotation.z = Math.PI / 2; l.position.set(x, .05, -.4); ill.add(l); }
    const fly = new THREE.Group(); fly.position.set(-.25, .05, -.4); ill.add(fly);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = ctx.cyl(.045, .1, glassM, { cut: false, seg: 12 }); c.rotation.z = Math.PI / 2; c.position.set(0, i * .1, j * .1); fly.add(c); }
    const slitB = ctx.box(.8, .06, .5, M.steelDark(), { cut: false }); slitB.position.set(0, -.47, .2); ill.add(slitB);
    // ===== light source (ArF excimer laser) + beam delivery tube =====
    const laser = ctx.box(3.4, 1.4, 1.3, M.plastic('#e5e8ec', { metalness: .2 }), { cut: false, r: .08 }); laser.position.set(-5.0, .7, -3.4); add(laser);
    const lScr = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .45), new THREE.MeshBasicMaterial({ map: textTex(['ArF 193 nm'], { font: 'bold 40px Pretendard, sans-serif', fg: '#c9a8ff', bg: '#120a1e' }), toneMapped: false })); lScr.position.set(.7, .25, .655); laser.add(lScr);
    const warn = ctx.box(.5, .25, .02, M.plastic('#f2c200'), { cut: false }); warn.position.set(-.9, .25, .655); laser.add(warn);
    const bdu = ctx.tube([[-3.3, .9, -3.4], [-2.6, .9, -3.4], [-2.6, 7.0, -3.4], [LX - .9, 7.0, -3.4], [LX - .9, 7.0, -1.1]], .16, M.steel({ color: '#d5d9de' }), .4); add(bdu);
    // ===== alignment · level sensors (above the measurement stage) =====
    const sens = new THREE.Group(); sens.position.set(-3.2, 2.6, 0); add(sens);
    const al = ctx.box(.7, .9, .7, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .05 }); sens.add(al);
    const alTip = ctx.cyl(.12, .3, M.steel(), { cut: false }); alTip.position.y = -.6; sens.add(alTip);
    const lvlP = ctx.box(.45, .35, .45, M.plastic('#3d5a80', { metalness: .3 }), { cut: false, r: .04 }); lvlP.position.set(-1.0, -.6, 0); lvlP.rotation.z = -.7; sens.add(lvlP);
    const lvlD = lvlP.clone(); lvlD.position.x = 1.0; lvlD.rotation.z = .7; sens.add(lvlD);
    const beamR = glowM('#ff3b3b', 0), alBeam = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.25, 8), beamR); alBeam.position.y = -1.25; sens.add(alBeam);
    const lvlM = glowM('#ffb02e', 0);
    const lvlBeams = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1.6, 6), lvlM); m.position.set(s * .5, -1.2, 0); m.rotation.z = s * .78; sens.add(m); return m; });
    const mBridge = ctx.box(.3, 2.6, .3, M.steelDark(), { cut: false }); mBridge.position.set(-3.2, 2.6, -1.8); add(mBridge);
    const mArm = ctx.box(.3, .3, 1.8, M.steelDark(), { cut: false }); mArm.position.set(-3.2, 3.05, -.9); add(mArm);
    // ===== light path (purple) =====
    const UV = '#8a5cff';
    const bLaser = new THREE.Mesh(new THREE.BoxGeometry(.9, .07, .07), glowM(UV, 0)); bLaser.position.set(-3.0, .9, -3.4); add(bLaser);
    const bSlit = new THREE.Mesh(new THREE.BoxGeometry(.18, .55, 1.3), glowM(UV, 0)); bSlit.position.set(LX, 5.98, 0); add(bSlit);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(.9, .14, 3.95, 48, 1, true, 0, Math.PI * 1.5), glowM(UV, 0)); cone.position.set(LX, 3.2, 0); add(cone);
    const spot = new THREE.Mesh(new THREE.PlaneGeometry(.06, FW).rotateX(-Math.PI / 2), glowM('#c9a8ff', 0)); spot.position.set(LX, 1.025, 0); add(spot);
    [bLaser, bSlit, cone, spot].forEach((m) => { m.userData.noShadow = true; });
    const uvL = new THREE.PointLight('#9a6cff', 0, 3, 1.6); uvL.position.set(LX, 1.4, .4); add(uvL);

    explode(ill, [0, 1.5, 0]); explode(rs, [0, .9, 0]); explode(lensG, [0, .45, 0]); explode(sens, [0, .8, 0]);

    // ===== PR cross-section zoom =====
    const Z = add(new THREE.Group()); Z.position.set(7.6, 2.9, .4); Z.scale.setScalar(.45);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 11.6, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 1.5; Z.add(frame);
    const zSi = ctx.box(10.4, 2.0, 7.4, M.siBulk(), { cut: false }); zSi.position.y = -3.2; Z.add(zSi);
    const zFilm = ctx.box(10.4, .9, 7.4, M.film('#8e9fd6'), { cut: false }); zFilm.position.y = -1.75; Z.add(zFilm);
    const zBarc = ctx.box(10.4, .3, 7.4, M.plastic('#3b2b2b', { roughness: .4 }), { cut: false }); zBarc.position.y = -1.15; Z.add(zBarc);
    const y0 = -1.0, PRh = 1.8;
    const exp = [[-3.6, -2.0], [-.8, .8], [2.0, 3.6]], unexp = [[-5.2, -3.6], [-2.0, -.8], [.8, 2.0], [3.6, 5.2]];
    const prU = M.plastic('#d79a3c', { roughness: .35, transparent: true, opacity: .9 }), prE = M.plastic('#d79a3c', { roughness: .35, transparent: true, opacity: .9 });
    const blk = ([a, b], m) => { const o = ctx.box(b - a, PRh, 7.4, m, { cut: false }); o.position.set((a + b) / 2, y0 + PRh / 2, 0); Z.add(o); return o; };
    const uBlocks = unexp.map((r) => blk(r, prU)), eBlocks = exp.map((r) => blk(r, prE));
    // photoacid generator (PAG) -> H⁺, protecting group
    const pagM = new THREE.MeshPhysicalMaterial({ color: '#5c6670', roughness: .3, clearcoat: .6 }), hM = glowM('#7dff6a', 1), protM = new THREE.MeshPhysicalMaterial({ color: '#3a6ff0', roughness: .3, clearcoat: .6 });
    const pags = [], prots = [];
    for (let i = 0; i < 46; i++) {
      const x = -5 + rnd(i) * 10, y = y0 + .2 + rnd(i + 1) * (PRh - .4), z = -3.4 + rnd(i + 2) * 6.8, inE = exp.findIndex(([a, b]) => x > a - .15 && x < b + .15);
      const p = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), pagM); p.position.set(x, y, z); p.userData = { e: inE, b: p.position.clone(), r: rnd(i + 3) }; Z.add(p); pags.push(p);
      const q = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), protM); q.position.set(-5 + rnd(i + 9) * 10, y0 + .15 + rnd(i + 10) * (PRh - .3), -3.4 + rnd(i + 11) * 6.8); q.userData = { e: exp.findIndex(([a, b]) => q.position.x > a - .25 && q.position.x < b + .25), r: rnd(i + 12) }; Z.add(q); prots.push(q);
    }
    const acids = pags.map((p) => { const h = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), hM); h.userData.noShadow = true; h.visible = false; Z.add(h); return h; });
    // light that passed the mask (aerial image) · developer
    const rays = exp.map(([a, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, 6, 7.2), glowM(UV, 0)); m.position.set((a + b) / 2, y0 + PRh + 3, 0); m.userData.noShadow = true; Z.add(m); return m; });
    const dev = ctx.box(10.4, 2.4, 7.4, M.film('#9fd8ff', { transparent: true, opacity: 0 }), { cut: false }); dev.position.y = y0 + 1.2; dev.userData.noShadow = true; Z.add(dev);
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.14, .02, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.6, .02, .55); ES.wafer.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.3, 3.8), V(-5.3, 7.3, 3.8)];

    // ===== labels =====
    label(laser, 'Light source: ArF excimer laser', '193 nm', { at: [-1.2, .7, 0], sub: '(EUV uses Sn plasma 13.5 nm)', dir: [-1, -.4] });
    label(bdu, 'Beam delivery', 'Beam delivery', { at: [-2.6, 5.0, -3.4], dir: [-1, -.2], steps: [0, 1] });
    label(ill, 'Illuminator', 'Illuminator', { at: [-.9, .2, 0], sub: 'homogenizing · illumination shape · slit', dir: [-1, -.4] });
    label(reticle, 'Reticle (mask)', 'Reticle · 4× size', { at: [.6, .04, .6], sub: 'quartz + Cr pattern', dir: [1, -.5] });
    label(rsFrame, 'Reticle stage', 'Scan →', { at: [1.1, .08, .9], dir: [1, .1], steps: [0, 1] });
    label(barrel, 'Projection lens 4:1 reduction', 'Projection lens', { at: [-1.12, 3.6, 0], sub: 'dozens of lens elements · NA sets the resolution', dir: [-1, 0] });
    label(hood, 'Immersion hood + water', 'Immersion (n≈1.44)', { at: [-.7, 1.1, .3], sub: 'NA > 1 possible', dir: [-1, .5] });
    label(ES.tbl, 'Wafer stage (exposure)', 'Exposure stage', { at: [1.2, .1, 1.4], dir: [1, .6] });
    label(ES.wafer, 'Si wafer 300 mm', 'PR coating · shot (field) grid', { at: [-.9, .02, .6], dir: [-.2, 1], dist: 70 });
    label(MS.tbl, 'Measurement stage', 'Measure (dual stage)', { at: [-1.3, .1, 1.3], dir: [-1, .6] });
    label(al, 'Alignment sensor', 'Alignment', { at: [-.3, .3, .3], sub: 'previous-layer mark -> overlay', dir: [-1, -.5] });
    label(lvlD, 'Level sensor', 'Level (focus height)', { dir: [1, -.6], steps: [0] });
    label(base, 'Granite base', 'Granite', { at: [-3.6, .3, 2.2], dir: [-1, .5], steps: [0] });
    label(zSi, 'Si substrate (p-type, (100))', 'Bulk Si', { at: [5.2, -.3, 3.7], dir: [1, .3] });
    label(zFilm, 'film to be patterned', 'Target film', { at: [5.2, 0, 3.7], dir: [1, .2] });
    label(zBarc, 'BARC', 'anti-reflective coating', { at: [5.2, 0, 3.7], dir: [1, -.1] });
    label(uBlocks[3], 'positive PR (chemically amplified)', 'CAR', { at: [.8, .6, 3.7], dir: [1, -.4], steps: [0, 1, 2, 3] });
    label(rays[1], 'light that passed the mask', 'Aerial image', { at: [.8, 2, 3.6], dir: [1, -.4], steps: [1, 2] });
    label(pags[5], 'PAG (photoacid generator)', 'Photoacid generator', { steps: [1, 2], dir: [-1, -.3] });
    label(acids.find((_, i) => pags[i].userData.e === 1) ?? acids[0], 'H⁺ acid', 'only where light hit', { steps: [2, 3], dir: [1, -.7] });
    label(prots[7], 'protecting group', 'acid removes it -> becomes soluble', { steps: [3], dir: [-1, -.4] });
    label(dev, 'TMAH developer', 'only exposed areas dissolve', { at: [5.15, .6, 3.65], steps: [4], dir: [1, -.4] });
    label(uBlocks[2], 'remaining PR pattern', '-> etch mask', { at: [0, .9, 3.7], steps: [4], dir: [1, -.8] });

    const iv = { pos: [10.4, 6.4, 13.5], target: [7.4, 3.2, 0] };
    const steps = [
      { name: 'Alignment · leveling', dur: 7, text: 'On the measurement stage the alignment sensor reads the previous layer\'s alignment marks to correct position, rotation and magnification, and the level sensor measures surface height to set focus. Meanwhile the other stage exposes (dual stage).' },
      { name: 'Step-and-scan exposure', dur: 10, text: 'Under slit-shaped light the reticle and wafer move in opposite directions at a 4:1 speed ratio to expose one shot, then move to the next shot. Water (n≈1.44) between lens and wafer makes the NA larger than 1 (R = k₁·λ/NA).' },
      { name: 'Photoacid generation', dur: 7, text: 'Only where light hits does the photoacid generator (PAG) decompose to produce acid (H⁺). Up to this step there is no visible change, only a latent image.', view: iv },
      { name: 'PEB deprotection', dur: 7, text: 'In the post-exposure bake (PEB) the acid diffuses and removes the polymer\'s protecting groups in a chain (catalytic reaction — chemical amplification). The exposed region becomes soluble in alkaline developer.', view: iv },
      { name: 'Development (TMAH)', dur: 7, text: 'Aqueous TMAH dissolves only the exposed regions of the positive PR, revealing the pattern. CD and overlay are measured and the wafer goes on to etch. In EUV every material absorbs 13.5 nm, so Mo/Si multilayer mirrors, a reflective mask and a vacuum path are used instead of lenses.', view: iv },
    ];
    let lastN = -1;

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const expo = step === 1 ? sm(0, .06, k) * (1 - sm(.96, 1, k)) : 0;
        // exposure stage: scan per shot (wafer −, reticle +, 4:1)
        const u = step === 1 ? Math.min(.9999, Math.max(0, (k - .04) / .92)) : step > 1 ? .9999 : 0;
        const fi = Math.floor(u * fields.length), s = u * fields.length - fi, f = fields[fi], dir = (fi & 1) ? -1 : 1;
        const scanS = step === 1 ? (s - .5) : 0;
        ES.g.position.set(LX - f[0] - scanS * FL * dir, 0, -f[1]);
        if (step !== 1) ES.g.position.set(LX, 0, 0);
        rs.position.x = LX + scanS * FL * 4 * dir;
        const n = step === 1 ? fi : step > 1 ? fields.length : 0;
        if (n !== lastN) { lastN = n; drawWafer(ES.ctx2, n); ES.tex.needsUpdate = true; }
        bLaser.material.opacity = .9 * expo; bSlit.material.opacity = .45 * expo; cone.material.opacity = .16 * expo; spot.material.opacity = expo; uvL.intensity = 3 * expo;
        bLaser.position.x = -3.0 + ((time * 3) % 1 - .5) * .1;
        // measurement stage: finds alignment marks and moves a little
        const al0 = step === 0 ? 1 : .4;
        MS.g.position.set(-3.2 + Math.sin(time * .9) * .5 * al0, 0, Math.cos(time * .7) * .4 * al0);
        beamR.opacity = .85 * (step <= 1 ? 1 : .3); lvlM.opacity = .8 * (step === 0 ? 1 : .25);
        // ---- PR cross-section ----
        const p2 = ph(2), p3 = ph(3), p4 = ph(4);
        rays.forEach((r) => { r.material.opacity = .22 * (step === 1 ? sm(.1, .3, k) : step === 2 ? 1 - sm(.6, 1, k) : 0); });
        pags.forEach((p, i) => { const e = p.userData.e >= 0, conv = e && p2 > .1 + p.userData.r * .6; p.visible = !conv && !(e && p4 > .5); });
        acids.forEach((h, i) => {
          const p = pags[i], e = p.userData.e;
          const conv = e >= 0 && p2 > .1 + p.userData.r * .6;
          h.visible = conv && p4 < .4;
          if (!h.visible) return;
          const [a, b] = exp[e], walk = sm(0, 1, p3) * .9;
          h.position.copy(p.userData.b).add(V(Math.sin(time * 1.3 + i) * .15 + (rnd(i + 70) - .5) * walk, Math.cos(time + i) * .1, (rnd(i + 71) - .5) * walk * 2));
          h.position.x = Math.min(b + .25, Math.max(a - .25, h.position.x));
          h.scale.setScalar(1 + .25 * Math.sin(time * 6 + i));
        });
        prots.forEach((q) => { q.visible = !(q.userData.e >= 0 && p3 > .15 + q.userData.r * .7) && !(q.userData.e >= 0 && p4 > .3); });
        prE.color.set(p3 > .6 ? '#e9c27a' : '#d79a3c');
        const dis = sm(.25, .9, p4);
        eBlocks.forEach((b) => { const h = Math.max(.001, PRh * (1 - dis)); b.scale.y = h / PRh; b.position.y = y0 + h / 2; b.visible = dis < .99; });
        dev.material.opacity = .35 * Math.sin(Math.PI * Math.min(1, p4 * 1.05));
        const a = loupe.getWorldPosition(V(0, 0, 0)), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
