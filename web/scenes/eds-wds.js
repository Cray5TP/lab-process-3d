// EDS/WDS: SEM column + chamber cross-section + EDS on the left (SDD: collimator · window · SDD chip · Peltier) + WDS on the right (analyzing crystal · Rowland circle · gas proportional counter)
// inset: interaction volume (larger than the thin film) · core vacancy -> characteristic X-ray · EDS vs WDS spectrum (overlapping peaks)
import { THREE, M, sio2Color } from '../core.js';
import { V, sm, rnd, glow, beam, coneBeam, wave, arrow, tag, tagAt, flange, pipe, insetFrame, loupeLines, stream, phase, plotLine, gauss, board, shaft, path, bohrAtom, dashCircle, circleThrough, randomWalk } from './surf-kit.js';

export default {
  title: 'EDS · WDS X-ray spectroscopy — SDD detector and analyzing crystal (Rowland circle) inside an SEM',
  spec: 'Specimen: Si wafer piece + 100 nm oxide film on 300 nm thermal SiO₂ · the interaction volume (µm) is larger than the film, so Si and O are detected too · sizes exaggerated, different scales',
  view: { pos: [2.6, 6.2, 19.5], target: [2.7, 3.2, 0] },
  aspect: 1.75, shadowBox: 11, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const sect = M.section(), G = add(new THREE.Group());
    const P = V(0, 1.5, 0);

    // ===== specimen chamber (box) =====
    const wallM = M.steel({ color: '#c3c8cf' });
    const cham = new THREE.Group(); G.add(cham);
    const floor = ctx.box(4.2, .1, 3.2, wallM); floor.position.set(0, .75, -.0); cham.add(floor);
    const back = ctx.box(4.2, 2.0, .1, wallM, { cut: false }); back.position.set(0, 1.75, -1.55); cham.add(back);
    const wl = ctx.box(.1, 2.0, 3.2, wallM); wl.position.set(-2.05, 1.75, 0); cham.add(wl);
    const wr = ctx.box(.1, 2.0, 3.2, wallM); wr.position.set(2.05, 1.75, 0); cham.add(wr);
    const top = ctx.box(4.2, .1, 3.2, wallM); top.position.set(0, 2.75, 0); cham.add(top);
    for (const [x, z] of [[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]]) { const l = ctx.cyl(.08, .7, M.steelDark(), { cut: false }); l.position.set(x, .35, z); G.add(l); }
    // stage + specimen
    const stage = new THREE.Group(); G.add(stage);
    const s1 = ctx.box(1.6, .18, 1.4, M.steelDark(), { r: .03 }); s1.position.set(0, .9, 0); stage.add(s1);
    const s2 = ctx.box(1.2, .18, 1.1, M.steel(), { r: .03 }); s2.position.set(0, 1.1, 0); stage.add(s2);
    const stub = ctx.cyl(.32, .22, M.steel({ color: '#d2d6db' })); stub.position.set(0, 1.3, 0); stage.add(stub);
    const chip = new THREE.Group(); chip.position.set(0, 1.41, 0); G.add(chip);
    const cSi = ctx.box(.46, .06, .46, M.si(300), { cut: false }); cSi.position.y = .03; chip.add(cSi);
    const cOx = ctx.box(.46, .012, .46, M.film('#d9cf9a', { transparent: true, opacity: .55 }), { cut: false }); cOx.position.y = .066; chip.add(cOx);

    // ===== SEM column =====
    const col = new THREE.Group(); G.add(col);
    col.add(ctx.lathe([[.08, 1.95], [.16, 1.95], [.95, 2.62], [.95, 3.25], [.5, 3.35], [.5, 4.0], [.75, 4.05], [.75, 4.6], [.5, 4.65], [.5, 5.5], [.55, 5.5], [.55, 6.4], [.08, 6.4], [.08, 1.95]].map(([r, y], i, a) => [r, y]),
      M.steel(), { face: 0, span: Math.PI, capMat: sect }));
    // coil in the column (copper) — visible in cross-section
    for (const [r0, r1, y0, y1] of [[.25, .8, 2.55, 3.15], [.2, .62, 4.12, 4.52]]) col.add(ctx.lathe([[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]], M.cu({ roughness: .4 }), { face: 0, span: Math.PI, capMat: M.cu({ roughness: .5, color: '#b5653a' }) }));
    const scan = ctx.lathe([[.1, 3.5], [.2, 3.5], [.2, 3.8], [.1, 3.8], [.1, 3.5]], M.plastic('#c2410c'), { face: 0, span: Math.PI }); col.add(scan);
    const tipG = new THREE.Mesh(new THREE.ConeGeometry(.04, .16, 12), glow('#ffd27a')); tipG.rotation.x = Math.PI; tipG.position.y = 6.1; tipG.userData.noShadow = true; col.add(tipG);
    const ebeam = beam([[0, 6.05, 0], [0, 4.3, 0], [0, 2.3, 0], [0, 1.48, 0]], '#ffb340', .018); G.add(ebeam);
    // BSE detector (ring below the pole piece)
    const bse = ctx.lathe([[.14, 1.86], [.5, 1.86], [.5, 1.92], [.14, 1.92], [.14, 1.86]], M.film('#3a3f49'), { face: 0, span: Math.PI }); G.add(bse);

    // ===== EDS (SDD) — upper left, 35° =====
    const de = V(-Math.cos(.61), Math.sin(.61), 0), at = (t) => P.clone().add(V(0, .07, 0)).addScaledVector(de, t);
    const eds = new THREE.Group(); G.add(eds);
    eds.add(pipe(ctx, at(.55), at(3.0), .1, .15, M.steel({ color: '#d5d9de' }), { capMat: sect }));
    const colli = pipe(ctx, at(.5), at(.78), .07, .19, M.steelDark(), { capMat: sect, profile: [[.05, 0], [.19, 0], [.19, .28], [.08, .28], [.05, 0]] }); eds.add(colli);
    const win = ctx.cyl(.1, .012, M.film('#c08a2c', { transparent: true, opacity: .75 })); win.position.copy(at(.84)); win.quaternion.setFromUnitVectors(V(0, 1, 0), de); eds.add(win);
    const sdd = ctx.cyl(.085, .03, M.steel({ color: '#8f9bb0', roughness: .15 })); sdd.position.copy(at(.9)); sdd.quaternion.setFromUnitVectors(V(0, 1, 0), de); eds.add(sdd);
    const pelt = ctx.box(.12, .12, .12, M.ceramic(), { front: 1 }); pelt.position.copy(at(1.0)); eds.add(pelt);
    const cold = shaft(at(1.06), at(2.7), .035, .035, M.cu()); eds.add(cold);
    const eHouse = pipe(ctx, at(3.0), at(4.1), .3, .36, M.plastic('#d7dbe0', { metalness: .3 }), { capMat: sect }); eds.add(eHouse);
    for (let i = 0; i < 6; i++) { const f = ctx.cyl(.46, .025, M.steelDark(), { cut: false, seg: 32 }); f.position.copy(at(3.15 + i * .15)); f.quaternion.setFromUnitVectors(V(0, 1, 0), de); eds.add(f); }
    const eBox = ctx.box(.55, .5, .5, M.plastic('#2c3440'), { cut: false, r: .05 }); eBox.position.copy(at(4.35)); eds.add(eBox);
    const eF = flange(ctx, .3, .07); eF.position.copy(at(2.55)); eF.quaternion.setFromUnitVectors(V(0, 1, 0), de); eds.add(eF);
    const xrE = stream(path([P.clone().add(V(0, .08, 0)), at(.9)]), 34, '#ffffff', .03, { jitter: .03 }); G.add(xrE);
    const xCols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
    for (let i = 0; i < 34; i++) xrE.setColorAt(i, new THREE.Color(xCols[i % 5]));

    // ===== WDS — right: specimen, crystal and counter on the Rowland circle =====
    const theta = Math.asin(.3772 / .8742); // In Lα(λ 0.3772 nm), PET(2d 0.8742 nm)
    const dw = V(Math.cos(.61), Math.sin(.61), 0), Rr = 1.75, Lc = 2 * Rr * Math.sin(theta);
    const S0 = P.clone().add(V(0, .07, 0)), C = S0.clone().addScaledVector(dw, Lc), dOut = dw.clone().applyAxisAngle(V(0, 0, 1), 2 * theta), D = C.clone().addScaledVector(dOut, Lc);
    const rc = circleThrough(S0, C, D);
    const wds = new THREE.Group(); G.add(wds);
    const plate = new THREE.Mesh(new THREE.CircleGeometry(rc.r + .15, 64), M.steel({ color: '#c6ccd3', roughness: .55, transparent: true, opacity: .55 })); plate.position.set(rc.c.x, rc.c.y, -.75); wds.add(plate);
    const rail = shaft(C.clone().addScaledVector(dw, -.55).setZ(-.55), C.clone().addScaledVector(dw, 1.0).setZ(-.55), .05, .05, M.steelDark()); wds.add(rail);
    const ring = dashCircle(rc.c, rc.r, [0, 0, 1], '#e2a400', { opacity: .9 }); ring.position.z = .03; wds.add(ring);
    const xtal = new THREE.Group(); xtal.position.copy(C); wds.add(xtal);
    const nrm = S0.clone().sub(C).normalize().add(D.clone().sub(C).normalize()).normalize();
    const xg = new THREE.CylinderGeometry(rc.r * 2, rc.r * 2, .7, 32, 1, true, -.12, .24); xg.translate(0, 0, -rc.r * 2); xg.rotateX(Math.PI / 2);
    const xm = new THREE.Mesh(xg, M.film('#f2efe6', { roughness: .15, side: THREE.DoubleSide })); xtal.add(xm);
    const xb = ctx.box(.75, .1, .75, M.steelDark(), { cut: false }); xb.position.y = -.07; xtal.add(xb);
    const xarm = shaft([0, -.1, 0], [0, -.1, -.55], .05, .05, M.steel()); xtal.add(xarm);
    xtal.quaternion.setFromUnitVectors(V(0, 1, 0), nrm);
    const ctr = new THREE.Group(); ctr.position.copy(D); ctr.quaternion.setFromUnitVectors(V(0, 1, 0), dOut); wds.add(ctr);
    const ctrB = ctx.cyl(.2, .75, M.steel({ color: '#d6dade' })); ctrB.position.y = .3; ctr.add(ctrB);
    const ctrW = ctx.cyl(.12, .02, M.film('#c08a2c', { transparent: true, opacity: .8 }), { cut: false }); ctrW.position.y = -.08; ctr.add(ctrW);
    const wire = shaft([0, -.05, 0], [0, .65, 0], .008, .008, glow('#ffd27a'), 6); ctr.add(wire);
    const gasT = ctx.tube([[.15, .6, 0], [.4, .8, -.2], [.6, .8, -.6]], .03, M.plastic('#3b82f6')); ctr.add(gasT);
    const xrW1 = beam([S0, C], '#f59e0b', .022), xrW2 = beam([C, D], '#f59e0b', .022); wds.add(xrW1, xrW2);
    const xrWin = stream(path([S0, C]), 18, '#f59e0b', .03); wds.add(xrWin);
    const xrWo = stream(path([C, D]), 10, '#f59e0b', .03); wds.add(xrWo);
    const bragg = tagAt('nλ = 2d sinθ', { color: '#1d2430', h: .17, bg: 'rgba(255,255,255,.9)' }, [C.x + .75, C.y - .2, .5]); wds.add(bragg);

    explode(eds, [-1.0, .45, 0]); explode(wds, [1.0, .3, 0]); explode(col, [0, 1.3, 0]); explode(chip, [0, .3, 1.0]);

    // ===== inset =====
    const Z = add(new THREE.Group()); Z.position.set(7.9, 2.15, 0);
    const Wd = 5, Dd = 2.2;
    const lSi = ctx.box(Wd, 2.0, Dd, M.siBulk(), { cut: false }); lSi.position.y = -1.42; Z.add(lSi);
    const lOx = ctx.box(Wd, .3, Dd, M.film(sio2Color(300), { roughness: .2 }), { cut: false }); lOx.position.y = -.27; Z.add(lOx);
    const lFilm = ctx.box(Wd, .12, Dd, M.film('#d6cc8f', { transparent: true, opacity: .85 }), { cut: false }); lFilm.position.y = -.06; Z.add(lFilm);
    // interaction volume: teardrop (semi-transparent so only the front half is visible)
    const tear = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI; tear.push(new THREE.Vector2(Math.sin(a) * (.9 * Math.sin(a * .5) + .05) * (t < .15 ? t / .15 * .6 + .4 : 1) * .95, -t * 2.1)); }
    const drop = new THREE.Mesh(new THREE.LatheGeometry(tear, 64), new THREE.MeshPhysicalMaterial({ color: '#fde68a', transparent: true, opacity: .35, roughness: .4, side: THREE.DoubleSide, depthWrite: false }));
    drop.position.set(-.3, 0, Dd / 2 - .02); drop.scale.set(1, 1, .05); drop.userData.noShadow = true; Z.add(drop);
    const walks = [0, 1, 2, 3, 4, 5, 6].map((i) => { const pts = randomWalk(i + 3, V(0, 0, 0), 1.95, .85).map((p) => V(p.x - .3, p.y, Dd / 2 + .03 + p.z * .03)); const b = beam(pts, '#f97316', .009, { smooth: true, halo: 2, haloOp: .12 }); Z.add(b); return b; });
    const inBeam = beam([[-.3, 3.4, Dd / 2 + .03], [-.3, 0, Dd / 2 + .03]], '#ffb340', .025); Z.add(inBeam);
    const atomG = bohrAtom([[.32, 2], [.6, 8]], { nucleus: '#7c8796' }); atomG.position.set(-1.75, 1.15, .7); Z.add(atomG);
    const ae = atomG.userData.els;
    const hole = new THREE.Mesh(new THREE.TorusGeometry(.065, .013, 8, 24), glow('#ef4444')); hole.userData.noShadow = true; atomG.add(hole);
    const kaWave = wave([0, 0, 0], [1.25, 1.1, 0], '#f59e0b', { amp: .06, lambda: .16 }); atomG.add(kaWave);
    const kaTag = tagAt('characteristic X-ray Kα', { color: '#b45309', h: .17, bg: 'rgba(255,255,255,.85)' }, [1.0, 1.35, 0]); atomG.add(kaTag);
    const frame = insetFrame(5.4, 6.5, 2.6); frame.position.set(0, .55, 0); Z.add(frame);
    const brd = board(ctx, 3.6, 2.6); brd.position.set(.75, 2.45, -.95); Z.add(brd);
    const sp = new THREE.Group(); sp.position.set(.75, 2.45, -.88); Z.add(sp);
    const X0 = -1.55, X1 = 1.6, kev = (e) => X0 + (X1 - X0) * e / 4, base = -.9, Hh = 1.75;
    const sg = .055; // EDS FWHM ~130 eV
    const edsF = (s) => { const e = s * 4; return .05 + .12 * Math.exp(-e / 1.3) * (e > .2 ? 1 : 0) + .45 * gauss(e, .525, sg * .8) + .98 * gauss(e, 1.740, sg) + .55 * gauss(e, 3.287, sg) + .22 * gauss(e, 3.487, sg) + .08 * gauss(e, 3.444, sg); };
    const edsL = plotLine((s) => Math.min(1, edsF(s)), X0, X1, base, Hh, '#4ade80', { n: 500 }); sp.add(edsL);
    const ws = .007, wdsF = (s) => { const e = 3.15 + s * .45; return .04 + .55 * gauss(e, 3.287, ws) + .22 * gauss(e, 3.487, ws) + .08 * gauss(e, 3.444, ws) * 1.6; };
    const wdsL = plotLine(wdsF, kev(3.15), kev(3.6), base, Hh, '#fb923c', { n: 500, z: .02 }); sp.add(wdsL);
    sp.add(shaft([X0, base - .02, 0], [X1, base - .02, 0], .008, .008, glow('#9ca3af'), 6));
    [[.525, 'O Kα\n0.525'], [1.740, 'Si Kα\n1.740'], [3.287, 'In Lα\n3.287']].forEach(([e, t]) => sp.add(tagAt(t, { color: '#e5e7eb', h: .26, bold: false }, [kev(e) - (e > 3 ? .35 : 0), base + Hh * Math.min(1, edsF(e / 4)) + .25, .03])));
    sp.add(tagAt('Sn Lα 3.444 · In Lβ₁ 3.487', { color: '#fdba74', h: .13 }, [kev(3.45) - .1, base + .6, .03]));
    sp.add(tagAt('EDS ~130 eV', { color: '#4ade80', h: .15 }, [-.9, 1.12, .03]), tagAt('WDS 2–50 eV', { color: '#fb923c', h: .15 }, [.1, 1.12, .03]));
    sp.add(tagAt('X-ray energy (keV) →   0 · 1 · 2 · 3 · 4', { color: '#cbd5e1', h: .13 }, [0, -1.12, .03]));
    const lp = loupeLines(add, chip, [0, .07, 0], Z, [V(-2.65, -2.45, 1.3), V(-2.65, 3.8, 1.3)]); lp.ring.rotation.x = -Math.PI / 2;

    // ===== labels =====
    label(col, 'SEM column', 'Gun · lenses · scan coils', { at: [-.55, 4.6, 0], sub: 'focuses and scans a 5–30 kV beam', dir: [-1, -.2], steps: [0, 4] });
    label(bse, 'BSE detector', 'Backscattered e⁻', { at: [-.45, 1.88, 0], sub: 'picks the spot by atomic-number contrast', dir: [-1, .3], steps: [0, 4] });
    label(chip, 'Specimen', '100 nm oxide film on 300 nm thermal SiO₂ on Si', { at: [.2, .07, .2], dir: [.6, 1], steps: [0, 2, 3, 4] });
    label(colli, 'Collimator', 'Collimator', { at: [-.18, .15, 0], dir: [-.4, 1], steps: [2] });
    label(win, 'EDS window', 'Be · polymer thin film', { sub: 'sets the light-element limit', dir: [-.6, -1], steps: [2] });
    label(sdd, 'SDD chip', 'Silicon drift detector', { sub: 'charge ∝ photon energy', dir: [.6, -1], steps: [2] });
    label(cold, 'Peltier cooling · FET', 'no LN₂ needed', { at: [-1.1, 1.2, 0], dir: [.5, 1], steps: [2] });
    label(eds, 'EDS detector', 'SDD', { at: [at(3.6).x, at(3.6).y + .4, 0], dir: [-1, -.4], steps: [0, 4] });
    label(xtal, 'Analyzing crystal', 'PET · LiF · TAP', { at: [0, 0, 0], sub: 'nλ = 2d sinθ reflects only one wavelength', dir: [1, .3], steps: [0, 3, 4] });
    label(ring, 'Rowland circle', 'Rowland circle', { at: [rc.r * Math.cos(-.2), rc.r * Math.sin(-.2), 0], sub: 'specimen, crystal and detector lie on one circle', dir: [1, .4], steps: [3] });
    label(ctr, 'Gas proportional counter', 'P-10 gas counter', { at: [0, .6, 0], dir: [1, -.3], steps: [0, 3, 4] });
    label(lFilm, 'oxide film 100 nm', 'Film', { at: [2.5, 0, 1.1], dir: [1, -.3], steps: [0, 1] });
    label(lOx, 'thermal SiO₂ 300 nm', 'Thermal oxide', { at: [2.5, 0, 1.1], dir: [1, 0], steps: [0, 1] });
    label(lSi, 'Si substrate', 'Bulk Si', { at: [2.5, .6, 1.1], dir: [1, .2], steps: [0, 1] });
    label(drop, 'Interaction volume', 'Interaction volume ~µm', { at: [.6, -1.0, 0], sub: 'larger than the film, so Si and O are detected too', dir: [1, .6], steps: [0, 1] });
    label(atomG, 'core vacancy -> characteristic X-ray', 'L -> K transition', { at: [-.2, -.4, 0], dir: [-1, .5], steps: [1] });

    const steps = [
      { name: 'electron beam · interaction volume', dur: 7, text: '5–30 kV electrons scatter randomly in the specimen and form a teardrop-shaped interaction volume (µm). It is much deeper than the 100 nm film, so SiO₂ and Si signals also appear.' },
      { name: 'core vacancy -> characteristic X-ray', dur: 7, text: 'When an electron knocks out a K electron and leaves a vacancy, an L electron drops down and emits a characteristic X-ray (Kα) with an element-specific energy (Moseley: E ∝ (Z−σ)²). The continuous X-rays from electron deceleration become the background.', view: { pos: [6.6, 4.2, 14], target: [6.8, 2.2, 0] } },
      { name: 'EDS: all energies at once', dur: 7, text: 'A photon that passes the collimator and the window (Be · polymer film) creates a charge proportional to its energy in the SDD. Peltier cooling cuts noise and all energies are collected into a histogram in a few seconds.', view: { pos: [-1.6, 3.7, 8.2], target: [-1.3, 2.3, 0] } },
      { name: 'WDS: crystal Bragg reflection', dur: 8, text: 'The analyzing crystal reflects only the one wavelength satisfying nλ = 2d sinθ. With specimen, crystal and counter on the Rowland circle, the crystal is rotated to scan wavelength. Right now a PET crystal is set to In Lα (0.377 nm).', view: { pos: [2.6, 4.6, 10.5], target: [1.8, 3.4, 0] } },
      { name: 'EDS vs WDS', dur: 8, text: 'EDS is fast, but its FWHM of ~130 eV makes Sn Lα (3.444) and In Lβ₁ (3.487 keV) overlap. WDS separates them at 2–50 eV and has a detection limit around 0.01 wt%. Quantification uses standards + ZAF correction.' },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k), p0 = ph(0), p1 = ph(1);
        ebeam.userData.draw(1); tipG.material.opacity = .7 + .3 * Math.sin(time * 8) ** 2;
        xrE.visible = step === 2 || step === 4; xrE.userData.update(time, 1, .5);
        const wOn = step >= 3; xrW1.userData.draw(wOn ? sm(0, .4, ph(3)) : 0); xrW2.userData.draw(wOn ? sm(.35, .75, ph(3)) : 0);
        xrWin.visible = xrWo.visible = wOn; xrWin.userData.update(time, 1, .5); xrWo.userData.update(time, 1, .5);
        ring.visible = step === 3 || step === 0; bragg.visible = step === 3;
        // inset
        inBeam.userData.draw(1);
        walks.forEach((b, i) => b.userData.draw(step === 0 ? sm(i * .08, .35 + i * .08, p0) : 1));
        drop.material.opacity = step === 0 ? .35 * sm(.3, .9, p0) : .35;
        const ion = sm(.1, .4, p1), rel = sm(.45, .7, p1);
        atomG.userData.spin(time, new Set([0, 2]));
        const pK = atomG.userData.at(0), pL = atomG.userData.at(2);
        ae[0].e.visible = !(step >= 1 && ion > .05) || rel > .98; ae[0].e.position.copy(pK);
        hole.position.copy(pK); hole.visible = step >= 1 && ion > .05 && rel < .98;
        ae[2].e.position.copy(step >= 1 && rel > 0 ? pL.clone().lerp(pK, rel) : pL);
        if (rel > .98) { ae[0].e.position.copy(pK); ae[2].e.visible = false; } else ae[2].e.visible = true;
        kaWave.position.copy(pK); kaWave.userData.draw(step >= 1 ? sm(.6, .95, p1) : 0); kaTag.visible = step >= 1 && p1 > .7;
        atomG.visible = step <= 1; sp.visible = brd.visible = step >= 2;
        edsL.userData.draw(step >= 2 ? sm(.05, .8, ph(2)) : 0); wdsL.userData.draw(step >= 3 ? sm(.3, .9, ph(3)) : 0);
        lp.update();
      },
    };
  },
};
