// ICP-MS cross-section: peristaltic pump -> nebulizer -> cyclonic spray chamber -> quartz triple-tube torch + RF coil + Ar plasma -> sampler/skimmer cones
// -> ion lens -> collision/reaction cell -> quadrupole -> detector. The last step is an ICP-OES branch (echelle spectrometer + CCD)
// inset (top): desolvation -> vaporization -> atomization -> ionization in the plasma · collision cell KED (⁴⁰Ar¹⁶O⁺ vs ⁵⁶Fe⁺)
import { THREE, M } from '../core.js';
import { V, sm, rnd, glow, beam, coneBeam, arrow, tag, tagAt, flange, pipe, insetFrame, stream, phase, shaft, path } from './surf-kit.js';

export default {
  title: 'ICP-MS · OES — cross-section of torch, plasma, cones, quadrupole and collision cell',
  spec: 'Sample: a solution of an oxide film on a glass substrate dissolved in HCl/HNO₃ (or ultrapure water · process chemicals · VPD recovery solution) · sizes exaggerated, different scales',
  view: { pos: [.2, 5.0, 16.5], target: [0, 3.85, 0] },
  aspect: 1.75, shadowBox: 12, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const sect = M.section(), G = add(new THREE.Group());
    const Y = 2.6, glassM = (o = {}) => M.film('#e3f0f6', { transparent: true, opacity: .32, roughness: .04, side: THREE.DoubleSide, ...o });

    // ===== base =====
    const bench = ctx.box(11.2, .16, 2.6, M.plastic('#e4e6ea'), { r: .04 }); bench.position.set(-.2, 1.2, -.2); G.add(bench);
    for (const x of [-5.4, 5.0]) for (const z of [-1.2, .8]) { const l = ctx.cyl(.07, 1.2, M.steelDark(), { cut: false }); l.position.set(x, .6, z); G.add(l); }

    // ===== sample introduction: peristaltic pump · nebulizer · spray chamber =====
    const intro = new THREE.Group(); G.add(intro);
    const pump = new THREE.Group(); pump.position.set(-5.0, 1.75, -.3); intro.add(pump);
    pump.add(ctx.box(.8, .7, .6, M.plastic('#3a4452'), { cut: false, r: .06 }));
    const rotor = new THREE.Group(); rotor.position.z = .33; pump.add(rotor);
    rotor.add(ctx.cyl(.26, .06, M.steel(), { cut: false }).rotateX(Math.PI / 2));
    for (let i = 0; i < 4; i++) { const r = ctx.cyl(.05, .1, M.steel({ color: '#e5e7eb' }), { cut: false }); r.rotation.x = Math.PI / 2; r.position.set(Math.cos(i * Math.PI / 2) * .2, Math.sin(i * Math.PI / 2) * .2, .03); rotor.add(r); }
    intro.add(ctx.tube([[-5.3, 1.4, .1], [-5.0, 2.05, .1], [-4.75, 2.05, .1], [-4.75, 2.3, .1], [-4.6, 2.3, .1]], .03, M.plastic('#f59e0b')));
    const neb = pipe(ctx, [-4.6, 2.3, 0], [-4.05, 2.3, 0], .02, .06, glassM({ opacity: .55 }), { capMat: M.film('#d6e9f2') }); intro.add(neb);
    const nebGas = ctx.tube([[-4.45, 2.36, -.4], [-4.45, 2.36, -.06]], .02, M.plastic('#60a5fa')); intro.add(nebGas);
    const spray = ctx.lathe([[.06, 1.45], [.45, 1.95], [.45, 2.75], [.08, 2.82], [.08, 2.88], [.02, 2.88], [.02, 2.78], [.4, 2.72], [.4, 1.97], [.03, 1.5], [.03, 1.42], [.06, 1.42], [.06, 1.45]], glassM({ opacity: .4 }), { face: 0, span: Math.PI, capMat: M.film('#cfe3ec') });
    spray.position.x = -3.85; intro.add(spray);
    const cool = ctx.tube([[-3.85, 2.2, -.47], [-3.85, 2.2, -.8], [-4.8, 2.2, -.8]], .03, M.plastic('#2f7bd6')); intro.add(cool);
    intro.add(ctx.tube([[-3.85, 2.88, 0], [-3.85, Y, 0].map((v, i) => (i === 1 ? Y + .2 : v)), [-3.4, Y, 0], [-3.1, Y, 0]], .035, glassM({ opacity: .5 })));
    const drain = ctx.tube([[-3.85, 1.42, 0], [-3.85, 1.3, 0]], .03, M.plastic('#f59e0b')); intro.add(drain);
    const aer = new THREE.InstancedMesh(new THREE.SphereGeometry(.022, 8, 6), glow('#7dd3fc', { opacity: .9 }), 90); aer.userData.noShadow = true; intro.add(aer);

    // ===== quartz triple-tube torch + RF coil + plasma =====
    const torch = new THREE.Group(); G.add(torch);
    const tA = [-3.1, Y, 0], tB = [-1.75, Y, 0];
    torch.add(pipe(ctx, tA, tB, .2, .23, glassM(), { capMat: M.film('#dbeaf1') }));
    torch.add(pipe(ctx, [-3.1, Y, 0], [-2.15, Y, 0], .13, .15, glassM(), { capMat: M.film('#dbeaf1') }));
    torch.add(pipe(ctx, [-3.1, Y, 0], [-2.25, Y, 0], .025, .045, glassM({ opacity: .5 }), { capMat: M.film('#dbeaf1') }));
    const tBase = ctx.box(.5, .7, .7, M.plastic('#cfd3d9'), { r: .05 }); tBase.position.set(-3.25, Y, 0); torch.add(tBase);
    ['#60a5fa', '#93c5fd', '#bfdbfe'].forEach((c, i) => torch.add(ctx.tube([[-3.4, Y - .2 + i * .15, -.2], [-3.4, Y - .2 + i * .15, -.9], [-3.9, Y - .9 - i * .1, -.9]], .025, M.plastic(c))));
    const helix = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2 * 3; helix.push(V(-2.15 + i / 200 * .42, Y + Math.cos(a) * .32, Math.sin(a) * .32)); }
    const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 300, .035, 10), M.cu({ roughness: .22 })); torch.add(coil);
    coil.add(ctx.tube([[-2.15, Y - .32, 0], [-2.15, Y - .9, 0], [-2.15, 1.5, 0]], .035, M.cu()));
    const rf = ctx.box(1.0, .5, .9, M.plastic('#2c3440'), { cut: false, r: .05 }); rf.position.set(-2.3, 1.55, -.1); torch.add(rf);
    const plasma = new THREE.Group(); plasma.position.set(-1.55, Y, 0); G.add(plasma);
    const pl = (sx, sy, col, op) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), glow(col, { opacity: op })); m.scale.set(sx, sy, sy); m.userData.noShadow = true; plasma.add(m); return m; };
    const plO = pl(.62, .26, '#c084fc', .35), plM = pl(.45, .2, '#f0abfc', .55), plC = pl(.28, .12, '#fff7ed', .95);
    const chan = pl(.5, .045, '#60a5fa', .6); chan.position.x = -.05; // central channel (sample)

    // ===== interface cones + vacuum section =====
    const ms = new THREE.Group(); G.add(ms);
    const sampler = pipe(ctx, [-1.0, Y, 0], [-.55, Y, 0], 0, 0, M.steel({ color: '#b9b2a4', roughness: .3 }), { capMat: sect, profile: [[.03, 0], [.06, 0], [.78, .45], [.72, .45], [.03, 0]] }); ms.add(sampler);
    const skimmer = pipe(ctx, [-.72, Y, 0], [-.4, Y, 0], 0, 0, M.steel({ color: '#cfd2d6', roughness: .25 }), { capMat: sect, profile: [[.015, 0], [.035, 0], [.45, .32], [.41, .32], [.015, 0]] }); ms.add(skimmer);
    const iface = ctx.lathe([[.8, 0], [1.15, 0], [1.15, .12], [.8, .12], [.8, 0]], M.cu({ roughness: .35 }), { face: 0, span: Math.PI }); const ifG = new THREE.Group(); ifG.add(iface); ifG.position.set(-.6, Y, 0); ifG.rotation.z = -Math.PI / 2; ms.add(ifG);
    const vac = pipe(ctx, [-.45, Y, 0], [4.85, Y, 0], 1.0, 1.08, M.steel(), { capMat: sect }); ms.add(vac);
    const vEnd = ctx.lathe([[0, 0], [1.08, 0], [1.08, .08], [0, .08], [0, 0]], M.steelDark(), { face: 0, span: Math.PI }); const veG = new THREE.Group(); veG.add(vEnd); veG.position.set(4.85, Y, 0); veG.rotation.z = -Math.PI / 2; ms.add(veG);
    // ion lens (off-axis) · photon stop
    const lensE = []; [[-.2, 0], [.15, .12], [.45, .25]].forEach(([x, dy]) => { const e = pipe(ctx, [x, Y + dy, 0], [x + .2, Y + dy, 0], .14, .32, M.steel({ color: '#d8c08a', roughness: .25 }), { capMat: sect }); ms.add(e); lensE.push(e); });
    const stop = ctx.cyl(.12, .04, M.steelDark(), { cut: false }); stop.rotation.z = Math.PI / 2; stop.position.set(.38, Y, 0); ms.add(stop);
    // collision/reaction cell (octupole)
    const cell = new THREE.Group(); ms.add(cell);
    cell.add(pipe(ctx, [.8, Y + .3, 0], [2.15, Y + .3, 0], .3, .36, M.steel({ color: '#c7ccd3' }), { capMat: sect }));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (Math.sin(a) > .1) continue; const r = shaft([.85, Y + .3 + Math.cos(a) * .17, Math.sin(a) * .17], [2.1, Y + .3 + Math.cos(a) * .17, Math.sin(a) * .17], .03, .03, M.steel({ color: '#e5e7eb', roughness: .2 }), 12); cell.add(r); }
    const heLine = ctx.tube([[1.5, Y + .66, -.1], [1.5, Y + 1.3, -.1], [1.5, Y + 1.3, -1.2]], .03, M.plastic('#a78bfa')); cell.add(heLine);
    // quadrupole
    const quad = new THREE.Group(); ms.add(quad);
    const rods = [];
    for (const [dy, dz] of [[.24, 0], [-.24, 0], [0, -.24], [0, .24]]) { const r = shaft([2.4, Y + .3 + dy, dz], [4.1, Y + .3 + dy, dz], .1, .1, M.steel({ color: '#dfe3e8', roughness: .15 }), 32); if (dz > 0) r.material = ctx.cutMat(r.material); quad.add(r); rods.push(r); }
    const qHold = ctx.lathe([[.38, 0], [.48, 0], [.48, .1], [.38, .1], [.38, 0]], M.ceramic(), { face: 0, span: Math.PI }); for (const x of [2.45, 3.95]) { const g = new THREE.Group(); g.add(qHold.clone()); g.position.set(x, Y + .3, 0); g.rotation.z = -Math.PI / 2; quad.add(g); }
    // detector (discrete dynode)
    const det = new THREE.Group(); det.position.set(4.45, Y + .75, 0); ms.add(det);
    det.add(ctx.box(.45, .55, .5, M.steel({ color: '#cfd3d9' }), { r: .03 }));
    for (let i = 0; i < 6; i++) { const dn = ctx.box(.14, .03, .3, M.cu(), { cut: false }); dn.position.set(i % 2 ? .06 : -.06, -.2 + i * .08, -.08); dn.rotation.z = i % 2 ? .5 : -.5; det.add(dn); }
    // pump
    for (const [x, r] of [[0, .4], [3.0, .5]]) { const t = new THREE.Group(); t.position.set(x, .62, -.2); t.add(ctx.cyl(r, .7, M.steel({ color: '#d0d4da' }), { cut: false }), shaft([0, .35, 0], [0, .95, 0], .16, .16, M.steel())); ms.add(t); if (x) label(t, 'Turbo pump', 'High vacuum', { at: [r, 0, 0], dir: [1, .4], steps: [2, 4] }); }
    // ion flow: cone -> lens (bend) -> cell -> quadrupole -> detector
    const ionCurve = path([[-1.2, Y, .02], [-.4, Y, .02], [0, Y + .05, .02], [.5, Y + .28, .02], [.8, Y + .3, .02], [4.15, Y + .3, .02], [4.35, Y + .55, .02], [4.42, Y + .7, .02]], true);
    const ionS = stream(ionCurve, 40, '#22c55e', .03, { jitter: .04 }); ms.add(ionS);
    const photS = stream(path([[-1.2, Y, .02], [.36, Y, .02]]), 10, '#fde047', .025); ms.add(photS);
    const rejS = [0, 1, 2].map((i) => { const pts = []; for (let j = 0; j <= 40; j++) { const t = j / 40; pts.push(V(2.4 + t * 1.2, Y + .3 + Math.sin(t * 9 + i) * t * .28 * (i % 2 ? 1 : -1), Math.cos(t * 9 + i) * t * .2 + .02)); } const s = stream(new THREE.CatmullRomCurve3(pts), 3, '#f97316', .03, { seed: i * 5 }); ms.add(s); return s; });

    // ===== OES branch (last step): plasma light -> echelle spectrometer -> CCD =====
    const oes = new THREE.Group(); G.add(oes);
    const oesL = beam([[-1.55, Y + .25, 0], [-2.3, 3.2, -.5], [-2.9, 3.4, -.9]], '#fde047', .035, { smooth: true }); oes.add(oesL);
    const ech = ctx.box(1.8, .6, .9, M.plastic('#e5e7eb', { metalness: .2 }), { cut: false, r: .06 }); ech.position.set(-3.75, 3.4, -.9); oes.add(ech);
    const ccd = ctx.box(.15, .4, .5, M.plastic('#1f2937'), { cut: false, r: .03 }); ccd.position.set(-4.72, 3.4, -.9); oes.add(ccd);
    const rain = [...Array(7)].map((_, i) => { const m = shaft([-2.9, 3.4, -.42], [-4.6, 3.3 + i * .035, -.42], .012, .012, glow(['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'][i], { opacity: .9 }), 6); oes.add(m); return m; });

    explode(ms, [1.0, 0, 0]); explode(torch, [-.3, 0, .9]); explode(intro, [-.8, 0, 0]); explode(quad, [0, .8, 0]); explode(cell, [0, 1.0, 0]);

    // ===== inset (top) =====
    const Z = add(new THREE.Group()); Z.position.set(.6, 6.15, 0);
    const frame = insetFrame(9.4, 3.9, 1.6); frame.position.set(0, -.75, 0); Z.add(frame);
    // row 1: stages in the plasma
    const bar = new THREE.Mesh(new THREE.BoxGeometry(7.6, .08, .5), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: .85 }));
    { const c = []; const pos = bar.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const t = (pos.getX(i) + 3.8) / 7.6, col = new THREE.Color('#60a5fa').lerp(new THREE.Color('#f0abfc'), t).lerp(new THREE.Color('#fff7ed'), Math.max(0, t - .6)); c.push(col.r, col.g, col.b); } bar.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    bar.position.set(-.3, .25, -.3); Z.add(bar);
    const stg = new THREE.Group(); Z.add(stg);
    const xs = [-3.6, -1.8, 0, 1.8, 3.6];
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.28, 24, 16), M.film('#7dd3fc', { transparent: true, opacity: .7 })); drop.position.set(xs[0], .75, 0); stg.add(drop);
    const dry = new THREE.Mesh(new THREE.BoxGeometry(.32, .32, .32), M.ceramic({ color: '#f5f5f4' })); dry.rotation.set(.4, .6, 0); dry.position.set(xs[1], .75, 0); stg.add(dry);
    const vapor = new THREE.Group(); vapor.position.set(xs[2], .75, 0); stg.add(vapor);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 10), M.plastic(i % 2 ? '#e0342a' : '#b9a27c')); m.position.set((rnd(i) - .5) * .5, (rnd(i + 4) - .5) * .5, (rnd(i + 8) - .5) * .3); vapor.add(m); }
    const atomS = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), M.plastic('#b9a27c', { clearcoat: .8 })); atomS.position.set(xs[3], .75, 0); stg.add(atomS);
    const ionA = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), M.plastic('#22c55e', { clearcoat: .8, emissive: '#0b5d2a' })); ionA.position.set(xs[4], .75, 0); stg.add(ionA);
    const eOut = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), glow('#2f6fe4', { opacity: 1 })); stg.add(eOut);
    ['droplet', 'desolvation (salt)', 'vaporization', 'atomization', 'ionization M⁺'].forEach((t, i) => stg.add(tagAt(t, { color: '#1d2430', h: .17 }, [xs[i], .2, .4])));
    for (let i = 0; i < 4; i++) stg.add(arrow([xs[i] + .38, .75, 0], [xs[i + 1] - .38, .75, 0], '#94a3b8', .02, { head: .14 }));
    stg.add(tagAt('Ar plasma about 10,000 K', { color: '#7e22ce', h: .2, bg: 'rgba(255,255,255,.85)' }, [0, 1.42, .3]));
    // row 2: collision cell KED
    const kc = new THREE.Group(); kc.position.set(-.2, -1.75, 0); Z.add(kc);
    const kTube = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 6.6, 40, 1, true), M.film('#cbd5e1', { transparent: true, opacity: .22, side: THREE.DoubleSide })); kTube.rotation.z = Math.PI / 2; kTube.userData.noShadow = true; kc.add(kTube);
    const barrier = new THREE.Mesh(new THREE.TorusGeometry(.5, .04, 8, 40), glow('#ef4444', { opacity: .9 })); barrier.rotation.y = Math.PI / 2; barrier.position.x = 2.3; kc.add(barrier);
    kc.add(tagAt('energy barrier (KED)', { color: '#b91c1c', h: .15, bg: 'rgba(255,255,255,.85)' }, [2.3, .78, .2]));
    const heA = [...Array(16)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), M.plastic('#d4d4d8')); m.userData.b = V(-3 + rnd(i + 3) * 5.6, (rnd(i + 5) - .5) * .7, (rnd(i + 9) - .5) * .7); kc.add(m); return m; });
    const arO = new THREE.Group(); kc.add(arO);
    const ar = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), M.plastic('#8b5cf6', { clearcoat: .8 })), o = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), M.plastic('#e0342a', { clearcoat: .8 }));
    ar.position.x = -.12; o.position.x = .16; arO.add(ar, o);
    const fe = new THREE.Mesh(new THREE.SphereGeometry(.14, 20, 14), M.plastic('#f59e0b', { clearcoat: .8 })); kc.add(fe);
    kc.add(tagAt('He', { color: '#52525b', h: .15 }, [-2.9, .62, .2]));
    const tAr = tagAt('⁴⁰Ar¹⁶O⁺  m/z 56 · large -> many collisions', { color: '#6d28d9', h: .15, bg: 'rgba(255,255,255,.85)' }, [0, 0, 0]); kc.add(tAr);
    const tFe = tagAt('⁵⁶Fe⁺  small -> passes', { color: '#b45309', h: .15, bg: 'rgba(255,255,255,.85)' }, [0, 0, 0]); kc.add(tFe);

    // ===== labels =====
    label(pump, 'Peristaltic pump', 'Peristaltic pump', { at: [-.3, .2, .3], dir: [-1, -.3], steps: [0] });
    label(neb, 'Nebulizer', 'Nebulizer', { at: [-4.5, 2.3, 0], sub: 'liquid -> fine aerosol', dir: [-1, -.6], steps: [0] });
    label(spray, 'Spray chamber (cooled)', 'Cyclonic spray chamber', { at: [-.4, 2.1, -.2], sub: 'large droplets go to the drain', dir: [-.5, 1], steps: [0, 1] });
    label(torch, 'Quartz triple-tube torch', 'Quartz torch', { at: [-2.6, Y + .23, 0], sub: 'coolant 13–18 · carrier ~1 L/min Ar', dir: [-.4, -1], steps: [0, 1, 5] });
    label(coil, 'RF induction coil', '27.12 / 40 MHz', { at: [-1.95, Y - .32, .1], dir: [-.2, 1], steps: [1, 5] });
    label(plasma, 'Ar plasma', 'about 10,000 K', { at: [.15, .2, 0], dir: [.2, -1], steps: [1, 2, 5] });
    label(sampler, 'Sampler cone', 'Ni/Pt · hole ~1 mm', { at: [.0, .55, 0], dir: [-.3, -1], steps: [2] });
    label(skimmer, 'Skimmer cone', 'hole ~0.4 mm', { at: [.0, .35, 0], dir: [.4, -1], steps: [2] });
    label(lensE[1], 'Ion lens', 'Off-axis lens', { at: [.1, .32, 0], sub: 'photons and neutrals go straight and are discarded', dir: [.2, -1], steps: [2] });
    label(cell, 'Collision/reaction cell', 'He · H₂ · O₂ · NH₃', { at: [1.5, Y + .66, 0], dir: [0, -1], steps: [3, 4] });
    label(quad, 'Quadrupole mass filter', 'Quadrupole (DC + RF)', { at: [3.3, Y + .55, -.3], sub: 'passes only one m/z', dir: [.3, -1], steps: [0, 4] });
    label(det, 'Detector', 'Discrete dynode EM', { at: [.2, .2, 0], dir: [1, -.3], steps: [0, 4] });
    label(vac, 'Vacuum section', 'Vacuum interface', { at: [-.2, Y - 1.0, -.3], dir: [.3, 1], steps: [2] });
    label(ech, 'Echelle spectrometer + CCD', 'ICP-OES', { at: [-.6, .4, 0], sub: 'emission-line intensity per element', dir: [-.5, -1], steps: [5] });

    const steps = [
      { name: 'Sample introduction', dur: 6, text: 'The peristaltic pump feeds the dissolved oxide solution at a steady rate and the nebulizer makes a fine aerosol with Ar flow. The cooled spray chamber drains large droplets and sends only small ones to the torch centre.', view: { pos: [-3.4, 4.0, 9.5], target: [-3.7, 2.4, 0] } },
      { name: 'Plasma about 10,000 K', dur: 7, text: 'The high-frequency magnetic field of the RF coil (27.12 MHz) shakes the electrons in the Ar and sustains the plasma. Droplets passing through the central channel undergo desolvation -> vaporization -> atomization -> ionization (mostly singly charged M⁺) in turn.', view: { pos: [-1.0, 5.6, 13.5], target: [-1.0, 4.5, 0] } },
      { name: 'Cone interface · lens', dur: 6, text: 'Ions from the atmospheric-pressure plasma are drawn into the vacuum section through the sampler (~1 mm) and skimmer (~0.4 mm) cones. The ion lens bends only the ions sideways to collect them, while photons and neutrals go straight and are lost.', view: { pos: [.0, 4.0, 9.0], target: [-.2, 2.7, 0] } },
      { name: 'Collision cell: KED', dur: 8, text: '⁴⁰Ar¹⁶O⁺ (m/z 56) has the same mass as ⁵⁶Fe⁺ and overlaps it. With He in the cell, the bulky polyatomic ion collides more, loses energy and cannot cross the exit barrier (KED).', view: { pos: [.8, 5.0, 12], target: [.6, 4.0, 0] } },
      { name: 'Quadrupole · detection', dur: 7, text: 'Only the m/z set by the DC+RF voltage on the four rods passes stably; the others get larger orbits and hit the rods. The detector counts the ions and concentration comes from a calibration curve and an internal standard — the ICP-MS detection limit is ~ppt.', view: { pos: [3.0, 4.2, 9.5], target: [2.9, 2.7, 0] } },
      { name: 'If it were ICP-OES', dur: 7, text: 'OES does not extract ions; the light of element-specific wavelengths emitted by excited atoms and ions is split by an echelle spectrometer and counted with a CCD. The detection limit is ~ppb, higher than MS, but it tolerates about 10 times more dissolved solids.' },
    ];

    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pv = V();
    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k);
        rotor.rotation.z = -time * 2;
        // aerosol: nebulizer -> spray chamber -> torch
        for (let i = 0; i < 90; i++) {
          const u = (time * .25 + rnd(i)) % 1, big = rnd(i + 3) < .35;
          if (u < .3) pv.set(-4.05 + u / .3 * .5, 2.3 + (rnd(i + 7) - .5) * .2 * u * 3, (rnd(i + 9) - .5) * .3 * u * 3);
          else if (big) pv.set(-3.85 + (rnd(i + 5) - .5) * .5, 2.3 - (u - .3) / .7 * .8, (rnd(i + 2) - .5) * .5);
          else { const a = u * 14 + i; pv.set(-3.85 + Math.cos(a) * .3 * (1 - u), 2.2 + (u - .3) / .7 * .65, Math.sin(a) * .3 * (1 - u)); if (u > .9) pv.set(-3.85 + (u - .9) * 7, Y + .2 - (u - .9) * 2, 0); }
          m4.compose(pv, q, V(1, 1, 1).multiplyScalar(big ? 1.5 : .8)); aer.setMatrixAt(i, m4);
        }
        aer.instanceMatrix.needsUpdate = true;
        const fl = 1 + .06 * Math.sin(time * 23) + .04 * Math.sin(time * 37);
        plO.scale.set(.62 * fl, .26, .26 * fl); plM.scale.set(.45 / fl, .2 * fl, .2); plC.material.opacity = .85 + .1 * Math.sin(time * 15);
        const msOn = step !== 5;
        ionS.visible = msOn && step >= 2; ionS.userData.update(time, 1, .35); photS.visible = step === 2; photS.userData.update(time, 1, .6);
        rejS.forEach((s) => { s.visible = step === 4; s.userData.update(time, 1, .5); });
        rods.forEach((r, i) => r.material.emissive?.set(step === 4 && Math.sin(time * 12 + (i < 2 ? 0 : Math.PI)) > 0 ? '#1e3a5f' : '#000'));
        oes.visible = step === 5; oesL.userData.draw(step === 5 ? sm(0, .5, k) : 0); rain.forEach((m, i) => { m.visible = step === 5 && k > .4 + i * .04; });
        // inset 1: lit up in step order
        const p1 = step === 1 ? k : step > 1 ? 1 : .0;
        [drop, dry, vapor, atomS, ionA].forEach((m, i) => { const on = sm(i * .16, i * .16 + .12, p1); m.scale.setScalar(.4 + .6 * on); });
        drop.position.y = .75 + Math.sin(time * 2) * .03; vapor.rotation.y = time * .6;
        eOut.position.set(xs[4] + .25 + ((time * .5) % 1) * .6, .95, .1); eOut.visible = p1 > .8;
        // inset 2: KED
        const kk = step === 3 ? k : step > 3 ? 1 : 0;
        heA.forEach((m, i) => m.position.copy(m.userData.b).add(V(Math.sin(time * 3 + i) * .06, Math.cos(time * 4 + i * 2) * .06, 0)));
        const xa = -3.0 + 5.0 * (1 - Math.pow(1 - kk, 2)) * .98 - (kk > .9 ? (kk - .9) * 4 : 0), xf = -3.0 + 6.3 * kk;
        arO.position.set(Math.min(xa, 2.05), -.2 + Math.sin(kk * 30) * .1 * (1 - kk), 0); arO.rotation.z = kk * 9;
        fe.position.set(xf, .22 + Math.sin(kk * 18) * .04, 0);
        tAr.position.set(arO.position.x, -.72, .2); tFe.position.set(fe.position.x, .72, .2);
        void ph;
      },
    };
  },
};
