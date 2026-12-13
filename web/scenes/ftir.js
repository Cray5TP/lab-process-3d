// FTIR: SiC source -> Michelson interferometer (KBr beamsplitter · fixed mirror · moving mirror + He-Ne reference laser) -> ATR (diamond) -> DTGS detector
// inset: total internal reflection and evanescent wave in the ATR crystal · interferogram -> Fourier transform -> absorption spectrum
import { THREE, M } from '../core.js';
import { V, sm, glow, beam, tag, tagAt, insetFrame, stream, phase, plotLine, gauss, board, shaft, path, optic, bisect, breadboard } from './surf-kit.js';

export default {
  title: 'FTIR Fourier-transform infrared spectrometer — Michelson interferometer and ATR',
  spec: 'Specimen: oxide precursor film on a glass substrate (film side pressed against the ATR diamond) · optical bench seen from above, sizes exaggerated',
  view: { pos: [.4, 8.6, 12.8], target: [.3, 1.5, -1.2] },
  aspect: 1.75, shadowBox: 9, noCut: true, exposure: .95, groundY: 0,
  build(ctx) {
    const { add, label, explode } = ctx;
    const T = .6, Y = 1.05, Yh = .82; // table top surface, IR beam height, He-Ne height
    add(breadboard(ctx, 10.4, 5.6, T));
    const W = (x, z, y = Y) => V(x, y, z);

    // ===== source =====
    const src = new THREE.Group(); add(src);
    const sh = ctx.box(1.0, .8, .9, M.plastic('#3a4452', { metalness: .3 }), { cut: false, r: .06 }); sh.position.set(-4.5, T + .4, -1.2); src.add(sh);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .4, 16), glow('#ff8a3c', { opacity: 1 })); rod.position.set(-4.35, Y, -1.2); rod.userData.noShadow = true; src.add(rod);
    const refl = new THREE.Mesh(new THREE.SphereGeometry(.32, 32, 16, Math.PI / 2, Math.PI, 0, Math.PI), M.steel({ color: '#f1f3f5', roughness: .05, side: THREE.DoubleSide })); refl.position.set(-4.45, Y, -1.2); src.add(refl);
    const ap = ctx.box(.05, .5, .5, M.steelDark(), { cut: false }); ap.position.set(-3.8, Y, -1.2); src.add(ap);
    // ===== interferometer =====
    const bsP = W(-1.5, -1.2), fmP = W(-1.5, -3.1), mmP = W(1.0, -1.2), f1P = W(-1.5, 1.1);
    const bs = optic(ctx, bsP, bisect([1, 0, 0], [0, 0, -1]), T, { kind: 'split', r: .34 }); add(bs);
    const fm = optic(ctx, fmP, [0, 0, 1], T, { r: .3 }); add(fm);
    const mmG = new THREE.Group(); add(mmG);
    const rail = ctx.box(1.4, .12, .4, M.steelDark(), { cut: false, r: .02 }); rail.position.set(1.35, T + .06, -1.2); add(rail);
    const mm = optic(ctx, mmP, [-1, 0, 0], T + .12, { r: .3 }); mmG.add(mm);
    const coilB = ctx.cyl(.22, .45, M.plastic('#1f2937'), { cut: false }); coilB.rotation.z = Math.PI / 2; coilB.position.set(1.42, Y, -1.2); mmG.add(coilB);
    const f1 = optic(ctx, f1P, bisect([0, 0, 1], [1, 0, 0]), T, { r: .28 }); add(f1);
    // He-Ne reference laser + photodiode
    const hene = ctx.box(1.1, .2, .2, M.plastic('#b91c1c', { metalness: .2 }), { cut: false, r: .04 }); hene.position.set(-3.0, Yh, -.75); add(hene);
    const hm1 = optic(ctx, W(-2.2, -.75, Yh), bisect([1, 0, 0], [0, 0, -1]), T, { r: .1 }); add(hm1);
    const hm2 = optic(ctx, W(-2.2, -1.2, Yh), bisect([0, 0, -1], [1, 0, 0]), null, { r: .1 }); add(hm2);
    const pd = ctx.box(.2, .2, .12, M.plastic('#111827'), { cut: false, r: .02 }); pd.position.set(-1.5, Yh, .2); add(pd);
    // ===== ATR =====
    const atr = new THREE.Group(); add(atr);
    const aTop = 1.45, ac = W(1.2, 1.1, aTop);
    const plate = ctx.box(1.6, .14, 1.3, M.steel({ color: '#cfd4da' }), { cut: false, r: .03 }); plate.position.set(1.2, aTop - .07, 1.1); atr.add(plate);
    const aBody = ctx.box(1.5, aTop - .14 - T, 1.2, M.plastic('#e5e7eb', { metalness: .2 }), { cut: false, r: .05 }); aBody.position.set(1.2, (aTop - .14 + T) / 2, 1.1); aBody.material.transparent = true; aBody.material.opacity = .35; atr.add(aBody);
    const dia = new THREE.Mesh(new THREE.CylinderGeometry(.12, .22, .16, 8), M.film('#f8fafc', { roughness: .02, metalness: .1, clearcoat: 1 })); dia.position.set(1.2, aTop - .08, 1.1); atr.add(dia);
    const sample = new THREE.Group(); sample.position.set(1.2, aTop + .02, 1.1); atr.add(sample);
    const sg = ctx.box(.55, .08, .55, M.glass(), { cut: false }); sg.position.y = .05; sample.add(sg);
    const sf = ctx.box(.55, .01, .55, M.film('#e8c56a', { transparent: true, opacity: .8 }), { cut: false }); sample.add(sf);
    const clamp = new THREE.Group(); atr.add(clamp);
    const tower = ctx.cyl(.08, .9, M.steel(), { cut: false }); tower.position.set(1.85, aTop + .45, 1.1); clamp.add(tower);
    const arm = ctx.box(.75, .1, .14, M.steel(), { cut: false, r: .02 }); arm.position.set(1.5, aTop + .82, 1.1); clamp.add(arm);
    const screw = ctx.cyl(.035, .5, M.steelDark(), { cut: false }); screw.position.set(1.2, aTop + .55, 1.1); clamp.add(screw);
    const knob = ctx.cyl(.12, .12, M.plastic('#2c3440'), { cut: false }); knob.position.set(1.2, aTop + .92, 1.1); clamp.add(knob);
    const tipP = ctx.cyl(.1, .08, M.steel({ color: '#e5e7eb' }), { cut: false }); tipP.position.set(1.2, aTop + .25, 1.1); clamp.add(tipP);
    const m2 = optic(ctx, W(.55, 1.1), bisect([1, 0, 0], V(1.08, aTop - .12, 1.1).sub(W(.55, 1.1))), T, { r: .16 }); add(m2);
    const m3 = optic(ctx, W(1.85, 1.1), bisect(W(1.85, 1.1).sub(V(1.32, aTop - .12, 1.1)), [1, 0, 0]), null, { r: .16 }); add(m3);
    const m3p = ctx.cyl(.045, Y - .16 - T, M.steel(), { cut: false }); m3p.position.set(1.85, (Y - .16 + T) / 2, 1.1); m3.add(m3p);
    // detector DTGS (+ MCT dewar alternative)
    const det = new THREE.Group(); add(det);
    const dB = ctx.box(.6, .6, .6, M.plastic('#334155', { metalness: .3 }), { cut: false, r: .05 }); dB.position.set(3.7, T + .45, 1.1); det.add(dB);
    const dW = ctx.cyl(.12, .04, M.film('#a3a3a3', { metalness: .6, roughness: .2 }), { cut: false }); dW.rotation.z = Math.PI / 2; dW.position.set(3.39, Y, 1.1); det.add(dW);
    const dewar = ctx.cyl(.28, 1.1, M.steel({ color: '#e5e7eb' }), { cut: false }); dewar.position.set(3.7, T + .55, 2.1); det.add(dewar);
    const dCap = ctx.cyl(.18, .1, M.plastic('#1f2937'), { cut: false }); dCap.position.set(3.7, T + 1.15, 2.1); det.add(dCap);
    // ===== beam =====
    const IR = '#f43f5e';
    const bIn = beam([W(-4.2, -1.2), bsP], IR, .07, { opacity: .55, haloOp: .12 });
    const bMM = beam([bsP, mmP], IR, .07, { opacity: .55, haloOp: .12 }), bFM = beam([bsP, fmP], IR, .07, { opacity: .55, haloOp: .12 });
    const bOut = beam([bsP, f1P, W(.55, 1.1), V(1.08, aTop - .12, 1.1), V(1.2, aTop - .02, 1.1), V(1.32, aTop - .12, 1.1), W(1.85, 1.1), W(3.38, 1.1)], IR, .06, { opacity: .6, haloOp: .14, seg: 240 });
    const hn = '#ef4444', hIn = beam([V(-2.45, Yh, -.75), W(-2.2, -.75, Yh), W(-2.2, -1.2, Yh), W(-1.5, -1.2, Yh), W(1.0, -1.2, Yh)], hn, .015, { haloOp: .25 });
    const hF = beam([W(-1.5, -1.2, Yh), W(-1.5, -3.1, Yh)], hn, .015, { haloOp: .25 }), hO = beam([W(-1.5, -1.2, Yh), W(-1.5, .14, Yh)], hn, .015, { haloOp: .25 });
    add(bIn, bMM, bFM, bOut, hIn, hF, hO);
    const pulse = stream(bOut.userData.curve, 24, '#fb7185', .045); add(pulse);

    explode(clamp, [0, .9, 0]); explode(sample, [0, .55, 0]); explode(mmG, [.8, 0, 0]); explode(src, [-.5, 0, 0]); explode(det, [.6, 0, 0]);

    // ===== inset (rear top): ATR evanescent wave + interferogram -> spectrum =====
    const Z = add(new THREE.Group()); Z.position.set(.9, 2.95, -3.2); Z.rotation.x = -.3;
    const frame = insetFrame(5.2, 5.0, 1.0); frame.position.set(0, .2, 0); Z.add(frame);
    // ATR zoom (below): trapezoid crystal + total internal reflection + evanescent wave
    const ATR = new THREE.Group(); ATR.position.set(0, -1.55, .2); Z.add(ATR);
    const tr = new THREE.Shape(); tr.moveTo(-1.8, 0); tr.lineTo(1.8, 0); tr.lineTo(1.2, -.7); tr.lineTo(-1.2, -.7); tr.closePath();
    const cr = new THREE.Mesh(new THREE.ExtrudeGeometry(tr, { depth: .4, bevelEnabled: false }), M.film('#e0f2fe', { transparent: true, opacity: .45, roughness: .02 })); cr.position.z = -.2; ATR.add(cr);
    const fl = ctx.box(3.6, .14, .4, M.film('#e8c56a', { transparent: true, opacity: .9 }), { cut: false }); fl.position.y = .07; ATR.add(fl);
    const zig = beam([[-1.55, -.35, .21], [-.9, 0, .21], [-.3, -.62, .21], [.3, 0, .21], [.9, -.62, .21], [1.5, -.3, .21]], IR, .025, { opacity: .9 }); ATR.add(zig);
    const ev = []; for (const x of [-.9, .3]) { for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .045), glow(IR, { opacity: .55 * Math.exp(-i * .7) })); m.position.set(x, .03 + i * .05, .22); ATR.add(m); ev.push(m); } }
    ATR.add(tagAt('evanescent wave penetration ~0.5–2 µm', { color: '#be123c', h: .16, bg: 'rgba(255,255,255,.88)' }, [-.3, .48, .25]));
    ATR.add(tagAt('ATR crystal (diamond · Ge)', { color: '#0369a1', h: .14 }, [0, -.45, .25]));
    ATR.add(tagAt('Specimen film', { color: '#92400e', h: .14 }, [1.35, .25, .25]));
    // plate: interferogram (top) · spectrum (bottom)
    const brd = board(ctx, 4.6, 2.6); brd.position.set(0, 1.05, -.05); Z.add(brd);
    const pl = new THREE.Group(); pl.position.set(0, 1.05, .02); Z.add(pl);
    const ifg = (s) => { const x = s - .5; return .5 + .46 * Math.exp(-((x * 9) ** 2)) * Math.cos(x * 140) + .05 * Math.sin(x * 61) * Math.exp(-((x * 3) ** 2)); };
    const iL = plotLine(ifg, -2.0, 2.0, .2, .95, '#fda4af', { n: 600 }); pl.add(iL);
    pl.add(tagAt('Interferogram (mirror position x)', { color: '#fecdd3', h: .13 }, [-1.25, 1.12, .02]));
    const nu = (s) => 4000 - s * 3400; // left 4000 -> right 600 cm⁻¹
    const trn = (s) => { const v = nu(s); return .92 - .5 * gauss(v, 3375, 130) - .25 * gauss(v, 2920, 18) - .18 * gauss(v, 2850, 15) - .55 * gauss(v, 1715, 14) - .35 * gauss(v, 1120, 50); };
    const sL = plotLine(trn, -2.0, 2.0, -1.15, 1.2, '#4ade80', { n: 700 }); pl.add(sL);
    const sx = (v) => -2.0 + 4 * (4000 - v) / 3400;
    [[3375, 'O–H'], [2900, 'C–H'], [1715, 'C=O'], [1120, 'C–O']].forEach(([v, t]) => pl.add(tagAt(t, { color: '#e5e7eb', h: .13 }, [sx(v), -.3, .02])));
    pl.add(tagAt('Fourier transform ↓   wavenumber (cm⁻¹)  4000 → 600', { color: '#cbd5e1', h: .12 }, [.4, .07, .02]));
    const ftArrow = shaft([2.05, .55, .02], [2.05, -.45, .02], .015, .015, glow('#fbbf24'), 6); pl.add(ftArrow);

    // ===== labels =====
    label(rod, 'IR source', 'SiC globar', { dir: [-.6, -1] });
    label(bs.userData.head, 'Beamsplitter', 'KBr (Ge coated)', { sub: 'splits the light in half', dir: [-1, -.4] });
    label(fm.userData.head, 'Fixed mirror', 'Fixed mirror', { dir: [-1, -.6] });
    label(mm.userData.head, 'Moving mirror', 'Moving mirror', { sub: 'creates the optical path difference δ', dir: [.2, -1] });
    label(hene, 'He-Ne reference laser', '632.8 nm', { sub: 'counts the mirror position by interference fringes', dir: [-1, .5] });
    label(dia, 'ATR crystal', 'diamond · Ge', { at: [0, -.05, .2], dir: [-.8, .7], steps: [2, 3] });
    label(sample, 'Specimen', 'Oxide precursor film on glass', { at: [.2, .1, .2], sub: 'film side pressed down', dir: [1, -.6] });
    label(clamp, 'Clamp', 'Pressure clamp', { at: [1.2, aTop + .92, 1.1], dir: [-.4, -1], steps: [2] });
    label(dB, 'Detector', 'DTGS (room temperature)', { dir: [1, -.2] });
    label(dewar, 'MCT alternative', 'liquid-nitrogen cooled · high sensitivity', { at: [0, .5, 0], dir: [1, .3], steps: [3] });

    const steps = [
      { name: 'Source · beam splitting', dur: 6, text: 'The broad infrared output of the SiC globar is split at the KBr beamsplitter, half to the fixed mirror and half to the moving mirror.' },
      { name: 'Moving mirror -> interferogram', dur: 8, text: 'When the moving mirror moves, the optical path difference δ between the two beams changes and a signal (interferogram) with the interference of all wavenumbers superposed appears. The mirror position is measured accurately from the He-Ne laser (632.8 nm) fringes.' },
      { name: 'ATR: only the surface, via the evanescent wave', dur: 7, text: 'When light is totally internally reflected in the ATR crystal, an evanescent wave penetrates only 0.5–2 µm beyond the surface, and the absorption of the film in contact is read. Ge penetrates less than diamond, so it probes even closer to the surface.', view: { pos: [1.8, 5.6, 8.2], target: [1.2, 2.2, -.9] } },
      { name: 'Detection · Fourier transform', dur: 8, text: 'A DTGS (or cooled MCT) detector records the interferogram, and a Fourier transform gives the spectrum by wavenumber. You see the precursor film\'s O–H (3550–3200), C–H (3000–2840), C=O (~1715) and C–O (1210–1050 cm⁻¹) bands.', view: { pos: [1.4, 6.2, 9.5], target: [1.2, 2.6, -1.6] } },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k), p0 = ph(0);
        rod.material.opacity = .85 + .15 * Math.sin(time * 5);
        bIn.userData.draw(sm(0, .4, p0)); bMM.userData.draw(sm(.35, .8, p0)); bFM.userData.draw(sm(.35, .8, p0));
        const s1 = step >= 1; bOut.userData.draw(s1 ? sm(0, .6, ph(1)) : 0); pulse.visible = step >= 2; pulse.userData.update(time, 1, .35);
        [hIn, hF, hO].forEach((b) => b.userData.draw(s1 ? 1 : 0));
        mmG.userData.base.x = s1 ? Math.sin(time * 1.6) * .22 : 0; // mirror movement (exaggerated)
        iL.userData.draw(step === 1 ? sm(0, 1, k) : step > 1 ? 1 : 0); sL.userData.draw(step === 3 ? sm(.1, .9, k) : 0); ftArrow.visible = step === 3;
        ev.forEach((m, i) => { m.visible = step >= 2; m.material.opacity = (.55 * Math.exp(-(i % 5) * .7)) * (.7 + .3 * Math.sin(time * 4)); });
      },
    };
  },
};
