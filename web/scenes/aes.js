// AES cross-section: field-emission electron gun (on the CMA axis) -> specimen -> cylindrical mirror analyzer (CMA) -> electron multiplier · secondary-electron detector · Ar⁺ ion gun
// Inset: KL₁L₂,₃ Auger three-electron process (ionization -> relaxation -> Auger electron) -> derivative spectrum dN/dE
import { THREE, M } from '../core.js';
import { V, sm, glow, beam, coneBeam, arrow, tag, tagAt, flange, pipe, insetFrame, loupeLines, stream, phase, plotLine, gauss, board, shaft, path, bohrAtom, levels } from './surf-kit.js';

export default {
  title: 'AES Auger electron spectroscopy — cylindrical mirror analyzer (CMA) cross-section and the Auger three-electron process',
  spec: 'Specimen: tiny particle (carbon contamination) on a bare Si wafer piece (native oxide ~1–2 nm) · instrument and inset sizes exaggerated, different scales',
  view: { pos: [2.6, 6.0, 18.4], target: [2.7, 2.9, 0] },
  aspect: 1.75, shadowBox: 11, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const sect = M.section(), G = add(new THREE.Group());
    const Ys = 1.36, r1 = .45, r2 = 1.05, h1 = r1 / Math.tan(THREE.MathUtils.degToRad(42.3)), F = Ys + 6.13 * r1, h2 = F - Ys - h1;

    // ===== ultra-high-vacuum chamber (cylinder) =====
    const wall = ctx.lathe([[1.82, .9], [1.9, .9], [1.9, 2.9], [1.82, 2.9], [1.82, .9]], M.steel(), { face: 0, span: Math.PI, capMat: sect }); G.add(wall);
    G.add(ctx.lathe([[0, .82], [1.97, .82], [1.97, .9], [0, .9], [0, .82]], M.steelDark(), { face: 0, span: Math.PI, capMat: sect }));
    G.add(ctx.lathe([[1.14, 2.9], [2.0, 2.9], [2.0, 3.0], [1.14, 3.0], [1.14, 2.9]], M.steel(), { face: 0, span: Math.PI, capMat: sect }));
    for (const a of [.4, 2.5, 4.4]) { const l = ctx.cyl(.07, .82, M.steelDark(), { cut: false }); l.position.set(Math.cos(a) * 1.5, .41, Math.sin(a) * 1.5 - .2); G.add(l); }
    // viewport (rear)
    const vp = ctx.cyl(.3, .05, M.quartz(), { cut: false }); vp.rotation.x = Math.PI / 2; vp.position.set(-.9, 1.9, -1.7); G.add(vp);
    // sample stage + specimen
    const stage = new THREE.Group(); G.add(stage);
    const plat = ctx.cyl(.55, .3, M.steel({ color: '#c9a86a' }), { cut: false }); plat.position.set(0, 1.12, 0); stage.add(plat);
    const post = ctx.cyl(.12, .3, M.steel(), { cut: false }); post.position.set(0, .97, 0); stage.add(post);
    const chip = new THREE.Group(); chip.position.set(0, 1.28, 0); G.add(chip);
    const chipSi = ctx.box(.6, .07, .6, M.si(1.5), { cut: false }); chipSi.position.y = .035; chip.add(chipSi);
    const dust = new THREE.Mesh(new THREE.IcosahedronGeometry(.045, 1), M.plastic('#2b2622', { roughness: .8 })); dust.position.set(0, .085, 0); dust.scale.set(1, .6, 1); chip.add(dust);

    // ===== cylindrical mirror analyzer CMA (axis = electron gun) =====
    const CMA = new THREE.Group(); G.add(CMA);
    const inM = M.steel({ color: '#cfc29a', roughness: .24 });
    CMA.add(ctx.lathe([[.13, Ys + .1], [.16, Ys + .1], [r1 + .03, Ys + .38], [r1, Ys + .38], [.13, Ys + .1]], inM, { face: 0, span: Math.PI, capMat: sect }));
    for (const [a, b] of [[Ys + .38, Ys + h1 - .05], [Ys + h1 + .06, Ys + h2 - .06], [Ys + h2 + .06, Ys + 3.05]])
      CMA.add(ctx.lathe([[r1, a], [r1 + .03, a], [r1 + .03, b], [r1, b], [r1, a]], inM, { face: 0, span: Math.PI, capMat: sect }));
    const outer = ctx.lathe([[r2, Ys + .3], [r2 + .07, Ys + .3], [r2 + .07, Ys + 3.05], [r2, Ys + 3.05], [r2, Ys + .3]], M.steel(), { face: 0, span: Math.PI, capMat: sect }); CMA.add(outer);
    CMA.add(ctx.lathe([[r1 + .03, Ys + .27], [r2 + .07, Ys + .27], [r2 + .07, Ys + .33], [r1 + .03, Ys + .33], [r1 + .03, Ys + .27]], M.steelDark(), { face: 0, span: Math.PI, capMat: sect }));
    CMA.add(ctx.lathe([[.1, Ys + 3.05], [r2 + .2, Ys + 3.05], [r2 + .2, Ys + 3.13], [.1, Ys + 3.13], [.1, Ys + 3.05]], M.steelDark(), { face: 0, span: Math.PI, capMat: sect }));
    const ap = ctx.lathe([[.1, F - .02], [r1, F - .02], [r1, F + .02], [.1, F + .02], [.1, F - .02]], M.steelDark(), { face: 0, span: Math.PI, capMat: sect }); CMA.add(ap);
    const mult = new THREE.Group(); mult.position.y = F + .28; CMA.add(mult);
    const multB = ctx.lathe([[.14, -.12], [.4, -.12], [.4, .12], [.14, .12], [.14, -.12]], M.film('#3a3f2c', { roughness: .35 }), { face: 0, span: Math.PI, capMat: M.film('#5c6146') }); mult.add(multB);
    // field-emission electron gun (on axis)
    const gun = new THREE.Group(); G.add(gun);
    gun.add(pipe(ctx, [0, Ys + .12, 0], [0, Ys + 3.2, 0], .055, .085, M.steel({ color: '#dfe3e8' }), { capMat: sect }));
    gun.add(pipe(ctx, [0, Ys + 3.13, 0], [0, Ys + 4.2, 0], .1, .3, M.steel(), { capMat: sect }));
    const gF = flange(ctx, .42, .1); gF.position.y = Ys + 3.4; gun.add(gF);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.03, .14, 12), glow('#ffd27a')); tip.rotation.x = Math.PI; tip.position.y = Ys + 3.9; tip.userData.noShadow = true; gun.add(tip);
    const hv = ctx.tube([[0, Ys + 4.2, 0], [0, Ys + 4.6, 0], [-.9, Ys + 4.7, -.3]], .07, M.plastic('#23272e')); gun.add(hv);
    const eBeam = beam([[0, Ys + 3.85, 0], [0, Ys + .09, 0]], '#ffb340', .018); G.add(eBeam);
    const eBeamCone = coneBeam([0, Ys + .4, 0], [0, Ys + .09, 0], .03, .004, '#ffb340', .35); G.add(eBeamCone);
    // trajectories (both sides): leave at 42.3° through entrance slit -> bend between the two cylinders -> exit slit -> focus on axis
    const trajSet = [[.92, '#22c55e', 1], [1.06, '#ef4444', .62], [.78, '#0ea5e9', .72]];
    const traj = [];
    for (const sgn of [-1, 1]) trajSet.forEach(([rm, col, frac], j) => {
      const pts = [V(0, Ys + .09, .02)], hR = h1 + (h2 - h1) * frac;
      for (let i = 0; i <= 40; i++) { const s = i / 40, y = Ys + h1 + s * (h2 - h1), r = r1 + (rm - r1) * 4 * s * (1 - s); if (r > r2 - .01) { pts.push(V(sgn * (r2 - .01), y, .02)); break; } if (y > Ys + hR && j) break; pts.push(V(sgn * r, y, .02)); }
      if (!j) pts.push(V(0, F, .02));
      const b = beam(pts, col, .014, { smooth: true }); G.add(b);
      const st = stream(b.userData.curve, 5, col, .032, { seed: j * 7 + sgn }); G.add(st); traj.push({ b, st, j });
    });

    // ===== secondary-electron detector (left) · Ar⁺ ion gun (rear) · turbo pump (right) =====
    const sedD = V(-.88, .48, 0).normalize(), sA = V(0, Ys + .1, 0).addScaledVector(sedD, 1.25), sB = V(0, Ys + .1, 0).addScaledVector(sedD, 2.5);
    const sed = new THREE.Group(); G.add(sed);
    sed.add(pipe(ctx, sA, sB, .15, .21, M.steel(), { capMat: sect }));
    const grid = new THREE.Mesh(new THREE.TorusGeometry(.2, .02, 8, 24), M.steelDark()); grid.position.copy(sA); grid.quaternion.setFromUnitVectors(V(0, 0, 1), sedD); sed.add(grid);
    const sedBox = ctx.box(.5, .5, .5, M.plastic('#3a4452'), { cut: false, r: .05 }); sedBox.position.copy(sB).addScaledVector(sedD, .25); sed.add(sedBox);
    const seFlow = stream(path([[0, Ys + .12, 0], sA], false), 22, '#a3e635', .022, { jitter: .1 }); G.add(seFlow);
    const id = V(.72, .5, -.6).normalize(), iA = V(0, Ys + .1, 0).addScaledVector(id, 1.9), iB = V(0, Ys + .1, 0).addScaledVector(id, 3.2);
    const ionGun = new THREE.Group(); G.add(ionGun);
    ionGun.add(shaft(iA, iB, .14, .2, M.steel()), shaft(iB, iB.clone().addScaledVector(id, .5), .28, .28, M.plastic('#4a5160')));
    const ionB = beam([iA, V(0, Ys + .1, 0)], '#f472b6', .025); G.add(ionB);
    const tPipe = pipe(ctx, [1.85, 1.35, 0], [2.7, 1.35, 0], .22, .28, M.steel(), { capMat: sect }); G.add(tPipe);
    const turbo = new THREE.Group(); turbo.position.set(3.05, 1.0, 0); G.add(turbo);
    turbo.add(ctx.cyl(.46, .8, M.steel({ color: '#d0d4da' }), { cut: false }));
    const tf = flange(ctx, .52, .08); tf.position.y = .42; turbo.add(tf);

    explode(CMA, [0, 1.3, 0]); explode(gun, [0, 2.4, 0]); explode(chip, [0, -.25, .9]); explode(sed, [-.6, .3, 0]); explode(ionGun, [.6, .4, -.5]);

    // ===== inset =====
    const Z = add(new THREE.Group()); Z.position.set(7.4, 2.05, 0);
    const slabSi = ctx.box(5, 1.1, 2.2, M.siBulk(), { cut: false }); slabSi.position.y = -.65; Z.add(slabSi);
    const slabOx = ctx.box(5, .14, 2.2, M.film('#c8c4d6', { transparent: true, opacity: .8 }), { cut: false }); slabOx.position.y = -.03; Z.add(slabOx);
    const part = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 2), M.plastic('#3a332d', { roughness: .85 })); part.scale.set(1.25, .55, 1); part.position.set(-1.35, .2, .3); Z.add(part);
    const frame = insetFrame(5.4, 6.1, 2.6); frame.position.set(.15, 1.6, 0); Z.add(frame);
    const inBeam = beam([[-1.35, 3.6, .3], [-1.35, .45, .3]], '#ffb340', .025); Z.add(inBeam);
    const atomG = bohrAtom([[.32, 2], [.6, 8]], { nucleus: '#55606e' }); atomG.position.set(-1.35, 1.25, .9); atomG.scale.setScalar(.95); Z.add(atomG);
    const ae = atomG.userData.els, K0 = 0, L0 = 2, L1 = 6;
    const holeK = new THREE.Mesh(new THREE.TorusGeometry(.065, .013, 8, 24), glow('#ef4444')); holeK.userData.noShadow = true; atomG.add(holeK);
    const flyK = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), glow('#f59e0b', { opacity: 1 })), flyA = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), glow('#22c55e', { opacity: 1 }));
    flyK.userData.noShadow = flyA.userData.noShadow = true; atomG.add(flyK, flyA);
    const augerTrail = beam([[0, 0, 0], [.7, .9, .1], [1.6, 2.0, .2]], '#22c55e', .016, { smooth: true }); atomG.add(augerTrail);
    const brd = board(ctx, 3.5, 3.9); brd.position.set(1.15, 2.2, -.95); Z.add(brd);
    const lv = new THREE.Group(); lv.position.set(1.15, 2.2, -.88); Z.add(lv);
    const yK = -1.25, yL1 = .1, yL23 = .5, yF = .95, yV = 1.3;
    levels(lv, [[yK, 'K', '#93c5fd', .026], [yL1, 'L₁', '#93c5fd'], [yL23, 'L₂,₃', '#93c5fd'], [yF, 'EF', '#e5e7eb', .01], [yV, 'vacuum', '#e5e7eb', .01]], -1.5, .95);
    const dot = (x, y, col = '#2f6fe4') => { const m = new THREE.Mesh(new THREE.SphereGeometry(.065, 14, 10), M.plastic(col, { emissive: '#0c2a66', clearcoat: .8 })); m.position.set(x, y, .05); m.userData.noShadow = true; lv.add(m); return m; };
    const eK = [dot(-.9, yK), dot(-.4, yK)], eL1 = [dot(-.9, yL1), dot(-.4, yL1)], eL23 = [dot(-1.1, yL23), dot(-.6, yL23), dot(-.1, yL23)];
    const kHole = new THREE.Mesh(new THREE.TorusGeometry(.07, .014, 8, 24), glow('#ef4444')); kHole.position.set(-.4, yK, .05); lv.add(kHole);
    const a1 = arrow([-.4, yK + .1, .05], [.55, yV + .3, .05], '#f59e0b', .014, { head: .12 }); lv.add(a1);
    const a2 = arrow([-.4, yL1 - .08, .05], [-.4, yK + .1, .05], '#fbbf24', .018); lv.add(a2);
    const a3 = arrow([-.1, yL23 + .08, .05], [-.1, yV + .5, .05], '#22c55e', .018); lv.add(a3);
    const squig = beam([...Array(30)].map((_, i) => V(-.4 + i / 29 * .3, -.6 + i / 29 * 1.0, .05).add(V(Math.sin(i * 1.3) * .05, 0, 0))), '#fbbf24', .01, { smooth: true }); lv.add(squig);
    const n1 = tagAt('①', { color: '#f59e0b', h: .22 }, [.3, .3, .05]), n2 = tagAt('②', { color: '#fbbf24', h: .22 }, [-.62, -.55, .05]), n3 = tagAt('③', { color: '#4ade80', h: .22 }, [.12, 1.55, .05]);
    lv.add(n1, n2, n3);
    lv.add(tagAt('E(KL₁L₂,₃) ≈ E(K) − E(L₁) − E(L₂,₃) − φ', { color: '#ffffff', h: .17 }, [-.1, -1.6, .05]));
    lv.add(tagAt('independent of incident beam energy -> elemental fingerprint', { color: '#cbd5e1', h: .14 }, [-.1, 1.75, .05]));
    // derivative spectrum dN/dE (KE 50 -> 560 eV)
    const spec = new THREE.Group(); spec.position.set(1.15, 2.2, -.86); Z.add(spec);
    const KE = (s) => 50 + s * 510, sx = (e) => -1.55 + 3.1 * (e - 50) / 510;
    const dg = (x, c, w) => -(x - c) / w * Math.exp(-((x - c) ** 2) / (2 * w * w));
    const sp = (s) => { const e = KE(s); return .5 + .12 * Math.exp(-(e - 50) / 60) + .3 * dg(e, 92, 4) + .28 * dg(e, 272, 6) + .55 * dg(e, 507, 7); };
    const curve = plotLine(sp, -1.55, 1.55, -1.3, 2.3, '#4ade80', { n: 600 }); spec.add(curve);
    [[92, 'Si LVV\n≈92'], [272, 'C KLL\n≈272'], [507, 'O KLL\n≈503–510']].forEach(([e, t]) => spec.add(tagAt(t, { color: '#e5e7eb', h: .28, bold: false }, [sx(e) + (e > 400 ? -.25 : 0), 1.25, .03])));
    spec.add(tagAt('kinetic energy KE (eV) →   ·   dN/dE (derivative)', { color: '#cbd5e1', h: .15 }, [0, -1.62, .03]));
    [[100, '100'], [300, '300'], [500, '500']].forEach(([e, t]) => spec.add(tagAt(t, { color: '#9ca3af', h: .14 }, [sx(e), -1.42, .03])));
    const lp = loupeLines(add, chip, [0, .075, 0], Z, [V(-2.55, -1.25, 1.3), V(-2.55, 4.6, 1.3)]); lp.ring.rotation.x = -Math.PI / 2;

    // ===== labels =====
    label(gun, 'Field-emission electron gun', 'FEG 3–25 keV', { at: [0, Ys + 3.9, 0], sub: 'focuses the beam to ≥10 nm and scans', dir: [-1, -.4], steps: [0, 3, 4] });
    label(outer, 'outer cylinder (−)', 'CMA outer cylinder', { at: [-r2 - .05, Ys + 2.2, -.2], dir: [-1, 0], steps: [0, 3, 4] });
    label(CMA, 'inner cylinder · entrance/exit slits', 'Inner cylinder', { at: [-r1, Ys + h1, 0], sub: 'only electrons leaving at 42.3° get in', dir: [-1, .3], steps: [3] });
    label(mult, 'electron multiplier', 'Electron multiplier', { at: [-.4, 0, 0], dir: [-1, -.5], steps: [0, 3, 4] });
    label(ap, 'exit aperture (on-axis focus)', 'Exit aperture', { at: [.3, 0, 0], dir: [1, .2], steps: [3] });
    label(chip, 'Specimen', 'bare Si (native oxide ~1–2 nm)', { at: [.25, .07, .2], sub: 'fine particle on top is analyzed', dir: [1, .5] });
    label(sedBox, 'Secondary-electron detector', 'SED', { sub: 'locate the analysis spot in the SEM image', dir: [-1, .2], steps: [0, 4] });
    label(ionGun, 'Ar⁺ ion gun', 'Sputter gun', { at: [iB.x, iB.y, iB.z], sub: 'cleaning · depth profiling', dir: [1, -.4], steps: [0, 4] });
    label(turbo, 'Turbo pump', 'Turbo pump', { at: [.45, 0, 0], dir: [1, .3], steps: [0, 4] });
    label(wall, 'UHV chamber', 'UHV chamber', { at: [-1.6, 2.3, -.8], dir: [-1, .3], steps: [0, 4] });
    label(slabOx, 'native oxide ~1–2 nm', 'Native SiO₂', { at: [2.5, 0, 1.1], dir: [1, -.1], steps: [1, 2] });
    label(slabSi, 'Si substrate', 'p-type (100)', { at: [2.5, 0, 1.1], dir: [1, .2], steps: [1, 2] });
    label(part, 'particle (carbon contamination)', 'Particle', { at: [.4, .2, .3], dir: [1, -.3], steps: [1, 2] });
    label(atomG, 'core-level ionization', 'K vacancy -> Auger electron', { at: [.5, -.4, 0], dir: [-1, .6], steps: [1, 2] });

    const steps = [
      { name: 'Focus the beam · find the spot', dur: 6, text: 'A field-emission electron gun on the CMA axis focuses a 3–25 keV beam to tens of nm or less and fires it at the specimen. You find the particle to analyze in the secondary-electron (SEM) image.' },
      { name: '① Core-level (K) ionization', dur: 7, text: 'A fast electron knocks a K electron out of the atom and leaves a vacancy (hole).', view: { pos: [6.6, 4.6, 14.5], target: [6.8, 3.2, 0] } },
      { name: '②③ Relaxation · Auger electron', dur: 8, text: 'An L₁ electron drops into the K vacancy and, instead of emitting an X-ray, hands the spare energy to an L₂,₃ electron, which is ejected (KL₁L₂,₃). The energy depends only on the three level differences, so it is unique to each element.', view: { pos: [6.6, 4.6, 14.5], target: [6.8, 3.2, 0] } },
      { name: 'Energy selection by the CMA', dur: 7, text: 'Auger electrons pass the inner-cylinder slit at 42.3°, are bent by the outer cylinder (−), and only the right energy converges on the exit aperture (focus) on the axis and reaches the electron multiplier. Faster electrons hit the outer cylinder, slower ones the inner.', view: { pos: [1.6, 4.6, 9.8], target: [0, 2.9, 0] } },
      { name: 'Derivative spectrum · map · depth', dur: 8, text: 'The peaks are small on a large secondary-electron background, so they are read in the dN/dE derivative spectrum (Si LVV ≈92, C KLL ≈272, O KLL ≈503–510 eV). Scanning the beam gives an elemental map; alternating with the Ar⁺ gun gives a depth profile.' },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k), p1 = ph(1), p2 = ph(2), p3 = ph(3);
        eBeam.userData.draw(1); seFlow.visible = step === 0 || step === 4; seFlow.userData.update(time, 1, .5);
        ionB.userData.draw(step === 4 ? sm(.5, .8, k) : 0);
        traj.forEach((T, i) => { const f = sm(.05 + T.j * .1, .6 + T.j * .1, p3); T.b.userData.draw(step >= 3 ? f : 0); T.st.visible = step >= 3 && f > .99; T.st.userData.update(time, 1, .5); });
        tip.material.opacity = .7 + .3 * Math.sin(time * 8) ** 2;
        // inset: atom
        const ion = sm(.15, .6, p1), rel = sm(.1, .45, p2), aug = sm(.4, .85, p2);
        inBeam.userData.draw(step >= 1 ? sm(0, .25, p1) : step === 0 ? 1 : 0);
        const hold = new Set([K0, L0, L1]);
        atomG.userData.spin(time, hold);
        const pK = atomG.userData.at(K0), pL = atomG.userData.at(L0), pA = atomG.userData.at(L1);
        ae[K0].e.visible = step >= 1 && ion < .02 ? true : step < 1; ae[K0].e.position.copy(pK);
        holeK.position.copy(pK); holeK.visible = step >= 1 && ion > .02 && rel < .98;
        flyK.visible = step >= 1 && ion > .02 && ion < 1; flyK.position.copy(pK).lerp(V(1.4, -.6, .4), ion);
        ae[L0].e.position.copy(pL.clone().lerp(pK, rel));
        ae[L1].e.visible = aug < .02; ae[L1].e.position.copy(pA);
        flyA.visible = step >= 2 && aug > .02; augerTrail.position.copy(pA); flyA.position.copy(augerTrail.userData.curve.getPointAt(Math.min(1, step > 2 ? (time * .4) % 1 : aug))).add(pA);
        augerTrail.userData.draw(step >= 2 ? aug : 0);
        // inset: level plate
        lv.visible = step < 4; spec.visible = step === 4;
        eK[1].visible = !(step >= 1 && ion > .3) || rel > .98; eK[1].position.y = yK;
        kHole.visible = step >= 1 && ion > .3 && rel < .98;
        a1.visible = n1.visible = step >= 1; a2.visible = n2.visible = step >= 2 && rel > .05; squig.visible = step >= 2 && rel > .4; squig.userData.draw(step >= 2 ? sm(.4, .7, p2) : 0);
        a3.visible = n3.visible = step >= 2 && aug > .05;
        eL1[1].position.y = yL1 + (yK - yL1) * (step >= 2 ? rel : 0);
        eL23[2].visible = !(step >= 2 && aug > .05);
        curve.userData.draw(step === 4 ? sm(.05, .7, k) : 0);
        lp.update();
      },
    };
  },
};
