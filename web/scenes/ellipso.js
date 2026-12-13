// Spectroscopic ellipsometer: light source -> polarizer -> compensator -> sample (65–75°) -> analyzer -> spectrometer, visualized polarization state + interference in the film + Ψ·Δ regression
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, rod, screen, insetFrame, chamber } from './sem.js';

const D2R = Math.PI / 180, AOI = 70;
// complex number
const c = (re, im = 0) => [re, im], cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ca = (a, b) => [a[0] + b[0], a[1] + b[1]], cs = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cd = (a, b) => { const q = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
const csq = (a) => { const m = Math.hypot(a[0], a[1]); return [Math.sqrt((m + a[0]) / 2), Math.sign(a[1] || 1) * Math.sqrt((m - a[0]) / 2)]; };
const cexp = (a) => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
// Si complex refractive index approximation (room temperature, rounded literature table values — for illustration), SiO₂ Cauchy equation
const SI = [[300, 5.0, 4.16], [350, 5.48, 2.93], [400, 5.57, .39], [450, 4.67, .14], [500, 4.30, .07], [600, 3.94, .02], [700, 3.78, .01], [800, 3.69, .006], [1000, 3.57, 0]];
const nSi = (l) => { for (let i = 1; i < SI.length; i++) if (l <= SI[i][0]) { const [a, n1, k1] = SI[i - 1], [b, n2, k2] = SI[i], t = (l - a) / (b - a); return c(n1 + (n2 - n1) * t, -(k1 + (k2 - k1) * t)); } return c(3.57, 0); };
const nOx = (l) => c(1.4585 + .00354 / (l / 1000) ** 2);
function psiDelta(l, d) { // l nm, d nm → [Ψ°, Δ°]
  const n0 = c(1), n1 = nOx(l), n2 = nSi(l), s0 = Math.sin(AOI * D2R), c0 = c(Math.cos(AOI * D2R));
  const cosT = (n) => csq(cs(c(1), cm(cd(c(s0), n), cd(c(s0), n))));
  const c1 = cosT(n1), c2 = cosT(n2);
  const rp = (na, ca_, nb, cb) => cd(cs(cm(nb, ca_), cm(na, cb)), ca(cm(nb, ca_), cm(na, cb)));
  const rs = (na, ca_, nb, cb) => cd(cs(cm(na, ca_), cm(nb, cb)), ca(cm(na, ca_), cm(nb, cb)));
  const beta = cm(c(2 * Math.PI * d / l), cm(n1, c1)), ph = cexp(cm(c(0, -2), beta));
  const tot = (r01, r12) => cd(ca(r01, cm(r12, ph)), ca(c(1), cm(cm(r01, r12), ph)));
  const RP = tot(rp(n0, c0, n1, c1), rp(n1, c1, n2, c2)), RS = tot(rs(n0, c0, n1, c1), rs(n1, c1, n2, c2));
  const rho = cd(RP, RS);
  let D = Math.atan2(rho[1], rho[0]) / D2R; if (D < 0) D += 360;
  return [Math.atan(Math.hypot(rho[0], rho[1])) / D2R, D];
}

export default {
  title: 'Spectroscopic ellipsometer (SE) — measuring film thickness from the polarization change Ψ·Δ',
  spec: 'Sample: Si wafer (300 mm) + thermal SiO₂ 100 nm · angle of incidence 70° · Ψ·Δ curves computed with the Fresnel thin-film equations (approximate literature values for Si optical constants)',
  view: { pos: [.6, 5.0, 18.5], target: [.4, 2.3, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const E = add(new THREE.Group()); E.position.x = -3.0;
    const O = V(0, 1.55, 0), el = (90 - AOI) * D2R; // beam is 20° from horizontal
    const uIn = V(Math.cos(el), -Math.sin(el), 0), uOut = V(Math.cos(el), Math.sin(el), 0);
    const atIn = (s) => O.clone().addScaledVector(uIn, -s), atOut = (s) => O.clone().addScaledVector(uOut, s);
    // base · rotation stage · vacuum chuck · wafer
    const base = ctx.box(7.4, .35, 3.2, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .05 }); base.position.y = .18; E.add(base);
    const stg = ctx.cyl(.7, .7, M.steelDark(), { cut: false }); stg.position.y = .7; E.add(stg);
    const chuck = ctx.cyl(1.2, .12, M.ceramic({ color: '#d5d1c8' }), { cut: false }); chuck.position.y = 1.11; E.add(chuck);
    const wafer = ctx.cyl(1.5, .03, M.si(100, { color: '#6a4c8c' }), { cut: false, seg: 96 }); wafer.position.y = 1.53; E.add(wafer);
    const ped = ctx.box(.9, 2.3, .6, M.steelDark(), { cut: false, r: .04 }); ped.position.set(0, 1.5, -1.5); E.add(ped);
    const pivot = ctx.cyl(.45, .3, M.steel(), { cut: false }); pivot.rotation.x = Math.PI / 2; pivot.position.set(0, 2.3, -1.15); E.add(pivot);
    // arm (rail)
    const rail = (u, sgn) => { const g = new THREE.Group(); g.position.set(0, 2.3, -.75); g.rotation.z = sgn * el; E.add(g); const b = ctx.box(3.8, .14, .14, M.steelDark(), { cut: false, r: .03 }); b.position.x = sgn * 2.1; g.add(b); return g; };
    rail(uIn, -1); rail(uOut, 1);
    // optical components: local x = beam direction
    const along = (s, out) => { const g = new THREE.Group(); g.position.copy(out ? atOut(s) : atIn(s)); g.rotation.z = out ? el : -el; E.add(g); return g; };
    const mount = (g, r, col) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .06, 12, 40), M.steel({ color: col ?? '#c9ced5' })); t.rotation.y = Math.PI / 2; g.add(t); const p = ctx.box(.1, .55, .1, M.steelDark(), { cut: false }); p.position.set(0, -.3 - r * .5, -.55); g.add(p); return t; };
    const disk = (g, r, mat) => { const d = ctx.cyl(r, .03, mat, { cut: false }); d.rotation.z = Math.PI / 2; g.add(d); return d; };
    // light source (Xe lamp housing cross-section)
    const lampG = along(3.75, false);
    lampG.add(chamber(ctx, -.45, .45, -.42, .42, .8, .06, M.plastic('#3a3f47', { roughness: .45 })));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff4d6', toneMapped: false })); bulb.userData.noShadow = true; lampG.add(bulb);
    const refl = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), M.steel({ color: '#eef0f2', roughness: .05, side: THREE.DoubleSide })); refl.rotation.z = Math.PI / 2; refl.position.x = -.05; lampG.add(refl);
    const colG = along(2.95, false); const colT = ctx.cyl(.14, .5, M.steelDark(), { cut: false }); colT.rotation.z = Math.PI / 2; colG.add(colT); disk(colG, .12, M.glass());
    const polG = along(2.3, false); const polR = mount(polG, .22); const polD = disk(polG, .19, M.film('#2a3442', { transparent: true, opacity: .8 }));
    const cmpG = along(1.65, false); const cmpR = mount(cmpG, .22, '#c7b07a'); const cmpD = disk(cmpG, .19, M.quartz());
    const anaG = along(1.75, true); const anaR = mount(anaG, .22); const anaD = disk(anaG, .19, M.film('#2a3442', { transparent: true, opacity: .8 }));
    // spectrometer (housing cross-section: slit -> grating -> CCD)
    const spG = along(3.0, true);
    spG.add(chamber(ctx, -.4, 1.2, -.45, .45, .9, .06, M.plastic('#2f3a48', { metalness: .3 })));
    const grat = ctx.box(.06, .5, .5, M.film('#9fb7d6', { iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [250, 600], roughness: .1 }), { cut: false }); grat.position.set(.95, 0, -.05); grat.rotation.z = .35; spG.add(grat);
    const ccd = ctx.box(.06, .55, .3, M.plastic('#1a1e24'), { cut: false }); ccd.position.set(.15, .25, -.05); ccd.rotation.z = -.5; spG.add(ccd);
    const fan = ['#7a3cff', '#2f6bff', '#18c3a0', '#7ad13a', '#ffd23a', '#ff8a2a', '#ff3b2f'].map((col, i) => { const r = rod(.012, .012, beamMat(col, .9, false)); r.userData.set(V(.92, 0, 0), V(.2 + i * .02, .02 + i * .07, 0).applyAxisAngle(V(0, 0, 1), 0)); spG.add(r); return r; });
    const ccdScr = new THREE.Object3D(); spG.add(ccdScr); ccdScr.position.set(.15, .25, 0);

    explode(lampG, [-1.2, .5, 0]); explode(polG, [-.6, .7, 0]); explode(cmpG, [-.3, .9, 0]); explode(anaG, [.4, .9, 0]); explode(spG, [1.2, .6, 0]); explode(wafer, [0, .6, 0]);

    // beam
    const bIn = rod(.04, .04, beamMat('#fff1c2', .45)), bOut = rod(.04, .04, beamMat('#fff1c2', .45)), bLamp = rod(.06, .05, beamMat('#fff1c2', .35)); E.add(bIn, bOut, bLamp);
    bLamp.userData.set(atIn(3.75), atIn(2.3)); bIn.userData.set(atIn(2.3), O); bOut.userData.set(O, atOut(3.0));
    // trace drawn by the electric-field tip: incident = 45° linear polarization (planar), reflected = ellipse
    const NP = 160, trM = new THREE.LineBasicMaterial({ color: '#ff5a3c', toneMapped: false });
    const trIn = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(NP)].map(() => V())), trM), trOut = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(NP)].map(() => V())), trM.clone());
    E.add(trIn, trOut);
    const ell = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(65)].map(() => V())), new THREE.LineBasicMaterial({ color: '#ffd166', toneMapped: false })); E.add(ell);
    const linSeg = rod(.012, .012, new THREE.MeshBasicMaterial({ color: '#ffd166', toneMapped: false })); E.add(linSeg);
    const [PSI, DEL] = psiDelta(633, 100);
    const pIn = V(Math.sin(el), Math.cos(el), 0), pOut = V(-Math.sin(el), Math.cos(el), 0), sH = V(0, 0, 1);
    const trace = (line, a, u, p, L, Ep, Es, dE, ph) => {
      const P = line.geometry.attributes.position;
      for (let i = 0; i < NP; i++) { const s = L * i / (NP - 1), w = 2 * Math.PI * s / .5 - ph, ep = Ep * Math.cos(w + dE), es = Es * Math.cos(w); const q = a.clone().addScaledVector(u, s).addScaledVector(p, ep).addScaledVector(sH, es); P.setXYZ(i, q.x, q.y, q.z); }
      P.needsUpdate = true;
    };
    const tp = Math.tan(PSI * D2R), A = .32, nrm = Math.max(tp, 1), Ep2 = A * tp / nrm, Es2 = A / nrm;
    { const P = ell.geometry.attributes.position, cen = atOut(1.35); for (let i = 0; i < 65; i++) { const w = i / 64 * Math.PI * 2; const q = cen.clone().addScaledVector(pOut, Ep2 * Math.cos(w + DEL * D2R)).addScaledVector(sH, Es2 * Math.cos(w)); P.setXYZ(i, q.x, q.y, q.z); } }
    { const cen = atIn(1.95); linSeg.userData.set(cen.clone().addScaledVector(pIn, -A * .707).addScaledVector(sH, -A * .707), cen.clone().addScaledVector(pIn, A * .707).addScaledVector(sH, A * .707)); }

    // ===== zoom: multiple reflections in the film =====
    const Z = add(new THREE.Group()); Z.position.set(3.6, 1.4, 0);
    insetFrame(ctx, Z, [5.2, 3.6, 1.4], [0, .35, 0]);
    const zSi = ctx.box(5.0, 1.0, 1.2, M.siBulk(), { cut: false }); zSi.position.y = -1.3; Z.add(zSi);
    const zOx = ctx.box(5.0, .8, 1.2, M.film('#b9b3e0', { transparent: true, opacity: .5, roughness: .1 }), { cut: false }); zOx.position.y = -.4; Z.add(zOx);
    const lm = (op) => beamMat('#ff7a3c', op, false);
    const zr = [...Array(9)].map((_, i) => { const r = rod(.025, .025, lm(i < 2 ? .9 : .9 * Math.pow(.55, Math.floor((i - 1) / 2)))); Z.add(r); return r; });
    const n1 = 1.46, thr = Math.asin(Math.sin(AOI * D2R) / n1), d = .8, x0 = -1.5, top = 0;
    { const hx = Math.tan(thr) * d; let x = x0;
      zr[0].userData.set(V(x0 - 2.0 * Math.sin(AOI * D2R), 2.0 * Math.cos(AOI * D2R), .62), V(x0, top, .62));
      zr[1].userData.set(V(x0, top, .62), V(x0 + 1.6 * Math.sin(AOI * D2R), 1.6 * Math.cos(AOI * D2R), .62));
      for (let b = 0; b < 3; b++) { zr[2 + b * 2].userData.set(V(x, 0, .62), V(x + hx, -d, .62)); zr[3 + b * 2].userData.set(V(x + hx, -d, .62), V(x + 2 * hx, 0, .62)); x += 2 * hx; }
      // light leaving (parallel)
      const ex = rod(.022, .022, lm(.6)); ex.userData.set(V(x0 + 2 * hx, 0, .62), V(x0 + 2 * hx + 1.3 * Math.sin(AOI * D2R), 1.3 * Math.cos(AOI * D2R), .62)); Z.add(ex);
      const ex2 = rod(.018, .018, lm(.35)); ex2.userData.set(V(x0 + 4 * hx, 0, .62), V(x0 + 4 * hx + 1.0 * Math.sin(AOI * D2R), 1.0 * Math.cos(AOI * D2R), .62)); Z.add(ex2); }
    zr[8].visible = false;
    const pArr = rod(.02, .0, new THREE.MeshBasicMaterial({ color: '#3ddc84' })), sArr = rod(.02, .0, new THREE.MeshBasicMaterial({ color: '#2f9bff' })); Z.add(pArr, sArr);
    const pin = V(x0 - 1.0 * Math.sin(AOI * D2R), 1.0 * Math.cos(AOI * D2R), .62);
    pArr.userData.set(pin, pin.clone().add(V(Math.cos(AOI * D2R), Math.sin(AOI * D2R), 0).multiplyScalar(.45)));
    sArr.userData.set(pin, pin.clone().add(V(0, 0, .5)));
    const pAt = new THREE.Object3D(); pAt.position.copy(pin).add(V(Math.cos(AOI * D2R), Math.sin(AOI * D2R), 0).multiplyScalar(.45)); Z.add(pAt);

    // ===== Ψ·Δ plot (measured points + model regression) =====
    const pan = screen(3.6, 2.1, 440); pan.grp.position.set(3.6, 4.85, -.6); add(pan.grp);
    const G = pan.g, GW = pan.c.width, GH = pan.c.height;
    const LS = []; for (let l = 300; l <= 1000; l += 5) LS.push(l);
    const meas = LS.map((l, i) => { const [p, dd] = psiDelta(l, 100); return [p + (rnd(i) - .5) * .8, dd + (rnd(i + 99) - .5) * 3]; });
    const gx = (l) => 40 + (GW - 54) * (l - 300) / 700, gyP = (v) => GH - 34 - (GH - 50) * v / 90, gyD = (v) => GH - 34 - (GH - 50) * v / 360;
    let lastD = -1;
    const plot = (dm, showModel) => {
      G.fillStyle = '#0b0e12'; G.fillRect(0, 0, GW, GH);
      G.strokeStyle = '#56606c'; G.lineWidth = 1; G.beginPath(); G.moveTo(40, 10); G.lineTo(40, GH - 34); G.lineTo(GW - 12, GH - 34); G.stroke();
      G.font = '13px sans-serif'; G.fillStyle = '#cfd8e3';
      for (const l of [300, 500, 700, 900]) G.fillText(String(l), gx(l) - 12, GH - 18);
      G.fillText('wavelength (nm) →', GW - 92, GH - 18);
      G.fillStyle = '#ffb347'; G.fillText('Ψ 0–90°', 46, 44); G.fillStyle = '#8fd3ff'; G.fillText('Δ 0–360°', 46, 62);
      meas.forEach(([p, dd], i) => { if (i % 2) return; G.fillStyle = '#ffb347'; G.fillRect(gx(LS[i]) - 1.5, gyP(p) - 1.5, 3, 3); G.fillStyle = '#8fd3ff'; G.fillRect(gx(LS[i]) - 1.5, gyD(dd) - 1.5, 3, 3); });
      if (showModel) {
        let mse = 0;
        for (const [col, idx, gy] of [['#ffd9a8', 0, gyP], ['#cfeaff', 1, gyD]]) {
          G.strokeStyle = col; G.lineWidth = 1.6; G.beginPath(); let prev = null;
          LS.forEach((l, i) => { const v = psiDelta(l, dm)[idx]; mse += (v - meas[i][idx]) ** 2; const y = gy(v); if (prev != null && Math.abs(prev - v) > 180) G.moveTo(gx(l), y); else i ? G.lineTo(gx(l), y) : G.moveTo(gx(l), y); prev = v; });
          G.stroke();
        }
        G.fillStyle = '#e8eef5'; G.fillText(`model thickness ${dm.toFixed(1)} nm   MSE ${(Math.sqrt(mse / LS.length / 2)).toFixed(1)}`, 48, 24);
      } else { G.fillStyle = '#e8eef5'; G.fillText('measured: Ψ (orange) · Δ (blue)', 48, 24); }
      pan.tex.needsUpdate = true;
    };

    // ===== labels =====
    label(bulb, 'Broadband source', 'Xe lamp', { sub: 'UV–near-IR', dir: [-1, -.3], steps: [0] });
    label(polR, 'Polarizer', 'Polarizer (P)', { at: [0, .25, 0], sub: 'linear polarization in a known direction', dir: [-.6, -1], steps: [0, 1] });
    label(cmpR, 'Rotating compensator', 'Compensator (RCE)', { at: [0, .25, 0], sub: 'measures the full Δ range', dir: [.2, -1], steps: [0, 1] });
    label(wafer, 'Si wafer (300 mm)', '+ thermal SiO₂ 100 nm', { at: [1.1, .02, .9], sub: 'interference colour purple', dir: [1, .7], steps: [0, 1] });
    label(anaR, 'Analyzer', 'Analyzer (A)', { at: [0, .25, 0], dir: [-.2, -1], steps: [1] });
    label(grat, 'Spectrometer', 'Grating + CCD', { sub: 'measures Ψ(λ), Δ(λ) simultaneously', dir: [1, -.6], steps: [0, 1] });
    label(linSeg, '45° linear polarization', 'Linear', { dir: [.2, -1], steps: [0] });
    label(ell, 'elliptical polarization after reflection', 'rₚ/rₛ = tanΨ·e^(iΔ)', { at: [0, 0, 0], dir: [.4, -1], steps: [1] });
    label(chuck, 'angle of incidence 70°', 'near the Brewster angle', { at: [-1.0, .1, .5], dir: [-1, .5], steps: [1] });
    label(zOx, 'SiO₂ film', 'd = 100 nm', { at: [2.4, 0, .6], dir: [1, -.2], steps: [2] });
    label(zSi, 'Si substrate', 'Si', { at: [2.4, 0, .6], dir: [1, .3], steps: [2] });
    label(pAt, 'p-wave / s-wave', 'parallel / perpendicular to the plane of incidence', { dir: [-1, -.4], steps: [2] });
    label(zr[4], 'multiple reflections inside the film', '-> different interference at each wavelength', { at: [0, 0, 0], dir: [.3, 1], steps: [2] });
    label(pan.scr, 'Ψ·Δ spectra', 'measured points + model curve', { at: [1.8, .6, 0], dir: [1, -.3], steps: [3] });

    const steps = [
      { name: 'Make linear polarization', dur: 7, text: 'A polarizer turns the broadband light into 45° linear polarization. The red line is the trace of the electric-field tip — it oscillates within one plane. The rotating compensator changes the phase periodically so Δ is measured accurately.' },
      { name: 'Reflection -> elliptical polarization', dur: 8, view: { pos: [.4, 3.8, 11.5], target: [-1.6, 2.0, 0] }, text: 'On oblique (70°) reflection, the p-wave parallel to the plane of incidence and the s-wave perpendicular to it change differently in intensity and phase, giving elliptical polarization. Their ratio is written ρ = rₚ/rₛ = tanΨ·e^(iΔ) (calculated at 633 nm: Ψ ≈ ' + PSI.toFixed(0) + '°, Δ ≈ ' + DEL.toFixed(0) + '°).' },
      { name: 'Interference in the film', dur: 7, view: { pos: [3.8, 2.4, 9], target: [3.6, 1.2, 0] }, text: 'Light reflects several times inside the SiO₂ film and interferes, so Ψ and Δ oscillate with wavelength. The positions and number of oscillations carry the thickness information.' },
      { name: 'Ψ·Δ -> model regression', dur: 9, view: { pos: [3.6, 4.4, 10.5], target: [3.6, 3.4, 0] }, text: 'The measured values are not thickness itself. Ψ·Δ are computed from an air/SiO₂/Si layer model and dispersion equations, and thickness, n and k are tuned to minimize the error (MSE) against the measured points (here 80 -> 100 nm).' },
    ];

    return {
      steps,
      update({ step, k, time, e }) {
        const on = e < .04;
        bIn.visible = bOut.visible = bLamp.visible = on;
        bulb.scale.setScalar(1 + .06 * Math.sin(time * 13));
        const ph = time * 5;
        trIn.visible = on && step <= 1; trOut.visible = on && step === 1; ell.visible = on && step === 1; linSeg.visible = on && step === 0;
        if (trIn.visible) trace(trIn, atIn(2.2), uIn, pIn, 2.2, A * .707, A * .707, 0, ph);
        if (trOut.visible) trace(trOut, O, uOut, pOut, 1.6, Ep2, Es2, DEL * D2R, ph - 2.2 / .5 * 2 * Math.PI);
        cmpD.rotation.x = time * 2; cmpR.rotation.x = time * 2;
        fan.forEach((f) => { f.visible = on; });
        const dm = step === 3 ? 80 + 20 * sm(.05, .8, k) : 100;
        const key = step === 3 ? Math.round(dm * 10) : step === 2 ? -2 : -1;
        if (key !== lastD) { plot(dm, step === 3); lastD = key; }
      },
    };
  },
};
