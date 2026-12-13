// Shared helpers for surface and composition analysis scenes (xps · aes · sims · eds-wds · xrf · icp · ftir · raman · contact-angle).
// Not a scene (not opened with view.html?scene=surf-kit). It adds things here only, without touching core.js.
import { THREE, M } from '../core.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const v3 = (p) => (p.isVector3 ? p.clone() : V(...p));
const UP = V(0, 1, 0);

// glowing materials (beam · particles · screens): tone mapping off -> colours stay alive even on a bright background
export const glow = (color, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .92, depthWrite: false, toneMapped: false, ...o });

// path: point list -> polyline (default) or smooth curve
export function path(pts, smooth = false) {
  const p = pts.map(v3);
  if (smooth) return new THREE.CatmullRomCurve3(p, false, 'centripetal');
  const c = new THREE.CurvePath(); for (let i = 1; i < p.length; i++) c.add(new THREE.LineCurve3(p[i - 1], p[i])); return c;
}

// cylinder between two points (thickness r0->r1). Used for lens barrels, beam cones, axes and arrow shafts
export function shaft(a, b, r0, r1, mat, seg = 32, open = false) {
  a = v3(a); b = v3(b); const d = b.clone().sub(a), L = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1 ?? r0, r0, L, seg, 1, open), mat);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}

// beam (X-ray · laser · electron): core + faint halo. g.userData.draw(f) draws only the first fraction f from the start
export function beam(pts, color, r = .04, o = {}) {
  const curve = pts.isCurve || pts.getPointAt ? pts : path(pts, o.smooth), n = o.seg ?? 96, g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.TubeGeometry(curve, n, r, 10, false), glow(color, { opacity: o.opacity ?? .95 }));
  const halo = new THREE.Mesh(new THREE.TubeGeometry(curve, n, r * (o.halo ?? 2.8), 12, false), glow(color, { opacity: o.haloOp ?? .16 }));
  g.add(core, halo); g.traverse((m) => { m.userData.noShadow = true; });
  g.userData.curve = curve;
  g.userData.draw = (f) => { for (const [m, rad] of [[core, 10], [halo, 12]]) m.geometry.setDrawRange(0, Math.round(Math.max(0, Math.min(1, f)) * n) * rad * 6); g.visible = f > .002; };
  return g;
}

// cone beam (spreading or converging light · X-ray): thickness r0 at a, r1 at b
export function coneBeam(a, b, r0, r1, color, op = .28) {
  const m = shaft(a, b, r0, r1, glow(color, { opacity: op, side: THREE.DoubleSide }), 40, true); m.userData.noShadow = true; return m;
}

// photon (wave arrow): sine-wave tube from a to b. Oscillation direction nrm (default: the axis closest to screen up)
export function wave(a, b, color, o = {}) {
  a = v3(a); b = v3(b); const d = b.clone().sub(a), L = d.length(), u = d.clone().normalize();
  const nrm = (o.nrm ? v3(o.nrm) : Math.abs(u.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).sub(u.clone().multiplyScalar(u.dot(o.nrm ? v3(o.nrm) : Math.abs(u.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)))).normalize();
  const cyc = o.cycles ?? L / (o.lambda ?? .35), amp = o.amp ?? .09, pts = [], head = o.head ?? .16;
  for (let i = 0; i <= 160; i++) { const s = i / 160, env = Math.min(1, s * 8, (1 - s) * 8); pts.push(a.clone().addScaledVector(u, s * (L - head)).addScaledVector(nrm, Math.sin(s * cyc * Math.PI * 2) * amp * env)); }
  const g = beam(new THREE.CatmullRomCurve3(pts), color, o.r ?? .022, { seg: 240, halo: 2.4 });
  if (head) { const c = new THREE.Mesh(new THREE.ConeGeometry(head * .45, head, 16), glow(color)); c.position.copy(b).addScaledVector(u, -head / 2); c.quaternion.setFromUnitVectors(UP, u); c.userData.noShadow = true; g.add(c); }
  return g;
}

// arrow (energy difference etc.): a -> b
export function arrow(a, b, color, r = .03, o = {}) {
  a = v3(a); b = v3(b); const d = b.clone().sub(a), L = d.length(), u = d.clone().normalize(), hl = o.head ?? Math.min(.22, L * .35);
  const mat = o.mat ?? glow(color, { opacity: 1 }), g = new THREE.Group();
  g.add(shaft(o.both ? a.clone().addScaledVector(u, hl) : a, b.clone().addScaledVector(u, -hl), r, r, mat, 12));
  const head = (p, dir) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * 2.8, hl, 16), mat); c.position.copy(p).addScaledVector(dir, -hl / 2); c.quaternion.setFromUnitVectors(UP, dir); g.add(c); };
  head(b, u); if (o.both) head(a, u.clone().negate());
  g.traverse((m) => { m.userData.noShadow = true; }); return g;
}

