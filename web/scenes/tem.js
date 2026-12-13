// TEM/STEM column cross-section + lamella zoom (HAADF high-angle scattering) + EELS spectroscopy
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, beamLathe, rod, magLens, ring, screen, insetFrame, swarm, coilMat, ironSect } from './sem.js';

export default {
  title: 'TEM / STEM transmission electron microscope — column cross-section, HAADF · EELS',
  spec: 'Specimen: TEM lamella (thickness ~50–100 nm, FIB lift-out) — die (chip) cross-section Si / SiO₂ / metal layer attached to a Cu half-moon grid post · lamella and grid sizes exaggerated',
  view: { pos: [.4, 5.8, 19.5], target: [-.4, 4.3, 0] },
  aspect: 1.75, shadowBox: 10, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const C = add(new THREE.Group()); C.position.x = -3.7;
    const st = () => M.steel(), sect = () => M.section();

    // ===== electron gun + accelerator tube =====
    const gunG = new THREE.Group(); C.add(gunG);
    gunG.add(ctx.lathe([[.1, 7.45], [.62, 7.45], [.62, 8.05], [.45, 8.25], [.1, 8.25], [.1, 8.15], [.5, 8.15], [.54, 8.05], [.54, 7.53], [.1, 7.53], [.1, 7.45]], st(), { capMat: sect() }));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.012, .16, 16), M.steel({ color: '#d8d8d8' })); tip.rotation.x = Math.PI; tip.position.y = 7.72; gunG.add(tip);
    gunG.add(ring(ctx, 7.6, .025, .3, .03, M.steel({ color: '#cfd3d8' })));
    const hv = ctx.tube([[0, 8.25, 0], [0, 8.6, 0], [-1.2, 8.6, 0]], .09, M.plastic('#2b2f36')); gunG.add(hv);
    const accG = new THREE.Group(); C.add(accG);
    for (let i = 0; i < 8; i++) {
      const y = 6.62 + i * .105;
      accG.add(ring(ctx, y, .3, .66, .075, M.ceramic({ color: '#efe9dc' }), M.ceramic({ color: '#e2dccd' })));
      accG.add(ring(ctx, y + .075, .05, .7, .03, M.steel({ color: '#cdd2d8' })));
    }
    const accRef = accG.children[6];

    // ===== lenses =====
    const lensG = new THREE.Group(); C.add(lensG);
    const c1 = magLens(ctx, 6.2, .66, .55); const c2 = magLens(ctx, 5.5, .66, .55); lensG.add(c1, c2);
    const sp = (y0, y1, r = .44) => ctx.lathe([[r, y0], [r + .07, y0], [r + .07, y1], [r, y1], [r, y0]], st(), { capMat: sect() });
    lensG.add(sp(5.78, 5.92), sp(4.6, 5.22));
    const c2ap = new THREE.Group(); lensG.add(c2ap);
    c2ap.add(ring(ctx, 5.12, .012, .4, .02, M.steel({ color: '#d6d2c8' })));
    const r1 = ctx.cyl(.022, 1.0, st(), { cut: false }); r1.rotation.z = Math.PI / 2; r1.position.set(-.9, 5.13, -.05); c2ap.add(r1);
    const scan = new THREE.Group(); lensG.add(scan);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
      const a0 = Math.PI * .75 + i * Math.PI / 2 + .2;
      const s = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .22, 20, 1, true, a0, Math.PI / 2 - .4), M.cu({ side: THREE.DoubleSide })); s.position.y = 4.72 + j * .26; scan.add(s);
    }
    // objective lens (upper and lower pole pieces, specimen holder in the wide gap)
    const olG = new THREE.Group(); C.add(olG);
    const ol = magLens(ctx, 4.0, .9, 1.0, { gap: .16, rb: .06, t: .11 }); olG.add(ol);
    const holder = new THREE.Group(); C.add(holder);
    const hRod = ctx.cyl(.055, 2.3, M.steel({ color: '#d5d9df' }), { cut: false }); hRod.rotation.z = Math.PI / 2; hRod.position.set(1.2, 4.0, 0); holder.add(hRod);
    const hTip = ctx.box(.34, .03, .14, M.steel({ color: '#c4c9cf' }), { cut: false }); hTip.position.set(.08, 4.0, 0); holder.add(hTip);
    const hGrid = ctx.cyl(.075, .012, M.cu(), { cut: false }); hGrid.position.set(0, 4.02, 0); holder.add(hGrid);
    const hHand = ctx.cyl(.13, .55, M.plastic('#2d3138'), { cut: false }); hHand.rotation.z = Math.PI / 2; hHand.position.set(2.6, 4.0, 0); holder.add(hHand);
    const gonio = ctx.cyl(.32, .3, M.steelDark(), { cut: false }); gonio.rotation.z = Math.PI / 2; gonio.position.set(1.05, 4.0, 0); holder.add(gonio);
    const objAp = new THREE.Group(); C.add(objAp);
    objAp.add(ring(ctx, 3.42, .015, .45, .02, M.steel({ color: '#d6d2c8' })));
    const r2 = ctx.cyl(.022, 1.2, st(), { cut: false }); r2.rotation.z = Math.PI / 2; r2.position.set(-1.0, 3.43, -.05); objAp.add(r2);
    // EDS (oblique above the specimen)
    const eds = new THREE.Group(); eds.position.set(-.15, 4.1, -.35); C.add(eds);
    const edsT = ctx.cyl(.08, 1.6, st(), { cut: false }); edsT.position.y = .8; eds.add(edsT);
    const edsH = ctx.cyl(.15, .45, M.steelDark(), { cut: false }); edsH.position.y = 1.65; eds.add(edsH);
    eds.rotation.set(-.3, 0, 1.25);
    // intermediate · projector lenses
    const prjG = new THREE.Group(); C.add(prjG);
    const il = magLens(ctx, 2.95, .66, .5), pl = magLens(ctx, 2.32, .6, .45); prjG.add(il, pl, sp(3.2, 3.38), sp(2.55, 2.7, .42));
    // HAADF annular detector
    const haadf = ring(ctx, 1.88, .2, .55, .05, M.film('#8c7a48', { metalness: .5 }), M.film('#5a4d2c')); C.add(haadf);
    // viewing chamber + fluorescent screen
    const vcG = new THREE.Group(); C.add(vcG);
    vcG.add(ctx.lathe([[.5, .78], [1.15, .78], [1.15, 1.8], [.42, 1.8], [.42, 1.72], [1.07, 1.72], [1.07, .86], [.5, .86], [.5, .78]], M.steel({ color: '#c3c8cf' }), { capMat: sect() }));
    const scrM = M.film('#9fe870', { emissive: '#2f6a12', emissiveIntensity: .25 });
    const fscr = ring(ctx, 1.02, .05, .78, .02, scrM, M.film('#6bb043')); vcG.add(fscr);
    const win = ctx.cyl(.3, .04, M.glass({ attenuationColor: '#e8e0b0' }), { cut: false }); win.rotation.x = Math.PI / 2; win.position.set(0, 1.3, -1.12); vcG.add(win);
    // EELS: entrance -> magnetic prism (90° bend) -> detector
    const eels = new THREE.Group(); C.add(eels);
    const ent = ctx.cyl(.12, .25, st(), { cut: false }); ent.position.y = .64; eels.add(ent);
    const pr = new THREE.Mesh(new THREE.TorusGeometry(.38, .14, 16, 32, Math.PI / 2), M.steelDark({ color: '#6d747d' })); pr.position.set(.38, .5, 0); pr.rotation.z = Math.PI; eels.add(pr);
    const prC = new THREE.Mesh(new THREE.TorusGeometry(.38, .07, 10, 32, Math.PI / 2), coilMat()); prC.position.set(.38, .5, .15); prC.rotation.z = Math.PI; eels.add(prC);
    const eDet = ctx.box(.5, .5, .5, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .05 }); eDet.position.set(1.4, .12, 0); eels.add(eDet);
    const base = ctx.box(3.0, .1, 2.0, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .04 }); base.position.set(.4, -.05, 0); C.add(base);

    explode(gunG, [0, 1.6, 0]); explode(accG, [0, 1.1, 0]); explode(lensG, [0, .6, 0]); explode(holder, [1.2, 0, 0]); explode(prjG, [0, -.3, 0]); explode(vcG, [0, -.55, 0]); explode(eels, [0, -.8, .6]);

    // ===== beam =====
    const bm = beamMat('#8fd3ff', .35), bs = beamMat('#ffd27a', .35);
    const bGun = beamLathe([[.002, 7.65], [.06, 7.0], [.08, 6.62]], bm);
    const bCond = beamLathe([[.08, 6.6], [.1, 6.2], [.004, 5.85], [.07, 5.5], [.012, 5.14], [.03, 4.9]], bm);
    const bTEM = beamLathe([[.03, 4.9], [.1, 4.4], [.1, 4.02], [.06, 3.8], [.004, 3.45], [.06, 3.1], [.1, 2.95], [.004, 2.6], [.2, 2.32], [.68, 1.04]], bm);
    const bSTEMin = beamLathe([[.03, 4.9], [.08, 4.4], [.0015, 4.02]], bm);
    const bBF = beamLathe([[.0015, 4.0], [.06, 3.4], [.08, 2.95], [.03, 2.32], [.06, 1.0], [.04, .75]], bm);
    const bHA = new THREE.Mesh(new THREE.CylinderGeometry(.5, .002, 2.1, 40, 1, true), bs); bHA.position.y = 4.0 - 1.05; bHA.userData.noShadow = true;
    const bHAin = new THREE.Mesh(new THREE.CylinderGeometry(.22, .002, 2.1, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0 })); bHAin.position.copy(bHA.position);
    C.add(bGun, bCond, bTEM, bSTEMin, bBF, bHA);
    const fan = ['#ff6a6a', '#ffd166', '#7dff9a', '#8fd3ff', '#c99bff'].map((c) => { const r = rod(.012, .02, beamMat(c, .6)); C.add(r); return r; });

    // ===== zoom: lamella + scattering =====
    const Z = add(new THREE.Group()); Z.position.set(2.7, 3.7, 0);
    insetFrame(ctx, Z, [5.2, 5.4, 2.4], [0, 0, 0]);
    // grid post (Cu) + lamella (layers) + Pt weld
    const post = ctx.box(.5, .32, 1.4, M.cu(), { cut: false }); post.position.set(-1.65, 0, 0); Z.add(post);
    const lam = new THREE.Group(); lam.position.set(-.1, 0, 0); Z.add(lam);
    const LAY = [['Si substrate', '#6b727c', .9], ['SiO₂', '#c9bfe6', .22], ['metal layer', '#c8784a', .2], ['Pt protective layer', '#9ea3a8', .28]];
    let z0 = 1.0; const lams = [];
    for (const [n, c, w] of LAY) { const b = ctx.box(2.6, .1, w * 1.3, n === 'metal layer' ? M.cu() : M.film(c, { roughness: .45 }), { cut: false }); b.position.set(0, 0, z0 - w * .65); lam.add(b); lams.push(b); z0 -= w * 1.3; }
    const weld = ctx.box(.25, .14, .5, M.steel({ color: '#a7acb2', roughness: .6 }), { cut: false }); weld.position.set(-1.33, .04, .2); Z.add(weld);
    // beams (top: TEM parallel / STEM convergent probe), bottom: BF cone + HAADF high-angle hollow cone
    const zBeamT = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 2.6, 40, 1, true), beamMat('#3d8fe0', .22, false)); zBeamT.position.y = 1.35; Z.add(zBeamT);
    const zBeamS = new THREE.Mesh(new THREE.CylinderGeometry(.5, .004, 2.6, 40, 1, true), beamMat('#3d8fe0', .3, false)); zBeamS.position.y = 1.35; Z.add(zBeamS);
    const zBF = new THREE.Mesh(new THREE.CylinderGeometry(.004, .55, 2.4, 40, 1, true), beamMat('#3d8fe0', .28, false)); zBF.position.y = -1.25; Z.add(zBF);
    const zHA = new THREE.Mesh(new THREE.CylinderGeometry(.004, 1.9, 2.4, 48, 1, true), beamMat('#f0a020', .2, false)); zHA.position.y = -1.25; Z.add(zHA);
    const zRing = ring(ctx, -2.5, 1.2, 2.1, .08, M.film('#8c7a48', { metalness: .5 }), M.film('#5a4d2c')); Z.add(zRing);
    const zBFd = ctx.cyl(.6, .08, M.film('#5a6a7a', { metalness: .4 }), { cut: false }); zBFd.position.y = -2.62; Z.add(zBFd);
    [zBeamT, zBeamS, zBF, zHA].forEach((m) => { m.userData.noShadow = true; });
    const el = swarm(30, .035, '#cfeaff', '#4aa3ff'); Z.add(el);

    // panels: HAADF image / EELS spectrum / TEM fluorescent-screen image
    const pan = screen(2.6, 1.6, 320); pan.grp.position.set(2.7, 7.3, -.6); add(pan.grp);
    const P = pan.g, PW = pan.c.width, PH = pan.c.height;
    const haImg = document.createElement('canvas'); haImg.width = PW; haImg.height = PH;
    { const g = haImg.getContext('2d'); g.fillStyle = '#05070a'; g.fillRect(0, 0, PW, PH);
      for (let y = 8; y < PH - 20; y += 13) for (let x = 6; x < PW; x += 13) { // the upper metal layer (heavy) is bright, the lower Si is dark, amorphous SiO₂ is hazy
        const zone = y < PH * .32 ? 2 : y < PH * .5 ? 1 : 0; if (zone === 1) { g.fillStyle = `rgba(150,150,150,${.15 + rnd(x * 3 + y) * .12})`; g.fillRect(x - 6 + rnd(x + y) * 6, y - 6, 8, 8); continue; }
        const b = zone === 2 ? 235 : 120, rr = zone === 2 ? 4.2 : 3.2;
        const gr = g.createRadialGradient(x, y, 0, x, y, rr * 1.8); gr.addColorStop(0, `rgb(${b},${b},${b})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 8, y - 8, 16, 16);
        if (zone === 0) { g.fillStyle = gr; g.beginPath(); g.arc(x + 3, y + 2, 2.6, 0, 7); g.fill(); } }
      g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(0, PH - 20, PW, 20); g.fillStyle = '#e8eef5'; g.font = '12px sans-serif'; g.fillText('STEM-HAADF  (heavy element = bright)', 6, PH - 6); }
    function eelsPlot() {
      P.fillStyle = '#0b0e12'; P.fillRect(0, 0, PW, PH);
      const x0 = 28, x1 = PW - 10, y0 = PH - 26, y1 = 10, E = (e) => x0 + (x1 - x0) * e / 700;
      P.strokeStyle = '#56606c'; P.lineWidth = 1; P.beginPath(); P.moveTo(x0, y1); P.lineTo(x0, y0); P.lineTo(x1, y0); P.stroke();
      P.strokeStyle = '#8fd3ff'; P.lineWidth = 2; P.beginPath();
      for (let e = 0; e <= 700; e += 2) {
        let I = 3.2 * Math.exp(-((e / 2.2) ** 2)) + .9 * Math.exp(-(((e - 18) / 8) ** 2)) + .55 * Math.pow(Math.max(e, 25) / 25, -1.6);
        if (e > 532) I += .09 * Math.pow((e - 531) / 170 + .01, .3) * Math.exp(-(e - 532) / 400) * 3;
        const y = y0 - (y0 - y1) * Math.min(1, Math.log10(1 + I * 30) / Math.log10(100)); e ? P.lineTo(E(e), y) : P.moveTo(E(e), y);
      }
      P.stroke(); P.fillStyle = '#cfd8e3'; P.font = '12px sans-serif';
      P.fillText('zero loss', E(4), 22); P.fillText('O K ~532 eV', E(470), PH * .42); P.fillText('energy loss (eV) →', PW * .48, PH - 8);
      P.fillText('0', x0 - 4, PH - 12); P.fillText('700', x1 - 22, PH - 12);
      P.save(); P.translate(12, PH * .62); P.rotate(-Math.PI / 2); P.fillText('intensity (log)', 0, 0); P.restore();
      pan.tex.needsUpdate = true;
    }
    function temImg() {
      P.fillStyle = '#0a1405'; P.fillRect(0, 0, PW, PH);
      for (let x = 0; x < PW; x += 1) { const v = 110 + 90 * Math.sin(x * .55) * Math.sin(x * .05 + 1); P.fillStyle = `rgb(${v * .55 | 0},${v | 0},${v * .35 | 0})`; P.fillRect(x, 0, 1, PH * .55); }
      P.fillStyle = 'rgba(160,230,110,.25)'; P.fillRect(0, PH * .55, PW, PH * .12);
      P.fillStyle = 'rgba(0,0,0,.6)'; P.fillRect(0, PH - 20, PW, 20); P.fillStyle = '#e8eef5'; P.font = '12px sans-serif'; P.fillText('TEM bright field · lattice fringes (phase contrast)', 6, PH - 6);
      pan.tex.needsUpdate = true;
    }
    let mode = '', lastRow = -1;

    // ===== labels =====
    label(tip, 'Electron gun FEG', 'Field emission gun', { at: [0, .08, 0], dir: [-1, -.3], steps: [0] });
    label(accRef, 'Accelerator tube', 'Accelerator 200–300 kV', { at: [-.66, .04, 0], sub: 'stacked ceramic rings + electrodes', dir: [-1, 0], steps: [0] });
    label(c1.userData.yoke, 'Condenser lenses C1 · C2', 'Condenser', { at: [-.66, 6.2, 0], dir: [-1, .2], steps: [0, 1, 3] });
    label(c2ap, 'C2 aperture', 'C2 aperture', { at: [-1.3, 5.13, 0], dir: [-1, .3], steps: [1] });
    label(scan, 'STEM scan coils', 'Scan coils', { at: [-.2, 4.85, 0], dir: [-1, .1], steps: [3] });
    label(ol.userData.yoke, 'Objective lens', 'OL upper and lower pole pieces', { at: [-.9, 3.75, 0], sub: 'the key lens that sets resolution', dir: [-1, .2], steps: [1, 3] });
    label(hHand, 'Side-entry holder', 'Side-entry holder', { at: [.2, .1, 0], sub: 'grid (lamella) at the tip', dir: [1, -.5], steps: [1, 2] });
    label(objAp, 'Objective aperture', 'Objective aperture', { at: [-1.5, 3.43, 0], sub: 'selects bright-field/dark-field contrast', dir: [-1, .3], steps: [1] });
    label(edsH, 'EDS detector', 'X-ray', { dir: [1, -.6], steps: [3] });
    label(il.userData.yoke, 'Intermediate · projector lenses', 'Intermediate / Projector', { at: [-.66, 2.7, 0], sub: 'magnify the image · diffraction pattern', dir: [-1, .1], steps: [1] });
    label(haadf, 'HAADF annular detector', 'Annular DF', { at: [-.5, .05, 0], sub: 'high-angle (roughly >50 mrad) scattering -> Z contrast', dir: [-1, .3], steps: [3] });
    label(fscr, 'Fluorescent screen', 'Fluorescent screen', { at: [-.7, .02, 0], sub: 'camera below', dir: [-1, .6], steps: [1] });
    label(pr, 'EELS magnetic prism', 'Spectrometer', { at: [.3, -.2, 0], sub: 'bends and spreads by energy', dir: [1, .5], steps: [4] });
    label(eDet, 'EELS detector', 'CCD', { at: [.25, .2, 0], dir: [1, -.3], steps: [4] });
    label(lams[0], 'Si substrate', 'Si', { at: [1.3, 0, 0], dir: [1, .2], steps: [2, 3] });
    label(lams[1], 'SiO₂', 'amorphous', { at: [1.3, 0, 0], dir: [1, 0], steps: [2, 3] });
    label(lams[2], 'metal layer', 'Metal (heavy)', { at: [1.3, 0, 0], dir: [1, -.2], steps: [2, 3] });
    label(lams[3], 'Pt protective layer', 'FIB deposition', { at: [1.3, 0, 0], dir: [1, -.4], steps: [2] });
    label(lam, 'TEM lamella', 'Lamella', { at: [.3, .04, -.3], sub: 'thickness ~50–100 nm, FIB lift-out', dir: [-.3, -1], steps: [2] });
    label(post, 'Cu grid post', 'Lift-out grid post', { at: [-.25, .16, .4], sub: 'half-moon grid ~3 mm', dir: [-1, -.3], steps: [2] });
    label(zHA, 'high-angle scattered electrons', 'HAADF signal', { at: [1.3, -.9, 0], dir: [1, .3], steps: [3] });
    label(zBF, 'transmitted electrons', 'to BF · EELS', { at: [.2, -1.4, 0], dir: [1, .6], steps: [3, 4] });
    label(pan.scr, 'result screen', '', { at: [1.3, .6, 0], dir: [1, -.2], steps: [1, 3, 4] });

    const steps = [
      { name: 'Electron acceleration', dur: 6, text: 'Electrons from the field-emission gun are accelerated to 200–300 kV in a ceramic accelerator tube. The wavelength of 200 kV electrons is about 2.5 pm, much shorter than atomic spacings (the real resolution limit is lens aberration).' },
      { name: 'TEM mode', dur: 7, text: 'The condenser lenses make a parallel beam that passes through the thin specimen; the objective lens -> intermediate and projector lenses magnify the image onto the fluorescent screen (camera). Crystal planes appear as lattice fringes (phase contrast).' },
      { name: 'Specimen: TEM lamella', dur: 7, view: { pos: [3.6, 9.4, 8.6], target: [2.5, 3.6, 0] }, text: 'The specimen must be tens of nm thin so electrons scatter only once or twice. For semiconductors, the defect spot is cut by FIB into a ~50–100 nm lamella and attached to a Cu grid post (destructive analysis).' },
      { name: 'STEM-HAADF', dur: 9, view: { pos: [1.4, 6.0, 17], target: [.6, 4.6, 0] }, text: 'STEM focuses the beam to an atom-sized probe and scans. Receiving the electrons scattered to high angles with the annular detector (HAADF) gives a Z-contrast image in which heavier elements are brighter (I ∝ Zⁿ, n ≈ 1.7–2).' },
      { name: 'EELS spectroscopy', dur: 8, text: 'Passing transmitted electrons through a magnetic prism bends them by different amounts according to the energy they lost, spreading a spectrum. The core-loss edge positions (O K ~532 eV etc.) give the element and bonding state, and the zero-loss contrast gives thickness.' },
    ];

    const pv = V();
    return {
      steps,
      update({ step, k, e, time }) {
        const on = e < .04;
        bGun.visible = on; bCond.visible = on && step >= 1;
        bTEM.visible = on && (step === 1 || step === 2);
        bSTEMin.visible = bBF.visible = on && step >= 3; bHA.visible = on && step === 3;
        bm.opacity = .3 + .07 * Math.sin(time * 5);
        fscr.visible = step !== 4; scrM.emissiveIntensity = step === 1 || step === 2 ? .9 : .2;
        // EELS sector
        fan.forEach((f, i) => { f.visible = on && step === 4; if (f.visible) f.userData.set(V(.38, .12, 0), V(1.15, .02 + i * .05, 0)); });
        // probe scan (STEM): the beam tip moves over the specimen
        const sx = step === 3 ? Math.sin(time * 3) * .06 : 0;
        bSTEMin.position.x = sx * .4;
        // zoom
        zBeamT.visible = step <= 2; zBeamS.visible = zBF.visible = step >= 3; zHA.visible = zRing.visible = step === 3;
        zBF.visible = step >= 3; zBFd.visible = step === 3;
        const zx = step === 3 ? -.8 + 1.6 * ((k * 6) % 1) : 0; zBeamS.position.x = zBF.position.x = zHA.position.x = zx;
        el.visible = step === 3;
        if (el.visible) {
          for (let i = 0; i < 30; i++) {
            const u = (time * .7 + rnd(i)) % 1, hi = i % 3 === 0, an = rnd(i + 9) * 6.28, sp = hi ? 1.65 : rnd(i + 4) * .45;
            pv.set(zx + (u < .5 ? 0 : Math.cos(an) * sp * (u - .5) * 2), u < .5 ? 2.6 - u * 5.2 : -(u - .5) * 4.6, u < .5 ? 0 : Math.sin(an) * sp * (u - .5) * 2);
            if (u < .5) { pv.x += Math.cos(an) * .5 * (1 - u * 2); pv.z += Math.sin(an) * .5 * (1 - u * 2); }
            el.userData.put(i, pv, 1);
          }
          el.instanceMatrix.needsUpdate = true;
        }
        // screen content
        const want = step === 4 ? 'eels' : step === 3 ? 'ha' : step >= 1 ? 'tem' : 'off';
        if (want === 'ha') {
          const rows = Math.floor(PH * Math.min(1, k * 1.15));
          if (mode !== 'ha' || rows !== lastRow) { P.fillStyle = '#05070a'; P.fillRect(0, 0, PW, PH); if (rows) P.drawImage(haImg, 0, 0, PW, rows, 0, 0, PW, rows); if (rows < PH) { P.fillStyle = '#ffd27a'; P.fillRect(0, rows, PW, 2); } pan.tex.needsUpdate = true; lastRow = rows; }
        } else if (want !== mode) { if (want === 'eels') eelsPlot(); else if (want === 'tem') temImg(); else { P.fillStyle = '#0b0e12'; P.fillRect(0, 0, PW, PH); pan.tex.needsUpdate = true; } }
        mode = want;
      },
    };
  },
};
