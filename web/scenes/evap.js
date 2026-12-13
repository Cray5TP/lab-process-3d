// E-beam evaporator cross-section (water-cooled crucible · 270° e-beam · shutter · QCM · planetary dome) + lift-off cross-section zoom (line-of-sight deposition)
import { THREE, M } from '../core.js';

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
  return canvasTex(w, h, (g) => { g.fillStyle = o.bg ?? '#0b1611'; g.fillRect(0, 0, w, h); g.fillStyle = o.fg ?? '#5df59a'; g.font = o.font ?? 'bold 36px Pretendard, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((s, i) => g.fillText(s, w / 2, h * (i + 1) / (lines.length + 1))); });
}
function ring(R, tube, mat, arc = Math.PI * 1.5) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 12, 90, arc), mat); m.rotation.x = -Math.PI / 2; return m; }
// 100 mm wafer + PR pattern (top view), one flat
const waferTex = canvasTex(512, 512, (g) => {
  g.fillStyle = '#3b3f8f'; g.fillRect(0, 0, 512, 512);
  for (let y = 20; y < 500; y += 34) for (let x = 20; x < 500; x += 34) { if (Math.hypot(x + 14 - 256, y + 14 - 256) > 225) continue; g.fillStyle = '#b4447a'; g.fillRect(x, y, 28, 28); g.fillStyle = '#3b3f8f'; g.fillRect(x + 6, y + 6, 6, 16); g.fillRect(x + 16, y + 6, 6, 16); }
});