// 3D text plate (symbols · formulas inside insets). Sprite facing the camera. h = text height (world units)
export function tag(text, o = {}) {
  const fs = 64, pad = o.bg ? 18 : 6, font = `${o.bold === false ? 500 : 700} ${fs}px "Pretendard","Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif`;
  const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = font;
  const lines = String(text).split('\n'), w = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + pad * 2, h = lines.length * fs * 1.18 + pad * 2;
  c.width = w; c.height = h; g.font = font; g.textBaseline = 'middle';
  if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.fill(); }
  g.fillStyle = o.color ?? '#1d2430'; g.textAlign = o.align ?? 'center';
  lines.forEach((l, i) => g.fillText(l, o.align === 'left' ? pad : w / 2, pad + fs * 1.18 * (i + .5)));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, depthTest: o.depthTest ?? true }));
  const H = (o.h ?? .26) * h / (fs * 1.18); s.scale.set(H * w / h, H, 1); s.center.set(o.align === 'left' ? 0 : .5, .5);
  s.userData.noShadow = true; s.renderOrder = 5; return s;
}

export const tagAt = (text, o, pos) => { const s = tag(text, o); s.position.set(...pos); return s; };

// dotted circle (Rowland circle etc.) — center, radius, normal of the plane the circle lies in
export function dashCircle(center, r, normal = [0, 0, 1], color = '#e2a400', o = {}) {
  const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; pts.push(V(Math.cos(a) * r, Math.sin(a) * r, 0)); }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: o.dash ?? .14, gapSize: o.gap ?? .09, transparent: true, opacity: o.opacity ?? .9 }));
  l.computeLineDistances(); l.position.copy(v3(center)); l.quaternion.setFromUnitVectors(V(0, 0, 1), v3(normal).normalize()); return l;
}

// dotted line (leader · zoom line)
export function dashLine(pts, color = '#e2a400', o = {}) {
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(v3)), new THREE.LineDashedMaterial({ color, dashSize: o.dash ?? .15, gapSize: o.gap ?? .1, transparent: true, opacity: o.opacity ?? .9 }));
  l.computeLineDistances(); return l;
}

// CF flange (around the bolt heads) — y axis. Attached at the ends of vacuum-equipment ports
export function flange(ctx, r, t = .1, o = {}) {
  const g = new THREE.Group(), n = o.bolts ?? Math.max(6, Math.round(r * 14));
  g.add(ctx.cyl(r, t, o.mat ?? M.steel({ roughness: .26 }), { cut: false, seg: 48 }));
  const bm = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * .07 + .012, r * .07 + .012, t * .5, 6), M.steelDark(), n);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; bm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(Math.cos(a) * r * .84, t * .62, Math.sin(a) * r * .84)); }
  bm.userData.noShadow = true; g.add(bm); return g;
}

// rotate the axis to dir (turns a default y-axis object toward dir)
export const aim = (obj, dir) => { obj.quaternion.setFromUnitVectors(UP, v3(dir).normalize()); return obj; };

