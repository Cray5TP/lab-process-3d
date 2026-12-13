// ED-XRF cross-section: X-ray tube (Rh anode · Be window) -> primary filter wheel -> collimator -> specimen (irradiated from below) -> SDD detector · camera · He purge
// inset: photoabsorption (K vacancy) -> L->K Kα / M->K Kβ fluorescence · ED spectrum (oxide film: In · Sn L and K lines, Rh scattered lines)
import { THREE, M } from '../core.js';
import { V, sm, glow, beam, coneBeam, wave, tag, tagAt, flange, pipe, insetFrame, loupeLines, stream, phase, plotLine, gauss, board, shaft, path, bohrAtom } from './surf-kit.js';

export default {
  title: 'XRF X-ray fluorescence analyzer — X-ray tube and SDD measurement chamber cross-section and fluorescence X-ray generation',
  spec: 'Specimen: 100 nm oxide film on a glass substrate (film side down, irradiated from below) · thickness and In/Sn ratio measured · sizes exaggerated, different scales',
  view: { pos: [2.3, 5.4, 16.2], target: [2.4, 2.4, 0] },
  aspect: 1.75, shadowBox: 11, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const sect = M.section(), G = add(new THREE.Group());
    const P = V(0, 3.0, 0), d = V(-1, -1, 0).normalize(), e = V(1, -1, 0).normalize();
    const at = (u, t) => P.clone().addScaledVector(u, t);

    // ===== body (casing) + measurement chamber =====
    const caseM = M.plastic('#e9ebee', { roughness: .5 }), wallM = M.steel({ color: '#c3c8cf' });
    const body = new THREE.Group(); G.add(body);
    const bF = ctx.box(5.4, .14, 3.0, caseM, { r: .04 }); bF.position.set(0, .3, 0); body.add(bF);
    const bB = ctx.box(5.4, 3.2, .12, caseM, { cut: false }); bB.position.set(0, 1.9, -1.45); body.add(bB);
    const bL = ctx.box(.14, 3.2, 3.0, caseM); bL.position.set(-2.65, 1.9, 0); body.add(bL);
    const bR = ctx.box(.14, 3.2, 3.0, caseM); bR.position.set(2.65, 1.9, 0); body.add(bR);
    const deck = ctx.box(5.4, .12, 3.0, M.steel({ color: '#d5d9de' })); deck.position.set(0, 2.94, 0); body.add(deck);
    // measurement window (hole for the sample support)
    const ring = ctx.lathe([[.32, 2.88], [.5, 2.88], [.5, 3.0], [.32, 3.0], [.32, 2.88]], M.steelDark(), { face: 0, span: Math.PI }); G.add(ring);
    const film = ctx.cyl(.32, .01, M.film('#f1e7c2', { transparent: true, opacity: .45 })); film.position.set(0, 2.95, 0); G.add(film); // sample support film (Prolene etc.)
    // lid (open) + specimen
    const sample = new THREE.Group(); sample.position.copy(P); G.add(sample);
    const glass = ctx.box(1.1, .16, 1.1, M.glass(), { cut: false }); glass.position.y = .1; sample.add(glass);
    const oxf = ctx.box(1.1, .014, 1.1, M.film('#d6cc8f', { transparent: true, opacity: .8 }), { cut: false }); oxf.position.y = .015; sample.add(oxf);
    // measurement chamber (vacuum/He) wall
    const cham = ctx.lathe([[2.0, 1.0], [2.08, 1.0], [2.08, 2.88], [2.0, 2.88], [2.0, 1.0]], wallM, { face: 0, span: Math.PI, capMat: sect }); G.add(cham);
    const chF = ctx.lathe([[0, .92], [2.12, .92], [2.12, 1.0], [0, 1.0], [0, .92]], wallM, { face: 0, span: Math.PI, capMat: sect }); G.add(chF);
    const he = ctx.tube([[-1.2, 1.0, -1.2], [-1.2, .55, -1.2], [-2.4, .55, -1.2]], .05, M.plastic('#60a5fa')); G.add(he);

    // ===== X-ray tube =====
    const tube = new THREE.Group(); G.add(tube);
    tube.add(pipe(ctx, at(d, .95), at(d, 2.6), .22, .32, M.steel({ color: '#cfd3d9' }), { capMat: sect }));
    tube.add(pipe(ctx, at(d, 2.6), at(d, 3.15), .1, .26, M.ceramic(), { capMat: M.ceramic({ color: '#d8d2c4' }) }));
    const be = ctx.cyl(.18, .02, M.steel({ color: '#8b8f96', roughness: .3 })); be.position.copy(at(d, .97)); be.quaternion.setFromUnitVectors(V(0, 1, 0), d); tube.add(be);
    const anode = new THREE.Group(); anode.position.copy(at(d, 1.35)); tube.add(anode);
    const an = ctx.cyl(.16, .5, M.cu(), { cut: false }); an.quaternion.setFromUnitVectors(V(0, 1, 0), V(1, -1, 0).normalize()); an.position.copy(V(1, -1, 0).normalize().multiplyScalar(.25)); anode.add(an);
    const rh = ctx.cyl(.165, .03, M.steel({ color: '#e3e6ea', roughness: .12 }), { cut: false }); rh.quaternion.copy(an.quaternion); anode.add(rh);
    const cath = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 8, 24), glow('#ff9a3c')); cath.position.copy(at(d, 1.75)).add(V(-.12, .12, 0)); cath.userData.noShadow = true; tube.add(cath);
    const eTube = stream(path([cath.position, anode.position.clone().add(V(-.03, .03, 0))]), 14, '#ffb340', .025); tube.add(eTube);
    const hvC = ctx.tube([[at(d, 3.15).x, at(d, 3.15).y, 0], [-2.4, .75, 0], [-2.4, .6, -1.0]], .08, M.plastic('#23272e')); tube.add(hvC);
    const cool = ctx.tube([[at(d, 2.0).x - .2, at(d, 2.0).y + .25, -.2], [-1.0, 2.1, -.9], [-2.3, 2.1, -.9]], .045, M.plastic('#2f7bd6')); tube.add(cool);
    // primary filter wheel + collimator
    const wheel = new THREE.Group(); wheel.position.copy(at(d, .72).add(V(-.18, .18, 0))); wheel.quaternion.setFromUnitVectors(V(0, 1, 0), d); G.add(wheel);
    const wDisc = ctx.cyl(.42, .05, M.steel({ color: '#b8bec6' }), { cut: false }); wheel.add(wDisc);
    const fCols = ['#c8784a', '#9aa3ad', '#8a7f6e', '#d9c46c', '#6b7280'];
    fCols.forEach((c, i) => { const a = i / 5 * Math.PI * 2, f = ctx.cyl(.08, .06, M.film(c, { metalness: .6, roughness: .3 }), { cut: false }); f.position.set(Math.cos(a) * .25, 0, Math.sin(a) * .25); wDisc.add(f); });
    const colli = pipe(ctx, at(d, .35), at(d, .6), .04, .1, M.steelDark(), { capMat: sect }); G.add(colli);
    const xr = beam([at(d, 1.3), P.clone().add(V(0, .005, 0))], '#9b6bff', .03); G.add(xr);
    const xrCone = coneBeam(at(d, .6), P.clone().add(V(0, .005, 0)), .05, .2, '#9b6bff', .18); G.add(xrCone);

    // ===== SDD detector =====
    const sddG = new THREE.Group(); G.add(sddG);
    sddG.add(pipe(ctx, at(e, .45), at(e, 2.2), .1, .16, M.steel({ color: '#d5d9de' }), { capMat: sect }));
    const sw = ctx.cyl(.1, .012, M.film('#c08a2c', { transparent: true, opacity: .75 })); sw.position.copy(at(e, .47)); sw.quaternion.setFromUnitVectors(V(0, 1, 0), e); sddG.add(sw);
    const chipD = ctx.cyl(.085, .03, M.steel({ color: '#8f9bb0', roughness: .15 })); chipD.position.copy(at(e, .53)); chipD.quaternion.setFromUnitVectors(V(0, 1, 0), e); sddG.add(chipD);
    sddG.add(shaft(at(e, .6), at(e, 2.0), .035, .035, M.cu()));
    const sH = pipe(ctx, at(e, 2.2), at(e, 3.0), .28, .34, M.plastic('#d7dbe0', { metalness: .3 }), { capMat: sect }); sddG.add(sH);
    for (let i = 0; i < 5; i++) { const f = ctx.cyl(.42, .025, M.steelDark(), { cut: false, seg: 32 }); f.position.copy(at(e, 2.3 + i * .15)); f.quaternion.setFromUnitVectors(V(0, 1, 0), e); sddG.add(f); }
    const fl = stream(path([P.clone().add(V(0, -.01, 0)), at(e, .53)]), 30, '#ffffff', .03, { jitter: .03 }); G.add(fl);
    ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#9b6bff'].forEach((c, i) => { for (let j = i; j < 30; j += 5) fl.setColorAt(j, new THREE.Color(c)); });
    // camera (bottom centre)
    const cam = new THREE.Group(); cam.position.set(0, 1.35, -.5); G.add(cam);
    cam.add(ctx.box(.3, .35, .3, M.plastic('#2c3440'), { cut: false, r: .04 }));
    const lens = ctx.cyl(.08, .12, M.steelDark(), { cut: false }); lens.position.y = .22; cam.add(lens);
    cam.rotation.x = .35;

    explode(tube, [-.9, -.6, 0]); explode(sddG, [.9, -.6, 0]); explode(sample, [0, 1.0, 0]); explode(wheel, [-.4, .3, .6]);

    // ===== inset =====
    const Z = add(new THREE.Group()); Z.position.set(7.0, 1.55, 0);
    const gl = ctx.box(4.6, .9, 2.0, M.film('#bcd9cf', { transparent: true, opacity: .7, roughness: .08 }), { cut: false }); gl.position.y = -.45; Z.add(gl);
    const it = ctx.box(4.6, .24, 2.0, M.film('#d6cc8f', { transparent: true, opacity: .85 }), { cut: false }); it.position.y = .14; Z.add(it);
    const frame = insetFrame(5.0, 5.6, 2.4); frame.position.set(0, 1.75, 0); Z.add(frame);
    Z.add(tagAt('zoom: drawn with the film side turned up', { color: '#64748b', h: .14 }, [0, -1.25, 1.1]));
    const atomG = bohrAtom([[.3, 2], [.55, 8], [.8, 12]], { nucleus: '#8b6f47' }); atomG.position.set(-1.6, 1.25, .7); Z.add(atomG);
    const ae = atomG.userData.els, K0 = 0, L0 = 2, M0 = 11;
    const hole = new THREE.Mesh(new THREE.TorusGeometry(.065, .013, 8, 24), glow('#ef4444')); hole.userData.noShadow = true; atomG.add(hole);
    const inPh = wave([-1.4, -1.2, 0], [0, 0, 0], '#9b6bff', { amp: .07, lambda: .2 }); atomG.add(inPh);
    const pe = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), glow('#f59e0b', { opacity: 1 })); pe.userData.noShadow = true; atomG.add(pe);
    const ka = wave([0, 0, 0], [1.3, 1.25, 0], '#22c55e', { amp: .06, lambda: .15 }); atomG.add(ka);
    const kaT = tagAt('fluorescence X-ray Kα', { color: '#15803d', h: .17, bg: 'rgba(255,255,255,.85)' }, [1.2, 1.5, 0]); atomG.add(kaT);
    const brd = board(ctx, 3.5, 2.7); brd.position.set(.85, 2.5, -.95); Z.add(brd);
    const sp = new THREE.Group(); sp.position.set(.85, 2.5, -.88); Z.add(sp);
    const X0 = -1.5, X1 = 1.55, kx = (k) => X0 + (X1 - X0) * k / 30, base = -.95, Hh = 1.85, s1 = .07, s2 = .1;
    const f = (s) => { const k = s * 30; return .04 + .06 * Math.exp(-((k - 12) ** 2) / 60) + .25 * gauss(k, 1.74, s1) + .9 * gauss(k, 3.287, s1) + .25 * gauss(k, 3.444, s1)
      + .55 * gauss(k, 24.21, s2) + .14 * gauss(k, 25.27, s2) + .12 * gauss(k, 27.28, s2) + .04 * gauss(k, 28.49, s2) + .35 * gauss(k, 20.22, s2) + .2 * gauss(k, 19.6, .45); };
    const specL = plotLine((s) => Math.min(1, f(s)), X0, X1, base, Hh, '#4ade80', { n: 700 }); sp.add(specL);
    sp.add(shaft([X0, base - .02, 0], [X1, base - .02, 0], .008, .008, glow('#9ca3af'), 6));
    [[3.35, 'In Lα 3.287\nSn Lα 3.444', .9], [24.21, 'In Kα\n24.21', .55], [20.22, 'Rh Kα scatter\n20.22', .4], [1.74, 'Si (glass)', .3]].forEach(([k, t, h]) => sp.add(tagAt(t, { color: '#e5e7eb', h: t.includes('\n') ? .26 : .14, bold: false }, [kx(k) + (k > 22 ? .3 : k > 19 ? -.25 : k < 2 ? -.1 : .45), base + Hh * h + .3, .03])));
    sp.add(tagAt('Sn Kα 25.27 · In Kβ 27.28', { color: '#cbd5e1', h: .12 }, [kx(26.5), base + .5, .03]));
    sp.add(tagAt('energy (keV) →   0 · 10 · 20 · 30', { color: '#cbd5e1', h: .13 }, [0, -1.15, .03]));
    const lp = loupeLines(add, sample, [0, 0, 0], Z, [V(-2.5, -1.05, 1.2), V(-2.5, 4.55, 1.2)]); lp.ring.rotation.x = -Math.PI / 2;

    // ===== labels =====
    label(tube, 'X-ray tube', 'Rh anode · Be window', { at: [at(d, 2.2).x, at(d, 2.2).y + .3, 0], sub: 'primary X-rays at tens of kV', dir: [-1, .1] });
    label(an, 'Rh anode', 'Anode', { dir: [-.3, 1], steps: [0] });
    label(cath, 'Filament', 'Cathode', { dir: [-1, -.4], steps: [0] });
    label(wheel, 'Primary filter wheel', 'Primary filter', { sub: 'trims the tube\'s characteristic lines · background', dir: [-1, -.6], steps: [0, 2] });
    label(colli, 'Collimator', 'Collimator', { at: [at(d, .48).x, at(d, .48).y, 0], dir: [.3, 1], steps: [0, 2] });
    label(sample, 'Specimen', '100 nm oxide film on a glass substrate', { at: [.5, .15, .3], sub: 'film side down', dir: [1, -.5] });
    label(sddG, 'SDD detector', 'ED-XRF', { at: [at(e, 2.6).x, at(e, 2.6).y + .35, 0], sub: 'measures all energies at once', dir: [1, -.2] });
    label(cham, 'Vacuum/He measurement chamber', 'Light-element path', { at: [-1.6, 1.4, -1.2], sub: 'prevents absorption of low-energy X-rays', dir: [-1, .5], steps: [0, 2, 3] });
    label(cam, 'Camera', 'Position camera', { dir: [.4, 1], steps: [2, 3] });
    label(it, 'oxide film 100 nm', 'oxide', { at: [2.3, 0, 1.0], dir: [1, -.2] });
    label(gl, 'Glass substrate', 'Glass', { at: [2.3, 0, 1.0], dir: [1, .2] });
    label(atomG, 'photoabsorption -> K vacancy', 'Photoabsorption', { at: [.0, -.5, 0], dir: [-1, .5], steps: [1] });

    const steps = [
      { name: 'Making the primary X-rays', dur: 7, text: 'Filament electrons are accelerated to tens of kV and hit the Rh anode; continuous X-rays and Rh characteristic lines leave through the Be window. The primary filter trims the background near the measured element, and the collimator sets the irradiated area.', view: { pos: [-.8, 4.2, 11], target: [-.8, 2.2, 0] } },
      { name: 'Photoabsorption -> fluorescence', dur: 8, text: 'X-rays with energy above the absorption edge knock out K electrons. When an L electron drops down Kα is emitted, when an M electron drops Kβ fluorescence X-rays are emitted — the energy is unique to each element (Moseley). Light elements lose a larger share to Auger electrons, so their fluorescence is weak.', view: { pos: [6.6, 4.0, 13.5], target: [6.8, 2.0, 0] } },
      { name: 'Fluorescence detected by the SDD', dur: 6, text: 'Fluorescence X-rays emitted in all directions from the specimen pass through the SDD window and are counted by energy simultaneously. Elastic (Rh Kα) and Compton scattering peaks of the primary X-rays also enter.' },
      { name: 'Spectrum · quantification', dur: 8, text: 'For the oxide film, In Lα (3.287), Sn Lα (3.444 keV), In Kα (24.21 keV) and others are visible. The fundamental parameters method (FP) corrects matrix effects, and thickness and In/Sn ratio are obtained together in the range before the film intensity saturates.' },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k), p0 = ph(0), p1 = ph(1);
        eTube.userData.update(time, 1, 1.1); cath.material.opacity = .6 + .4 * Math.sin(time * 9) ** 2;
        xr.userData.draw(sm(.1, .6, p0)); xrCone.visible = p0 > .5;
        wDisc.rotation.y = step === 0 ? k * 2.4 : 2.4;
        fl.visible = step >= 2; fl.userData.update(time, 1, .5);
        // inset atom
        const ion = sm(.1, .35, p1), rel = sm(.45, .65, p1);
        atomG.userData.spin(time, new Set([K0, L0]));
        const pK = atomG.userData.at(K0), pL = atomG.userData.at(L0);
        inPh.userData.draw(step >= 1 ? sm(0, .15, p1) : 0); inPh.position.copy(pK);
        ae[K0].e.visible = !(step >= 1 && ion > .02) || rel > .98; ae[K0].e.position.copy(pK);
        hole.position.copy(pK); hole.visible = step >= 1 && ion > .02 && rel < .98;
        pe.visible = step >= 1 && ion > .02 && ion < 1; pe.position.copy(pK).lerp(V(-1.0, 1.4, .3), ion);
        ae[L0].e.position.copy(rel > 0 && step >= 1 ? pL.clone().lerp(pK, rel) : pL); ae[L0].e.visible = rel < .98;
        ka.position.copy(pK); ka.userData.draw(step >= 1 ? sm(.6, .9, p1) : 0); kaT.visible = step >= 1 && p1 > .7;
        atomG.visible = step <= 2; sp.visible = brd.visible = step >= 2;
        specL.userData.draw(step >= 2 ? (step === 2 ? sm(.1, 1, k) * .5 : .5 + .5 * sm(0, .6, k)) : 0);
        lp.update();
      },
    };
  },
};
