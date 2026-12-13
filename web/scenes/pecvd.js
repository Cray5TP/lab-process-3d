// PECVD (parallel-plate CCP) chamber cross-section + surface zoom: SiH₄/NH₃ -> SiNₓ:H film growth
import { THREE, M, atom, bond } from '../core.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- helpers in this file ----
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const softTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.65)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const radTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.72, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const glowM = (color, opacity = 1, map = null, add = false) => new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
function textTex(lines, o = {}) {
  const w = o.w ?? 256, h = o.h ?? 128;
  return canvasTex(w, h, (g) => { g.fillStyle = o.bg ?? '#0b1611'; g.fillRect(0, 0, w, h); g.fillStyle = o.fg ?? '#5df59a'; g.font = o.font ?? 'bold 40px Pretendard, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((s, i) => g.fillText(s, w / 2, h * (i + 1) / (lines.length + 1))); });
}
function points(n, color, size, add = false) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-999), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: softTex, transparent: true, depthWrite: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  p.frustumCulled = false; p.userData.noShadow = true; return p;
}
// plasma body with the section quadrant (x>0,z>0) emptied: stacked horizontal plates with a vertical gradient on the two cut faces
function plasma(ctx, r, y0, y1, color, prof, n = 10) {
  const g = new THREE.Group(), mats = [];
  let disc = new THREE.CircleGeometry(r, 72, 0, Math.PI * 1.5); disc.rotateX(-Math.PI / 2);
  const slices = [];
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, m = glowM(color, 0, radTex); m.userData.w = prof(u) * 3.2 / n;
    const s = new THREE.Mesh(disc, m); s.position.y = y0 + u * (y1 - y0); s.userData.noShadow = true; g.add(s); mats.push(m); slices.push(s);
  }
  const ct = canvasTex(64, 64, (c) => { for (let j = 0; j < 64; j++) { const a = prof(1 - (j + .5) / 64); const gr = c.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.75, `rgba(255,255,255,${a * .8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, j, 64, 1); } });
  const H = y1 - y0, curt = [];
  for (const k of [0, 1]) {
    const m = glowM(color, 0, ct); m.userData.w = .75; mats.push(m);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(r, H), m); c.userData.noShadow = true;
    if (k) { c.rotation.y = -Math.PI / 2; c.position.set(.003, (y0 + y1) / 2, r / 2); } else c.position.set(r / 2, (y0 + y1) / 2, .003);
    g.add(c); curt.push(c);
  }
  let lastF = 1;
  ctx.onCut((f) => {
    if (Math.abs(f - lastF) < 1e-3) return; lastF = f;
    disc = new THREE.CircleGeometry(r, 72, 0, TAU - f * Math.PI / 2); disc.rotateX(-Math.PI / 2);
    slices.forEach((s) => { s.geometry = disc; }); curt.forEach((c) => { c.visible = f > .5; });
  });
  g.userData.set = (a) => mats.forEach((m) => { m.opacity = Math.min(1, a * m.userData.w); });
  return g;
}
// hollow box cut by the section (matching-network box etc.): the front wall is cut by the section plane
function shell(ctx, w, h, d, t, mat) {
  const g = new THREE.Group();
  for (const [a, b, c, x, y, z] of [[w, t, d, 0, (h - t) / 2, 0], [w, t, d, 0, -(h - t) / 2, 0], [t, h, d, (w - t) / 2, 0, 0], [t, h, d, -(w - t) / 2, 0, 0], [w, h, t, 0, 0, -(d - t) / 2], [w, h, t, 0, 0, (d - t) / 2]]) {
    const m = ctx.box(a, b, c, mat); m.position.set(x, y, z); g.add(m);
  }
  return g;
}
// ring (torus) that avoids the open quadrant
function ring(R, tube, mat) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 10, 80, Math.PI * 1.5), mat); m.rotation.x = -Math.PI / 2; return m; }

// ---- molecules ----
const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((a) => V(...a).normalize());
function hydride(center, dirs, L) { // the first H can be detached separately
  const g = new THREE.Group(), core = new THREE.Group(); g.add(core); core.add(atom(center));
  let hx;
  dirs.forEach((d, i) => {
    const p = d.clone().multiplyScalar(L), h = new THREE.Group(), a = atom('H'); a.position.copy(p); h.add(a, bond(V(0, 0, 0), p, .06));
    if (i === 0) { hx = h; g.add(h); } else core.add(h);
  });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), glowM('#ffd23a', 1)); dot.position.copy(dirs[0]).multiplyScalar(.5); dot.visible = false; core.add(dot);
  return { g, core, hx, dot, d0: dirs[0].clone() };
}
const NH3D = [V(.94, -.33, 0), V(-.47, -.33, .82), V(-.47, -.33, -.82)];
function h2() { const g = new THREE.Group(), a = atom('H'), b = atom('H'); a.position.x = -.27; b.position.x = .27; g.add(a, b, bond(V(-.27, 0, 0), V(.27, 0, 0), .07)); return g; }

export default {
  title: 'PECVD parallel plate (CCP) — chamber cross-section and SiNₓ film growth (SiH₄/NH₃)',
  spec: 'Substrate: Si wafer (300 mm, p-type (100)) + thermal SiO₂ 100 nm (test wafer — production uses BEOL wafers with wiring already built) · electrode gap and film thickness exaggerated · molecules and chamber on different scales',
  view: { pos: [3.2, 8.6, 19.5], target: [1.0, 3.0, 0] },
  exposure: .95, aspect: 1.75, shadowBox: 12, clipZ: 0,
  build(ctx) {
    const { add, label, explode } = ctx;
    const steel = M.steel(), sect = M.section(), cer = M.ceramic(), copper = M.cu();

    // ===== chamber =====
    const C = add(new THREE.Group()); C.position.set(-2.6, 1.6, 0);
    const body = ctx.lathe([[.5, 0], [2.7, 0], [2.7, 2.3], [3.0, 2.3], [3.0, 2.45], [2.5, 2.45], [2.5, .22], [.5, .22], [.5, 0]], steel, { capMat: sect });
    C.add(body);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, leg = ctx.cyl(.09, 1.6, M.steelDark(), { cut: false }); leg.position.set(Math.sin(a) * 2.3, -.8, Math.cos(a) * 2.3); C.add(leg); }
    // lid group (lifts when exploded): lid + RF feed rod + matching network + gas piping
    const lidG = new THREE.Group(); C.add(lidG);
    lidG.add(ctx.lathe([[.14, 2.45], [3.0, 2.45], [3.0, 2.75], [.14, 2.75], [.14, 2.45]], M.steel(), { capMat: sect }));
    // showerhead (top RF electrode): perforated plate + gas plenum + back plate
    const shG = new THREE.Group(); C.add(shG);
    const sh = ctx.lathe([[.14, 1.95], [2.12, 1.95], [2.12, 2.42], [.14, 2.42], [.14, 2.3], [2.0, 2.3], [2.0, 2.07], [.14, 2.07], [.14, 1.95]], M.steel({ color: '#d4d9df' }), { capMat: sect });
    shG.add(sh);
    const holeM = new THREE.MeshBasicMaterial({ color: '#20252b' });
    for (let x = .3; x < 1.95; x += .16) { // gas holes seen on the cut face
      const a = new THREE.Mesh(new THREE.BoxGeometry(.035, .125, .004), holeM); a.position.set(x, 2.01, .004); shG.add(a);
      const b = a.clone(); b.rotation.y = -Math.PI / 2; b.position.set(.004, 2.01, x); shG.add(b);
    }
    const ins = ctx.lathe([[2.14, 1.93], [2.48, 1.93], [2.48, 2.45], [2.14, 2.45], [2.14, 1.93]], M.ceramic({ color: '#f1eee6' }), { capMat: M.ceramic({ color: '#e4dfd3' }) });
    shG.add(ins);
    // heater susceptor (grounded bottom electrode) + embedded heater wire + shaft + lift pins
    const susM = M.ceramic({ color: '#cfcac0' });
    const sus = ctx.lathe([[.26, .92], [1.85, .92], [1.85, 1.28], [.26, 1.28], [.26, .92]], susM, { capMat: M.ceramic({ color: '#bdb7aa' }) });
    C.add(sus);
    const heatM = P2('#7a2a1a');
    for (const R of [.55, .95, 1.35, 1.7]) { const h = ring(R, .045, heatM); h.position.y = 1.08; C.add(h); }
    const shaft = ctx.cyl(.26, 1.55, M.steel(), { cut: false }); shaft.position.y = .15; C.add(shaft);
    for (const a of [2.2, 3.6, 5.0]) { const p = ctx.cyl(.035, .5, cer, { cut: false }); p.position.set(Math.sin(a) * 1.15, 1.02, Math.cos(a) * 1.15); C.add(p); }
    // wafer (cut by the section as well)
    const wafer = ctx.lathe([[0, 1.285], [1.5, 1.285], [1.5, 1.32], [0, 1.32], [0, 1.285]], M.si(100), { capMat: M.siBulk() });
    C.add(wafer);
    // plasma (between the electrodes), sheath darker
    const glow = plasma(ctx, 1.98, 1.33, 1.94, '#a35cf0', (u) => sm(.05, .3, u) * (1 - sm(.72, .97, u)));
    C.add(glow);
    const pl = new THREE.PointLight('#b06cff', 0, 6, 1.6); pl.position.set(-.4, 1.65, -.4); C.add(pl);
    const spark = points(90, '#e7c8ff', .09, true); C.add(spark);
    // viewport (rear wall) · pressure gauge (left rear wall)
    const vp = ctx.cyl(.42, .05, M.quartz(), { cut: false }); vp.rotation.x = Math.PI / 2; vp.position.set(.3, 1.2, -2.67); C.add(vp);
    const vpF = new THREE.Mesh(new THREE.TorusGeometry(.46, .05, 10, 48), M.steelDark()); vpF.position.set(.3, 1.2, -2.66); C.add(vpF);
    C.add(ctx.tube([[-1.88, 1.6, -1.88], [-2.35, 1.6, -2.35], [-2.35, 2.05, -2.35]], .07, M.steel()));
    const gauge = ctx.cyl(.22, .42, M.plastic('#e9edf2'), { cut: false, r: .04 }); gauge.position.set(-2.35, 2.27, -2.35); C.add(gauge);
    const gTop = ctx.cyl(.23, .08, M.plastic('#2a62b8'), { cut: false }); gTop.position.y = .22; gauge.add(gTop);
    // pump port -> throttle valve -> dry pump -> scrubber
    const pp = [-1.45, 0, 1.45];
    const port = ctx.cyl(.3, 1.0, M.steel(), { cut: false }); port.position.set(pp[0], -.45, pp[2]); C.add(port);
    const thr = ctx.cyl(.42, .22, M.steelDark(), { cut: false }); thr.position.set(pp[0], -.55, pp[2]); C.add(thr);
    const thrA = ctx.box(.34, .26, .26, M.plastic('#2c3440'), { cut: false, r: .04 }); thrA.position.set(pp[0] - .55, -.55, pp[2]); C.add(thrA);
    C.add(ctx.tube([[pp[0], -.9, pp[2]], [pp[0], -1.15, pp[2]], [pp[0] - 1.6, -1.15, pp[2]]], .26, M.steel(), .3));
    const pump = ctx.box(1.5, .95, 1.0, M.plastic('#3d5a80', { metalness: .3, roughness: .35 }), { cut: false, r: .1 }); pump.position.set(pp[0] - 2.25, -1.12, pp[2]); C.add(pump);
    const fins = ctx.box(1.3, .7, .02, M.steelDark(), { cut: false }); fins.position.set(0, 0, .51); pump.add(fins);
    const scrub = ctx.box(1.0, 1.9, .95, M.plastic('#c9ced6', { metalness: .2 }), { cut: false, r: .08 }); scrub.position.set(pp[0] - 2.4, -.65, -.35); C.add(scrub);
    const scrubBand = ctx.box(1.02, .16, .97, M.plastic('#e0a22a'), { cut: false }); scrubBand.position.y = .55; scrub.add(scrubBand);
    C.add(ctx.tube([[pp[0] - 2.25, -.64, pp[2] - .3], [pp[0] - 2.25, -.2, pp[2] - .3], [pp[0] - 2.25, -.2, -.35], [pp[0] - 2.0, -.2, -.35]], .1, M.steel()));
    // RF: feed rod (Cu) -> matching network (inside: 2 variable vacuum capacitors + coil) -> coaxial cable -> generator
    const rod = ctx.cyl(.1, .95, copper, { cut: false }); rod.position.y = 2.88; lidG.add(rod);
    const rodIns = ctx.cyl(.2, .2, cer, { cut: false }); rodIns.position.y = 2.82; lidG.add(rodIns);
    const match = new THREE.Group(); match.position.set(0, 3.82, -.15); lidG.add(match);
    match.add(shell(ctx, 1.9, .95, 1.3, .05, M.steel({ color: '#cfd5dc', roughness: .45 })));
    const vcap = (x) => { const g = new THREE.Group(); g.position.set(x, 0, -.25);
      const b = ctx.cyl(.17, .46, M.ceramic({ color: '#f4f1ea' }), { cut: false }); g.add(b);
      for (const y of [-.27, .27]) { const e = ctx.cyl(.19, .08, copper, { cut: false }); e.position.y = y; g.add(e); }
      match.add(g); return g; };
    const c1 = vcap(-.55), c2 = vcap(.55);
    const helix = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * 5 * TAU; helix.push([Math.cos(a) * .17, -.2 + i / 80 * .4, -.25 + Math.sin(a) * .17]); }
    const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix.map((p) => V(...p))), 240, .025, 8), copper); match.add(coil);
    const gen = ctx.box(1.5, 1.25, 1.05, M.plastic('#d9dde3', { metalness: .25 }), { cut: false, r: .06 }); gen.position.set(3.95, -.95, -1.9); C.add(gen);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.9, .42), new THREE.MeshBasicMaterial({ map: textTex(['RF 13.56 MHz']), toneMapped: false })); scr.position.set(0, .2, .53); gen.add(scr);
    const coax = M.plastic('#1d1f23', { roughness: .6 });
    C.add(ctx.tube([[3.95, -.33, -2.2], [3.95, 3.82, -2.2], [1.8, 3.82, -.5], [.95, 3.82, -.5]], .07, coax, .5));
    // gas: 4 MFCs on the shelf (SiH₄ · NH₃ · N₂O · N₂) -> manifold -> lid
    const gas = new THREE.Group(); lidG.add(gas);
    const tubeM = M.steel({ roughness: .22 });
    const shelf = ctx.box(4.6, .1, 1.3, M.steelDark(), { cut: false }); shelf.position.set(.2, 2.1, -3.45); gas.add(shelf);
    const gasNames = [['SiH₄', '#ffd447'], ['NH₃', '#79b8ff'], ['N₂O', '#ff9a6b'], ['N₂', '#cfd6df']], mfcs = [], valves = [];
    gasNames.forEach(([n, col], i) => {
      const x = -1.4 + i * 1.05;
      const mfc = ctx.box(.5, .7, .62, M.plastic('#5b6b7d', { metalness: .2 }), { cut: false, r: .05 }); mfc.position.set(x, 2.5, -3.45); gas.add(mfc); mfcs.push(mfc);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(.42, .21), new THREE.MeshBasicMaterial({ map: textTex([n], { bg: col, fg: '#111', w: 128, h: 64, font: 'bold 34px Pretendard, sans-serif' }), toneMapped: false })); tag.position.set(0, .18, .315); mfc.add(tag);
      const lcd = ctx.box(.3, .1, .02, new THREE.MeshBasicMaterial({ color: '#36e07a' }), { cut: false }); lcd.position.set(0, -.08, .315); mfc.add(lcd);
      gas.add(ctx.tube([[x, 2.85, -3.45], [x, 3.45, -3.45], [x, 3.45, -2.6]], .06, tubeM));
      const vb = ctx.cyl(.12, .22, M.steel(), { cut: false }); vb.position.set(x, 3.45, -3.0); vb.rotation.x = Math.PI / 2; gas.add(vb);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.065, 14, 10), new THREE.MeshStandardMaterial({ color: '#444a52' })); lamp.position.set(x, 3.6, -3.0); lamp.userData.noShadow = true; gas.add(lamp); valves.push(lamp);
    });
    gas.add(ctx.tube([[-1.4, 3.45, -2.6], [1.75, 3.45, -2.6]], .08, tubeM));
    gas.add(ctx.tube([[-.9, 3.45, -2.6], [-.9, 3.45, -.9], [-.9, 2.75, -.9]], .08, tubeM));
    const inlet = ctx.cyl(.18, .12, M.steelDark(), { cut: false }); inlet.position.set(-.9, 2.8, -.9); gas.add(inlet);

    explode(lidG, [0, 1.9, 0]); explode(shG, [0, 1.05, 0]); explode(wafer, [0, .45, 0]);

    // gas-flow particles: showerhead -> wafer -> edge -> pump
    const NP = 300, flowM = new THREE.MeshStandardMaterial({ color: '#ffd447', emissive: '#6b5200', roughness: .4, transparent: true, opacity: .85 });
    const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 8, 6), flowM, NP); parts.userData.noShadow = true; C.add(parts);
    const pdat = [...Array(NP)].map((_, i) => { const a = rnd(i) * TAU, r = Math.sqrt(rnd(i + 999)) * 1.9; let x = Math.sin(a) * r, z = Math.cos(a) * r; if (x > 0 && z > 0) x = -x; return { x, z, ph: rnd(i + 55) }; });
    const mtx = new THREE.Matrix4(), pv = V(0, 0, 0), port0 = V(pp[0] * .85, .3, pp[2] * .85);
    const spd = [...Array(90)].map((_, i) => { const a = rnd(i + 300) * Math.PI * 1.5 + Math.PI * .5, r = Math.sqrt(rnd(i + 400)) * 1.85; return [Math.sin(a) * r, Math.cos(a) * r, rnd(i + 500)]; });

    // ===== surface zoom (atoms) =====
    const Z = add(new THREE.Group()); Z.position.set(5.7, 2.55, .4); Z.scale.setScalar(.5);
    const bulk = ctx.box(10.4, 2.6, 7.4, M.siBulk(), { cut: false }); bulk.position.y = -2.75; Z.add(bulk);
    const ox = ctx.box(10.4, 1.1, 7.4, M.film('#8a5bb0', { transparent: true, opacity: .55, roughness: .3 }), { cut: false }); ox.position.y = -.9; Z.add(ox);
    const filmBase = -.35;
    const film = ctx.box(10.3, 1, 7.3, M.film('#d7c27a', { transparent: true, opacity: .4, roughness: .3 }), { cut: false }); film.userData.noShadow = true; Z.add(film);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 11.8, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 1.8; Z.add(frame);
    // plasma side (top) faint glow, dark sheath right above the film
    const zGlow = new THREE.Group(); Z.add(zGlow);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 7.4).rotateX(-Math.PI / 2), glowM('#a35cf0', 0, radTex)); s.position.y = 3.6 + i * .75; s.userData.noShadow = true; zGlow.add(s); }
    // film atoms (amorphous Si–N network, some H remains)
    const fAtoms = [];
    for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 10; ix++) for (let iz = 0; iz < 7; iz++) {
      const j = iy * 100 + ix * 7 + iz, el = rnd(j + 7) < .43 ? 'Si' : 'N';
      const g = new THREE.Group(); g.add(atom(el));
      g.position.set(-4.6 + ix * 1.02 + (rnd(j) - .5) * .4, filmBase + .32 + iy * .62 + (rnd(j + 1) - .5) * .18, -3.1 + iz * 1.03 + (rnd(j + 2) - .5) * .4);
      if (iy === 1 && rnd(j + 9) < .3) { const h = atom('H'); h.position.set(0, .6, 0); g.add(h, bond(V(0, 0, 0), V(0, .6, 0), .06)); }
      Z.add(g); fAtoms.push(g);
    }
    // gas molecules
    const mols = [];
    for (let i = 0; i < 12; i++) {
      const si = i % 2 === 0, m = si ? hydride('Si', TET, .78) : hydride('N', NH3D, .55);
      m.x = -4 + (i % 6) * 1.6 + (rnd(i + 20) - .5) * .6; m.z = (rnd(i + 30) - .5) * 5; m.y = 3.2 + rnd(i + 40) * 3.4; m.r = rnd(i + 50); m.si = si;
      Z.add(m.g); mols.push(m);
    }
    const eP = points(40, '#7fe9ff', .55, false); Z.add(eP);
    const ions = [...Array(8)].map((_, i) => {
      const g = new THREE.Group(), s = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), glowM('#ff5fd0', 1)); g.add(s);
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(.03, .12, 1.6, 8, 1, true), glowM('#ff8fe0', .45)); tail.position.y = .9; g.add(tail);
      g.userData.noShadow = true; Z.add(g); return g;
    });
    const h2s = [...Array(7)].map(() => { const g = h2(); Z.add(g); return g; });
    // magnifier
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.7, 1.335, -.75); C.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.1, 3.8), V(-5.3, 7.7, 3.8)];

    // ===== labels =====
    label(body, 'Chamber wall', 'Al/SUS · grounded', { at: [-2.15, 1.0, -1.6], dir: [-1, -.2] });
    label(shG, 'Showerhead = top electrode', 'Showerhead', { at: [-1.6, 2.2, .7], sub: 'perforated plate spreads the gas evenly + applies RF', dir: [-1, -.5] });
    label(ins, 'Ceramic insulator', 'Insulator', { at: [-1.62, 2.3, 1.5], dir: [-1, .2], steps: [0, 3] });
    label(match, 'Matching network', 'Matching network', { at: [-.55, .35, -.3], sub: 'variable vacuum capacitors + coil -> 50 Ω match', dir: [-.4, -1] });
    label(gen, 'RF generator', '13.56 MHz', { at: [0, .63, 0], dir: [-1, -.6] });
    label(sus, 'Heater susceptor (grounded bottom electrode)', 'Heated susceptor', { at: [-1.3, 1.0, 1.25], sub: 'heater wire in the ceramic · lift pins', dir: [-1, .5] });
    label(wafer, 'Si wafer 300 mm', 'p-type (100) + thermal SiO₂ 100 nm', { at: [.15, 1.32, -1.0], dir: [.25, -1], dist: 120 });
    label(glow, 'Plasma (glow discharge)', 'CCP glow', { at: [-.8, 1.62, .9], sub: 'dark sheath close to the electrodes', dir: [1, .9], steps: [1, 2, 3] });
    label(mfcs[1], 'Gas supply + MFC', 'SiH₄ · NH₃ · N₂O · N₂', { at: [.5, .4, 0], dir: [.6, -1] });
    label(gauge, 'Pressure gauge', 'Capacitance manometer', { at: [0, .25, 0], dir: [-1, -.4], steps: [0, 3] });
    label(thr, 'Throttle valve', 'Throttle valve', { at: [.3, 0, .3], sub: 'keeps the process pressure', dir: [.7, .6] });
    label(pump, 'Dry vacuum pump', 'Dry pump', { at: [-.4, .3, .5], dir: [-1, .5] });
    label(scrub, 'exhaust treatment', 'Scrubber', { at: [-.3, .7, .2], sub: 'handles SiH₄ · H₂', dir: [-1, -.3], steps: [0, 3] });
    label(bulk, 'Si substrate (p-type, (100))', 'Bulk Si', { at: [5.2, -.6, 3.7], dir: [1, .3] });
    label(ox, 'thermal SiO₂ 100 nm', 'Thermal oxide', { at: [5.2, 0, 3.7], dir: [1, .1] });
    label(film, 'SiNₓ:H film', 'PECVD nitride', { at: [5.15, .4, 3.65], sub: 'Si–N network + leftover H', dir: [1, -.2], steps: [2, 3] });
    label(mols[0].core, 'SiH₄', 'Silane', { steps: [0], dir: [-1, -.5] });
    label(mols[3].core, 'NH₃', 'Ammonia', { steps: [0], dir: [1, -.4] });
    label(mols[4].core, 'SiH₃• radical', 'Radical', { at: [.4, .4, 0], steps: [1], dir: [-1, -.6] });
    label(ions[2], 'Ion bombardment', 'accelerated in the sheath -> densifies the film', { steps: [2], dir: [1, -.5] });
    label(h2s[1], 'H₂ by-product', 'By-product -> pump', { steps: [3], dir: [1, -.4] });

    const steps = [
      { name: 'Gas injection', dur: 7, text: 'SiH₄ and NH₃, metered by the MFCs, are sprayed evenly onto the wafer through the small holes of the showerhead. The throttle valve regulates pumping to hold a few hundred mTorr to a few Torr.' },
      { name: 'Plasma ignition', dur: 8, text: 'Applying 13.56 MHz RF to the showerhead (top electrode) accelerates electrons that break molecules apart: e⁻ + SiH₄ -> SiH₃• + H + e⁻. The matching network matches the plasma impedance to 50 Ω to reduce reflected power.' },
      { name: 'Adsorption · film growth', dur: 9, text: 'Radicals stick to the wafer, H leaves and the Si–N network grows. Ions accelerated in the sheath hammer the film and densify it. Plasma breaks the bonds instead of heat, so deposition happens at a low temperature of around 400 °C.', view: { pos: [7.4, 6.4, 13.2], target: [5.4, 2.7, 0] } },
      { name: 'By-product exhaust', dur: 7, text: 'By-products such as H₂ leave through the pump and are treated in the scrubber. Because of the low temperature, Si–H and N–H remain in the film, so the real film is SiNₓ:H — this hydrogen changes stress and properties in later anneals.' },
    ];
    const gasCol = [['#ffd447', '#6b5200'], ['#c79bff', '#4a1f8a'], ['#c79bff', '#4a1f8a'], ['#b8c4d0', '#2e3a46']];
    const ePos = eP.geometry.attributes.position, sPos = spark.geometry.attributes.position;

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const on = step === 0 ? 0 : step === 1 ? sm(.02, .2, k) : step === 2 ? 1 : 1 - sm(.55, 1, k) * .85;
        glow.userData.set(on * (.9 + .1 * Math.sin(time * 9))); pl.intensity = on * 7;
        valves.forEach((l, i) => { const o = step < 3 ? i < 2 : i === 3; l.material.color.set(o ? '#36e07a' : '#444a52'); l.material.emissive?.set(o ? '#1a9c4a' : '#000'); });
        flowM.color.set(gasCol[step][0]); flowM.emissive.set(gasCol[step][1]);
        pdat.forEach((p, i) => {
          const u = (time * .32 + p.ph) % 1;
          if (u < .35) pv.set(p.x, 1.93 - u / .35 * .6, p.z);
          else { const s = (u - .35) / .65, r = Math.hypot(p.x, p.z) || 1; pv.set(p.x, 1.36, p.z).lerp(V(p.x / r * 2.25, 1.0, p.z / r * 2.25), Math.min(1, s * 2)); if (s > .5) pv.lerp(port0, (s - .5) * 2); }
          const vis = step === 0 ? sm(0, .15, k) > rnd(i + 3) : true;
          mtx.makeScale(vis ? 1 : 0, vis ? 1 : 0, vis ? 1 : 0).setPosition(pv); parts.setMatrixAt(i, mtx);
        });
        parts.instanceMatrix.needsUpdate = true;
        spd.forEach(([x, z, r], i) => { const y = 1.4 + ((time * (.6 + r) + r * 7) % 1) * .5; sPos.setXYZ(i, on > .1 ? x + Math.sin(time * 13 + i) * .05 : -999, y, z); });
        sPos.needsUpdate = true;

        // ---- surface zoom ----
        const p2 = ph(2), p3 = ph(3);
        const th = .12 + 1.2 * sm(0, 1, p2) + .15 * p3, top = filmBase + th;
        film.scale.y = th; film.position.y = filmBase + th / 2;
        fAtoms.forEach((g) => { g.visible = g.position.y + .2 < top; });
        zGlow.children.forEach((s, i) => { s.material.opacity = on * .05 * (1 + i * .25); });
        mols.forEach((m, i) => {
          const a = m.r * .5, enter = step === 0 ? sm(a, a + .35, k) : 1;
          const td = .12 + .6 * m.r, dis = step > 1 ? 1 : step === 1 ? sm(td, td + .2, k) : 0;
          const tl = .05 + .55 * m.r, land = step === 2 ? sm(tl, tl + .3, k) : step > 2 ? 1 : 0;
          m.g.visible = enter > 0 && land < .98;
          const y = m.y + (1 - enter) * 6 + Math.sin(time * 1.3 + i) * .12;
          m.g.position.set(m.x + Math.sin(time * .7 + i * 2) * .15, y + (top + .5 - y) * land, m.z);
          m.g.rotation.set(time * .3 + i, time * .4 * (1 - land) + i, 0);
          m.hx.visible = dis < .99 || step < 2; // detached H flies away and disappears
          m.hx.position.copy(m.d0).multiplyScalar(dis * 3.5); m.hx.children[1].visible = dis < .05;
          if (step >= 2) m.hx.visible = false;
          m.dot.visible = dis > .5;
          // electron hitting that molecule
          const ex = m.g.position.clone().add(V(-4 * (1 - sm(td - .14, td, k)), 2 * (1 - sm(td - .14, td, k)), 0)), eOn = step === 1 && k > td - .14 && k < td + .04;
          ePos.setXYZ(i, eOn ? ex.x : -999, ex.y, ex.z);
        });
        for (let i = 12; i < 40; i++) { // electrons drifting in the plasma
          const o = step >= 1 && step <= 2; const r = rnd(i + 77), u = (time * (.9 + r) + r) % 1;
          ePos.setXYZ(i, o ? -5 + u * 10 : -999, 3.2 + rnd(i + 88) * 3.8 + Math.sin(time * 9 + i) * .25, (rnd(i + 99) - .5) * 6.6);
        }
        ePos.needsUpdate = true;
        ions.forEach((g, i) => {
          const r = rnd(i + 11), u = (k * 2.6 + r) % 1, o = step >= 2;
          g.visible = o && !(step === 3 && k > .6); g.position.set(-4.2 + i * 1.2, top + .3 + (1 - u) * 7.5, (rnd(i + 12) - .5) * 5);
        });
        h2s.forEach((g, i) => {
          const r = rnd(i + 61), u = (k * 1.3 + r) % 1;
          g.visible = (step === 2 && k > .35) || step === 3; g.position.set(-4 + i * 1.3 + u * 2.5, top + .6 + u * 6.5, (rnd(i + 62) - .5) * 5); g.rotation.set(time + i, i, time * .7);
        });
        const a = loupe.getWorldPosition(V(0, 0, 0)), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
function P2(c) { return new THREE.MeshPhysicalMaterial({ color: c, metalness: .3, roughness: .5, emissive: '#3a0a00' }); }