// place a tube-shaped solid of revolution on the a->b axis (the section is fitted to the world z=0 plane and the front half removed; a and b must lie on the z=0 plane)
export function pipe(ctx, a, b, rIn, rOut, mat, o = {}) {
  a = v3(a); b = v3(b); const L = a.distanceTo(b);
  const prof = o.profile ?? [[rIn, 0], [rOut, 0], [rOut, L], [rIn, L], [rIn, 0]];
  const g = new THREE.Group(), body = ctx.lathe(prof, mat, { face: 0, span: Math.PI, capMat: o.capMat, seg: o.seg ?? 96 });
  g.add(body); g.position.copy(a);
  const d = b.clone().sub(a).normalize(); g.rotation.z = Math.atan2(-d.x, d.y); // rotation about the z axis only -> local z = world z preserved
  return g;
}

// zoom inset frame: bright backing + corner lines
export function insetFrame(w, h, d, color = '#6a7a8c') {
  const f = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: .5 }));
  return f;
}

// zoom lines: a point on the equipment (local to obj) -> two corners of the inset frame. Call update() every frame
export function loupeLines(add, obj, local, Z, corners, color = '#e2a400') {
  const geo = new THREE.BufferGeometry().setFromPoints([V(), V(), V(), V()]);
  const l = new THREE.LineSegments(geo, new THREE.LineDashedMaterial({ color, dashSize: .15, gapSize: .1 })); add(l);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(o_r(obj), .018, 8, 40), new THREE.MeshBasicMaterial({ color })); ring.position.copy(v3(local)); ring.userData.noShadow = true; obj.add(ring);
  return { ring, update() {
    const a = ring.getWorldPosition(V()), pos = geo.attributes.position;
    corners.forEach((c, i) => { const w = Z.localToWorld(v3(c)); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
    pos.needsUpdate = true; l.computeLineDistances();
  } };
}
const o_r = (obj) => obj.userData.loupeR ?? .18;

// particle flow: n particles flow along a curve. update(time, amount 0..1, speed)
export function stream(curve, n, color, size = .035, o = {}) {
  const mat = o.mat ?? glow(color, { opacity: 1 });
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), mat, n); mesh.userData.noShadow = true;
  const ph = [...Array(n)].map((_, i) => rnd(i * 3.7 + (o.seed ?? 0))), jit = [...Array(n)].map((_, i) => V(rnd(i + 11) - .5, rnd(i + 23) - .5, rnd(i + 37) - .5).multiplyScalar(o.jitter ?? 0));
  const m4 = new THREE.Matrix4(), p = V();
  mesh.userData.update = (time, amount = 1, speed = .4) => {
    for (let i = 0; i < n; i++) {
      const u = (time * speed + ph[i]) % 1, on = rnd(i + 5 + (o.seed ?? 0)) < amount;
      curve.getPointAt(Math.min(.9999, u), p).add(jit[i]);
      const s = on ? (o.fade ? Math.min(1, u * 8, (1 - u) * 8) : 1) : 0;
      m4.makeScale(s, s, s).setPosition(p); mesh.setMatrixAt(i, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return mesh;
}

// step progress helper: ph(step,k)(n) -> 1 for earlier steps, 0 for later, k for the current one
export const phase = (step, k) => (n) => (step > n ? 1 : step < n ? 0 : k);

// spectrum line (on an inset plate): xs array -> ys, plate coordinates (x0..x1, y0..y0+h)
export function plotLine(fn, x0, x1, y0, h, color, o = {}) {
  const n = o.n ?? 240, pts = [];
  for (let i = 0; i <= n; i++) { const s = i / n; pts.push(V(x0 + (x1 - x0) * s, y0 + h * fn(s), o.z ?? 0)); }
  return beam(new THREE.CatmullRomCurve3(pts), color, o.r ?? .018, { seg: n * 2, halo: 2, haloOp: .12 });
}
export const gauss = (x, c, w) => Math.exp(-((x - c) ** 2) / (2 * w * w));

// dark display plate (a plate to draw energy levels and spectra on)
export function board(ctx, w, h, o = {}) {
  const b = ctx.box(w, h, .08, M.plastic(o.color ?? '#1b2230', { roughness: .5, clearcoat: .4 }), { cut: false, r: .06 });
  b.userData.noShadow = o.shadow === false; return b;
}

// Bohr-style atom model (for explaining core ionization · Auger · fluorescence). shells=[[radius, electron count], ...]
// returned g.userData: els[{e, si, a, r}], spin(time, set of electrons to hold still)
export function bohrAtom(shells = [[.32, 2], [.6, 8]], o = {}) {
  const g = new THREE.Group(), tilt = o.tilt ?? -.35;
  const nuc = new THREE.Mesh(new THREE.SphereGeometry(o.nr ?? .13, 24, 16), M.plastic(o.nucleus ?? '#d9534f', { clearcoat: .8 })); nuc.userData.noShadow = true; g.add(nuc);
  const shellM = new THREE.MeshBasicMaterial({ color: '#8fa3b8', transparent: true, opacity: .7 }), elM = M.plastic('#2f6fe4', { clearcoat: .8, emissive: '#0c2a66' }), els = [];
  const ax = V(1, 0, 0);
  shells.forEach(([r, n], si) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, .008, 6, 64), shellM); t.rotation.x = Math.PI / 2 + tilt; g.add(t);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + si * .3, e = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), elM); e.userData.noShadow = true; g.add(e); els.push({ e, si, a, r }); }
  });
  const place = (E, a) => E.e.position.set(Math.cos(a) * E.r, 0, Math.sin(a) * E.r).applyAxisAngle(ax, tilt);
  els.forEach((E) => place(E, E.a));
  g.userData.els = els;
  g.userData.spin = (time, hold = new Set()) => els.forEach((E, i) => { if (!hold.has(i)) place(E, E.a + time * (E.si ? .35 : .6)); });
  g.userData.at = (i, time = 0) => { const E = els[i]; return V(Math.cos(E.a) * E.r, 0, Math.sin(E.a) * E.r).applyAxisAngle(ax, tilt); };
  return g;
}

