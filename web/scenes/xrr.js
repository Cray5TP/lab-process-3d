// XRR X-ray reflectivity: low-angle reflection instrument (Göbel mirror · monochromator · knife edge) + interference of two reflections in the film -> Kiessig fringes (Parratt calculation)
import { THREE, M } from '../core.js';
import { V, sm, beamMat, rod, screen, insetFrame } from './sem.js';
import { diffractometer } from './xrd.js';

const D2R = Math.PI / 180, LAM = .15406; // nm
// Parratt recursion (Névot–Croce roughness). Layers: [δ, β, thickness nm, roughness of the upper interface nm], the last is the substrate (thickness ignored)
// δ is back-calculated as δ = θc²/2 from the critical angles (oxide film 2θc ≈ 0.72°, Si 0.44°); β is approximate.
const LAYERS = [[1.97e-5, 1.5e-6, 30, .5], [7.1e-6, 9e-8, 1.5, .4], [7.37e-6, 1.7e-7, 0, .3]];
function refl(tth) {
  const th = tth / 2 * D2R, k0 = 2 * Math.PI / LAM;
  const kz = (d, b) => { // √(sin²θ − 2δ + 2iβ) · k0 (complex square root)
    const re = Math.sin(th) ** 2 - 2 * d, im = 2 * b, m = Math.hypot(re, im);
    return [k0 * Math.sqrt((m + re) / 2), k0 * Math.sign(im || 1) * Math.sqrt((m - re) / 2)];
  };
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const div = (a, b) => { const q = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
  const cexp = (a) => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
  const K = [[k0 * Math.sin(th), 0], ...LAYERS.map(([d, b]) => kz(d, b))];
  let X = [0, 0];
  for (let j = K.length - 2; j >= 0; j--) {
    const sig = LAYERS[j][3], r = mul(div(sub(K[j], K[j + 1]), add(K[j], K[j + 1])), cexp([-2 * sig * sig * mul(K[j], K[j + 1])[0], -2 * sig * sig * mul(K[j], K[j + 1])[1]]));
    const t = j + 1 < K.length - 1 ? LAYERS[j][2] : 0, ph = cexp(mul([0, 2 * t], K[j + 1]));
    const xp = mul(X, ph); X = div(add(r, xp), add([1, 0], mul(r, xp)));
  }
  return Math.min(1, X[0] ** 2 + X[1] ** 2);
}

export default {
  title: 'XRR X-ray reflectivity — low-angle reflection and Kiessig fringes',
  spec: 'Specimen: 30 nm oxide film (example) on a Si wafer piece (native oxide SiO₂ ~1–2 nm) · X-ray Cu Kα · angles in the instrument drawing are exaggerated (real 2θ 0–4°), curve computed with Parratt',
  view: { pos: [.4, 4.6, 19], target: [.2, 2.5, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const g = diffractometer(ctx); g.G.position.x = -3.2; add(g.G);
    g.ds.visible = g.sol.visible = g.nif.visible = false;
    // Göbel mirror (multilayer paraboloid) · two-crystal monochromator Ge(220) · incident slit
    const stripes = document.createElement('canvas'); stripes.width = 8; stripes.height = 64; { const c = stripes.getContext('2d'); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? '#3b4a6b' : '#c9d3e6'; c.fillRect(0, i, 8, 1); } }
    const stT = new THREE.CanvasTexture(stripes); stT.colorSpace = THREE.SRGBColorSpace;
    const gob = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .5, 40, 1, false, -.07, .14), M.film('#ffffff', { map: stT, roughness: .15 })); gob.rotation.set(0, 0, Math.PI / 2); gob.position.set(1.95 - 0, -3.06, 0);
    const gobG = new THREE.Group(); gobG.add(gob); g.T.a.add(gobG);
    const gobH = ctx.box(.5, .08, .55, M.steelDark(), { cut: false }); gobH.position.set(1.95, -.12, 0); g.T.a.add(gobH);
    const mono = new THREE.Group(); mono.position.x = 1.35; g.T.a.add(mono);
    for (const s of [-1, 1]) { const c = ctx.box(.4, .1, .4, M.steel({ color: '#bfc3c7', roughness: .08 }), { cut: false }); c.position.set(s * .12, s * .09, 0); mono.add(c); }
    const monoB = ctx.box(.55, .06, .45, M.steelDark(), { cut: false }); monoB.position.y = -.2; mono.add(monoB);
    const islit = new THREE.Group(); islit.position.x = .9; g.T.a.add(islit);
    for (const s of [-1, 1]) { const b = ctx.box(.03, .4, .35, M.steel({ color: '#a9aeb5' }), { cut: false }); b.position.y = s * .215; islit.add(b); }
    // attenuator (detector side)
    const att = ctx.box(.25, .32, .32, M.cu({ roughness: .4 }), { cut: false }); att.position.x = 1.9; g.Dt.a.add(att);
    // specimen: Si piece + oxide film, knife edge
    const si = ctx.box(1.6, .08, 1.0, M.si(1.5), { cut: false }); si.position.y = -.04; g.sample.add(si);
    const oxf = ctx.box(1.6, .02, 1.0, M.film('#cfc79a', { transparent: true, opacity: .7, roughness: .05 }), { cut: false }); oxf.position.y = .01; g.sample.add(oxf);
    const knife = ctx.box(.05, .5, .8, M.steel({ color: '#d6dadf', roughness: .2 }), { cut: false }); knife.position.y = .32; g.sample.add(knife);
    const kBr = ctx.box(.5, .06, .8, M.steelDark(), { cut: false }); kBr.position.set(-.22, .6, 0); g.sample.add(kBr);
    explode(g.T.pv, [-.8, .4, 0]); explode(g.Dt.pv, [.8, .4, 0]); explode(knife, [0, .5, 0]);

    // ===== reflectivity curve =====
    const pan = screen(3.6, 2.0, 420); pan.grp.position.set(3.5, 5.0, -.6); add(pan.grp);
    const P = pan.g, PW = pan.c.width, PH = pan.c.height, T0 = 0, T1 = 4;
    const curve = []; for (let t = .02; t <= T1; t += .005) curve.push([t, Math.log10(Math.max(1e-8, refl(t)))]);
    const tx = (t) => 40 + (PW - 52) * (t - T0) / (T1 - T0), ty = (l) => 14 + (PH - 46) * (-l) / 8;
    let lastKey = -1;
    const plot = (tNow, ann) => {
      P.fillStyle = '#0b0e12'; P.fillRect(0, 0, PW, PH);
      P.strokeStyle = '#56606c'; P.lineWidth = 1; P.beginPath(); P.moveTo(40, 12); P.lineTo(40, PH - 32); P.lineTo(PW - 12, PH - 32); P.stroke();
      P.fillStyle = '#cfd8e3'; P.font = '13px sans-serif';
      for (const t of [0, 1, 2, 3, 4]) P.fillText(String(t), tx(t) - 4, PH - 16);
      P.fillText('2θ (°) →', PW - 70, PH - 16); P.fillText('1', 26, ty(0) + 4); P.fillText('10⁻⁴', 6, ty(-4) + 4); P.fillText('10⁻⁸', 6, ty(-8) + 4);
      P.strokeStyle = '#ffb347'; P.lineWidth = 2; P.beginPath(); let first = true;
      for (const [t, l] of curve) { if (t > tNow) break; first ? P.moveTo(tx(t), ty(l)) : P.lineTo(tx(t), ty(l)); first = false; }
      P.stroke();
      if (tNow < T1) { P.strokeStyle = '#8fd3ff'; P.beginPath(); P.moveTo(tx(tNow), 12); P.lineTo(tx(tNow), PH - 32); P.stroke(); }
      if (ann) {
        P.fillStyle = '#8fd3ff'; P.strokeStyle = '#8fd3ff';
        P.beginPath(); P.moveTo(tx(.72), ty(0) - 2); P.lineTo(tx(.72), ty(-2.2)); P.stroke(); P.fillText('2θc ≈ 0.72° -> density', tx(.8), ty(-.4));
        P.beginPath(); P.moveTo(tx(1.5), ty(-4.9)); P.lineTo(tx(1.79), ty(-4.9)); P.stroke(); P.fillText('Δ2θ ≈ λ/t ≈ 0.29° -> thickness', tx(1.2), ty(-5.4));
        P.fillText('slope · amplitude -> roughness', tx(2.5), ty(-2.9));
      }
      P.fillStyle = '#9aa6b4'; P.fillText('log reflectivity (Parratt calculation)', 48, 28);
      pan.tex.needsUpdate = true;
    };

    // ===== zoom: surface · interface reflection =====
    const Z = add(new THREE.Group()); Z.position.set(3.5, 1.5, 0);
    insetFrame(ctx, Z, [5.4, 3.4, 1.4], [0, .3, 0]);
    const zSi = ctx.box(5.2, 1.0, 1.2, M.siBulk(), { cut: false }); zSi.position.y = -1.0; Z.add(zSi);
    const zOx = ctx.box(5.2, .08, 1.2, M.film('#c9bfe6', { roughness: .4 }), { cut: false }); zOx.position.y = -.46; Z.add(zOx);
    const zFilm = ctx.box(5.2, .42, 1.2, M.film('#d8cf9a', { transparent: true, opacity: .55, roughness: .08 }), { cut: false }); zFilm.position.y = -.21; Z.add(zFilm);
    const bm = (c) => beamMat(c, .9, false);
    const rIn = rod(.03, .03, bm('#9b6bff')), rA = rod(.03, .03, bm('#9b6bff')), rT = rod(.025, .025, bm('#b98cff')), rB = rod(.03, .03, bm('#9b6bff')), rEv = rod(.02, .02, beamMat('#b98cff', .35, false));
    const extra = rod(.03, .03, bm('#9b6bff'));
    Z.add(rIn, rA, rT, rB, rEv, extra);
    const midA = new THREE.Object3D(), midB = new THREE.Object3D(), sumAt = new THREE.Object3D(); Z.add(midA, midB, sumAt);
    const glowM = new THREE.MeshBasicMaterial({ color: '#3ddc84', transparent: true, opacity: .0, toneMapped: false });
    const sumBlob = new THREE.Mesh(new THREE.SphereGeometry(.18, 20, 14), glowM); sumBlob.userData.noShadow = true; Z.add(sumBlob);

    // ===== labels =====
    label(g.tube, 'X-ray tube', 'Cu Kα 1.5406 Å', { at: [.34, .4, 0], dir: [-1, -.5], steps: [0] });
    label(gobH, 'Göbel mirror', 'Göbel mirror', { sub: 'multilayer -> parallel beam', dir: [-.2, 1], steps: [0] });
    label(mono, 'Two-crystal monochromator', 'Ge(220) ×2', { at: [0, .2, 0], sub: 'removes Kα₂', dir: [-.3, -1], steps: [0] });
    label(islit, 'Incident slit', 'tens of μm', { at: [0, .4, 0], dir: [.3, -1], steps: [0] });
    label(knife, 'Knife edge', 'Knife edge', { at: [0, .25, 0], sub: 'reduces scatter · irradiated length', dir: [.4, -1], steps: [0, 1] });
    label(att, 'Attenuator', 'Attenuator', { at: [0, .16, 0], sub: 'blocks the strong light in the total-reflection region', dir: [.4, -1], steps: [0, 1] });
    label(g.det, 'Detector', 'Detector', { at: [.2, .28, 0], dir: [1, -.3], steps: [0, 1] });
    label(si, 'Si wafer piece', '+ oxide film 30 nm', { at: [.7, -.04, .5], sub: 'must be flat for sharp fringes', dir: [1, .7], steps: [0, 1] });
    label(zFilm, 'oxide film', 't = 30 nm (example)', { at: [-2.6, 0, .6], dir: [-1, -.3], steps: [1, 2, 3] });
    label(zOx, 'Native oxide SiO₂', '~1–2 nm', { at: [-2.6, 0, .6], dir: [-1, .2], steps: [2, 3] });
    label(zSi, 'Si substrate', 'Si', { at: [-2.6, 0, .6], dir: [-1, .5], steps: [2, 3] });
    label(midA, 'surface reflection', 'Ray 1', { dir: [-1, -.7], steps: [2] });
    label(midB, 'interface reflection', 'Ray 2', { dir: [1, -.4], steps: [2] });
    label(sumBlob, 'constructive ↔ destructive', 'repeats with angle = Kiessig fringes', { dir: [1, -.8], steps: [2] });
    label(rEv, 'total reflection', 'θ < θc', { dir: [1, .6], steps: [1] });
    label(pan.scr, 'reflectivity curve', 'XRR curve', { at: [1.8, .6, 0], dir: [1, -.3], steps: [1, 2, 3] });

    const steps = [
      { name: 'Making a parallel beam', dur: 7, view: { pos: [-2.6, 4.0, 11], target: [-3.6, 2.6, 0] }, text: 'The Göbel mirror collects the spreading X-rays into a parallel beam and the Ge(220) two-crystal monochromator filters out Kα₂. A slit narrows the beam height to tens of μm and a knife edge just above the sample reduces scatter.' },
      { name: 'Total reflection below the critical angle', dur: 7, text: 'The X-ray refractive index is very slightly below 1 (n = 1 − δ), so incidence below the critical angle θc is almost completely reflected. The θc position is set by the electron density of the film (oxide film 2θc ≈ 0.72°).' },
      { name: 'Reflection in the film -> Kiessig fringes', dur: 9, view: { pos: [3.6, 3.0, 9.6], target: [3.6, 1.4, 0] }, text: 'Above θc some of the X-rays enter the film and reflect again at the film/substrate interface. Surface and interface reflections alternately reinforce and cancel with angle, producing periodic fringes.' },
      { name: 'Reading thickness · density · roughness', dur: 8, text: 'Fringe spacing Δ2θ ≈ λ/t -> thickness (about 0.29° for 30 nm), critical angle -> density, the slope at which the curve falls and the fringe amplitude -> roughness. Real values come from fitting a Parratt curve to the measurement.' },
    ];
    const EX = 3; // exaggeration scale of the angles in the instrument drawing

    return {
      steps,
      update({ step, k, time, e }) {
        const t2 = step === 0 ? .3 : step === 1 ? .1 + .62 * k : step === 2 ? .72 + 2.6 * k : 4;
        g.set(t2 / 2 * EX * D2R, t2 / 2 * EX * D2R);
        const on = e < .04; g.xin.visible = g.xout.visible = on; g.eBeam.visible = step === 0;
        const key = step * 10000 + Math.round(t2 * 200);
        if (key !== lastKey) { plot(step === 0 ? 0 : t2, step === 3); lastKey = key; }
        // zoom rays (angle exaggerated): total reflection / transmission then interface reflection
        const thv = (step === 1 ? 6 + 4 * k : 14) * D2R, u = V(Math.cos(thv), -Math.sin(thv), 0), vv = V(Math.cos(thv), Math.sin(thv), 0);
        const hit = V(-.9, 0, .62), L = 2.2;
        rIn.userData.set(hit.clone().addScaledVector(u, -L), hit); rA.userData.set(hit, hit.clone().addScaledVector(vv, L));
        const pen = step >= 2;
        rT.visible = rB.visible = pen; rEv.visible = step === 1;
        if (pen) {
          const thr = Math.asin(Math.sin(thv) * .8), ur = V(Math.cos(thr), -Math.sin(thr), 0), dd = .42 / Math.sin(thr);
          const bot = hit.clone().addScaledVector(ur, dd), out = bot.clone().add(V(Math.cos(thr) * dd, .42, 0));
          rT.userData.set(hit, bot); rB.userData.set(bot, out);
          const rB2 = out.clone().addScaledVector(vv, L - (out.x - hit.x) / Math.cos(thv));
          midA.position.copy(hit).addScaledVector(vv, 1.2); midB.position.copy(out).addScaledVector(vv, .6);
          sumBlob.position.copy(out).addScaledVector(vv, 1.3); sumBlob.position.y += .2;
          const ph = Math.cos(time * 2.2); glowM.opacity = .25 + .35 * ph; glowM.color.set(ph > 0 ? '#3ddc84' : '#ff6a6a');
          
          extra.visible = true; extra.userData.set(out, rB2);
        } else { extra.visible = false; glowM.opacity = 0; rEv.userData.set(hit.clone().add(V(-.3, -.05, 0)), hit.clone().add(V(.5, -.05, 0))); }
        sumBlob.visible = pen && step === 2;
      },
    };
  },
};
