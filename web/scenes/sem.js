// SEM (scanning electron microscope) column · chamber cross-section + interaction volume zoom + raster-scan image
// The named exports (helpers) lower in this file are shared by tem.js, fib.js and inline-metrology.js.
import { THREE, M } from '../core.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const Y = V(0, 1, 0);

// ---------- shared helpers ----------
export const beamMat = (color = '#8fd3ff', opacity = .4, add = true) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
export function beamLathe(prof, mat) { // prof: top -> bottom [r,y] (beam outline)
  const m = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40), mat);
  m.userData.noShadow = true; return m;
}
// cone/cylinder between two points (beam · laser · wire). set(a,b) refits it
export function rod(r1, r2, mat) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), mat); m.userData.noShadow = true;
  m.userData.set = (a, b) => {
    const d = b.clone().sub(a), L = d.length() || 1e-4;
    m.geometry.dispose(); m.geometry = new THREE.CylinderGeometry(r1, r2, L, 20, 1, true);
    m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(-1 / L));
    return m;
  };
  return m;
}
// wound copper wire cross-section pattern (for coil section caps)
let _coil;
export function coilMat() {
  if (!_coil) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#5a2e14'; g.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const gr = g.createRadialGradient(16 + x * 32 - 5, 16 + y * 32 - 5, 2, 16 + x * 32, 16 + y * 32, 15);
      gr.addColorStop(0, '#f3b48a'); gr.addColorStop(.6, '#c8784a'); gr.addColorStop(1, '#7a3d1c');
      g.fillStyle = gr; g.beginPath(); g.arc(16 + x * 32, 16 + y * 32, 14.5, 0, 7); g.fill();
    }
    _coil = new THREE.CanvasTexture(c); _coil.wrapS = _coil.wrapT = THREE.RepeatWrapping; _coil.repeat.set(26, 26); _coil.colorSpace = THREE.SRGBColorSpace;
  }
  return M.cu({ map: _coil, roughness: .4, metalness: .6 });
}
export const ironSect = () => M.section({ color: '#9aa0a8', roughness: .7 });
// magnetic lens: iron yoke (C-shaped section, pole-piece gap toward the axis) + copper coil. y0 centre, R outer radius, h height, rb axis hole, g pole-piece gap
export function magLens(ctx, y0, R, h, o = {}) {
  const rb = o.rb ?? .07, g = o.gap ?? .1, t = o.t ?? .09, top = y0 + h / 2, bot = y0 - h / 2;
  const grp = new THREE.Group();
  const yoke = ctx.lathe([[rb, y0 + g / 2], [rb, top], [R, top], [R, bot], [rb, bot], [rb, y0 - g / 2], [rb + t, y0 - g / 2], [rb + t, bot + t], [R - t, bot + t], [R - t, top - t], [rb + t, top - t], [rb + t, y0 + g / 2], [rb, y0 + g / 2]],
    M.steelDark({ color: o.color ?? '#7f868f' }), { capMat: ironSect() });
  const ci = rb + t + .03, co = R - t - .03, cb = bot + t + .03, ct = top - t - .03;
  const coil = ctx.lathe([[ci, cb], [co, cb], [co, ct], [ci, ct], [ci, cb]], M.cu(), { capMat: coilMat() });
  grp.add(yoke, coil); grp.userData.yoke = yoke; return grp;
}
export function ring(ctx, y, rIn, rOut, h, mat, cap) { return ctx.lathe([[rIn, y], [rOut, y], [rOut, y + h], [rIn, y + h], [rIn, y]], mat, { capMat: cap ?? M.section() }); }
// canvas screen (monitor · graph). Draw with draw(g, W, H) then tex.needsUpdate
export function screen(w, h, px = 512) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const grp = new THREE.Group();
  const bez = new THREE.Mesh(new THREE.BoxGeometry(w + .16, h + .16, .1), M.plastic('#23272e', { roughness: .5 })); bez.position.z = -.06;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.userData.noShadow = true; grp.add(bez, scr);
  return { grp, c, g: c.getContext('2d'), tex, scr };
}
// semi-transparent zoom frame + magnifier leader line (same method as the ALD sample)
export function insetFrame(ctx, Z, size, center) {
  const f = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...size)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .5 }));
  f.position.set(...center); Z.add(f); return f;
}
export function loupeLines(ctx, parent, at, Z, corners) {
  const lp = new THREE.Mesh(new THREE.TorusGeometry(.13, .016, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' }));
  lp.position.set(...at); lp.userData.noShadow = true; parent.add(lp);
  const lg = new THREE.BufferGeometry().setFromPoints(corners.map(() => [V(), V()]).flat());
  const ln = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .12, gapSize: .08 })); ctx.add(ln);
  const a = V(), w = V();
  return {
    lp, update() {
      lp.getWorldPosition(a); const pos = lg.attributes.position;
      corners.forEach((c, i) => { Z.localToWorld(w.copy(V(...c))); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
      pos.needsUpdate = true; ln.computeLineDistances();
    },
  };
}
// specimen chamber (hollow box): 6 plates. The front plate is cut by the section plane so the inside is visible
export function chamber(ctx, x0, x1, y0, y1, d, t, mat, holes = []) {
  const g = new THREE.Group(), w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
  const P = (sx, sy, sz, px, py, pz) => { const b = ctx.box(sx, sy, sz, mat.clone()); b.position.set(px, py, pz); g.add(b); return b; };
  P(w, t, d, cx, y0 + t / 2, 0); P(w, h, t, cx, y0 + h / 2, -d / 2 + t / 2); P(w, h, t, cx, y0 + h / 2, d / 2 - t / 2);
  P(t, h, d, x0 + t / 2, y0 + h / 2, 0); P(t, h, d, x1 - t / 2, y0 + h / 2, 0);
  // ceiling: leaves the column hole positions (holes: [x, half-width]) empty
  let xs = [x0, ...holes.flatMap(([hx, hw]) => [hx - hw, hx + hw]), x1];
  for (let i = 0; i < xs.length; i += 2) if (xs[i + 1] - xs[i] > .01) P(xs[i + 1] - xs[i], t, d, (xs[i] + xs[i + 1]) / 2, y1 - t / 2, 0);
  for (const [hx, hw] of holes) { P(hw * 2, t, d / 2 - hw, hx, y1 - t / 2, -d / 4 - hw / 2); P(hw * 2, t, d / 2 - hw, hx, y1 - t / 2, d / 4 + hw / 2); }
  return g;
}
// bundle of small particles
export function swarm(n, r, color, emissive) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1.4, roughness: .4 }), n);
  m.userData.noShadow = true; m.frustumCulled = false; const mx = new THREE.Matrix4();
  m.userData.put = (i, p, s = 1) => { mx.makeScale(s, s, s).setPosition(p); m.setMatrixAt(i, mx); };
  return m;
}
// a point on a quadratic Bézier
export const qb = (a, c, b, t) => V((1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y, (1 - t) ** 2 * a.z + 2 * (1 - t) * t * c.z + t * t * b.z);

// teardrop (interaction volume) outline: depth D, max width W
function drop(D, W, n = 40) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, r = W / 2 * Math.pow(Math.sin(Math.PI * Math.pow(t, .72)), .9) + .02 * (1 - t); pts.push([r, -D * t]); }
  const s = new THREE.Shape(); s.moveTo(0, 0);
  pts.forEach(([r, y]) => s.lineTo(r, y)); [...pts].reverse().forEach(([r, y]) => s.lineTo(-r, y));
  return s;
}

