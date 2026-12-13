// RF/DC magnetron sputter (sputter-up) cross-section + atom zoom: Ar⁺ collision -> cascade -> flight -> oxide film growth (O₂ reactive)
import { THREE, M, atom, bond } from '../core.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- helpers in this file ----
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const softTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.65)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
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
function ring(R, tube, mat, arc = Math.PI * 1.5) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 12, 90, arc), mat); m.rotation.x = -Math.PI / 2; return m; }
const _xm = {};
function atomX(color, r) { _xm[color] ??= new THREE.MeshPhysicalMaterial({ color, roughness: .26, clearcoat: .7, clearcoatRoughness: .15 }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), _xm[color]); m.scale.setScalar(r); m.userData.noShadow = true; return m; }
const EL = { In: ['#a67573', .52], Sn: ['#668080', .5], O: ['#e0342a', .34], Ar: ['#80d1e3', .44] };
const at = (e) => e === 'O' ? atom('O') : atomX(...EL[e]);

export default {
  title: 'Magnetron sputtering — chamber cross-section and oxide film growth (Ar⁺ + O₂ reactive)',
  spec: 'Substrate: alkali-free glass (small test piece, face down in a rotating holder) · target: oxide sintered ceramic · sputter-up · magnets and gaps exaggerated, atoms and chamber on different scales',
  view: { pos: [3.4, 9.0, 20.5], target: [1.0, 3.3, 0] },
  exposure: .95, aspect: 1.75, shadowBox: 12, clipZ: 0,
  build(ctx) {
    const { add, label, explode } = ctx;
    const steel = M.steel(), sect = M.section(), copper = M.cu();

    // ===== chamber =====
    const C = add(new THREE.Group()); C.position.set(-2.6, 1.3, 0);
    const body = ctx.lathe([[1.35, 0], [2.8, 0], [2.8, 3.3], [3.1, 3.3], [3.1, 3.45], [2.6, 3.45], [2.6, .2], [1.35, .2], [1.35, 0]], steel, { capMat: sect });
    C.add(body);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, leg = ctx.cyl(.09, 1.3, M.steelDark(), { cut: false }); leg.position.set(Math.sin(a) * 2.4, -.65, Math.cos(a) * 2.4); C.add(leg); }
    const lidG = new THREE.Group(); C.add(lidG);
    lidG.add(ctx.lathe([[.16, 3.45], [3.1, 3.45], [3.1, 3.75], [.16, 3.75], [.16, 3.45]], M.steel(), { capMat: sect }));

    // ===== magnetron cathode (bottom centre) =====
    const cath = new THREE.Group(); C.add(cath);
    cath.add(ctx.lathe([[0, -.62], [1.32, -.62], [1.32, .2], [1.22, .2], [1.22, -.5], [0, -.5], [0, -.62]], M.steelDark(), { capMat: sect }));
    const yoke = ctx.lathe([[0, -.5], [1.2, -.5], [1.2, -.4], [0, -.4], [0, -.5]], M.steelDark({ color: '#5b6068' }), { capMat: M.section({ color: '#7d828a' }) }); cath.add(yoke);
    const magN = ctx.lathe([[0, -.4], [.28, -.4], [.28, .16], [0, .16], [0, -.4]], M.steel({ color: '#d9dadf' }), { capMat: M.plastic('#c8463c', { roughness: .5 }) }); cath.add(magN);
    const magS = ctx.lathe([[.86, -.4], [1.14, -.4], [1.14, .16], [.86, .16], [.86, -.4]], M.steel({ color: '#d9dadf' }), { capMat: M.plastic('#3c6fc8', { roughness: .5 }) }); cath.add(magS);
    const back = ctx.lathe([[0, .2], [1.2, .2], [1.2, .38], [0, .38], [0, .2]], copper, { capMat: M.cu({ roughness: .5 }) }); cath.add(back);
    const waterM = M.plastic('#2a7fd4', { roughness: .15, clearcoat: 1 });
    for (const R of [.45, .7, .95]) { const w = ring(R, .05, waterM); w.position.y = .26; cath.add(w); }
    // oxide target: the racetrack groove (erosion) is visible in the section
    const tgtM = M.plastic('#4c5649', { roughness: .55, clearcoat: .1 });
    const target = ctx.lathe([[0, .38], [1.15, .38], [1.15, .62], [.98, .62], [.92, .58], [.84, .51], [.72, .47], [.6, .5], [.52, .56], [.45, .62], [0, .62], [0, .38]], tgtM, { capMat: M.plastic('#3e463c', { roughness: .8 }) });
    cath.add(target);
    const shield = ctx.lathe([[1.22, -.1], [1.32, -.1], [1.32, .72], [1.18, .72], [1.18, .66], [1.22, .66], [1.22, -.1]], M.steel({ color: '#cbd0d6' }), { capMat: sect }); cath.add(shield);
    // magnetic field lines (N -> S, tunnel shape above the target)
    const fieldM = glowM('#1f9bff', .75), fields = new THREE.Group(); cath.add(fields);
    for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const [r0, r1, h] of [[.14, 1.0, .78], [.2, .96, .6], [.26, .9, .44]]) {
      const pts = []; for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI, r = (r0 + r1) / 2 - (r1 - r0) / 2 * Math.cos(t), y = .16 + h * Math.sin(t); pts.push(V(ux * r + (uz ? .012 : 0), y, uz * r + (ux ? .012 : 0))); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .011, 6), fieldM); m.userData.noShadow = true; fields.add(m);
    }
    // racetrack plasma ring (just above the target)
    const glowRing = new THREE.Group(); cath.add(glowRing);
    [[.1, .85], [.17, .45], [.27, .2]].forEach(([t, o]) => { const m = ring(.71, t, glowM('#d77bff', 0)); m.position.y = .72; m.material.userData.o = o; m.userData.noShadow = true; glowRing.add(m); });
    const pl = new THREE.PointLight('#d27aff', 0, 5, 1.6); pl.position.set(-.5, 1.0, -.5); C.add(pl);
    // cooling water · power wiring (below the cathode)
    C.add(ctx.tube([[-.3, -.62, -.2], [-.3, -1.0, -.2], [-1.6, -1.0, -.2]], .06, M.plastic('#2a7fd4')));
    C.add(ctx.tube([[.3, -.62, -.2], [.3, -1.1, -.2], [-1.6, -1.1, -.4]], .06, M.plastic('#d4472a')));
    const feed = ctx.cyl(.16, .3, M.ceramic(), { cut: false }); feed.position.set(0, -.75, -.5); C.add(feed);
    C.add(ctx.tube([[0, -.9, -.5], [0, -1.05, -.5], [0, -1.05, 1.5], [-3.55, -1.05, 1.5]], .07, M.plastic('#1d1f23', { roughness: .6 }), .3));
    const psu = ctx.box(1.5, 1.2, 1.0, M.plastic('#d9dde3', { metalness: .25 }), { cut: false, r: .06 }); psu.position.set(-4.3, -.7, 1.5); C.add(psu);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.95, .4), new THREE.MeshBasicMaterial({ map: textTex(['DC · RF 13.56 MHz'], { font: 'bold 30px Pretendard, sans-serif' }), toneMapped: false })); scr.position.set(0, .22, .51); psu.add(scr);

    // ===== shutter (rotating arm) =====
    const piv = [-1.55, -1.25];
    const shaft = ctx.cyl(.06, 1.0, M.steel(), { cut: false }); shaft.position.set(piv[0], .7, piv[1]); C.add(shaft);
    const shut = new THREE.Group(); shut.position.set(piv[0], 1.18, piv[1]); C.add(shut);
    const blade = ctx.cyl(1.22, .04, M.steel({ color: '#c9ced5' }), { cut: false, seg: 64 }); blade.position.set(-piv[0], 0, -piv[1]); shut.add(blade);
    const armP = ctx.box(.12, .04, 2.0, M.steel(), { cut: false }); armP.position.set(-piv[0] / 2, 0, -piv[1] / 2); armP.rotation.y = Math.atan2(-piv[0], -piv[1]); shut.add(armP);

    // ===== substrate holder (top, rotating · heated) =====
    const holder = new THREE.Group(); holder.position.y = 2.9; lidG.add(holder);
    const plate = ctx.cyl(1.55, .1, M.steel({ color: '#d7dbe0' }), { cut: false, seg: 72 }); holder.add(plate);
    const clips = [0, 1, 2, 3].map((i) => { const c = ctx.box(.16, .08, .16, M.steelDark(), { cut: false }); const a = i * TAU / 4 + TAU / 8; c.position.set(Math.cos(a) * .9, -.08, Math.sin(a) * .9); holder.add(c); return c; });
    const glass = ctx.box(1.25, .06, 1.25, M.glass(), { cut: false }); glass.position.y = -.08; holder.add(glass);
    const coat = ctx.box(1.25, .02, 1.25, M.film('#b9c88a', { transparent: true, opacity: .0 }), { cut: false }); coat.position.y = -.12; holder.add(coat);
    const heater = ctx.cyl(1.4, .12, M.ceramic({ color: '#e6e1d6' }), { cut: false }); heater.position.y = 3.22; lidG.add(heater);
    const coils = [.5, .9, 1.25].map((R) => { const r = new THREE.Mesh(new THREE.TorusGeometry(R, .03, 8, 60), new THREE.MeshStandardMaterial({ color: '#552', emissive: '#ff5a1a', emissiveIntensity: .6 })); r.rotation.x = -Math.PI / 2; r.position.y = 3.29; lidG.add(r); return r; });
    const drive = ctx.cyl(.08, 1.4, M.steel(), { cut: false }); drive.position.y = 3.6; lidG.add(drive);
    const motor = ctx.cyl(.32, .55, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .04 }); motor.position.y = 4.2; lidG.add(motor);

    // ===== gas (Ar · O₂) · pump (cryo) =====
    const gas = new THREE.Group(); C.add(gas);
    const tubeM = M.steel({ roughness: .22 });
    const shelf = ctx.box(2.6, .1, 1.1, M.steelDark(), { cut: false }); shelf.position.set(-.6, 2.05, -3.5); gas.add(shelf);
    const mfcs = [['Ar', '#80d1e3'], ['O₂', '#ff8a7a']].map(([n, col], i) => {
      const x = -1.2 + i * 1.2;
      const m = ctx.box(.5, .7, .6, M.plastic('#5b6b7d', { metalness: .2 }), { cut: false, r: .05 }); m.position.set(x, 2.45, -3.5); gas.add(m);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(.42, .21), new THREE.MeshBasicMaterial({ map: textTex([n], { bg: col, fg: '#111', w: 128, h: 64, font: 'bold 36px Pretendard, sans-serif' }), toneMapped: false })); tag.position.set(0, .18, .305); m.add(tag);
      const lcd = ctx.box(.3, .1, .02, new THREE.MeshBasicMaterial({ color: '#36e07a' }), { cut: false }); lcd.position.set(0, -.08, .305); m.add(lcd);
      gas.add(ctx.tube([[x, 2.8, -3.5], [x, 3.05, -3.5], [x, 3.05, -3.0]], .05, tubeM)); return m;
    });
    gas.add(ctx.tube([[-1.2, 3.05, -3.0], [0, 3.05, -3.0], [0, 3.05, -2.55], [0, 1.0, -2.55], [-.5, 1.0, -1.6]], .06, tubeM));
    const pPort = [-2.75, 1.8, 0];
    C.add(ctx.tube([[-2.6, 1.8, -.6], [-3.4, 1.8, -.6]], .32, M.steel()));
    const gate = ctx.box(.35, .95, .95, M.steelDark(), { cut: false, r: .04 }); gate.position.set(-3.55, 1.8, -.6); C.add(gate);
    const gateAct = ctx.cyl(.16, .5, M.plastic('#2c3440'), { cut: false }); gateAct.position.set(-3.55, 2.5, -.6); C.add(gateAct);
    const cryo = ctx.cyl(.48, 1.3, M.steel({ color: '#cfd4da' }), { cut: false }); cryo.rotation.z = Math.PI / 2; cryo.position.set(-4.35, 1.8, -.6); C.add(cryo);
    const head = ctx.cyl(.26, .7, M.plastic('#3d5a80', { metalness: .3 }), { cut: false }); head.position.set(-4.6, 1.0, -.6); C.add(head);
    C.add(ctx.tube([[-4.6, .65, -.6], [-4.6, .1, -.6], [-4.6, .1, .5]], .06, M.plastic('#2a2d33')));
    const vp = ctx.cyl(.4, .05, M.quartz(), { cut: false }); vp.rotation.x = Math.PI / 2; vp.position.set(.5, 1.9, -2.77); C.add(vp);
    const vpF = new THREE.Mesh(new THREE.TorusGeometry(.44, .05, 10, 48), M.steelDark()); vpF.position.set(.5, 1.9, -2.76); C.add(vpF);

    explode(lidG, [0, 1.6, 0]); explode(shut, [0, .9, 0]); explode(target, [0, .55, 0]); explode(back, [0, .3, 0]); explode(fields, [0, .55, 0]); explode(glowRing, [0, .55, 0]);

    // sputtered atom flight (racetrack -> shutter or substrate)
    const NP = 260, flyM = new THREE.MeshStandardMaterial({ color: '#c9a58a', emissive: '#3a2618', roughness: .4 });
    const fly = new THREE.InstancedMesh(new THREE.SphereGeometry(.028, 8, 6), flyM, NP); fly.userData.noShadow = true; C.add(fly);
    const fdat = [...Array(NP)].map((_, i) => { const a = rnd(i) * TAU, r = .62 + (rnd(i + 5) - .5) * .32; let x0 = Math.sin(a) * r, z0 = Math.cos(a) * r; const tx = (rnd(i + 7) - .5) * 1.8, tz = (rnd(i + 8) - .5) * 1.8; return { x0, z0, tx, tz, ph: rnd(i + 9) }; });
    const ionP = points(60, '#ff63d8', .1); C.add(ionP);
    const mtx = new THREE.Matrix4(), pv = V(0, 0, 0);

    // ===== atom zoom: target surface below · glass substrate above =====
    const Z = add(new THREE.Group()); Z.position.set(5.8, 2.45, .4); Z.scale.setScalar(.48);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 12.6, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 1.7; Z.add(frame);
    const tBlock = ctx.box(10.4, 1.6, 7.4, M.plastic('#4c5649', { roughness: .6 }), { cut: false }); tBlock.position.y = -3.9; Z.add(tBlock);
    const lat = [];
    for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 10; ix++) for (let iz = 0; iz < 7; iz++) {
      const j = ix * 7 + iz, o = (ix + iz + iy) % 2 === 0, e = o ? 'O' : rnd(j + 3) < .1 ? 'Sn' : 'In';
      const a = at(e); a.position.set(-4.6 + ix * 1.02, -2.85 + iy * .78, -3.1 + iz * 1.03); a.userData.base = a.position.clone(); a.userData.e = e; Z.add(a); if (iy === 1) lat.push(a);
    }
    const gTop = 7.2;
    const gBlock = ctx.box(10.4, 1.3, 7.4, M.glass({ thickness: 1.2 }), { cut: false }); gBlock.position.y = gTop + .65; Z.add(gBlock);
    const iFilm = ctx.box(10.3, 1, 7.3, M.film('#b9c88a', { transparent: true, opacity: .55 }), { cut: false }); iFilm.userData.noShadow = true; Z.add(iFilm);
    const fAtoms = [];
    for (let ix = 0; ix < 10; ix++) for (let iz = 0; iz < 7; iz++) { const j = ix * 7 + iz + 300, e = (ix + iz) % 2 ? 'O' : rnd(j) < .1 ? 'Sn' : 'In'; const a = at(e); a.position.set(-4.6 + ix * 1.02 + (rnd(j + 1) - .5) * .3, gTop - .4 - rnd(j + 2) * .12, -3.1 + iz * 1.03 + (rnd(j + 4) - .5) * .3); Z.add(a); fAtoms.push(a); }
    // ions · electrons · neutral Ar · sputtered atoms · O₂
    const ions = [...Array(6)].map((_, i) => { const g = new THREE.Group(), a = atomX('#80d1e3', .44); g.add(a); const halo = new THREE.Mesh(new THREE.SphereGeometry(.55, 16, 12), glowM('#ff63d8', .22)); g.add(halo); const tail = new THREE.Mesh(new THREE.CylinderGeometry(.04, .2, 1.8, 8, 1, true), glowM('#ff8fe0', .4)); tail.position.y = 1.1; g.add(tail); Z.add(g); return g; });
    const hits = ions.map((_, i) => lat[[12, 27, 41, 53, 20, 60][i]]);
    const ejected = hits.map((h) => { const a = at(h.userData.e); Z.add(a); return a; });
    const flyers = [...Array(10)].map((_, i) => { const a = at(['In', 'O', 'In', 'Sn', 'O', 'In', 'O', 'In', 'O', 'In'][i]); Z.add(a); return a; });
    const neutral = [...Array(7)].map((_, i) => { const a = atomX('#80d1e3', .44); Z.add(a); return a; });
    const o2 = [...Array(6)].map(() => { const g = new THREE.Group(), a = atom('O'), b = atom('O'); a.position.x = -.3; b.position.x = .3; g.add(a, b, bond(V(-.3, 0, 0), V(.3, 0, 0), .09)); Z.add(g); return g; });
    const eTrails = [...Array(3)].map(() => { const g = new THREE.BufferGeometry().setFromPoints([...Array(60)].map(() => V(0, 0, 0))); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#19b6ff', transparent: true, opacity: .8 })); Z.add(l); return l; });
    const eDots = points(3, '#7fe9ff', 1.0); Z.add(eDots);
    const zField = new THREE.Group(); Z.add(zField);
    for (const z of [-2.5, 0, 2.5]) { const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI; pts.push(V(-4.8 * Math.cos(t), -2.2 + 3.2 * Math.sin(t), z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .04, 6), glowM('#1f9bff', .35)); zField.add(m); }
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.0, .64, -.72); cath.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.6, 3.8), V(-5.3, 8.0, 3.8)];

    // ===== labels =====
    label(body, 'Chamber wall', 'SUS · grounded', { at: [-2.2, 2.6, -1.6], dir: [-1, -.5], steps: [2] });
    label(target, 'Oxide target', 'oxide sintered body', { at: [-.5, .62, .5], sub: 'negative potential (cathode)', dir: [-1, .15] });
    label(target, 'racetrack erosion groove', 'Racetrack', { at: [.72, .48, .01], sub: 'digs deep only under the magnetic tunnel', dir: [1, .5], dist: 70 });
    label(back, 'Backing plate + cooling water', 'Cu backing plate', { at: [-.9, .3, .6], dir: [-1, .5] });
    label(magN, 'permanent magnet N', 'Center pole', { at: [.01, -.1, .14], dir: [-.3, 1], steps: [0, 1] });
    label(magS, 'permanent magnet S', 'Outer ring', { at: [1.0, -.1, .01], dir: [1, .6], steps: [0, 1] });
    label(fields, 'magnetic field lines', 'B field tunnel', { at: [.6, .95, .012], dir: [1, -.2], steps: [0, 1] });
    label(glowRing, 'plasma ring', 'Ar glow', { at: [-.5, .8, -.5], sub: 'where electrons are trapped', dir: [-1, -.4] });
    label(shield, 'Ground shield', 'Dark-space shield', { at: [-1.25, .5, .3], dir: [-1, .7], steps: [0, 1] });
    label(blade, 'Shutter', 'Shutter', { at: [-.6, .03, -.3], sub: 'covers the substrate during pre-sputter', dir: [-1, -.3] });
    label(holder, 'Substrate holder (rotating)', 'Rotating holder', { at: [-1.2, .05, 0], dir: [-1, -.4] });
    label(glass, 'Alkali-free glass substrate', 'Glass (facing down)', { at: [.3, -.04, .3], dir: [1, -.5] });
    label(heater, 'Substrate heater', 'Lamp/coil heater', { at: [-1, .08, -.5], dir: [-1, -.8], steps: [2] });
    label(mfcs[0], 'Gas Ar · O₂', 'MFC', { at: [.6, .3, 0], dir: [.3, -1] });
    label(psu, 'DC / RF power', '+ matching network', { at: [0, .6, 0], sub: 'insulating targets use RF', dir: [.4, -1] });
    label(cryo, 'Cryopump', 'Cryo pump', { at: [0, .45, .2], dir: [-1, -.3] });
    label(gate, 'Gate valve', 'Gate valve', { at: [0, .45, .4], dir: [-1, -.9], steps: [2] });
    label(tBlock, 'Oxide target surface', 'Target', { at: [5.2, .3, 3.7], dir: [1, .3] });
    label(gBlock, 'Alkali-free glass', 'Substrate', { at: [5.2, 0, 3.7], dir: [1, -.3] });
    label(iFilm, 'oxide film', 'Oxide', { at: [5.15, 0, 3.65], dir: [1, .2], steps: [2, 3] });
    label(ions[1], 'Ar⁺ ions', 'accelerated toward the negative target', { steps: [1, 2], dir: [1, -.4] });
    const eAnchor = new THREE.Object3D(); Z.add(eAnchor);
    label(eAnchor, 'trapped electrons e⁻', 'E×B drift · cycloid', { steps: [0], dir: [-1, .5] });
    label(neutral[2], 'Ar (neutral)', 'Argon', { steps: [0], dir: [1, -.6] });
    label(ejected[1], 'ejected atoms', 'Sputtered In/O', { steps: [1], dir: [-1, -.3] });
    label(o2[2], 'O₂', 'Reactive gas', { steps: [3], dir: [1, .2] });

    const steps = [
      { name: 'Discharge · magnetic confinement', dur: 7, text: 'Applying a negative voltage to the target ionizes Ar and ignites the discharge. Electrons are trapped by the magnetic field from the magnets behind and the electric field (E×B) and circle just above the target, so ionization concentrates in that ring.' },
      { name: 'Ar⁺ collision · cascade', dur: 8, text: 'Ar⁺ accelerated toward the negative target hits the surface, momentum passes through the lattice in a chain, and atoms that receive more energy than the surface binding energy are ejected. With the shutter closed, the surface contamination layer is removed first (pre-sputter).', view: { pos: [8.4, 3.0, 11.5], target: [5.6, 1.5, 0] } },
      { name: 'Shutter opens · flight', dur: 8, text: 'When the shutter opens, the ejected atoms fly at a few eV and reach the substrate. At higher pressure they collide with Ar and scatter. Rotating the substrate holder evens out the thickness.' },
      { name: 'O₂ reactive growth', dur: 8, text: 'A little O₂ is mixed in to set the oxygen content of the film. The free electrons of oxide film come from Sn⁴⁺ doping and oxygen vacancies, so too little O₂ raises absorption and too much cuts carriers; there is an optimum.', view: { pos: [8.4, 7.4, 11.5], target: [5.6, 4.6, 0] } },
    ];
    const ePos = eDots.geometry.attributes.position, iPos = ionP.geometry.attributes.position;

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const on = step === 0 ? sm(.05, .3, k) : 1;
        glowRing.children.forEach((m) => { if (m.material) m.material.opacity = on * m.material.userData.o * (.9 + .1 * Math.sin(time * 11)); });
        pl.intensity = on * 5;
        const open = step >= 2 ? (step === 2 ? sm(.0, .25, k) : 1) : 0;
        shut.rotation.y = -open * 1.75;
        holder.rotation.y = step >= 2 ? time * .8 : 0;
        coils.forEach((c) => { c.material.emissiveIntensity = .4 + .3 * Math.sin(time * 2); });
        const th = step < 2 ? 0 : step === 2 ? .3 * k : .3 + .7 * k;
        coat.material.opacity = th * .8; coat.visible = th > 0;
        // atom flight in the chamber
        fdat.forEach((p, i) => {
          const u = (time * .5 + p.ph) % 1, vis = step >= 1 && rnd(i + 3) < (step === 1 ? sm(0, .2, k) : 1);
          const yT = open > .6 ? 2.75 : 1.12, x = p.x0 + (p.tx - p.x0) * u * (yT > 2 ? 1 : .35), z = p.z0 + (p.tz - p.z0) * u * (yT > 2 ? 1 : .35);
          pv.set(x, .62 + u * (yT - .62), z);
          mtx.makeScale(vis ? 1 : 0, vis ? 1 : 0, vis ? 1 : 0).setPosition(pv); fly.setMatrixAt(i, mtx);
        });
        fly.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 60; i++) { const a = rnd(i + 40) * TAU, u = (time * 1.4 + rnd(i + 41)) % 1, r = .71 + (rnd(i + 42) - .5) * .25; let x = Math.sin(a) * r, z = Math.cos(a) * r; if (x > 0 && z > 0) x = -x; iPos.setXYZ(i, step >= 1 ? x : -999, .95 - u * .33, z); }
        iPos.needsUpdate = true;

        // ---- atom zoom ----
        const p1 = ph(1);
        zField.visible = step <= 1;
        for (const a of lat) a.position.copy(a.userData.base);
        ions.forEach((g, i) => {
          const te = .12 + i * .14, h = hits[i];
          const u = step === 1 ? sm(te - .14, te, k) : step > 1 ? ((k * 2 + i / 6) % 1) : 0;
          g.visible = step >= 1 && (step > 1 || (k > te - .14 && k < te + .02));
          if (step === 1) g.position.set(h.userData.base.x, h.userData.base.y + .9 + (1 - u * u) * 5.5, h.userData.base.z);
          else { const b = lat[(i * 11 + 5) % lat.length].userData.base; g.position.set(b.x, b.y + .9 + (1 - u * u) * 5.5, b.z); }
          // after the collision: neighbouring atoms are pushed briefly and one surface atom flies off
          const after = step === 1 ? k - te : step > 1 ? 1 : -1;
          if (after > 0 && after < .12) for (const a of lat) { const d = a.userData.base.distanceTo(h.userData.base); if (d < 1.6 && d > 0) a.position.addScaledVector(a.userData.base.clone().sub(h.userData.base).normalize(), .25 * Math.sin(after / .12 * Math.PI)); }
          h.visible = after < 0;
          const ej = ejected[i], f = Math.min(1, Math.max(0, after) * 2.2);
          ej.visible = after > 0 && f < 1 && step === 1;
          ej.position.copy(h.userData.base).add(V((i - 2.5) * .5 * f, f * 8.5, (rnd(i) - .5) * 2 * f));
        });
        flyers.forEach((a, i) => {
          const u = (k * 1.6 + i / 10) % 1, x0 = -4 + (i % 5) * 2, z0 = (rnd(i + 70) - .5) * 5;
          a.visible = step >= 2; a.position.set(x0 + u * (rnd(i + 71) - .5) * 3, -2 + u * (gTop - 2.5), z0 + u * (rnd(i + 72) - .5) * 2);
        });
        const ft = step < 2 ? 0 : step === 2 ? .45 * k : .45 + .55 * k;
        iFilm.visible = ft > .01; iFilm.scale.y = Math.max(.01, ft * 1.1); iFilm.position.y = gTop - ft * 1.1 / 2;
        fAtoms.forEach((a, i) => { a.visible = ft > .15 + (i % 7) * .05 + rnd(i) * .2; });
        neutral.forEach((a, i) => { a.visible = step <= 2; a.position.set(-4 + i * 1.35 + Math.sin(time * .6 + i) * .4, 1 + rnd(i + 80) * 4 + Math.cos(time * .5 + i) * .3, (rnd(i + 81) - .5) * 5); });
        o2.forEach((g, i) => { g.visible = step === 3; const u = (k * 1.2 + i / 6) % 1; g.position.set(-4 + i * 1.6, gTop - 3.5 + u * 2.6, (rnd(i + 90) - .5) * 5); g.rotation.set(time + i, i, time * .6); });
        eTrails.forEach((l, j) => { // cycloid hopping around over the target
          const pos = l.geometry.attributes.position, z = -2.2 + j * 2.2, R = .55, t0 = time * 3 + j * 2;
          l.visible = step <= 1;
          for (let i = 0; i < 60; i++) { const th2 = t0 - (59 - i) * .12, x = ((R * (th2 - Math.sin(th2)) + j * 3) % 10) - 5; pos.setXYZ(i, x, -2.05 + R * (1 - Math.cos(th2)), z); }
          pos.needsUpdate = true;
          const th2 = t0, x = ((R * (th2 - Math.sin(th2)) + j * 3) % 10) - 5; ePos.setXYZ(j, step <= 1 ? x : -999, -2.05 + R * (1 - Math.cos(th2)), z);
          for (let i = 0; i < 59; i++) if (Math.abs(pos.getX(i + 1) - pos.getX(i)) > 2) pos.setXYZ(i, pos.getX(i + 1), pos.getY(i + 1), z);
        });
        ePos.needsUpdate = true; eAnchor.position.set(ePos.getX(1), ePos.getY(1), ePos.getZ(1));
        const a = loupe.getWorldPosition(V(0, 0, 0)), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
