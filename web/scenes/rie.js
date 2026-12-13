// ICP-RIE chamber cross-section (top ICP coil · ceramic window · bottom bias electrostatic chuck) + zoom on anisotropic etching under a mask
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
function points(n, color, size) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-999), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: softTex, transparent: true, depthWrite: false, toneMapped: false }));
  p.frustumCulled = false; p.userData.noShadow = true; return p;
}
function plasma(ctx, r, y0, y1, color, prof, n = 10) {
  const g = new THREE.Group(), mats = [], slices = [];
  let disc = new THREE.CircleGeometry(r, 72, 0, Math.PI * 1.5); disc.rotateX(-Math.PI / 2);
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, m = glowM(color, 0, radTex); m.userData.w = prof(u) * 3.2 / n; const s = new THREE.Mesh(disc, m); s.position.y = y0 + u * (y1 - y0); s.userData.noShadow = true; g.add(s); mats.push(m); slices.push(s); }
  const ct = canvasTex(64, 64, (c) => { for (let j = 0; j < 64; j++) { const a = prof(1 - (j + .5) / 64); const gr = c.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.75, `rgba(255,255,255,${a * .8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, j, 64, 1); } });
  const H = y1 - y0, curt = [];
  for (const k of [0, 1]) { const m = glowM(color, 0, ct); m.userData.w = .75; mats.push(m); const c = new THREE.Mesh(new THREE.PlaneGeometry(r, H), m); c.userData.noShadow = true; if (k) { c.rotation.y = -Math.PI / 2; c.position.set(.003, (y0 + y1) / 2, r / 2); } else c.position.set(r / 2, (y0 + y1) / 2, .003); g.add(c); curt.push(c); }
  let lastF = 1;
  ctx.onCut((f) => { if (Math.abs(f - lastF) < 1e-3) return; lastF = f; disc = new THREE.CircleGeometry(r, 72, 0, TAU - f * Math.PI / 2); disc.rotateX(-Math.PI / 2); slices.forEach((s) => { s.geometry = disc; }); curt.forEach((c) => { c.visible = f > .5; }); });
  g.userData.set = (a) => mats.forEach((m) => { m.opacity = Math.min(1, a * m.userData.w); });
  return g;
}
function shell(ctx, w, h, d, t, mat) {
  const g = new THREE.Group();
  for (const [a, b, c, x, y, z] of [[w, t, d, 0, (h - t) / 2, 0], [w, t, d, 0, -(h - t) / 2, 0], [t, h, d, (w - t) / 2, 0, 0], [t, h, d, -(w - t) / 2, 0, 0], [w, h, t, 0, 0, -(d - t) / 2], [w, h, t, 0, 0, (d - t) / 2]]) { const m = ctx.box(a, b, c, mat); m.position.set(x, y, z); g.add(m); }
  return g;
}
function ring(R, tube, mat, arc = Math.PI * 1.5) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 10, 80, arc), mat); m.rotation.x = -Math.PI / 2; return m; }
const _xm = {};
function atomX(color, r) { _xm[color] ??= new THREE.MeshPhysicalMaterial({ color, roughness: .26, clearcoat: .7, clearcoatRoughness: .15 }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), _xm[color]); m.scale.setScalar(r); m.userData.noShadow = true; return m; }
const F = () => atomX('#90e050', .3);
const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((a) => V(...a).normalize());
function sif4() { const g = new THREE.Group(); g.add(atom('Si')); for (const d of TET) { const p = d.clone().multiplyScalar(.72), f = F(); f.position.copy(p); g.add(f, bond(V(0, 0, 0), p, .06)); } return g; }
function co() { const g = new THREE.Group(), c = atom('C'), o = atom('O'); c.position.x = -.3; o.position.x = .3; g.add(c, o, bond(V(-.3, 0, 0), V(.3, 0, 0), .09)); return g; }
function cf2() { const g = new THREE.Group(); g.add(atom('C')); for (const s of [-1, 1]) { const p = V(s * .55, .3, 0), f = F(); f.position.copy(p); g.add(f, bond(V(0, 0, 0), p, .06)); } return g; }
// wafer top surface: die grid covered with PR pattern
const waferTex = canvasTex(512, 512, (g) => {
  g.fillStyle = '#6c5a8a'; g.fillRect(0, 0, 512, 512);
  for (let y = 10; y < 500; y += 40) for (let x = 10; x < 500; x += 40) { if (Math.hypot(x + 17 - 256, y + 17 - 256) > 238) continue; g.fillStyle = '#b5643c'; g.fillRect(x, y, 34, 34); g.fillStyle = '#8a4a2c'; for (let k = 0; k < 4; k++) g.fillRect(x + 4 + k * 8, y + 4, 3, 26); }
});

export default {
  title: 'ICP-RIE dry etch — chamber cross-section and anisotropic etching under a mask',
  spec: 'Substrate: Si wafer (300 mm, p-type (100)) + target film SiO₂ + PR mask pattern · gas example: CF₄/C₄F₈ + O₂/Ar · pattern and spacing exaggerated, atoms and chamber on different scales',
  view: { pos: [3.4, 9.2, 20.5], target: [1.0, 3.2, 0] },
  exposure: .95, aspect: 1.75, shadowBox: 12, clipZ: 0,
  build(ctx) {
    const { add, label, explode } = ctx;
    const steel = M.steel(), sect = M.section(), copper = M.cu();

    // ===== chamber =====
    const C = add(new THREE.Group()); C.position.set(-2.6, 1.3, 0);
    const body = ctx.lathe([[.45, 0], [2.7, 0], [2.7, 2.5], [3.0, 2.5], [3.0, 2.65], [2.5, 2.65], [2.5, .2], [.45, .2], [.45, 0]], M.steel({ color: '#c3c8ce' }), { capMat: sect });
    C.add(body);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, leg = ctx.cyl(.09, 1.3, M.steelDark(), { cut: false }); leg.position.set(Math.sin(a) * 2.35, -.65, Math.cos(a) * 2.35); C.add(leg); }
    // top: ceramic window + planar spiral ICP coil + source matching network
    const top = new THREE.Group(); C.add(top);
    const win = ctx.lathe([[0, 2.65], [2.95, 2.65], [2.95, 2.92], [0, 2.92], [0, 2.65]], M.ceramic({ color: '#f2efe8', roughness: .4 }), { capMat: M.ceramic({ color: '#e7e2d6' }) }); top.add(win);
    const sp = []; for (let i = 0; i <= 260; i++) { const t = i / 260, r = .35 + 1.9 * t, a = t * 3.5 * TAU; sp.push(V(r * Math.cos(a), 3.02, r * Math.sin(a))); }
    const coilM = M.cu({ emissive: '#ff6a2a', emissiveIntensity: 0 });
    const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 600, .06, 10), coilM); top.add(coil);
    top.add(ctx.tube([[.35, 3.02, 0], [.35, 3.55, 0]], .05, copper));
    top.add(ctx.tube([[2.25, 3.02, 0], [2.6, 3.02, 0], [2.6, 3.4, 0]], .05, copper));
    const sMatch = new THREE.Group(); sMatch.position.set(.2, 3.95, -.25); top.add(sMatch);
    sMatch.add(shell(ctx, 1.7, .8, 1.2, .05, M.steel({ color: '#cfd5dc', roughness: .45 })));
    for (const x of [-.45, .45]) { const c = ctx.cyl(.15, .4, M.ceramic({ color: '#f4f1ea' }), { cut: false }); c.position.set(x, 0, -.25); sMatch.add(c); for (const y of [-.23, .23]) { const e = ctx.cyl(.17, .07, copper, { cut: false }); e.position.set(x, y, -.25); sMatch.add(e); } }
    // plasma: brightest just below the window, dark sheath above the wafer
    const glow = plasma(ctx, 2.45, 1.4, 2.62, '#7f6bff', (u) => sm(.08, .35, u) * (1 - sm(.94, 1, u)) * (.35 + .65 * u), 12);
    C.add(glow);
    const pl = new THREE.PointLight('#8f7bff', 0, 7, 1.5); pl.position.set(-.5, 2.2, -.5); C.add(pl);
    // bottom: bias electrode (Al base, cooling channels) + electrostatic chuck (ESC) + focus ring + wafer
    const base = ctx.lathe([[.3, .55], [1.95, .55], [1.95, .98], [.3, .98], [.3, .55]], M.steel({ color: '#bfc5cc' }), { capMat: M.section({ color: '#aeb5bd' }) }); C.add(base);
    const coolM = M.plastic('#2a7fd4', { roughness: .15, clearcoat: 1 });
    for (const R of [.6, 1.0, 1.4, 1.75]) { const w = ring(R, .05, coolM); w.position.y = .76; C.add(w); }
    const esc = ctx.lathe([[.3, .98], [1.55, .98], [1.55, 1.24], [.3, 1.24], [.3, .98]], M.ceramic({ color: '#d9d6d0' }), { capMat: M.ceramic({ color: '#c7c2b8' }) }); C.add(esc);
    const elecM = M.cu({ color: '#c9b46a' });
    const elec = ctx.lathe([[.3, 1.15], [1.45, 1.15], [1.45, 1.17], [.3, 1.17], [.3, 1.15]], elecM, { capMat: M.cu({ color: '#c9b46a' }) }); C.add(elec);
    const heM = M.plastic('#9fe0ff', { roughness: .3 });
    for (const R of [.55, .9, 1.25]) { const h = ring(R, .018, heM); h.position.y = 1.245; C.add(h); }
    const focus = ctx.lathe([[1.56, .98], [1.95, .98], [1.95, 1.3], [1.6, 1.3], [1.6, 1.25], [1.56, 1.25], [1.56, .98]], M.siBulk({ color: '#6f7680' }), { capMat: M.siBulk({ color: '#59606a' }) }); C.add(focus);
    const wafer = ctx.lathe([[0, 1.245], [1.52, 1.245], [1.52, 1.28], [0, 1.28], [0, 1.245]], M.si(1.5, { map: waferTex, color: '#ffffff', metalness: .5, roughness: .2 }), { capMat: M.siBulk() }); C.add(wafer);
    const shaft = ctx.cyl(.3, .85, M.steel(), { cut: false }); shaft.position.y = .1; C.add(shaft);
    C.add(ctx.tube([[.12, .55, -.12], [.12, -.6, -.12], [-1.6, -.6, -.12], [-1.6, -1.25, -.12]], .035, M.plastic('#9fe0ff')));
    const bMatch = new THREE.Group(); bMatch.position.set(.2, -.72, -.3); C.add(bMatch);
    bMatch.add(shell(ctx, 1.4, .65, 1.1, .05, M.steel({ color: '#cfd5dc', roughness: .45 })));
    for (const x of [-.35, .35]) { const c = ctx.cyl(.12, .32, M.ceramic({ color: '#f4f1ea' }), { cut: false }); c.position.set(x, 0, -.2); bMatch.add(c); }
    // two generators (source · bias)
    const gens = [['SOURCE RF', 3.4, -3.0], ['BIAS RF', 1.9, -3.0]].map(([n, x, z]) => {
      const g = ctx.box(1.3, 1.0, 1.0, M.plastic('#d9dde3', { metalness: .25 }), { cut: false, r: .06 }); g.position.set(x, -.8, z); C.add(g);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(.95, .36), new THREE.MeshBasicMaterial({ map: textTex([n], { font: 'bold 34px Pretendard, sans-serif' }), toneMapped: false })); s.position.set(.0, .18, .51); s.rotation.y = 0; g.add(s); return g;
    });
    const coax = M.plastic('#1d1f23', { roughness: .6 });
    C.add(ctx.tube([[3.4, -.3, -3.0], [3.4, 3.95, -3.0], [1.5, 3.95, -.6], [1.05, 3.95, -.6]], .065, coax, .5));
    C.add(ctx.tube([[1.9, -.85, -2.5], [1.9, -.85, -.6], [.9, -.85, -.6]], .065, coax));
    // gas: 4 MFCs -> injection ring -> wall nozzles
    const gas = new THREE.Group(); C.add(gas);
    const tubeM = M.steel({ roughness: .22 });
    const shelf = ctx.box(4.6, .1, 1.2, M.steelDark(), { cut: false }); shelf.position.set(-.4, 2.05, -3.5); gas.add(shelf);
    const gasNames = [['CF₄', '#c8f0a8'], ['C₄F₈', '#a8e0d0'], ['O₂', '#ff8a7a'], ['Ar', '#80d1e3']], mfcs = [];
    gasNames.forEach(([n, col], i) => {
      const x = -2.0 + i * 1.05;
      const m = ctx.box(.5, .7, .6, M.plastic('#5b6b7d', { metalness: .2 }), { cut: false, r: .05 }); m.position.set(x, 2.45, -3.5); gas.add(m); mfcs.push(m);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(.42, .21), new THREE.MeshBasicMaterial({ map: textTex([n], { bg: col, fg: '#111', w: 128, h: 64, font: 'bold 32px Pretendard, sans-serif' }), toneMapped: false })); tag.position.set(0, .18, .305); m.add(tag);
      gas.add(ctx.tube([[x, 2.8, -3.5], [x, 3.1, -3.5], [x, 3.1, -3.0]], .05, tubeM));
    });
    gas.add(ctx.tube([[-2.0, 3.1, -3.0], [1.15, 3.1, -3.0], [.3, 3.1, -3.0], [.3, 2.3, -3.0], [.3, 2.3, -2.95]], .06, tubeM));
    const manifold = ring(2.95, .06, tubeM, TAU * .75); manifold.position.y = 2.3; gas.add(manifold);
    const nozzles = []; C.updateMatrixWorld();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + i * (Math.PI * 1.5) / 5; const n = ctx.cyl(.05, .45, M.steelDark(), { cut: false }); n.position.set(Math.sin(a) * 2.6, 2.3, Math.cos(a) * 2.6); n.lookAt(C.localToWorld(V(0, 2.3, 0))); n.rotateX(Math.PI / 2); gas.add(n); nozzles.push(n); }
    // OES: quartz window -> optical fibre -> spectrometer (spectrum screen)
    const oesWin = ctx.cyl(.22, .06, M.quartz(), { cut: false }); oesWin.rotation.z = Math.PI / 2; oesWin.position.set(-2.72, 1.75, 0); C.add(oesWin);
    C.add(ctx.tube([[-2.78, 1.75, 0], [-3.3, 1.75, 0], [-3.6, 2.6, -.5], [-3.8, 2.6, -1.2]], .03, M.plastic('#f2a33a')));
    const oes = ctx.box(1.4, .9, .8, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .05 }); oes.position.set(-4.1, 2.75, -1.6); C.add(oes);
    const spec = document.createElement('canvas'); spec.width = 256; spec.height = 128; const specT = new THREE.CanvasTexture(spec); specT.colorSpace = THREE.SRGBColorSpace;
    const sg = spec.getContext('2d');
    const drawSpec = (co, on) => {
      sg.fillStyle = '#081016'; sg.fillRect(0, 0, 256, 128); sg.strokeStyle = '#1f3a4a'; sg.beginPath(); sg.moveTo(10, 112); sg.lineTo(250, 112); sg.stroke();
      sg.strokeStyle = '#5df59a'; sg.lineWidth = 2; sg.beginPath();
      for (let x = 10; x <= 250; x++) { let y = 4 + 3 * rnd(x); for (const [c, h] of [[60, .55], [96, co], [150, .35], [205, .7]]) y += on * h * 85 * Math.exp(-((x - c) ** 2) / 10); sg.lineTo(x, 112 - y); }
      sg.stroke(); sg.fillStyle = '#ffcf5a'; sg.font = 'bold 16px Pretendard, sans-serif'; sg.fillText('CO', 88, 18); specT.needsUpdate = true;
    };
    const oScr = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .58), new THREE.MeshBasicMaterial({ map: specT, toneMapped: false })); oScr.position.set(0, .04, .41); oes.add(oScr);
    // pump: pendulum valve + turbo + dry pump
    const pp = [-1.45, 0, 1.45];
    const port = ctx.cyl(.42, .45, M.steel(), { cut: false }); port.position.set(pp[0], -.2, pp[2]); C.add(port);
    const pend = ctx.box(1.6, .2, 1.05, M.steelDark(), { cut: false, r: .04 }); pend.position.set(pp[0] - .3, -.5, pp[2]); C.add(pend);
    const turbo = ctx.cyl(.5, .62, M.steel({ color: '#d5d9de' }), { cut: false }); turbo.position.set(pp[0], -.92, pp[2]); C.add(turbo);
    for (let i = 0; i < 5; i++) { const f = ctx.cyl(.52, .02, M.steelDark(), { cut: false }); f.position.y = -.25 + i * .12; turbo.add(f); }
    C.add(ctx.tube([[pp[0] - .5, -1.05, pp[2]], [pp[0] - 1.6, -1.05, pp[2]], [pp[0] - 1.6, -1.05, pp[2] - 1.0]], .1, M.steel()));
    const dry = ctx.box(1.2, .6, .8, M.plastic('#3d5a80', { metalness: .3, roughness: .35 }), { cut: false, r: .08 }); dry.position.set(pp[0] - 1.9, -1.0, pp[2] - 1.6); C.add(dry);

    explode(top, [0, 1.7, 0]); explode(wafer, [0, .9, 0]); explode(focus, [0, .6, 0]); explode(esc, [0, .35, 0]); explode(elec, [0, .35, 0]);

    // ions (vertical) · product flow in the chamber
    const ionP = points(80, '#ff4fd0', .11); C.add(ionP);
    const prodP = points(80, '#3fa86a', .08); C.add(prodP);
    const iPos = ionP.geometry.attributes.position, gPos = prodP.geometry.attributes.position;
    const iD = [...Array(80)].map((_, i) => { const a = rnd(i) * Math.PI * 1.5 + Math.PI / 2, r = Math.sqrt(rnd(i + 1)) * 1.45; return [Math.sin(a) * r, Math.cos(a) * r, rnd(i + 2)]; });

    // ===== etch cross-section zoom =====
    const Z = add(new THREE.Group()); Z.position.set(5.8, 2.45, .4); Z.scale.setScalar(.5);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 12.2, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 1.9; Z.add(frame);
    const bulk = ctx.box(10.4, 2.3, 7.4, M.siBulk(), { cut: false }); bulk.position.y = -2.95; Z.add(bulk);
    const oxM = M.film('#8e9fd6', { roughness: .35, clearcoat: .3 }), prM = M.plastic('#c7743c', { roughness: .45 }), polyM = M.film('#7a4a2a', { transparent: true, opacity: .8 });
    const yS = -1.8, Tf = 2.6, yF = yS + Tf, PRh = 1.2;
    const pil = [[-5.2, -3.1], [-1.1, 1.5], [2.3, 5.2]], opn = [[-3.1, -1.1, 1], [1.5, 2.3, .62]]; // [x0,x1,speed ratio]
    const ox = new THREE.Group(); Z.add(ox);
    const prs = [], walls = [];
    pil.forEach(([a, b]) => {
      const o = ctx.box(b - a, Tf, 7.4, oxM, { cut: false }); o.position.set((a + b) / 2, yS + Tf / 2, 0); ox.add(o);
      const p = ctx.box(b - a, PRh, 7.4, prM, { cut: false }); p.position.set((a + b) / 2, yF + PRh / 2, 0); Z.add(p); prs.push(p);
    });
    const bottoms = opn.map(([a, b, r]) => {
      const o = ctx.box(b - a, 1, 7.4, oxM, { cut: false }); o.position.x = (a + b) / 2; ox.add(o);
      for (const x of [a + .04, b - .04]) { const w = ctx.box(.08, 1, 7.4, polyM, { cut: false }); w.position.x = x; w.userData.noShadow = true; Z.add(w); walls.push({ w, r }); }
      return { o, a, b, r };
    });
    const zGlow = new THREE.Group(); Z.add(zGlow);
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 7.4).rotateX(-Math.PI / 2), glowM('#7f6bff', 0, radTex)); s.position.y = 5.4 + i * .65; s.userData.noShadow = true; zGlow.add(s); }
    // ions (vertical lines) · radicals (random) · products
    const ions = [...Array(12)].map((_, i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), glowM('#ff4fd0', 1))); const t = new THREE.Mesh(new THREE.CylinderGeometry(.025, .1, 1.5, 8, 1, true), glowM('#ff8fe0', .45)); t.position.y = .85; g.add(t); g.userData.noShadow = true; Z.add(g); return g; });
    const rads = [...Array(14)].map((_, i) => { const g = i % 3 === 0 ? cf2() : F(); Z.add(g); return g; });
    const prods = [...Array(8)].map((_, i) => { const g = i % 2 ? co() : sif4(); Z.add(g); return g; });
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.18, .022, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.75, 1.29, -.65); C.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.2, 3.8), V(-5.3, 8.0, 3.8)];

    // ===== labels =====
    label(coil, 'ICP coil (planar spiral)', 'Inductive coil', { at: [-1.6, 3.05, -.6], sub: 'induced electric field -> high-density plasma', dir: [-1, -.6] });
    label(win, 'Ceramic window', 'Al₂O₃ window', { at: [-2.0, 2.78, 1.6], dir: [-1, .1] });
    label(sMatch, 'Source RF + matching network', 'Source (density)', { at: [-.6, .3, -.2], dir: [-.3, -1] });
    label(gens[1], 'Bias RF', 'Bias (ion energy)', { at: [0, .5, 0], dir: [.5, -1] });
    label(glow, 'ICP plasma', 'High-density plasma', { at: [-.9, 2.2, 1.0], dir: [1, -.3], steps: [0, 1, 3] });
    label(esc, 'Electrostatic chuck ESC', 'E-chuck + backside He cooling', { at: [-1.2, 1.1, .6], dir: [-1, .5] });
    label(base, 'Bottom electrode (cooling channels)', 'Cathode', { at: [-1.5, .7, .9], dir: [-1, .7], steps: [0, 1] });
    label(focus, 'Focus ring', 'Edge ring', { at: [-1.4, 1.3, 1.0], sub: 'corrects the edge sheath', dir: [-1, -.1] });
    label(wafer, 'Si wafer 300 mm', 'SiO₂ + PR pattern', { at: [.3, 1.28, -.9], dir: [.3, -1], dist: 110 });
    label(mfcs[1], 'Etch gas + MFC', 'CF₄ · C₄F₈ · O₂ · Ar', { at: [.5, .3, 0], dir: [.5, -1] });
    label(nozzles[3], 'Gas injection nozzle', 'Gas injector', { dir: [-1, -.3], steps: [0] });
    label(oes, 'OES spectrometer', 'Endpoint detection', { at: [0, .45, 0], sub: 'endpoint from the change in emission lines', dir: [-1, -.4] });
    label(pend, 'Pendulum pressure valve', 'Pendulum valve', { at: [-.6, 0, .5], dir: [-1, .3] });
    label(turbo, 'Turbo pump', 'Turbo pump', { at: [.3, -.1, .4], dir: [1, .4] });
    label(bulk, 'Si substrate (p-type, (100))', 'Bulk Si', { at: [5.2, -.4, 3.7], dir: [1, .3] });
    label(ox, 'Target film SiO₂', 'Target film', { at: [4.6, -.2, 3.7], dir: [1, .1] });
    label(prs[2], 'PR mask', 'Photoresist', { at: [1.4, .3, 3.7], dir: [1, -.3] });
    label(walls[1].w, 'Sidewall passivation', 'CFₓ polymer', { at: [0, -.2, 3.7], dir: [1, .6], steps: [2, 3] });
    label(ions[3], 'Ions (normal incidence)', 'Ar⁺ · CFₓ⁺', { steps: [1, 2], dir: [1, -.4] });
    label(rads[1], 'F radicals', 'no charge · random', { steps: [0, 1], dir: [-1, -.5] });
    label(prods[0], 'SiF₄ product', 'volatile -> exhausted', { steps: [2, 3], dir: [-1, -.3] });
    label(prods[1], 'CO', 'Products', { steps: [2], dir: [1, -.3] });
    label(bottoms[1].o, 'narrow holes are slower', 'ARDE (RIE lag)', { at: [0, .5, 3.7], dir: [1, .7], steps: [2] });

    const iv = { pos: [8.4, 5.2, 12.8], target: [5.7, 2.6, 0] };
    const steps = [
      { name: 'ICP ignition · radicals', dur: 7, text: 'RF current in the coil creates an induced electric field through the ceramic window and lights a high-density plasma. CF₄ and C₄F₈ break up into F and CFₓ radicals, which have no charge and move in all directions.' },
      { name: 'Bias · sheath acceleration', dur: 7, text: 'A separate bias RF on the bottom electrode builds a sheath in front of the wafer, and positive ions are accelerated perpendicular to the wafer. The ICP sets the density and the bias sets the ion energy independently.' },
      { name: 'Anisotropic etch', dur: 9, text: 'Ions strike the bottom, weakened by attached radicals, and remove it as SiF₄ and CO. The sidewalls get fewer ion hits and are covered with CFₓ polymer, so they are etched less sideways. Narrow holes are slower because supply and removal are blocked (ARDE).', view: iv },
      { name: 'Exhaust · endpoint', dur: 8, text: 'Volatile products leave through the pump. When the SiO₂ is fully etched and Si is exposed, the OES catches the drop in product emission (CO etc.) and stops; a little overetch is added so even narrow holes open.' },
    ];
    let lastSpec = -1;

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const on = step === 0 ? sm(.05, .3, k) : 1;
        glow.userData.set(on * (.92 + .08 * Math.sin(time * 9))); pl.intensity = on * 8;
        coilM.emissiveIntensity = on * (.25 + .15 * Math.sin(time * 6));
        const bias = step >= 1 ? 1 : 0;
        iD.forEach(([x, z, r], i) => { const u = (time * 1.6 + r) % 1; iPos.setXYZ(i, bias ? x : -999, 1.9 - u * .6, z); });
        iPos.needsUpdate = true;
        const pOn = step >= 2 ? 1 : 0;
        iD.forEach(([x, z, r], i) => { const u = (time * .4 + r) % 1, rr = Math.hypot(x, z) || 1; const ex = V(x / rr * 2.2, .9, z / rr * 2.2).lerp(V(pp[0] * .9, .25, pp[2] * .9), Math.max(0, u * 2 - 1)); const p = V(x, 1.4, z).lerp(ex, Math.min(1, u * 2)); gPos.setXYZ(i, pOn && i % 2 ? p.x : -999, p.y, p.z); });
        gPos.needsUpdate = true;
        // etch depth (stops at Tf = Si exposed)
        const e2 = ph(2), e3 = ph(3);
        const dA = Math.min(Tf, Tf * (e2 * .82 + e3 * .4));
        bottoms.forEach((b) => { const d = Math.min(Tf, dA * b.r + (b.r < 1 ? e3 * Tf * .45 : 0)); const h = Math.max(.001, Tf - d); b.o.scale.y = h; b.o.position.y = yS + h / 2; b.o.visible = h > .01; b.d = d; });
        walls.forEach(({ w, r }, i) => { const d = bottoms[i >> 1].d; w.visible = d > .05; w.scale.y = Math.max(.001, d); w.position.y = yF - d / 2; });
        const er = .25 * (e2 + e3 * .5); prs.forEach((p) => { p.scale.y = (PRh - er) / PRh; p.position.y = yF + (PRh - er) / 2; });
        zGlow.children.forEach((s, i) => { if (s.material) s.material.opacity = on * .05 * (1 + i * .3); });
        // atomic-scale motion
        ions.forEach((g, i) => {
          const r = rnd(i + 30), u = (time * .9 + r) % 1, o = opn[i % 2], x = i < 8 ? o[0] + .2 + rnd(i + 31) * (o[1] - o[0] - .4) : -4.5 + rnd(i + 33) * 9;
          const b = bottoms[i % 2], floor = i < 8 ? yF - (b.d ?? 0) : yF + PRh;
          g.visible = bias === 1 && step < 3 || (step === 3 && k < .6); g.position.set(x, floor + .2 + (1 - u) * 7.5, (rnd(i + 32) - .5) * 5.5);
        });
        rads.forEach((g, i) => {
          const r = rnd(i + 50), t = time * .5 + r * 10;
          g.visible = on > .3; g.position.set(Math.sin(t * 1.3 + i) * 4.4, 4.0 + Math.sin(t * .9 + i * 2) * 1.8 + 1.2, Math.cos(t * 1.1 + i) * 3); g.rotation.set(t, t * 1.3, 0);
        });
        prods.forEach((g, i) => {
          const u = (time * .35 + i / 8) % 1, b = bottoms[i % 2], x = (b.a + b.b) / 2;
          g.visible = step >= 2 && !(step === 3 && k > .75); g.position.set(x + Math.sin(u * 6 + i) * .3 * u * 3, yF - (b.d ?? 0) + .4 + u * 8, (rnd(i + 70) - .5) * 5); g.rotation.set(time + i, i, time);
        });
        const coLvl = step < 2 ? .25 : step === 2 ? .85 : .85 * (1 - sm(.3, .7, k)) + .1;
        const key = Math.round(coLvl * 20) + (on > .5 ? 100 : 0);
        if (key !== lastSpec) { lastSpec = key; drawSpec(coLvl, on); }
        const a = loupe.getWorldPosition(V(0, 0, 0)), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