export default {
  title: 'SEM scanning electron microscope — column cross-section and how the image is formed',
  spec: 'Sample: Si wafer piece (coupon ~1 cm) + SiO₂ line pattern · zoom drawings on a different scale (interaction depth in Si at 5 kV ≈ 0.5 μm, SE escape depth a few nm)',
  view: { pos: [1.2, 6.2, 19.5], target: [.4, 3.55, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const CX = -3.3;
    const C = add(new THREE.Group()); C.position.x = CX;

    // ===== electron gun (FEG) =====
    const gunG = new THREE.Group(); C.add(gunG);
    gunG.add(ctx.lathe([[.1, 5.85], [.56, 5.85], [.56, 6.95], [.42, 7.18], [.1, 7.18], [.1, 7.08], [.46, 7.08], [.48, 6.95], [.48, 5.93], [.1, 5.93], [.1, 5.85]], M.steel(), { capMat: M.section() }));
    const ins = ctx.lathe([[.025, 6.7], [.13, 6.7], [.1, 7.08], [.025, 7.08], [.025, 6.7]], M.ceramic(), { capMat: M.ceramic() }); gunG.add(ins); // ceramic insulator
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.012, .16, 16), M.steel({ color: '#d8d8d8' })); tip.rotation.x = Math.PI; tip.position.y = 6.6; gunG.add(tip);
    const supp = ring(ctx, 6.6, .03, .1, .06, M.steel({ color: '#cfd3d8' })); gunG.add(supp);
    const extr = ring(ctx, 6.42, .02, .3, .03, M.steel({ color: '#cfd3d8' })); gunG.add(extr);
    const anode = ring(ctx, 6.05, .03, .38, .07, M.steel({ color: '#bfc5cc' })); gunG.add(anode);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(.03, 16, 12), new THREE.MeshBasicMaterial({ color: '#cfeaff', toneMapped: false })); glow.position.y = 6.52; glow.userData.noShadow = true; gunG.add(glow);
    const ipump = ctx.box(.55, .6, .5, M.steelDark(), { cut: false, r: .05 }); ipump.position.set(.85, 6.5, -.2); gunG.add(ipump);
    for (let i = 0; i < 6; i++) { const f = ctx.box(.02, .5, .52, M.steel(), { cut: false }); f.position.set(.62 + i * .09, 6.5, -.2); gunG.add(f); }
    gunG.add(ctx.tube([[.5, 6.5, -.2], [.56, 6.5, -.2]], .12, M.steel()));
    const hv = ctx.tube([[0, 7.18, 0], [0, 7.5, 0], [-.9, 7.5, 0]], .07, M.plastic('#2b2f36')); gunG.add(hv);

    // ===== column =====
    const colG = new THREE.Group(); C.add(colG);
    const sp1 = ctx.lathe([[.42, 5.0], [.5, 5.0], [.5, 5.85], [.42, 5.85], [.42, 5.0]], M.steel(), { capMat: M.section() }); colG.add(sp1);
    const cl = magLens(ctx, 4.65, .66, .7); colG.add(cl);
    const sp2 = ctx.lathe([[.4, 3.3], [.47, 3.3], [.47, 4.3], [.4, 4.3], [.4, 3.3]], M.steel(), { capMat: M.section() }); colG.add(sp2);
    // aperture (Mo strip) + outer knob
    const apG = new THREE.Group(); colG.add(apG);
    apG.add(ring(ctx, 4.08, .012, .33, .02, M.steel({ color: '#d6d2c8' })));
    const apRod = ctx.cyl(.025, 1.1, M.steel(), { cut: false }); apRod.rotation.z = Math.PI / 2; apRod.position.set(.85, 4.09, -.05); apG.add(apRod);
    const apKnob = ctx.cyl(.09, .14, M.plastic('#30353d'), { cut: false }); apKnob.rotation.z = Math.PI / 2; apKnob.position.set(1.42, 4.09, -.05); apG.add(apKnob);
    // scan coils (two pairs of saddle-type copper coils)
    const scG = new THREE.Group(); colG.add(scG);
    const liner = ctx.lathe([[.06, 3.2], [.075, 3.2], [.075, 4.0], [.06, 4.0], [.06, 3.2]], M.steel({ color: '#d0d4da' }), { capMat: M.section() }); scG.add(liner);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const a0 = i * Math.PI / 2 + .18 + Math.PI / 4;
      const s = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .3, 20, 1, true, a0, Math.PI / 2 - .36), M.cu({ side: THREE.DoubleSide }));
      s.position.y = 3.48 + j * .36; if (!(Math.sin(a0 + .6) > 0 && Math.cos(a0 + .6) > 0)) scG.add(s);
    }
    // in-lens SE detector (inside the column above the objective)
    const inlens = ring(ctx, 3.18, .085, .3, .06, M.plastic('#3a6e5a', { roughness: .3 })); colG.add(inlens);
    // objective lens (conical pole piece)
    const olG = new THREE.Group(); colG.add(olG);
    const olY = ctx.lathe([[.07, 1.98], [.07, 3.12], [.84, 3.12], [.84, 2.5], [.2, 1.75], [.09, 1.75], [.09, 1.84], [.2, 1.84], [.74, 2.55], [.74, 3.04], [.16, 3.04], [.16, 1.98], [.07, 1.98]], M.steelDark({ color: '#7f868f' }), { capMat: ironSect() });
    const olC = ctx.lathe([[.24, 2.62], [.68, 2.62], [.68, 3.0], [.24, 3.0], [.24, 2.62]], M.cu(), { capMat: coilMat() });
    olG.add(olY, olC);
    // annular BSE detector (just below the pole piece)
    const bse = ring(ctx, 1.68, .05, .34, .035, M.film('#8c7a48', { metalness: .5 }), M.film('#5a4d2c')); olG.add(bse);

    // ===== chamber =====
    const ch = chamber(ctx, -2.3, 2.3, .3, 2.6, 4.2, .12, M.steel({ color: '#c3c8cf' }), [[0, .62]]); C.add(ch);
    const stG = new THREE.Group(); C.add(stG);
    const st1 = ctx.box(2.0, .14, 1.6, M.steelDark(), { r: .03 }); st1.position.y = .5; stG.add(st1);
    const st2 = ctx.box(1.5, .14, 1.3, M.steel(), { r: .03 }); st2.position.y = .66; stG.add(st2);
    const rot = ctx.cyl(.5, .14, M.steelDark(), { cut: false }); rot.position.y = .82; stG.add(rot);
    const stub = ctx.cyl(.32, .25, M.steel({ color: '#d9dde3' }), { cut: false }); stub.position.y = 1.02; stG.add(stub);
    const coupon = ctx.box(.5, .035, .5, M.si(1.5), { cut: false }); coupon.position.y = 1.165; coupon.rotation.y = .2; stG.add(coupon);
    const drive = ctx.tube([[1.0, .5, -.5], [2.6, .5, -.5]], .05, M.steel()); stG.add(drive);
    // ETD (Everhart–Thornley): Faraday cage -> scintillator -> light guide -> PMT (outside the wall)
    const etd = new THREE.Group(); etd.position.set(1.15, 1.55, -.35); C.add(etd);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .18, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#c9cdd3', wireframe: true }));
    cage.rotation.z = Math.PI / 2; cage.position.x = -.08; cage.userData.noShadow = true; etd.add(cage);
    const scint = ctx.cyl(.1, .03, M.film('#d7f0a6', { emissive: '#3c5a12' }), { cut: false }); scint.rotation.z = Math.PI / 2; scint.position.x = .03; etd.add(scint);
    const lgd = ctx.cyl(.08, 1.1, M.quartz(), { cut: false }); lgd.rotation.z = Math.PI / 2; lgd.position.x = .6; etd.add(lgd);
    const pmt = ctx.cyl(.15, .55, M.plastic('#1f2329'), { cut: false }); pmt.rotation.z = Math.PI / 2; pmt.position.x = 1.4; etd.add(pmt);
    etd.rotation.z = -.35;
    // EDS detector (rear left, oblique)
    const eds = new THREE.Group(); eds.position.set(-1.1, 1.75, -.55); C.add(eds);
    const edsT = ctx.cyl(.1, 1.6, M.steel(), { cut: false }); edsT.position.y = .8; eds.add(edsT);
    const edsH = ctx.cyl(.16, .5, M.steelDark(), { cut: false }); edsH.position.y = 1.7; eds.add(edsH);
    eds.rotation.set(-.25, 0, .95);
    // turbo pump (left of the specimen chamber)
    const tp = new THREE.Group(); tp.position.set(-2.75, 1.2, -.6); C.add(tp);
    const tpB = ctx.cyl(.32, .7, M.steel(), { cut: false }); tpB.rotation.z = Math.PI / 2; tp.add(tpB);
    const tpF = ctx.cyl(.42, .08, M.steelDark(), { cut: false }); tpF.rotation.z = Math.PI / 2; tpF.position.x = .37; tp.add(tpF);
    const legs = ctx.box(4.9, .3, 4.0, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .05 }); legs.position.y = .15; C.add(legs);

    explode(gunG, [0, 1.3, 0]); explode(colG, [0, .7, 0]); explode(olG, [0, .25, 0]); explode(stG, [0, -.1, 1.4]);

    // ===== beam =====
    const bm = beamMat();
    const beamA = beamLathe([[.002, 6.52], [.03, 6.42], [.05, 6.08]], bm); C.add(beamA);
    const beamB = beamLathe([[.05, 6.06], [.075, 5.0], [.06, 4.62], [.004, 4.3], [.03, 4.1], [.012, 4.07], [.03, 3.45], [.05, 3.0], [.035, 2.4], [.016, 1.98]], bm); C.add(beamB);
    const beamC = rod(.016, .0015, bm); C.add(beamC);
    const spot = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), new THREE.MeshBasicMaterial({ color: '#e8f6ff', toneMapped: false })); spot.userData.noShadow = true; C.add(spot);
    const SE = swarm(36, .018, '#7dff9a', '#2fbf55'), BS = swarm(14, .02, '#ffb347', '#c46a10'), XR = swarm(8, .016, '#c99bff', '#7b3fd6');
    C.add(SE, BS, XR);

    // ===== zoom: interaction volume =====
    const Z = add(new THREE.Group()); Z.position.set(3.55, 2.35, 0);
    const D = 2.0, Wd = 1.9, FZ = .61;
    const blk = ctx.box(5.4, 2.6, 1.2, M.siBulk(), { cut: false }); blk.position.y = -1.3; Z.add(blk);
    const ridges = [-2.2, -1.0, 1.0, 2.2].map((x) => { const r = ctx.box(.55, .26, 1.2, M.film('#b9a6d9', { transparent: true, opacity: .9 }), { cut: false }); r.position.set(x, .13, 0); Z.add(r); return r; });
    insetFrame(ctx, Z, [5.6, 5.4, 1.4], [0, .9, 0]);
    const probe = new THREE.Group(); Z.add(probe);
    const mk = (s, col, op, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.position.z = z; m.userData.noShadow = true; probe.add(m); return m; };
    const zX = mk(drop(D, Wd), '#9b6bff', .42, FZ + .002), zB = mk(drop(D * .42, Wd * .62), '#ff9a3c', .55, FZ + .004);
    const seS = new THREE.Shape(); seS.moveTo(-.26, 0); seS.lineTo(.26, 0); seS.lineTo(.26, -.05); seS.lineTo(-.26, -.05);
    const zS = mk(seS, '#58ff8a', .95, FZ + .006);
    // electron trajectories (random scattering, fixed seed)
    const paths = [];
    for (let p = 0; p < 34; p++) {
      let x = 0, y = 0, a = -Math.PI / 2; const pts = [V(0, 0, 0)];
      for (let s = 0; s < 34; s++) {
        a += (rnd(p * 97 + s * 13) - .5) * 1.5 + (rnd(p * 31 + s) - .5) * .5; const L = .07 + rnd(p * 7 + s * 3) * .05;
        x += Math.cos(a) * L; y += Math.sin(a) * L; if (y > 0) { pts.push(V(x, 0, 0)); break; } pts.push(V(x, y, 0));
      }
      paths.push(pts);
    }
    const md = Math.max(...paths.flat().map((p) => -p.y)), sc = D * .9 / md;
    const trajM = new THREE.LineBasicMaterial({ color: '#fff1a8', transparent: true, opacity: .8, toneMapped: false });
    const trajs = paths.map((pts) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => V(p.x * sc * 1.05, p.y * sc, FZ + .008))), trajM); l.userData.n = pts.length; probe.add(l); return l; });
    const ibeam = beamLathe([[.22, 2.4], [.0, 0]], beamMat('#8fd3ff', .5)); probe.add(ibeam);
    const iSE = swarm(18, .045, '#7dff9a', '#2fbf55'), iBS = swarm(8, .05, '#ffb347', '#c46a10'), iXR = swarm(6, .04, '#c99bff', '#7b3fd6'); probe.add(iSE, iBS, iXR);
    const loupe = loupeLines(ctx, coupon, [0, .03, 0], Z, [[-2.8, -2.6, .7], [-2.8, 3.6, .7]]);
    loupe.lp.rotation.x = -Math.PI / 2;

    // ===== monitor (raster image) =====
    const mon = screen(3.0, 1.9, 384); mon.grp.position.set(3.55, 5.55, -.3); add(mon.grp);
    const src = document.createElement('canvas'); src.width = mon.c.width; src.height = mon.c.height;
    { // raw SE image (line pattern, bright edges = edge effect)
      const g = src.getContext('2d'), W = src.width, H = src.height;
      const img = g.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = (x / W * 5.4 - 2.7), wob = Math.sin(y * .09) * .015 + Math.sin(y * .31) * .006;
        let v = 70; for (const cx of [-2.2, -1.0, 1.0, 2.2]) { const dd = Math.abs(u - cx - wob); if (dd < .275) v = 105 + 120 * Math.exp(-(((.275 - dd) / .045) ** 2)); }
        v += (rnd(x * 1.3 + y * 911) - .5) * 46; const i = (y * W + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, v)); img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, H - 22, W, 22); g.fillStyle = '#e8eef5'; g.font = '13px sans-serif'; g.fillText('SE   5 kV   raster scan', 8, H - 7);
    }
    let lastRow = -1;
    const drawMon = (rows) => {
      if (rows === lastRow) return; lastRow = rows;
      const g = mon.g, W = mon.c.width, H = mon.c.height;
      g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      if (rows > 0) g.drawImage(src, 0, 0, W, rows, 0, 0, W, rows);
      if (rows < H - 22) { g.fillStyle = '#9fe3ff'; g.fillRect(0, rows, W, 2); }
      mon.tex.needsUpdate = true;
    };

    // ===== labels =====
    const S0 = [0, 1, 4], S1 = [1, 3, 4];
    label(tip, 'Electron gun FEG', 'Schottky W tip', { at: [0, .08, 0], sub: 'a strong electric field emits electrons', dir: [-1, -.4], steps: [0, 1] });
    label(anode, 'extraction electrode · anode', 'Extractor / Anode', { at: [-.3, 6.09, 0], sub: '0.5–30 kV acceleration', dir: [-1, .2], steps: [0, 1] });
    label(ipump, 'Ion pump', 'Ion pump', { at: [.2, .2, 0], sub: 'ultra-high vacuum for the gun', dir: [1, -.3], steps: [0, 4] });
    label(cl.userData.yoke, 'Condenser lens', 'CL (Condenser)', { at: [-.6, 4.75, 0], sub: 'iron yoke + copper coil', dir: [-1, 0], steps: S0 });
    label(apG, 'Aperture', 'Aperture', { at: [1.3, 4.09, 0], sub: 'trims the beam edge -> sets the current', dir: [1, -.2], steps: [1] });
    label(scG, 'Scan coils', 'Scan coils', { at: [-.2, 3.66, 0], sub: 'x·y sawtooth, one line at a time', dir: [-1, .1], steps: [1, 4] });
    label(inlens, 'In-lens SE detector', 'In-lens / TLD', { at: [.25, 3.22, 0], dir: [1, .1], steps: [3] });
    label(olY, 'Objective lens', 'OL (Objective)', { at: [-.8, 2.8, 0], sub: 'final focus on the sample', dir: [-1, .1], steps: S1 });
    label(bse, 'BSE detector', 'annular semiconductor', { at: [-.3, 1.7, 0], sub: 'Z (atomic number) contrast', dir: [-1, .5], steps: [3] });
    label(cage, 'ETD (SE)', 'Everhart–Thornley', { at: [0, .13, 0], sub: '+several hundred V grid -> scintillator -> PMT', dir: [1, -.6], steps: [3] });
    label(edsH, 'EDS detector', 'characteristic X-rays -> elements', { dir: [-1, -.4], steps: [3] });
    label(coupon, 'Si wafer piece', 'Coupon ~1 cm', { at: [.25, 0, .25], sub: '+ SiO₂ line pattern', dir: [1, .7], steps: [0, 1, 4] });
    label(st2, 'Sample stage', 'XYZ · tilt', { at: [.75, 0, .6], dir: [1, .6], steps: [0, 4] });
    label(tpB, 'Turbo pump', 'Turbo pump', { dir: [-1, .3], steps: [0, 4] });
    label(blk, 'Si substrate cross-section', 'Bulk Si', { at: [2.4, -.9, .6], dir: [1, .4], steps: [2, 3] });
    label(ridges[3], 'SiO₂ lines', 'Pattern', { at: [0, .13, .6], dir: [1, -.3], steps: [2, 4] });
    label(zX, 'Interaction volume', 'Interaction volume', { at: [.75, -1.15, 0], sub: 'depth in Si at 5 kV ≈ 0.5 μm', dir: [1, .3], steps: [2] });
    label(zB, 'BSE generation depth', 'Backscattered', { at: [-.5, -.5, 0], sub: 'rebound from deep inside -> compositional contrast', dir: [-1, .2], steps: [2, 3] });
    label(zS, 'SE escape depth', 'top few nm of the surface', { at: [-.2, -.02, 0], sub: 'below ~50 eV -> topographic contrast', dir: [-1, -.7], steps: [2, 3] });
    label(zX, 'Characteristic X-ray generation', 'X-ray → EDS', { at: [-.4, -1.55, 0], sub: 'widest and deepest region', dir: [-1, .4], steps: [2, 3] });
    label(mon.scr, 'SE image', 'signal -> pixel brightness', { at: [1.5, .5, 0], sub: 'synchronized with the beam position', dir: [1, -.3], steps: [4] });

    const steps = [
      { name: 'Electron emission · acceleration', dur: 6, text: 'A strong electric field at the W tip of the field-emission gun (FEG) extracts electrons and accelerates them to the anode at 0.5–30 kV. The source is small and bright, so a fine beam can be made.' },
      { name: 'Focusing with lenses', dur: 7, text: 'The magnetic fields made by copper coils in iron yokes (condenser lens -> aperture -> objective lens) shrink the beam and focus it to a spot a few nm across on the sample. The smaller the aperture, the finer the beam and the smaller the current.' },
      { name: 'Interaction volume', dur: 8, view: { pos: [3.7, 3.2, 10.5], target: [3.6, 1.75, 0] }, text: 'Electrons scatter many times inside the sample and form a teardrop-shaped volume. The depth grows with higher accelerating voltage and lighter elements (Si 5 kV ≈ 0.5 μm, Kanaya–Okayama equation).' },
      { name: 'SE · BSE · X-ray detection', dur: 7, view: { pos: [-2.2, 3.4, 9.5], target: [-2.6, 2.0, 0] }, text: 'Low-energy SEs, which escape only from the top few nm of the surface, go to the ETD and in-lens detector (topography); BSEs rebounding from deeper go to the annular detector below the pole piece (heavier elements look brighter); characteristic X-rays go to the EDS.' },
      { name: 'Raster scan -> image', dur: 10, text: 'The scan coils move the beam one line at a time, and the detected signal at each point is painted as screen pixel brightness in the same order. Line edges emit many SEs and look bright (edge effect). Magnification = screen width / scan width.' },
    ];

    const tipW = V(), spotW = V(), olExit = V(0, 1.98, 0);
    return {
      steps,
      update({ step, k, e, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const on = e < .04;
        glow.scale.setScalar(1 + .25 * Math.sin(time * 9));
        beamA.visible = on; beamB.visible = beamC.visible = spot.visible = on && step >= 1;
        bm.opacity = .32 + .08 * Math.sin(time * 5);
        // scan: step 4 is raster, the others near the sample centre
        let sx = 0, sz = 0;
        if (step === 4) { const rows = 14, r = Math.min(rows - 1, Math.floor(k * rows)), u = (k * rows) % 1; sx = (u - .5) * .36; sz = (r / (rows - 1) - .5) * .36; }
        const top = 1.183; spotW.set(sx, top, sz);
        beamC.userData.set(olExit, spotW); spot.position.copy(spotW);
        // detected particles (from step 3)
        const sig = on && step >= 3;
        SE.visible = BS.visible = XR.visible = sig;
        if (sig) {
          const etdP = V(1.07, 1.62, -.35), inl = V(0, 3.1, 0);
          for (let i = 0; i < 36; i++) {
            const u = (time * .45 + rnd(i)) % 1, toIn = i % 4 === 0;
            const a = spotW.clone().add(V((rnd(i + 3) - .5) * .05, 0, (rnd(i + 5) - .5) * .05));
            const p = toIn ? qb(a, V(0, 1.9, 0), inl, u) : qb(a, V(.55, 1.55 + rnd(i + 8) * .3, -.1), etdP, u);
            SE.userData.put(i, p, u < .97 ? 1 : 0);
          }
          for (let i = 0; i < 14; i++) { const u = (time * 1.1 + rnd(i + 50)) % 1, an = rnd(i + 60) * 6.28, d = V(Math.cos(an) * .25, .5, Math.sin(an) * .25); BS.userData.put(i, spotW.clone().addScaledVector(d, u), u < .95 ? 1 : 0); }
          const edsP = V(-.95, 1.82, -.5);
          for (let i = 0; i < 8; i++) { const u = (time * .9 + rnd(i + 80)) % 1; XR.userData.put(i, spotW.clone().lerp(edsP, u), 1); }
          SE.instanceMatrix.needsUpdate = BS.instanceMatrix.needsUpdate = XR.instanceMatrix.needsUpdate = true;
        }
        // zoom: trajectories grow, region appears
        const p2 = step === 2 ? k : step > 2 ? 1 : 0;
        trajs.forEach((l, i) => { const n = l.userData.n, f = sm(i / trajs.length * .5, i / trajs.length * .5 + .45, p2); l.geometry.setDrawRange(0, Math.max(0, Math.round(n * f))); l.visible = step >= 2; });
        zX.material.opacity = .42 * sm(.45, .8, p2); zB.material.opacity = .55 * sm(.55, .85, p2); zS.material.opacity = .95 * sm(.65, .9, p2);
        zX.visible = zB.visible = zS.visible = step >= 2;
        ibeam.visible = true;
        // raster on the zoom side: the beam sweeps left and right and follows
        if (step === 4) { const u = (k * 12) % 1, x = -2.5 + 5 * u; probe.position.x = x; const onR = [-2.2, -1, 1, 2.2].some((c) => Math.abs(x - c) < .275); probe.position.y = onR ? .26 : 0; }
        else { probe.position.set(0, 0, 0); }
        const insSig = step >= 3;
        iSE.visible = iBS.visible = iXR.visible = insSig;
        if (insSig) {
          for (let i = 0; i < 18; i++) { const u = (time * .35 + rnd(i + 200)) % 1, x0 = (rnd(i + 210) - .5) * .5; iSE.userData.put(i, V(x0 + Math.sin(u * 6 + i) * .08 - u * .6, u * 1.6, FZ + .02), 1); }
          for (let i = 0; i < 8; i++) { const u = (time * .8 + rnd(i + 230)) % 1, an = (rnd(i + 240) - .5) * 1.6; iBS.userData.put(i, V(Math.sin(an) * u * 2.2, -.55 + u * 3.2, FZ + .02), u > .17 ? 1 : 0); }
          for (let i = 0; i < 6; i++) { const u = (time * .6 + rnd(i + 260)) % 1; iXR.userData.put(i, V(-.3 + (rnd(i + 270) - .5) * .8 + u * 2.4, -1.2 + u * 3.6, FZ + .02), 1); }
          iSE.instanceMatrix.needsUpdate = iBS.instanceMatrix.needsUpdate = iXR.instanceMatrix.needsUpdate = true;
        }
        // monitor
        const H = mon.c.height - 22;
        drawMon(step < 4 ? H : Math.floor(H * k));
        loupe.update();
      },
    };
  },
};