export default {
  title: 'E-beam evaporator — 270° e-beam, QCM, planetary dome and lift-off (Ti/Au)',
  spec: 'Substrate: Si wafer (100 mm, p-type (100)) + thermal SiO₂ 300 nm + PR pattern for lift-off (undercut profile) · deposition: Ti adhesion layer -> Au · beam, crucible and film thickness exaggerated, atoms and chamber on different scales',
  view: { pos: [3.6, 6.4, 22], target: [1.0, 3.5, 0] },
  exposure: .95, aspect: 1.75, shadowBox: 12, clipZ: 0,
  build(ctx) {
    const { add, label, explode } = ctx;
    const steel = M.steel(), sect = M.section(), copper = M.cu(), gold = M.cu({ color: '#e8c25a', roughness: .2 });

    // ===== chamber =====
    const C = add(new THREE.Group()); C.position.set(-2.6, 1.2, 0);
    const body = ctx.lathe([[.3, 0], [2.8, 0], [2.8, 4.0], [3.1, 4.0], [3.1, 4.15], [2.6, 4.15], [2.6, .2], [.3, .2], [.3, 0]], steel, { capMat: sect });
    C.add(body);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, leg = ctx.cyl(.09, 1.2, M.steelDark(), { cut: false }); leg.position.set(Math.sin(a) * 2.4, -.6, Math.cos(a) * 2.4); C.add(leg); }
    const lidG = new THREE.Group(); C.add(lidG);
    lidG.add(ctx.lathe([[.14, 4.15], [3.1, 4.15], [3.1, 4.45], [.14, 4.45], [.14, 4.15]], M.steel(), { capMat: sect }));

    // ===== e-gun: water-cooled Cu hearth + crucible liner + source =====
    const gun = new THREE.Group(); C.add(gun);
    const hearth = ctx.lathe([[0, .2], [.95, .2], [.95, .78], [.46, .78], [.38, .58], [0, .58], [0, .2]], copper, { capMat: M.cu({ roughness: .55 }) }); gun.add(hearth);
    const waterM = M.plastic('#2a7fd4', { roughness: .15, clearcoat: 1 });
    for (const [R, y] of [[.62, .4], [.78, .55], [.45, .32]]) { const w = ring(R, .05, waterM); w.position.y = y; gun.add(w); }
    const liner = ctx.lathe([[0, .58], [.38, .58], [.46, .78], [.41, .78], [.34, .64], [0, .64], [0, .58]], M.plastic('#2a2b2e', { roughness: .7 }), { capMat: M.plastic('#1f2023', { roughness: .9 }) }); gun.add(liner);
    const charge = ctx.lathe([[0, .64], [.34, .64], [.39, .74], [0, .74], [0, .64]], gold, { capMat: M.cu({ color: '#d9ac3c', roughness: .4 }) }); gun.add(charge);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(.22, 40), glowM('#ffcf6a', 0)); pool.rotation.x = -Math.PI / 2; pool.position.y = .745; pool.userData.noShadow = true; gun.add(pool);
    const poolL = new THREE.PointLight('#ffb347', 0, 4, 1.5); poolL.position.set(0, 1.0, 0); gun.add(poolL);
    // filament housing + deflection-magnet pole piece (rear)
    const gunBox = ctx.box(.8, .42, .6, M.steelDark(), { cut: false, r: .04 }); gunBox.position.set(0, .41, -1.35); gun.add(gunBox);
    const fil = new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 6, 20), new THREE.MeshStandardMaterial({ color: '#555', emissive: '#ffb066', emissiveIntensity: 0 })); fil.position.set(0, .45, -1.66); gun.add(fil);
    for (const s of [-1, 1]) { const pole = ctx.box(.08, .55, 1.1, M.steel({ color: '#9aa0a8' }), { cut: false }); pole.position.set(s * .5, .55, -1.0); gun.add(pole); }
    // 270° e-beam (filament -> back -> bends up -> crucible centre)
    const bp = [[0, .45, -1.66], [0, .5, -1.95], [0, .9, -2.15], [0, 1.4, -1.9], [0, 1.6, -1.3], [0, 1.4, -.6], [0, .76, 0]].map((p) => V(...p));
    const beamCurve = new THREE.CatmullRomCurve3(bp);
    const beam = new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 80, .03, 8), glowM('#58b6ff', 0)); gun.add(beam);
    const beamHalo = new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 80, .09, 10), glowM('#58b6ff', 0)); gun.add(beamHalo);
    beam.userData.noShadow = beamHalo.userData.noShadow = true;
    const eDots = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#d8f1ff', toneMapped: false }), 14); eDots.userData.noShadow = true; gun.add(eDots);

    // ===== shutter · QCM =====
    const piv = [-1.35, -.95];
    const sShaft = ctx.cyl(.05, 1.6, M.steel(), { cut: false }); sShaft.position.set(piv[0], 1.0, piv[1]); C.add(sShaft);
    const shut = new THREE.Group(); shut.position.set(piv[0], 1.82, piv[1]); C.add(shut);
    const blade = ctx.cyl(.6, .035, M.steel({ color: '#c9ced5' }), { cut: false, seg: 48 }); blade.position.set(-piv[0], 0, -piv[1]); shut.add(blade);
    const arm = ctx.box(.1, .035, 1.65, M.steel(), { cut: false }); arm.position.set(-piv[0] / 2, 0, -piv[1] / 2); arm.rotation.y = Math.atan2(-piv[0], -piv[1]); shut.add(arm);
    const qcm = new THREE.Group(); qcm.position.set(-1.45, 2.35, -.55); C.add(qcm);
    const qBody = ctx.cyl(.17, .16, M.steel({ color: '#d5d9de' }), { cut: false }); qBody.rotation.x = Math.PI / 2; qcm.add(qBody);
    const xtal = ctx.cyl(.09, .02, gold, { cut: false }); xtal.rotation.x = Math.PI / 2; xtal.position.z = .085; qcm.add(xtal);
    C.updateMatrixWorld(); qcm.lookAt(C.localToWorld(V(0, .76, 0)));
    C.add(ctx.tube([[-1.45, 2.35, -.55], [-2.1, 2.6, -.75], [-2.65, 2.6, -.9]], .035, M.steel()));
    const qBox = ctx.box(1.3, .8, .7, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .05 }); qBox.position.set(-4.0, 3.3, -1.0); C.add(qBox);
    const qScr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .5), new THREE.MeshBasicMaterial({ map: textTex(['QCM', 'Rate Å/s · Thk Å'], { font: 'bold 30px Pretendard, sans-serif' }), toneMapped: false })); qScr.position.set(0, .03, .36); qBox.add(qScr);
    C.add(ctx.tube([[-2.8, 2.6, -.9], [-3.5, 2.6, -.9], [-3.5, 3.3, -.95]], .04, M.plastic('#1d1f23')));

    // ===== planetary dome (revolution + rotation) — dome sphere centre = source =====
    const planet = new THREE.Group(); planet.position.y = .76; lidG.add(planet);
    const hub = ctx.cyl(.18, .3, M.steelDark(), { cut: false }); hub.position.y = 3.18; planet.add(hub);
    const spin = [];
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3, tilt = .4, R = 3.05;
      const piv2 = new THREE.Group(); piv2.rotation.y = a; planet.add(piv2);
      const spoke = ctx.box(.06, .06, R * Math.sin(tilt), M.steel(), { cut: false }); spoke.position.set(0, R * Math.cos(tilt) + .12, R * Math.sin(tilt) / 2); piv2.add(spoke);
      const cal = new THREE.Group(); cal.position.set(0, R * Math.cos(tilt), R * Math.sin(tilt)); cal.rotation.x = tilt; piv2.add(cal);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 10, 0, TAU, 0, .43), M.steel({ color: '#cdd2d8', side: THREE.DoubleSide })); dome.position.y = -1.36; cal.add(dome); // shallow spherical cap with the convex side up
      const s = new THREE.Group(); cal.add(s); spin.push(s);
      const w = ctx.cyl(.5, .02, M.si(300, { map: waferTex, color: '#ffffff' }), { cut: false, seg: 64 }); w.position.y = -.07; s.add(w);
      for (let c = 0; c < 3; c++) { const cl = ctx.box(.08, .05, .1, M.steelDark(), { cut: false }); const b = c * TAU / 3; cl.position.set(Math.cos(b) * .54, -.06, Math.sin(b) * .54); s.add(cl); }
      const gear = ctx.cyl(.12, .1, M.steelDark(), { cut: false }); gear.position.y = .12; cal.add(gear);
      if (i === 0) { planet.userData.w0 = w; planet.userData.cal0 = cal; }
    }
    const motor = ctx.cyl(.3, .5, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .04 }); motor.position.y = 4.75; lidG.add(motor);
    const drive = ctx.cyl(.06, .6, M.steel(), { cut: false }); drive.position.y = 4.15; lidG.add(drive);

    // ===== high-voltage supply · cryopump =====
    const hv = ctx.box(1.5, 1.3, 1.0, M.plastic('#d9dde3', { metalness: .25 }), { cut: false, r: .06 }); hv.position.set(4.0, -.5, -2.1); C.add(hv);
    const hvScr = new THREE.Mesh(new THREE.PlaneGeometry(.95, .4), new THREE.MeshBasicMaterial({ map: textTex(['E-BEAM HV'], { font: 'bold 36px Pretendard, sans-serif', fg: '#ffcf5a', bg: '#1b1408' }), toneMapped: false })); hvScr.position.set(0, .25, .51); hv.add(hvScr);
    const hvWarn = ctx.box(.5, .12, .02, M.plastic('#f2c200'), { cut: false }); hvWarn.position.set(0, -.25, .51); hv.add(hvWarn);
    C.add(ctx.tube([[4.0, .15, -2.1], [4.0, .45, -2.1], [4.0, .45, -1.4], [0, -.2, -1.4], [0, .2, -1.4]], .06, M.plastic('#1d1f23', { roughness: .6 }), .35));
    C.add(ctx.tube([[-2.6, 1.3, -.6], [-3.4, 1.3, -.6]], .32, M.steel()));
    const gate = ctx.box(.35, .95, .95, M.steelDark(), { cut: false, r: .04 }); gate.position.set(-3.55, 1.3, -.6); C.add(gate);
    const cryo = ctx.cyl(.48, 1.3, M.steel({ color: '#cfd4da' }), { cut: false }); cryo.rotation.z = Math.PI / 2; cryo.position.set(-4.35, 1.3, -.6); C.add(cryo);
    const head = ctx.cyl(.26, .7, M.plastic('#3d5a80', { metalness: .3 }), { cut: false }); head.position.set(-4.6, .5, -.6); C.add(head);
    const vp = ctx.cyl(.4, .05, M.quartz(), { cut: false }); vp.rotation.x = Math.PI / 2; vp.position.set(.6, 1.6, -2.77); C.add(vp);

    explode(lidG, [0, 1.6, 0]); explode(shut, [0, .9, 0]); explode(qcm, [-.4, .5, .4]); explode(liner, [0, .7, 0]); explode(charge, [0, 1.2, 0]);

    // vapour particles (cosine distribution) — toward shutter/QCM/dome
    const NP = 300, vapM = new THREE.MeshStandardMaterial({ color: '#f0c95a', emissive: '#5a4310', roughness: .3 });
    const vap = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 8, 6), vapM, NP); vap.userData.noShadow = true; C.add(vap);
    const vd = [...Array(NP)].map((_, i) => { const th = Math.asin(Math.sqrt(rnd(i) * .5)), ph = rnd(i + 1) * TAU; return { d: V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), u: rnd(i + 2) }; });
    const qDir = C.worldToLocal(qcm.getWorldPosition(V(0, 0, 0))).sub(V(0, .76, 0)).normalize();
    const mtx = new THREE.Matrix4(), pv = V(0, 0, 0), qm = new THREE.Matrix4();

    // ===== lift-off cross-section zoom =====
    const Z = add(new THREE.Group()); Z.position.set(5.8, 2.5, .4); Z.scale.setScalar(.5);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 12.2, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 2.0; Z.add(frame);
    const bulk = ctx.box(10.4, 2.4, 7.4, M.siBulk(), { cut: false }); bulk.position.y = -2.8; Z.add(bulk);
    const ox = ctx.box(10.4, .8, 7.4, M.film('#4b4fb3', { transparent: true, opacity: .7 }), { cut: false }); ox.position.y = -1.2; Z.add(ox);
    // PR line: undercut (wider at top) profile extruded along z
    const prM = M.plastic('#c0396f', { roughness: .45, transparent: true, opacity: .92 });
    const PRh = 1.7, top0 = -.8, xs = [-3.9, -.6, 2.7], wT = 2.1, wB = 1.55;
    const pr = new THREE.Group(); Z.add(pr);
    for (const x of xs) {
      const s = new THREE.Shape([new THREE.Vector2(-wB / 2, 0), new THREE.Vector2(wB / 2, 0), new THREE.Vector2(wT / 2, PRh), new THREE.Vector2(-wT / 2, PRh)]);
      const g = new THREE.ExtrudeGeometry(s, { depth: 7.4, bevelEnabled: false }); g.translate(0, 0, -3.7);
      const m = new THREE.Mesh(g, prM); m.position.set(x, top0, 0); pr.add(m);
    }
    // deposited film: on top of PR + gap bottom (as wide as the top opening — line-of-sight, so it doesn't stick to the sidewalls)
    const gapW = 3.3 - wT, lay = (w, x, y, mat) => { const b = ctx.box(w, 1, 7.4, mat, { cut: false }); b.position.set(x, y, 0); b.userData.noShadow = true; Z.add(b); return b; };
    const tiM = M.steel({ color: '#a8adb4', roughness: .3, roughnessMap: null }), auM = M.cu({ color: '#f0c24f', roughness: .18 });
    const onPR = xs.map((x) => ({ ti: lay(wT, x, 0, tiM), au: lay(wT, x, 0, auM) }));
    const gaps = [-2.25, 1.05, 4.35].map((x) => ({ x, ti: lay(gapW, x, 0, tiM), au: lay(gapW, x, 0, auM) }));
    // incoming atoms
    const NA = 70, fall = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 14, 10), new THREE.MeshPhysicalMaterial({ color: '#f0c24f', metalness: .6, roughness: .25 }), NA); fall.userData.noShadow = true; Z.add(fall);
    const fx = [...Array(NA)].map((_, i) => [(rnd(i + 200) - .5) * 9.8, (rnd(i + 201) - .5) * 6.8, rnd(i + 202)]);
    // acetone (lift-off)
    const bath = ctx.box(10.4, 5, 7.4, M.film('#bfe3ff', { transparent: true, opacity: 0 }), { cut: false }); bath.position.y = 1.7; bath.userData.noShadow = true; Z.add(bath);
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.16, .02, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.2, -.1, -.1); planet.userData.cal0.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.0, 3.8), V(-5.3, 8.1, 3.8)];

    // ===== labels =====
    label(body, 'Vacuum chamber', 'SUS · high vacuum', { at: [-2.2, 3.2, -1.6], dir: [-1, -.5], steps: [0, 1, 2] });
    label(hearth, 'Water-cooled Cu hearth', 'Water-cooled hearth', { at: [-.8, .45, .5], sub: 'only the middle of the source melts, the edge stays cold', dir: [-1, .5] });
    label(liner, 'Crucible liner', 'Crucible liner', { at: [-.4, .74, .1], dir: [-1, -.2], steps: [0, 1] });
    label(charge, 'Au source (molten pool)', 'Source', { at: [.15, .74, .15], dir: [1, .6], dist: 80 });
    label(gunBox, 'E-gun filament (W)', 'Filament', { at: [0, .1, -.2], sub: 'thermionic emission -> accelerated by several kV', dir: [-1, .7] });
    label(beam, 'e-beam bent 270°', 'E-beam', { at: [0, 1.6, -1.3], sub: 'deflection magnet bends the beam to the crucible centre', dir: [.4, -1], steps: [0, 1, 2] });
    label(blade, 'Shutter', 'Shutter', { at: [-.3, .03, .2], dir: [-1, -.3], steps: [0, 1, 2] });
    label(qcm, 'QCM thickness monitor', 'Quartz crystal', { at: [0, 0, .1], sub: 'mass up -> resonant frequency down', dir: [-1, -.6] });
    label(qBox, 'shows thickness · rate', 'Rate controller', { at: [0, .4, 0], dir: [-.5, -1], steps: [0, 1] });
    label(planet, 'Planetary dome', 'Planetary (revolution + rotation)', { at: [0, 3.35, 0], sub: 'sphere centre = source -> equal distance', dir: [.2, -1] });
    label(planet.userData.w0, 'Si wafer 100 mm', '+ SiO₂ 300 nm + PR pattern', { at: [.2, -.02, .3], dir: [1, .3], steps: [0, 1, 2] });
    label(hv, 'High-voltage supply', 'HV supply', { at: [0, .65, 0], dir: [.4, -1], steps: [0, 1] });
    label(cryo, 'Cryopump', 'Cryo pump', { at: [0, .45, .2], dir: [-1, .3] });
    label(bulk, 'Si substrate (p-type, (100))', 'Bulk Si', { at: [5.2, -.4, 3.7], dir: [1, .3] });
    label(ox, 'thermal SiO₂ 300 nm', 'Thermal oxide', { at: [5.2, 0, 3.7], dir: [1, .1] });
    label(pr, 'PR (undercut cross-section)', 'Lift-off resist', { at: [-.6, .9, 3.7], dir: [1, -.6], steps: [0, 1, 2, 3] });
    label(onPR[1].au, 'Au piled on the PR', 'falls off together at lift-off', { at: [0, .5, 3.7], dir: [1, -.9], steps: [3] });
    label(gaps[0].au, 'Au electrode', 'Ti/Au', { at: [0, .5, 3.7], dir: [-1, -.6], steps: [3, 4] });
    label(gaps[1].ti, 'sidewalls stay empty', 'line-of-sight deposition = shadow', { at: [-.6, .5, 3.7], dir: [1, .5], steps: [3] });
    label(bath, 'Acetone', 'PR dissolves', { at: [4.6, 1.5, 3.7], dir: [1, -.3], steps: [4] });

    const iv = { pos: [8.6, 5.6, 12.6], target: [5.7, 2.9, 0] };
    const steps = [
      { name: 'Thermionic electrons · 270° bend', dur: 7, text: 'Thermionic electrons from the tungsten filament are accelerated by several kV, and a deflection magnet bends the beam 270° so it hits the middle of the crucible. Hiding the filament outside the vapour path avoids contamination and damage.' },
      { name: 'Evaporation · rate tuning', dur: 7, text: 'The electrons\' kinetic energy turns into heat, so only the middle of the source melts and evaporates. With the shutter covering the substrate, the QCM (quartz crystal monitor) measures the deposition rate and the beam current is adjusted.' },
      { name: 'Shutter opens · straight flight', dur: 8, text: 'In high vacuum the mean free path is much longer than the chamber, so atoms fly in straight lines with almost no collisions. The dome revolves and rotates, averaging angle and distance differences to even out the thickness.' },
      { name: 'Line-of-sight deposition cross-section', dur: 8, text: 'After the Ti adhesion layer, Au comes straight down from above and piles up only on top of the PR and at the bottom of the gap; it barely sticks to sidewalls that cannot see the source. This discontinuity is what makes lift-off possible.', view: iv },
      { name: 'Lift-off', dur: 7, text: 'In acetone or similar the PR dissolves and the metal on top falls away with it, leaving only the Ti/Au at the gap bottom as the electrode. It exploits the weakness of poor step coverage.', view: iv },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const bOn = step === 0 ? sm(.1, .4, k) : step < 4 ? 1 : 1 - sm(0, .3, k);
        beam.material.opacity = .95 * bOn; beamHalo.material.opacity = .22 * bOn * (.85 + .15 * Math.sin(time * 20));
        fil.material.emissiveIntensity = 2 * Math.max(bOn, step === 0 ? sm(0, .2, k) : 0);
        const melt = step === 0 ? sm(.3, 1, k) : bOn;
        pool.material.opacity = .9 * melt; pool.scale.setScalar(.6 + .4 * melt + .04 * Math.sin(time * 9)); poolL.intensity = 4 * melt;
        for (let i = 0; i < 14; i++) { const u = (time * 1.2 + i / 14) % 1; beamCurve.getPointAt(u, pv); qm.makeScale(bOn > .3 ? 1 : 0, bOn > .3 ? 1 : 0, bOn > .3 ? 1 : 0).setPosition(pv); eDots.setMatrixAt(i, qm); }
        eDots.instanceMatrix.needsUpdate = true;
        const open = step >= 2 && step < 4 ? (step === 2 ? sm(0, .2, k) : 1) : 0;
        shut.rotation.y = -open * 1.6;
        planet.rotation.y = step >= 2 ? time * .35 : 0; spin.forEach((s) => { s.rotation.y = step >= 2 ? time * 1.3 : 0; });
        const evap = step === 0 ? 0 : step < 4 ? (step === 1 ? sm(0, .3, k) : 1) : 1 - sm(0, .3, k);
        vd.forEach((p, i) => {
          const u = (time * .55 + p.u) % 1, toQ = i % 9 === 0, vis = rnd(i + 5) < evap;
          const d = toQ ? qDir : p.d, Lmax = toQ ? 2.0 : open > .5 ? 2.85 : (1.06 / d.y);
          pv.set(0, .76, 0).addScaledVector(d, u * Lmax);
          mtx.makeScale(vis ? 1 : 0, vis ? 1 : 0, vis ? 1 : 0).setPosition(pv); vap.setMatrixAt(i, mtx);
        });
        vap.instanceMatrix.needsUpdate = true;

        // ---- lift-off cross-section ----
        const tTi = .14 * sm(.2, .5, ph(2)), tAu = .55 * sm(.55, 1, ph(2)) + .45 * ph(3), lift = ph(4);
        const setL = (b, base, t) => { b.visible = t > .005; b.scale.y = Math.max(.001, t); b.position.y = base + t / 2; };
        onPR.forEach((o) => { setL(o.ti, top0 + PRh, tTi); setL(o.au, top0 + PRh + tTi, tAu); });
        gaps.forEach((o) => { setL(o.ti, top0, tTi); setL(o.au, top0 + tTi, tAu); });
        const up = sm(.25, .9, lift) * 7;
        pr.position.y = up; pr.visible = lift < .95; prM.opacity = .92 * (1 - sm(.2, .9, lift));
        onPR.forEach((o) => { o.ti.position.y += up; o.au.position.y += up; o.ti.visible &&= lift < .9; o.au.visible &&= lift < .9; });
        bath.material.opacity = .25 * Math.sin(Math.PI * Math.min(1, lift * 1.1));
        const fOn = step >= 2 && step < 4;
        fx.forEach(([x, z, r], i) => {
          const u = (time * .6 + r) % 1, yTop = 8, x1 = x, gy = (Math.abs(((x1 + 5.5) % 3.3) - 1.65) < gapW / 2 + .2) ? top0 + tTi + tAu : top0 + PRh + tTi + tAu;
          const y = yTop - u * (yTop - gy);
          mtx.makeScale(fOn ? 1 : 0, fOn ? 1 : 0, fOn ? 1 : 0).setPosition(x1, y, z); fall.setMatrixAt(i, mtx);
        });
        fall.instanceMatrix.needsUpdate = true;
        fall.material.color.set(step === 2 && k < .5 ? '#b9bec5' : '#f0c24f');
        const a = loupe.getWorldPosition(V(0, 0, 0)), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
