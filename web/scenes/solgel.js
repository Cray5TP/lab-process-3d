// Solution process (sol-gel): spin coater (drop · centrifugal spreading) -> hotplate drying -> tube-furnace pyrolysis · crystallization -> repeated multilayers + atom zoom in the film
// Specific values such as spin speed, temperature, layer count and composition are intentionally not given.
import { THREE, M, atom, bond } from '../core.js';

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
const _xm = {};
function atomX(color, r) { _xm[color] ??= new THREE.MeshPhysicalMaterial({ color, roughness: .26, clearcoat: .7, clearcoatRoughness: .15 }); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), _xm[color]); m.scale.setScalar(r); m.userData.noShadow = true; return m; }
const IN = () => atomX('#a67573', .5), SN = () => atomX('#668080', .48);
function nitrate() { const g = new THREE.Group(); g.add(atom('N')); for (let i = 0; i < 3; i++) { const a = i * TAU / 3, p = V(Math.cos(a) * .6, 0, Math.sin(a) * .6), o = atom('O'); o.position.copy(p); g.add(o, bond(V(0, 0, 0), p, .07)); } return g; }
function water() { const g = new THREE.Group(); g.add(atom('O')); for (const s of [-1, 1]) { const p = V(s * .49, .38, 0), h = atom('H'); h.position.copy(p); g.add(h, bond(V(0, 0, 0), p, .06)); } return g; }
function no2() { const g = new THREE.Group(); g.add(atom('N')); for (const s of [-1, 1]) { const p = V(s * .55, .3, 0), o = atom('O'); o.position.copy(p); g.add(o, bond(V(0, 0, 0), p, .07)); } return g; }