// horizontal lines on an energy-level plate + names
export function levels(parent, list, x0, x1) { // list: [[y, 'name', color, thickness]]
  for (const [y, t, col, w = .016, tx] of list) {
    parent.add(shaft([x0, y, 0], [x1, y, 0], w, w, glow(col, { opacity: 1 }), 8));
    if (t) parent.add(tagAt(t, { color: col, h: .17 }, [tx ?? x1 + .38, y, .02]));
  }
}

// circle through three points (z=0 plane) -> { c, r }
export function circleThrough(a, b, c) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const ux = ((a.x ** 2 + a.y ** 2) * (b.y - c.y) + (b.x ** 2 + b.y ** 2) * (c.y - a.y) + (c.x ** 2 + c.y ** 2) * (a.y - b.y)) / d;
  const uy = ((a.x ** 2 + a.y ** 2) * (c.x - b.x) + (b.x ** 2 + b.y ** 2) * (a.x - c.x) + (c.x ** 2 + c.y ** 2) * (b.x - a.x)) / d;
  return { c: V(ux, uy, 0), r: Math.hypot(a.x - ux, a.y - uy) };
}

// random-walk electron trajectories (mimics an interaction-volume Monte Carlo). Starting point downward, within depth and width
export function randomWalk(seed, start, depth, width, n = 26) {
  const pts = [start.clone()]; let p = start.clone(), dir = V(0, -1, 0);
  for (let i = 0; i < n; i++) {
    const a = (rnd(seed * 31 + i) - .5) * 2.2, b = (rnd(seed * 17 + i * 3) - .5) * 1.6;
    dir.applyAxisAngle(V(0, 0, 1), a * (i ? 1 : .2)).applyAxisAngle(V(1, 0, 0), b * .5).normalize();
    const step = depth / 7 * (.5 + rnd(seed + i * 7));
    let q = p.clone().addScaledVector(dir, step);
    const cy = start.y - depth * .55, e = ((q.x - start.x) / width) ** 2 + ((q.y - cy) / (depth * .5)) ** 2;
    if (e > 1 || q.y > start.y - .02) { dir = V(start.x - q.x, cy - q.y, 0).normalize().add(V(rnd(seed + i) - .5, rnd(seed * 3 + i) - .5, 0).multiplyScalar(.6)).normalize(); q = p.clone().addScaledVector(dir, step); }
    p = q; pts.push(p);
  }
  return pts;
}

