// SIMS cross-section: O₂⁺/Cs⁺ primary ion sources -> primary beam magnet -> primary column -> specimen -> extraction (immersion) lens -> electrostatic analyzer (ESA) -> magnetic sector -> EM · FC
// last step: ToF-SIMS (Bi cluster pulsed beam + flight tube · reflector). Inset: collision cascade · crater depth profiling
import { THREE, M } from '../core.js';
import { V, sm, rnd, glow, beam, tag, tagAt, flange, pipe, insetFrame, loupeLines, stream, phase, plotLine, gauss, board, shaft, path } from './surf-kit.js';

// annular sector (magnet pole piece) — r0..r1, a0..a1 around the centre (radians, counter-clockwise from the x axis), thickness t (z direction)
function sector(r0, r1, a0, a1, t) {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 48 }); return g;
}

export default {
  title: 'SIMS secondary ion mass spectrometer — magnetic sector cross-section and crater depth profiling',
  spec: 'Specimen: B ion-implanted bare Si(100) substrate · O₂⁺ primary beam -> positive ions (¹¹B⁺, ²⁸Si⁺) · instrument and inset sizes exaggerated, different scales',
  view: { pos: [3.4, 6.0, 17.8], target: [3.7, 3.0, 0] },
  aspect: 1.75, shadowBox: 11, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const sect = M.section(), G = add(new THREE.Group());
    const P = V(0, 1.55, 0);

    // ===== chamber =====
    const ch = ctx.lathe([[.95, .75], [1.02, .75], [1.02, 2.05], [.3, 2.05], [.3, 1.98], [.95, 1.98], [.95, .75]], M.steel(), { face: 0, span: Math.PI, capMat: sect }); G.add(ch);
    G.add(ctx.lathe([[0, .68], [1.08, .68], [1.08, .75], [0, .75], [0, .68]], M.steelDark(), { face: 0, span: Math.PI, capMat: sect }));
    for (const a of [.6, 2.6, 4.6]) { const l = ctx.cyl(.06, .68, M.steelDark(), { cut: false }); l.position.set(Math.cos(a) * .8, .34, Math.sin(a) * .8 - .1); G.add(l); }
    const holder = ctx.cyl(.42, .2, M.steel({ color: '#c9a86a' }), { cut: false }); holder.position.set(0, 1.42, 0); G.add(holder);
    const chip = ctx.box(.5, .05, .5, M.si(1.5), { cut: false }); chip.position.set(0, 1.545, 0); G.add(chip);
    const hvTag = tagAt('specimen +several kV', { color: '#b45309', h: .13, bg: 'rgba(255,255,255,.85)' }, [.62, 1.45, .55]); G.add(hvTag);
    // extraction (immersion) lens
    const lens = new THREE.Group(); G.add(lens);
    lens.add(pipe(ctx, [0, 1.68, 0], [0, 2.9, 0], .13, .2, M.steel(), { capMat: sect }));
    [1.72, 2.1, 2.5].forEach((y) => lens.add(pipe(ctx, [0, y, 0], [0, y + .22, 0], .09, .27, M.steel({ color: '#d8c08a', roughness: .25 }), { capMat: sect })));

    // ===== primary ions: 2 sources -> primary beam magnet -> column =====
    const d = V(-.62, .78, 0).normalize(), prim = new THREE.Group(); G.add(prim);
    const c0 = P.clone().addScaledVector(d, .55), c1 = P.clone().addScaledVector(d, 2.45), pm = P.clone().addScaledVector(d, 2.75);
    prim.add(pipe(ctx, c0, c1, .09, .19, M.steel(), { capMat: sect }));
    [1.1, 1.6, 2.0].forEach((t) => prim.add(pipe(ctx, P.clone().addScaledVector(d, t), P.clone().addScaledVector(d, t + .18), .06, .24, M.steel({ color: '#d8c08a' }), { capMat: sect })));
    const pbm = ctx.box(.55, .5, .7, M.plastic('#2d4a7a', { metalness: .4, roughness: .35 }), { cut: false, r: .05 }); pbm.position.copy(pm); prim.add(pbm);
    const dO = V(-.25, 1, 0).normalize(), dC = V(-1, -.15, 0).normalize();
    const duo = new THREE.Group(); prim.add(duo);
    duo.add(pipe(ctx, pm.clone().addScaledVector(dO, .25), pm.clone().addScaledVector(dO, 1.25), .08, .3, M.steel(), { capMat: sect }));
    const duoCap = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.steelDark()); duoCap.position.copy(pm).addScaledVector(dO, 1.25); duoCap.quaternion.setFromUnitVectors(V(0, 1, 0), dO); duo.add(duoCap);
    const plasma = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), glow('#c084fc', { opacity: .8 })); plasma.position.copy(pm).addScaledVector(dO, .95); plasma.userData.noShadow = true; duo.add(plasma);
    const cs = new THREE.Group(); prim.add(cs);
    cs.add(pipe(ctx, pm.clone().addScaledVector(dC, .3), pm.clone().addScaledVector(dC, 1.15), .07, .25, M.steel({ color: '#d0d4da' }), { capMat: sect }));
    const csOven = ctx.cyl(.2, .35, M.plastic('#b45309', { metalness: .4 }), { cut: false }); csOven.position.copy(pm).addScaledVector(dC, 1.3); csOven.quaternion.setFromUnitVectors(V(0, 1, 0), dC); cs.add(csOven);
    const pBeamO = beam([pm.clone().addScaledVector(dO, .9), pm, P.clone().add(V(0, .03, 0))], '#c084fc', .026);
    const pBeamC = beam([pm.clone().addScaledVector(dC, 1.1), pm], '#fb923c', .022, { opacity: .35, haloOp: .06 }); G.add(pBeamO, pBeamC);

    // ===== electrostatic analyzer ESA (90°) =====
    const sec = new THREE.Group(); G.add(sec);
    const Ec = V(1.0, 2.9, 0), Re = 1.0;
    for (const [r, col] of [[.8, '#c9cdd4'], [1.2, '#c9cdd4']]) {
      const g = new THREE.CylinderGeometry(r, r, .8, 64, 1, true, Math.PI, Math.PI / 2); g.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(g, ctx.cutMat(M.steel({ color: col, side: THREE.DoubleSide }))); m.position.copy(Ec); m.rotation.z = 0; sec.add(m);
    }
    const esaBase = ctx.box(1.6, .08, 1.0, M.steelDark(), { cut: false }); esaBase.position.set(1.1, 2.82, -.55); sec.add(esaBase);
    const eSlit = ctx.box(.06, .5, .6, M.steelDark()); eSlit.position.set(1.6, 3.9, 0); sec.add(eSlit);
    sec.add(pipe(ctx, [1.05, 3.9, 0], [2.15, 3.9, 0], .1, .15, M.steel(), { capMat: sect }));
    // magnetic sector: pole pieces (front · back) + yoke + coil
    const Bc = V(2.2, 3.15, 0), RB = .75;
    const mag = new THREE.Group(); mag.position.copy(Bc); sec.add(mag);
    const poleG = sector(.4, 1.42, -.38, Math.PI / 2, .3);
    const poleF = new THREE.Mesh(poleG, ctx.cutMat(M.steel({ color: '#9aa3ad', roughness: .4 }))); poleF.position.z = .1; mag.add(poleF);
    const poleB = new THREE.Mesh(poleG, M.steel({ color: '#9aa3ad', roughness: .4 })); poleB.position.z = -.4; mag.add(poleB);
    const yoke = new THREE.Mesh(sector(.3, 1.6, -.48, Math.PI / 2 + .1, .25), M.plastic('#2b3442', { metalness: .5, roughness: .4 })); yoke.position.z = -.7; mag.add(yoke);
    const coilM = M.cu({ roughness: .35 });
    for (const z of [.47, -.47]) { const c = new THREE.Mesh(new THREE.TorusGeometry(.92, .07, 10, 64, Math.PI / 2 + .45), z > 0 ? ctx.cutMat(coilM) : coilM); c.rotation.z = -.4; c.position.z = z; mag.add(c); }
    // detectors: EM (trace) · FC (matrix)
    const em = new THREE.Group(); em.position.set(Bc.x + RB, 2.0, 0); sec.add(em);
    em.add(pipe(ctx, [0, -.35, 0], [0, .45, 0], .12, .2, M.steel(), { capMat: sect }));
    for (let i = 0; i < 5; i++) { const dy = ctx.box(.16, .03, .22, M.cu(), { cut: false }); dy.position.set(i % 2 ? .04 : -.04, -.25 + i * .14, -.05); dy.rotation.z = i % 2 ? .5 : -.5; em.add(dy); }
    const fc = new THREE.Group(); fc.position.set(Bc.x + 1.2, 1.85, 0); sec.add(fc);
    fc.add(pipe(ctx, [0, -.25, 0], [0, .45, 0], .12, .2, M.steel(), { capMat: sect }));
    const cup = ctx.lathe([[0, -.2], [.12, -.2], [.12, .25], [.09, .25], [.09, -.15], [0, -.15], [0, -.2]], M.cu(), { face: 0, span: Math.PI }); fc.add(cup);
    for (const [x0, x1] of [[2.5, 2.9], [3.0, 3.3]]) { const sl = ctx.box(x1 - x0, .05, .6, M.steelDark()); sl.position.set((x0 + x1) / 2, 2.6, 0); sec.add(sl); }
    // ion trajectories: extraction -> ESA -> magnet (radius per m/z, r ∝ √m)
    const esaArc = []; for (let i = 0; i <= 24; i++) { const a = Math.PI - i / 24 * Math.PI / 2; esaArc.push(V(Ec.x + Re * Math.cos(a), Ec.y + Re * Math.sin(a), .02)); }
    const ionPath = (rad, cy, down) => { const p = [V(0, 1.6, .02), V(0, 2.9, .02), ...esaArc.slice(1), V(Bc.x, 3.9, .02)]; for (let i = 1; i <= 30; i++) { const a = i / 30 * Math.PI / 2; p.push(V(Bc.x + rad * Math.sin(a), cy + rad * Math.cos(a), .02)); } p.push(V(Bc.x + rad, down, .02)); return p; };
    const ions = [[RB, 3.9 - RB, 2.45, '#22c55e'], [RB * Math.sqrt(28 / 11), 3.9 - RB * Math.sqrt(28 / 11), 2.3, '#38bdf8']].map(([r, cy, dn, col], i) => {
      const b = beam(ionPath(r, cy, dn), col, .02, { smooth: false, seg: 240 }); sec.add(b);
      const st = stream(b.userData.curve, 10, col, .035, { seed: i * 9 }); sec.add(st); return { b, st };
    });
    const ionTags = [];
    sec.add(tagAt('¹¹B⁺', { color: '#15803d', h: .16, bg: 'rgba(255,255,255,.85)' }, [Bc.x + .25, 3.42, .5]));
    sec.add(tagAt('²⁸Si⁺', { color: '#0369a1', h: .16, bg: 'rgba(255,255,255,.85)' }, [Bc.x + 1.12, 3.6, .5]));
    const rForm = tagAt('r = √(2mV) / (qB)', { color: '#1d2430', h: .17, bg: 'rgba(255,255,255,.9)' }, [Bc.x + .55, 4.55, .3]); sec.add(rForm); ionTags.push(rForm, ...sec.children.filter((c) => c.isSprite));

    // ===== ToF-SIMS (swapped in at the last step) =====
    const tof = new THREE.Group(); G.add(tof);
    tof.add(pipe(ctx, [0, 2.9, 0], [0, 5.6, 0], .38, .45, M.steel(), { capMat: sect }));
    for (let i = 0; i < 7; i++) tof.add(pipe(ctx, [0, 4.75 + i * .12, 0], [0, 4.8 + i * .12, 0], .3, .38, M.steel({ color: '#d8c08a' }), { capMat: sect }));
    const tofDet = ctx.cyl(.14, .05, M.film('#2a2f36'), { cut: false }); tofDet.position.set(.22, 3.0, -.05); tofDet.rotation.z = .12; tof.add(tofDet);
    const bi = new THREE.Group(); tof.add(bi);
    const bd = V(.75, .45, -.5).normalize(); bi.add(shaft(P.clone().addScaledVector(bd, 1.4), P.clone().addScaledVector(bd, 2.9), .12, .2, M.steel()), shaft(P.clone().addScaledVector(bd, 2.9), P.clone().addScaledVector(bd, 3.4), .26, .26, M.plastic('#4a5160')));
    const biB = beam([P.clone().addScaledVector(bd, 1.4), P.clone().add(V(0, .03, 0))], '#f472b6', .025); tof.add(biB);
    const pk = [['#22c55e', 1.0], ['#38bdf8', .62], ['#f59e0b', .42]].map(([c, v]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), glow(c, { opacity: 1 })); m.userData.v = v; m.userData.noShadow = true; tof.add(m); return m; });
    const tofT = tagAt('t = L·√(m / 2qV)\nlighter ions arrive first', { color: '#1d2430', h: .3, bg: 'rgba(255,255,255,.9)' }, [1.35, 4.6, .3]); tof.add(tofT);

    explode(sec, [1.0, .9, 0]); explode(prim, [-.7, .5, 0]); explode(lens, [0, .5, 0]);

    // ===== inset: crater cross-section + depth profile graph =====
    const Z = add(new THREE.Group()); Z.position.set(8.3, 1.9, 0);
    const W = 4.6, H = 2.2, D = 2.0, pw = 1.8, sim = M.siBulk({ color: '#6b727c' });
    const blkL = ctx.box((W - pw) / 2, H, D, sim, { cut: false }); blkL.position.set(-(W + pw) / 4, -H / 2, 0); Z.add(blkL);
    const blkR = ctx.box((W - pw) / 2, H, D, sim, { cut: false }); blkR.position.set((W + pw) / 4, -H / 2, 0); Z.add(blkR);
    const blkB = ctx.box(pw, H, D * .45, sim, { cut: false }); blkB.position.set(0, -H / 2, -D * .275); Z.add(blkB);
    const blkBot = ctx.box(pw, 1, D * .55, sim, { cut: false }); Z.add(blkBot);
    // implanted B atoms (Gaussian depth distribution)
    const NB = 260, bAt = new THREE.InstancedMesh(new THREE.SphereGeometry(.032, 8, 6), M.plastic('#22c55e', { emissive: '#0b5d2a' }), NB); bAt.userData.noShadow = true; Z.add(bAt);
    const bPos = [...Array(NB)].map((_, i) => { const u1 = rnd(i + 1) || .5, u2 = rnd(i + 77); const gz = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); const x = (rnd(i + 5) - .5) * (W - .1); return V(x, -(.75 + gz * .22), D / 2 + .01); });
    const raster = new THREE.Mesh(new THREE.BoxGeometry(pw, .01, D * .55), glow('#c084fc', { opacity: .25 })); raster.userData.noShadow = true; Z.add(raster);
    const pin = beam([[0, 2.2, .3], [0, 0, .3]], '#c084fc', .03); Z.add(pin);
    // ejected particles: mostly neutral (grey) + some ions (colour)
    const NS = 60, spM = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffffff' }), NS); spM.userData.noShadow = true; Z.add(spM);
    const spCol = [...Array(NS)].map((_, i) => (i % 9 === 0 ? '#22c55e' : i % 5 === 0 ? '#38bdf8' : '#9aa3ad'));
    spCol.forEach((c, i) => spM.setColorAt(i, new THREE.Color(c)));
    const frame = insetFrame(5.0, 6.3, 2.4); frame.position.set(0, .9, 0); Z.add(frame);
    const brd = board(ctx, 3.9, 2.4); brd.position.set(0, 2.5, -.9); Z.add(brd);
    const plot = new THREE.Group(); plot.position.set(0, 2.5, -.84); Z.add(plot);
    plot.add(shaft([-1.65, -.85, 0], [1.65, -.85, 0], .008, .008, glow('#9ca3af'), 6), shaft([-1.65, -.85, 0], [-1.65, .95, 0], .008, .008, glow('#9ca3af'), 6));
    const prof = plotLine((s) => Math.max(.05, Math.min(.92, .1 + .82 * Math.exp(-((s - .32) ** 2) / (2 * .12 ** 2)))), -1.6, 1.6, -.85, 1.75, '#4ade80', { n: 200 }); plot.add(prof);
    const siLine = plotLine(() => .93, -1.6, 1.6, -.85, 1.75, '#38bdf8', { n: 40 }); plot.add(siLine);
    plot.add(tagAt('¹¹B⁺', { color: '#4ade80', h: .16 }, [-.2, .85, .03]), tagAt('²⁸Si⁺ (matrix, FC)', { color: '#7dd3fc', h: .14 }, [.75, .98, .03]));
    plot.add(tagAt('depth ->   (sputter time × crater depth / total time)', { color: '#cbd5e1', h: .13 }, [0, -1.02, .03]));
    plot.add(tagAt('intensity\n(log)', { color: '#cbd5e1', h: .24 }, [-1.42, .55, .03]));
    const lp = loupeLines(add, chip, [0, .03, 0], Z, [V(-2.5, -2.25, 1.2), V(-2.5, 4.05, 1.2)]); lp.ring.rotation.x = -Math.PI / 2;

    // ===== labels =====
    label(duo, 'O₂⁺ ion source', 'Duoplasmatron', { at: [pm.x + dO.x * 1.1, pm.y + dO.y * 1.1, 0], sub: 'raises the yield of positive ions (B · Al · In)', dir: [-1, -.3], steps: [0, 2, 3] });
    label(csOven, 'Cs⁺ ion source', 'Surface ionization', { sub: 'raises the yield of negative ions (H · C · O · P · As)', dir: [-1, .3], steps: [0, 2, 3] });
    label(pbm, 'Primary beam magnet', 'Primary beam filter', { dir: [.3, -1], steps: [0] });
    label(prim, 'Primary column', 'Primary column', { at: [-.75, 2.5, 0], sub: 'focusing · raster scanning', dir: [-1, .4], steps: [0, 2] });
    label(chip, 'Specimen', 'Si(100) + B ion implant', { at: [.2, .03, .2], dir: [1, .6], steps: [0, 1, 2, 3, 4] });
    label(lens, 'Extraction lens', 'Immersion lens', { at: [-.25, 2.3, 0], sub: 'several kV on the specimen -> only ions are pulled out', dir: [-1, .1], steps: [2, 3] });
    label(sec, 'Electrostatic analyzer', 'ESA', { at: [.25, 3.6, 0], sub: 'filters the energy spread', dir: [-1, -.4], steps: [2, 3] });
    label(mag, 'Magnetic sector', 'Magnetic sector', { at: [.9, .6, -.4], sub: 'different radius by m/z', dir: [1, -.6], steps: [0, 3, 4] });
    label(em, 'electron multiplier', 'EM · trace counting', { at: [-.2, -.2, 0], dir: [-1, .3], steps: [3] });
    label(fc, 'Faraday cup', 'FC · large signals', { at: [.2, 0, 0], dir: [1, .3], steps: [3] });
    label(tof, 'ToF flight tube + reflector', 'Time-of-flight · reflectron', { at: [-.45, 4.9, 0], dir: [-1, -.2], steps: [5] });
    label(bi, 'Bi cluster ion gun', 'LMIG · pulsed', { at: [P.x + bd.x * 3.2, P.y + bd.y * 3.2, P.z + bd.z * 3.2], sub: 'very low ion dose (static mode)', dir: [1, -.2], steps: [5] });
    label(tofDet, 'MCP detector', 'Detector', { dir: [1, .4], steps: [5] });
    label(blkR, 'Si(100) substrate', 'Bulk Si', { at: [.6, -.3, 1], dir: [1, .2], steps: [1, 4] });
    label(bAt, 'implanted B', 'Implanted boron', { at: [1.9, -.75, 1.0], dir: [1, .4], steps: [1, 4] });
    label(spM, 'collision cascade -> sputtering', 'mostly neutral, only some ± ions', { at: [-.5, .7, .4], dir: [-1, -.4], steps: [1] });
    label(blkBot, 'crater bottom', 'Flat-bottom crater', { at: [0, .5, .3], dir: [-1, .6], steps: [4] });

    const steps = [
      { name: 'Primary ion beam', dur: 6, text: 'O₂⁺ (or Cs⁺) from a duoplasmatron is selected by the primary beam magnet, focused in the column and raster-scanned over the specimen. O₂⁺ raises the yield of positive ions such as B, Al and In; Cs⁺ raises that of negative ions such as H, C and O.' },
      { name: 'Collision cascade · sputtering', dur: 7, text: 'Ions of a few keV embed and push atoms outward in a chain. Atoms and fragments are ejected from the first few atomic layers; most are neutral and only some are +/− ions.', view: { pos: [8.3, 3.9, 13], target: [8.3, 1.6, 0] } },
      { name: 'Extraction · energy filtering', dur: 6, text: 'Applying several kV to the specimen pulls out only ions, and the electrostatic analyzer (ESA) filters the energy spread and sends them to the mass analyzer.', view: { pos: [1.4, 5.2, 11.5], target: [1.2, 3.0, 0] } },
      { name: 'Magnetic-sector mass separation', dur: 7, text: 'Radius in a magnetic field r = √(2mV)/(qB): heavy ²⁸Si⁺ turns on a large radius, light ¹¹B⁺ on a small one. Trace B is counted with an electron multiplier (EM) and the large matrix signal is measured with a Faraday cup (FC).', view: { pos: [2.6, 5.0, 10.5], target: [2.6, 3.0, 0] } },
      { name: 'Depth profiling (crater)', dur: 8, text: 'The same spot is sputtered continuously while the mass signal is recorded versus time. The crater depth is measured with a profilometer to convert time to depth, and the RSF from an ion-implant standard converts intensity to concentration, giving the B depth profile.', view: { pos: [6.4, 4.6, 15], target: [6.4, 2.0, 0] } },
      { name: 'If it were ToF-SIMS', dur: 7, text: 'ToF-SIMS touches only the topmost layer (<1 nm) with a Bi cluster pulsed beam and a very low ion dose (static mode). Ions accelerated through the same voltage arrive at t = L·√(m/2qV), lighter ones first, so even molecular fragments can be seen.', view: { pos: [1.6, 5.4, 13], target: [1.0, 3.6, 0] } },
    ];

    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1), zero = V(0, 0, 0);
    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k), tofOn = step === 5;
        pBeamO.userData.draw(step === 0 ? sm(.05, .5, k) : 1); pBeamC.userData.draw(1);
        sec.visible = !tofOn; tof.visible = tofOn; pBeamO.visible = !tofOn; pBeamC.visible = step === 0;
        ionTags.forEach((t) => { t.visible = step >= 3; });
        plasma.material.opacity = .5 + .4 * Math.sin(time * 7) ** 2;
        ions.forEach((I, i) => { const f = step >= 2 ? sm(0, .7, ph(step >= 3 ? 3 : 2)) : 0; I.b.userData.draw(step === 2 ? sm(0, .8, k) * .62 : step >= 3 ? Math.max(.62, f) : 0); I.st.visible = step >= 3; I.st.userData.update(time, 1, .3); });
        // ToF pulse: same start, different speeds
        pk.forEach((m, i) => { const u = ((time * .35) * m.userData.v) % 1, up = u < .5; const y = up ? 3.0 + u * 2 * 2.55 : 5.55 - (u - .5) * 2 * 2.55; m.position.set(up ? -.08 : .02 + (u - .5) * .4, y, 0); });
        biB.userData.draw((time * 2) % 1 < .3 ? 1 : 0);
        // inset: crater depth
        const depth = .1 + 1.5 * (step >= 4 ? ph(4) : step >= 1 ? .1 * ph(1) : 0);
        blkBot.scale.set(1, (H - depth), 1); blkBot.position.set(0, -depth - (H - depth) / 2, D * .225);
        raster.position.set(0, -depth + .01, D * .225); raster.visible = step === 1 || step === 4; raster.material.opacity = .2 + .2 * Math.sin(time * 10) ** 2;
        pin.position.set(Math.sin(time * 3) * pw * .4, -depth, (Math.cos(time * 2.3) * .3) * D * .4); pin.visible = step === 1 || step === 4;
        bPos.forEach((p, i) => { const inPit = Math.abs(p.x) < pw / 2 && -p.y < depth; m4.compose(inPit ? V(p.x, p.y, -D * .05 + .01) : p, q, one); bAt.setMatrixAt(i, m4); });
        bAt.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < NS; i++) {
          const u = (time * .6 + rnd(i + 3)) % 1, a = rnd(i + 8) * Math.PI * 2, sp = .4 + rnd(i + 2) * 1.2;
          const on = step === 1 || step === 4;
          m4.compose(V(Math.cos(a) * u * sp * .7 + pin.position.x * .3, -depth + u * sp * 1.6, D * .225 + Math.sin(a) * u * .5), q, on ? one : zero); spM.setMatrixAt(i, m4);
        }
        spM.instanceMatrix.needsUpdate = true;
        prof.userData.draw(step === 4 ? sm(.0, 1, k) : step === 5 ? 1 : 0); siLine.userData.draw(step === 4 ? sm(0, 1, k) : step === 5 ? 1 : 0);
        lp.update();
      },
    };
  },
};