export default {
  title: 'Spin coating + sol-gel heat treatment — drop · spin -> dry -> pyrolysis · crystallization -> repeat layers',
  spec: 'Substrate: alkali-free glass (drawn) or quartz — for optical transmittance · Si/SiO₂ piece — for electrical and XPS analysis · metal-salt (In · Sn) precursor solution · process values such as spin speed, temperature and layer count are not shown · sizes exaggerated, atoms and equipment on different scales',
  view: { pos: [0.6, 8.2, 21], target: [-.6, 1.8, 0] },
  exposure: .95, aspect: 1.75, shadowBox: 13, clipZ: 0,
  build(ctx) {
    const { add, label, explode } = ctx;

    // ===== 1. spin coater =====
    const SP = add(new THREE.Group()); SP.position.set(-7.0, 0, .3);
    const housing = ctx.box(2.8, 1.0, 2.8, M.plastic('#e7eaee', { roughness: .4 }), { r: .08 }); housing.position.y = .5; SP.add(housing);
    const bowl = ctx.lathe([[.32, 1.0], [1.25, 1.0], [1.3, 1.62], [1.12, 1.72], [1.08, 1.66], [1.17, 1.12], [.32, 1.12], [.32, 1.0]], M.plastic('#cfd5dc', { roughness: .35 }), { capMat: M.plastic('#bcc3cb', { roughness: .6 }) });
    SP.add(bowl);
    const motor = ctx.cyl(.3, .7, M.steelDark(), { cut: false }); motor.position.y = .75; SP.add(motor);
    const rotor = new THREE.Group(); rotor.position.y = 1.2; SP.add(rotor);
    const chuck = ctx.cyl(.42, .16, M.plastic('#26292e', { roughness: .5 }), { cut: false, seg: 48 }); chuck.position.y = .08; rotor.add(chuck);
    const oring = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 8, 40), M.plastic('#111', { roughness: .7 })); oring.rotation.x = -Math.PI / 2; oring.position.y = .165; rotor.add(oring);
    const spinShaft = ctx.cyl(.08, .3, M.steel(), { cut: false }); spinShaft.position.y = -.12; rotor.add(spinShaft);
    SP.add(ctx.tube([[0, .4, 0], [0, .25, 0], [-1.2, .25, -.6], [-2.2, .25, -.6]], .05, M.plastic('#e8e8e8', { transparent: true, opacity: .7 })));
    const lid = new THREE.Group(); lid.position.set(0, 1.0, -1.4); SP.add(lid);
    const lidShell = new THREE.Mesh(new THREE.SphereGeometry(1.45, 40, 12, 0, TAU, 0, Math.PI / 2.6), M.glass({ color: '#eef6ff', attenuationColor: '#dce9f5' })); lidShell.scale.y = .45; lidShell.position.set(0, 0, 1.4); lid.add(lidShell);
    lid.rotation.x = -1.15;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .45), new THREE.MeshBasicMaterial({ map: textTex(['SPIN', 'rpm · s'], { font: 'bold 34px Pretendard, sans-serif' }), toneMapped: false })); panel.position.set(.6, .55, 1.405); SP.add(panel);
    // syringe + filter + needle
    const syr = new THREE.Group(); syr.position.set(0, 3.0, 0); SP.add(syr);
    const barrel = ctx.cyl(.13, 1.0, M.glass({ color: '#f4fbff' }), { cut: false }); barrel.position.y = .55; syr.add(barrel);
    const liq = ctx.cyl(.11, .6, M.film('#f3e7a8', { transparent: true, opacity: .8 }), { cut: false }); liq.position.y = .35; syr.add(liq);
    const plunger = ctx.cyl(.04, .9, M.plastic('#f2f2f2'), { cut: false }); plunger.position.y = 1.2; syr.add(plunger);
    const filt = ctx.cyl(.2, .1, M.plastic('#f4f4f4', { clearcoat: .5 }), { cut: false }); filt.position.y = -.0; syr.add(filt);
    const needle = ctx.cyl(.012, .5, M.steel(), { cut: false }); needle.position.y = -.3; syr.add(needle);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), M.film('#f3e7a8', { transparent: true, opacity: .85 })); SP.add(drop);
    const flings = [...Array(24)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), M.film('#f3e7a8', { transparent: true, opacity: .85 })); d.userData.noShadow = true; SP.add(d); return d; });

    // ===== 2. hotplate =====
    const HP = add(new THREE.Group()); HP.position.set(-2.9, 0, .3);
    const hpBody = ctx.box(2.2, .75, 2.2, M.plastic('#eef0f2', { roughness: .4 }), { r: .08, cut: false }); hpBody.position.y = .375; HP.add(hpBody);
    const hpTop = ctx.box(1.9, .1, 1.9, M.ceramic({ color: '#f6f5f2', clearcoat: .6 }), { cut: false, r: .03 }); hpTop.position.y = .8; HP.add(hpTop);
    const hpGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2), glowM('#ff6a2a', 0)); hpGlow.position.y = .857; HP.add(hpGlow);
    const hpScr = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshBasicMaterial({ map: textTex(['HOT · °C'], { fg: '#ff7a4a', bg: '#1a0d08', font: 'bold 40px Pretendard, sans-serif' }), toneMapped: false })); hpScr.position.set(0, .4, 1.105); HP.add(hpScr);
    const knob = ctx.cyl(.12, .08, M.plastic('#2a2d33'), { cut: false }); knob.rotation.x = Math.PI / 2; knob.position.set(.65, .4, 1.12); HP.add(knob);
    const shimmer = [...Array(5)].map((_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .9, 1, 8), glowM('#ffd2b0', 0)); p.position.set(0, 1.3, -.4 + i * .2); p.userData.noShadow = true; HP.add(p); return p; });

    // ===== 3. tube furnace (horizontal axis) — upper front quadrant cut away to show the inside =====
    const FU = add(new THREE.Group()); FU.position.set(1.7, 1.55, .1);
    const FA = new THREE.Group(); FA.rotation.z = Math.PI / 2; FU.add(FA);
    const shellM = M.plastic('#e9ecef', { metalness: .3, roughness: .35 });
    const fShell = ctx.lathe([[1.08, -1.6], [1.25, -1.6], [1.25, 1.6], [1.08, 1.6], [1.08, -1.6]], shellM, { capMat: M.section() }); FA.add(fShell);
    const insul = ctx.lathe([[.72, -1.55], [1.08, -1.55], [1.08, 1.55], [.72, 1.55], [.72, -1.55]], M.ceramic({ color: '#efe4cc', roughness: .95 }), { capMat: M.ceramic({ color: '#e6d6b4', roughness: 1 }) }); FA.add(insul);
    const hpts = []; for (let i = 0; i <= 400; i++) { const t = i / 400, a = t * 16 * TAU; hpts.push(V(Math.cos(a) * .67, -1.45 + t * 2.9, Math.sin(a) * .67)); }
    const heatM = new THREE.MeshStandardMaterial({ color: '#6b3a22', emissive: '#ff5a1a', emissiveIntensity: 0, roughness: .6 });
    const hcoil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hpts), 1200, .022, 6), heatM); FA.add(hcoil);
    const qtube = ctx.lathe([[.55, -2.7], [.6, -2.7], [.6, 2.7], [.55, 2.7], [.55, -2.7]], M.quartz({ thickness: .05 }), { capMat: M.quartz() }); FA.add(qtube);
    for (const x of [-2.75, 2.75]) { const fl = ctx.cyl(.7, .2, M.steel(), { cut: false }); fl.rotation.z = Math.PI / 2; fl.position.x = x; FU.add(fl); }
    const fuLeg = ctx.box(3.0, .1, 1.8, M.steelDark(), { cut: false }); fuLeg.position.set(0, -1.5, 0); FU.add(fuLeg);
    for (const x of [-1.2, 1.2]) { const l = ctx.box(.15, .3, 1.4, M.steelDark(), { cut: false }); l.position.set(x, -1.35, 0); FU.add(l); }
    const boat = ctx.box(1.1, .1, .85, M.ceramic({ color: '#f4f1ea' }), { cut: false, r: .02 }); boat.position.set(0, -.36, 0); FU.add(boat);
    FU.add(ctx.tube([[2.85, 0, 0], [3.3, 0, 0], [3.3, -1.0, 0]], .05, M.steel()));
    FU.add(ctx.tube([[-2.85, 0, 0], [-3.2, 0, 0], [-3.2, .6, -.6], [-3.2, .6, -1.6]], .05, M.steel()));
    const ctrl = ctx.box(1.1, .8, .7, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .05 }); ctrl.position.set(0, -1.15, -1.7); FU.add(ctrl);
    const cScr = new THREE.Mesh(new THREE.PlaneGeometry(.85, .35), new THREE.MeshBasicMaterial({ map: textTex(['°C program'], { fg: '#ff7a4a', bg: '#1a0d08', font: 'bold 34px Pretendard, sans-serif' }), toneMapped: false })); cScr.position.set(0, .1, .36); ctrl.add(cScr);
    const tc = ctx.tube([[3.0, .05, .05], [1.5, .05, .05], [.4, .05, .05]], .015, M.steel({ color: '#d0c080' })); FU.add(tc);
    const fGlowL = new THREE.PointLight('#ff6a2a', 0, 4, 1.6); fGlowL.position.set(0, .1, .3); FU.add(fGlowL);
    const gasP = [...Array(16)].map(() => { const s = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#9fd3ff' })); s.userData.noShadow = true; FU.add(s); return s; });

    explode(lid, [0, .3, -.6]); explode(syr, [0, .6, 0]); explode(rotor, [0, .7, 0]); explode(fShell, [.9, 0, 0]); explode(insul, [.45, 0, 0]);

    // ===== substrate (moves between stations) =====
    const S = add(new THREE.Group());
    const glass = ctx.box(.8, .06, .8, M.glass(), { cut: false }); S.add(glass);
    const wet = ctx.box(.8, 1, .8, M.film('#f3e7a8', { transparent: true, opacity: .75, roughness: .05 }), { cut: false }); wet.userData.noShadow = true; S.add(wet);
    const layers = [0, 1, 2].map((i) => { const l = ctx.box(.8, .022, .8, M.film('#d9e2c4', { transparent: true, opacity: .55, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 260] }), { cut: false }); l.position.y = .041 + i * .023; l.userData.noShadow = true; S.add(l); return l; });
    const puddle = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), M.film('#f3e7a8', { transparent: true, opacity: .8, roughness: .03 })); puddle.userData.noShadow = true; S.add(puddle);
    const spinTop = V(-7.0, 1.2 + .16 + .03, .3), hpTopP = V(-2.9, .85 + .03, .3), fuP = V(1.7, 1.55 - .31 + .03, .1);
    // repeat arrow (tube furnace -> spin coater)
    const loopC = new THREE.CatmullRomCurve3([V(1.7, 3.0, .1), V(-1, 4.6, .4), V(-5, 4.6, .4), V(-7.0, 3.6, .3)]);
    const loopM = glowM('#e48a1c', 0);
    const loop = new THREE.Mesh(new THREE.TubeGeometry(loopC, 64, .06, 8), loopM); loop.userData.noShadow = true; add(loop);
    const head = new THREE.Mesh(new THREE.ConeGeometry(.18, .4, 16), loopM); head.position.copy(loopC.getPoint(1)); head.quaternion.setFromUnitVectors(V(0, 1, 0), loopC.getTangent(1)); add(head);

    // ===== atom zoom in the film =====
    const Z = add(new THREE.Group()); Z.position.set(7.3, 2.3, .3); Z.scale.setScalar(.44);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 11.4, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 1.6; Z.add(frame);
    const zGlass = ctx.box(10.4, 2.4, 7.4, M.glass({ thickness: 2 }), { cut: false }); zGlass.position.y = -2.9; Z.add(zGlass);
    const sol = ctx.box(10.3, 1, 7.3, M.film('#f3e7a8', { transparent: true, opacity: .32, roughness: .05 }), { cut: false }); sol.userData.noShadow = true; Z.add(sol);
    const yB = -1.7;
    const mets = [], oxs = [];
    for (let ix = 0; ix < 8; ix++) for (let iz = 0; iz < 5; iz++) for (let iy = 0; iy < 2; iy++) {
      const j = ix * 10 + iz * 2 + iy, sn = rnd(j + 5) < .12, a = sn ? SN() : IN();
      a.userData.c = V(-4.2 + ix * 1.2, yB + .5 + iy * 1.1, -2.6 + iz * 1.3);
      a.userData.g = a.userData.c.clone().add(V((rnd(j) - .5) * .7, iy * .5 + (rnd(j + 1) - .5) * .5, (rnd(j + 2) - .5) * .7));
      a.userData.l = a.userData.c.clone().add(V((rnd(j + 3) - .5) * 1.6, 1.4 + iy * 1.6 + rnd(j + 4) * 1.5, (rnd(j + 6) - .5) * 1.4));
      a.userData.r = rnd(j + 9); Z.add(a); mets.push(a);
      if (ix < 7) { const o = atom('O'); o.userData.c = a.userData.c.clone().add(V(.6, .0, 0)); o.userData.g = a.userData.g.clone().add(V(.6, .25, (rnd(j + 7) - .5) * .5)); o.userData.r = rnd(j + 11); Z.add(o); oxs.push(o); }
    }
    const nits = [...Array(12)].map((_, i) => { const g = nitrate(); g.userData.p = V(-4.4 + (i % 6) * 1.75, yB + 1.2 + (i >> 1 & 1) * 1.4 + rnd(i) * .6, -2.4 + (i % 3) * 2.2); Z.add(g); return g; });
    const wats = [...Array(14)].map((_, i) => { const g = water(); g.userData.p = V(-4.5 + rnd(i + 20) * 9, yB + 1 + rnd(i + 21) * 3, -3 + rnd(i + 22) * 6); Z.add(g); return g; });
    const gasOut = [...Array(8)].map((_, i) => { const g = i % 2 ? no2() : water(); Z.add(g); return g; });
    const layer2 = [...Array(16)].map((_, i) => { const a = i % 7 === 0 ? SN() : IN(); a.position.set(-4.2 + (i % 8) * 1.2 + (rnd(i + 40) - .5) * .5, yB + 3.6 + rnd(i + 41) * 1.0, -2 + (i >> 3) * 2.6 + (rnd(i + 42) - .5) * .6); Z.add(a); return a; });
    const sol2 = ctx.box(10.3, 1.4, 7.3, M.film('#f3e7a8', { transparent: true, opacity: .3 }), { cut: false }); sol2.userData.noShadow = true; Z.add(sol2);
    const xtal = ctx.box(10.3, 1, 7.3, M.film('#cfe0b4', { transparent: true, opacity: .0 }), { cut: false }); xtal.userData.noShadow = true; Z.add(xtal);
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.16, .02, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.2, .12, -.2); S.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.1, 3.8), V(-5.3, 7.3, 3.8)];

    // ===== labels =====
    label(syr, 'Syringe + filter', 'Syringe filter', { at: [0, .6, 0], sub: 'removes aggregates and dust -> fewer defects', dir: [-1, -.4], steps: [0, 1, 4] });
    label(drop, 'Precursor solution', 'Precursor sol', { dir: [1, -.3], steps: [0] });
    label(rotor, 'Vacuum chuck', 'Vacuum chuck', { at: [-.3, .1, .3], sub: 'holds the substrate by suction', dir: [-1, .4], steps: [0, 1, 4] });
    label(bowl, 'Catch cup', 'Catch bowl', { at: [-1.1, 1.5, .5], sub: 'collects flung solution · steadies airflow', dir: [-1, -.2], steps: [0, 1, 4] });
    label(motor, 'Motor', 'Spin motor', { at: [.3, -.1, .3], dir: [1, .5], steps: [1] });
    label(panel, 'Spin program', 'rpm · acceleration · time', { dir: [-.2, 1], steps: [1] });
    label(lidShell, 'Lid', 'Lid', { at: [0, .5, 1.4], dir: [-1, -.5], steps: [0, 4] });
    label(hpTop, 'Hotplate', 'Hot plate', { at: [-.6, .05, .6], sub: 'dries the solvent after each layer', dir: [-1, .6] });
    label(fShell, 'Tube furnace', 'Tube furnace', { at: [.5, 0, -1.0], sub: 'pyrolysis · crystallization heat treatment', dir: [-.2, -1] });
    label(hcoil, 'Heating element', 'Heating coil', { at: [.2, .4, .3], dir: [1, -.6], steps: [3] });
    label(insul, 'Insulation', 'Insulation', { at: [.7, .0, .55], dir: [1, -.4], steps: [3] });
    label(qtube, 'Quartz tube', 'Quartz tube', { at: [.0, -2.3, .3], dir: [1, -.5], steps: [2, 3] });
    label(boat, 'Sample boat', 'Boat', { at: [-.4, 0, .25], dir: [-1, .6], steps: [3] });
    label(ctrl, 'Temperature controller + thermocouple', 'Ramp · Hold · Cool', { at: [0, .4, 0], dir: [.6, -1], steps: [3] });
    label(FU, 'Ambient gas', 'air · O₂ or N₂/H₂', { at: [-3.2, .6, -1.6], dir: [-.6, -1], steps: [3] });
    label(glass, 'Alkali-free glass substrate', 'Glass', { at: [.5, 0, .5], dir: [1, .5] });
    label(head, 'Repeat layers', 'drop -> spin -> dry (-> heat treat)', { dir: [-.6, -1], steps: [4] });
    label(zGlass, 'Glass substrate', 'Glass', { at: [5.2, 0, 3.7], dir: [1, .3] });
    label(mets[33], 'In³⁺ / Sn⁴⁺', 'Metal ions', { steps: [0, 1], dir: [1, -.5] });
    label(nits[3], 'NO₃⁻ nitrate ions', 'Nitrate', { steps: [0, 1, 2], dir: [-1, -.5] });
    label(wats[2], 'H₂O · solvent', 'Solvent', { steps: [0, 1], dir: [1, -.6] });
    label(oxs[20], 'M–O–M network', 'hydrolysis · condensation -> gel', { steps: [2], dir: [1, -.4] });
    label(gasOut[1], 'NOₓ · H₂O leave', 'Pyrolysis', { steps: [3], dir: [1, -.3] });
    label(xtal, 'Oxide crystal (doped)', 'dopant⁴⁺ -> host³⁺ site + e⁻', { at: [5.15, 0, 3.65], steps: [3, 4], dir: [1, -.2] });
    label(sol2, 'Next-layer solution', 'Next layer', { at: [5.15, 0, 3.65], steps: [4], dir: [1, -.4] });

    const fv = { pos: [5.0, 5.6, 16.5], target: [2.6, 1.6, 0] };
    const steps = [
      { name: 'Drop', dur: 6, text: 'Metal-salt precursor solution filtered through a filter is dropped at the centre of the stationary substrate. A vacuum chuck holds the substrate, and the substrate is made hydrophilic beforehand by UV-ozone or similar so the solution wets evenly.', view: { pos: [-3.0, 6.4, 13.5], target: [-5.6, 1.6, 0] } },
      { name: 'Spin (centrifugal spreading)', dur: 7, text: 'When the chuck spins fast, centrifugal force spreads the solution and the excess is flung off. After that solvent evaporation sets the thickness — thickness is proportional to the −½ power of spin speed (Meyerhofer).', view: { pos: [-3.0, 6.4, 13.5], target: [-5.6, 1.6, 0] } },
      { name: 'Drying (gelation)', dur: 7, text: 'On the hotplate the solvent evaporates and the metal ions hydrolyze and condense into an M–OH · M–O–M network (gel). This step hardens the layer so the next layer does not dissolve it.' },
      { name: 'Pyrolysis · crystallization', dur: 8, text: 'In the tube furnace nitrates and ligands leave as NOₓ and H₂O and the film shrinks; at higher temperature oxide crystals grow and dopant ions at host sites donates electrons. The ambient gas changes the oxygen vacancies (carriers).', view: fv },
      { name: 'Repeat layers', dur: 7, text: 'Each layer is thin, so drop -> spin -> dry (-> heat treatment) is repeated to build up the target thickness. Pores and residue at layer boundaries and the composition of each layer are checked by XPS depth profiling and cross-section TEM-EDS.' },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        // --- substrate position (moving between stations) ---
        const mv = (a, b, f) => { const p = a.clone().lerp(b, f); p.y += Math.sin(Math.PI * f) * 1.6; return p; };
        let P = spinTop;
        if (step === 2) P = mv(spinTop, hpTopP, sm(0, .2, k));
        else if (step === 3) P = mv(hpTopP, fuP, sm(0, .2, k));
        else if (step === 4) P = mv(fuP, spinTop, sm(0, .3, k));
        S.position.copy(P);
        // --- spin ---
        const spinning = step === 1 ? sm(.02, .15, k) : 0;
        const rot = step === 1 ? time * 9 * spinning : 0;
        rotor.rotation.y = rot; S.rotation.y = (step <= 1) ? rot : 0;
        // drop: droplet falls -> puddle spreads
        const fall = step === 0 ? sm(.05, .4, k) : 1;
        drop.visible = step === 0 && k < .42; drop.position.set(0, 2.7 - fall * (2.7 - 1.42), 0);
        const spread = step === 0 ? sm(.38, 1, k) : 1;
        puddle.visible = (step === 0 && k > .38) || (step === 1 && k < .25);
        const pr = step === 0 ? .1 + .55 * spread : .65 + 1.2 * sm(0, .25, k), ph2 = step === 0 ? .18 - .08 * spread : .1 * (1 - sm(0, .25, k));
        puddle.scale.set(Math.min(pr, .45), Math.max(.01, ph2), Math.min(pr, .45)); puddle.position.y = .03;
        const wetT = step === 1 ? .06 * (1 - sm(.1, .9, k)) + .012 : step === 0 ? 0 : .012;
        wet.visible = (step === 1 && k > .15) || (step === 2 && k < .5) || (step === 4 && k > .55);
        wet.scale.y = wetT; wet.position.y = .03 + wetT / 2 + (step === 4 ? .023 : 0);
        flings.forEach((d, i) => { const u = (time * 1.6 + rnd(i)) % 1, a = rnd(i + 1) * TAU + time * 3; const r = .6 + u * 1.0; d.visible = step === 1 && k > .1 && k < .6; d.position.set(Math.cos(a) * r, 1.42 + u * .25 - u * u * .4, Math.sin(a) * r); });
        // layer (hardened film) — one per step
        layers.forEach((l, i) => { l.visible = i === 0 ? step >= 2 && !(step === 2 && k < .5) : i === 1 ? step === 4 && k > .7 : false; });
        // hotplate · tube furnace glow
        const hpOn = step === 2 ? 1 : .3; hpGlow.material.opacity = .18 * hpOn;
        shimmer.forEach((p, i) => { p.material.opacity = step === 2 ? .08 : 0; p.position.y = 1.2 + Math.sin(time * 2 + i) * .1; p.rotation.y = Math.sin(time + i) * .3; });
        const fOn = step === 3 ? sm(0, .35, k) : step === 4 ? 1 - sm(0, .4, k) : 0;
        heatM.emissiveIntensity = .2 + 1.8 * fOn; fGlowL.intensity = 6 * fOn;
        gasP.forEach((s, i) => { const u = (time * .5 + i / 16) % 1; s.visible = step === 3; s.position.set(-2.8 + u * 5.6, .12 + Math.sin(i * 2.1) * .12, Math.cos(i * 1.7) * .12); });
        loopM.opacity = step === 4 ? .9 * sm(.2, .5, k) : 0;

        // --- atom zoom ---
        const p1 = ph(1), p2 = ph(2), p3 = ph(3);
        const solT = step <= 1 ? 4.6 - 2.2 * sm(.1, 1, p1) : step === 2 ? 2.4 - .8 * sm(0, 1, p2) : 0;
        sol.visible = solT > .05; sol.scale.y = Math.max(.01, solT); sol.position.y = yB + solT / 2;
        mets.forEach((a, i) => {
          const L = a.userData.l.clone().add(V(Math.sin(time * .8 + i) * .2, Math.cos(time * .7 + i) * .15, 0));
          const thin = sm(0, 1, p1); L.y = yB + .5 + (L.y - yB - .5) * (1 - .45 * thin);
          const pos = L.lerp(a.userData.g, sm(0, .8, p2)).lerp(a.userData.c, sm(.25, .85, p3));
          a.position.copy(pos);
        });
        oxs.forEach((o) => { o.visible = p2 > o.userData.r * .7; o.position.copy(o.userData.g).lerp(o.userData.c, sm(.25, .85, p3)); });
        nits.forEach((g, i) => { const q = g.userData.p, up = sm(.1 + rnd(i + 3) * .3, .6 + rnd(i + 3) * .3, p3); g.visible = up < .99; g.position.set(q.x + Math.sin(time * .6 + i) * .2, q.y - .8 * sm(0, 1, p2) + up * 7, q.z); g.rotation.set(time * .4 + i, i, 0); });
        wats.forEach((g, i) => { const ev = sm(.3 + rnd(i) * .4, 1, p1) * .6 + sm(0, .8, p2) * .4; g.visible = ev < .97; g.position.set(g.userData.p.x + Math.sin(time + i) * .3, g.userData.p.y + ev * 6, g.userData.p.z); g.rotation.set(time + i, i, time * .5); });
        gasOut.forEach((g, i) => { const u = (k * 1.4 + i / 8) % 1; g.visible = step === 3 && k < .85; g.position.set(-4 + i * 1.15, yB + 1.5 + u * 6, (rnd(i + 60) - .5) * 5); g.rotation.set(time + i, i, time); });
        const xt = sm(.5, 1, p3); xtal.material.opacity = .4 * xt; xtal.visible = xt > .01; xtal.scale.y = 2.3; xtal.position.y = yB + 1.15;
        const l2 = step === 4 ? sm(.4, .8, k) : 0;
        layer2.forEach((a, i) => { a.visible = l2 > .02; a.position.y = yB + 3.4 + (i % 3) * .5 + (1 - l2) * 4 + Math.sin(time + i) * .1; });
        sol2.visible = l2 > .02; sol2.material.opacity = .3 * l2; sol2.position.y = yB + 2.3 + .7;
        const a = loupe.getWorldPosition(V(0, 0, 0)), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