// optics mount: head (mirror · splitter · lens) at pos facing the normal direction, post downward -> table tableY
// kind: 'mirror' | 'split' | 'lens' | 'grating'. Returns a group (head in userData.head)
export function optic(ctx, pos, normal, tableY, o = {}) {
  pos = v3(pos); const g = new THREE.Group(), r = o.r ?? .26, kind = o.kind ?? 'mirror';
  const head = new THREE.Group(); head.position.copy(pos); head.quaternion.setFromUnitVectors(UP, v3(normal).normalize()); g.add(head);
  const faceM = kind === 'split' ? M.film('#c9d6e3', { transparent: true, opacity: .55, metalness: .4, roughness: .05 })
    : kind === 'lens' ? M.film('#dff1f7', { transparent: true, opacity: .4, roughness: .02 })
    : kind === 'grating' ? M.steel({ color: '#d7c9f0', roughness: .08, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [300, 600] })
    : M.steel({ color: '#eef1f4', roughness: .04, metalness: 1 });
  const face = kind === 'grating' ? ctx.box(r * 1.8, .05, r * 1.8, faceM, { cut: false }) : ctx.cyl(r, kind === 'lens' ? .08 : .05, faceM, { cut: false, seg: 40 });
  head.add(face);
  if (kind !== 'split' && kind !== 'lens') { const back = ctx.cyl(r + .03, .08, M.plastic('#2c3440'), { cut: false, seg: 40 }); back.position.y = -.07; if (kind === 'grating') { back.scale.set(1.3, 1, 1.3); } head.add(back); }
  else { const ring = new THREE.Mesh(new THREE.TorusGeometry(r + .02, .03, 8, 40), M.plastic('#2c3440')); ring.rotation.x = Math.PI / 2; head.add(ring); }
  if (tableY != null) {
    const h = pos.y - tableY - r - .04;
    if (h > .02) { const post = ctx.cyl(.045, h, M.steel(), { cut: false }); post.position.set(pos.x, tableY + h / 2, pos.z); g.add(post);
      const foot = ctx.cyl(.12, .05, M.steelDark(), { cut: false }); foot.position.set(pos.x, tableY + .025, pos.z); g.add(foot); }
  }
  g.userData.head = head; g.userData.face = face; return g;
}
// reflecting-surface normal: incoming direction din, outgoing direction dout
export const bisect = (din, dout) => v3(dout).normalize().sub(v3(din).normalize()).normalize();

// optical table (breadboard): w×d, top surface y
export function breadboard(ctx, w, d, y, o = {}) {
  const g = new THREE.Group(), t = ctx.box(w, .12, d, M.steel({ color: '#9aa1aa', roughness: .45 }), { cut: false, r: .03 }); t.position.y = y - .06; g.add(t);
  const nx = Math.floor(w / .3), nz = Math.floor(d / .3), hm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .03, .01, 8), new THREE.MeshBasicMaterial({ color: '#3a3f46' }), nx * nz);
  let i = 0; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) hm.setMatrixAt(i++, new THREE.Matrix4().makeTranslation(-w / 2 + .15 + a * .3, y + .001, -d / 2 + .15 + b * .3));
  hm.userData.noShadow = true; g.add(hm);
  if (o.legs !== false) for (const [x, z] of [[-w / 2 + .3, -d / 2 + .3], [w / 2 - .3, -d / 2 + .3], [-w / 2 + .3, d / 2 - .3], [w / 2 - .3, d / 2 - .3]]) { const l = ctx.cyl(.08, y - .12, M.steelDark(), { cut: false }); l.position.set(x, (y - .12) / 2, z); g.add(l); }
  return g;
}
