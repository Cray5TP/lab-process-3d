// XRD: θ-θ goniometer (X-ray tube cross-section · slits · detector) + Bragg path-difference zoom + diffraction pattern, GIXRD
// The named export diffractometer() is shared by xrr.js.
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, rod, ring, screen, insetFrame, swarm } from './sem.js';

const D2R = Math.PI / 180;

// goniometer: specimen at centre O, left arm = X-ray tube, right arm = detector. The arm's local x points outward.
export function diffractometer(ctx, o = {}) {
  const R = o.R ?? 2.6, G = new THREE.Group(), O = V(0, o.cy ?? 2.4, 0);
  // pedestal + angle-scale disc
  const base = ctx.box(6.6, .35, 2.6, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .05 }); base.position.y = .18; G.add(base);
  const ped = ctx.box(1.2, O.y - 1.0, 1.0, M.steelDark(), { cut: false, r: .04 }); ped.position.set(0, (O.y - .65) / 2 + .35, -.9); G.add(ped);
  const disc = ctx.cyl(1.0, .4, M.steel({ color: '#cfd4da' }), { cut: false }); disc.rotation.x = Math.PI / 2; disc.position.set(0, O.y, -.75); G.add(disc);
  const scale = new THREE.Mesh(new THREE.TorusGeometry(R * .62, .02, 6, 120, Math.PI), M.steel({ color: '#8a9099' })); scale.position.set(0, O.y, -.52); G.add(scale);
  const ticks = new THREE.Group(); ticks.position.copy(scale.position); G.add(ticks);
  for (let a = 0; a <= 180; a += 5) { const t = ctx.box(a % 30 ? .05 : .12, .012, .01, M.plastic('#3a3f47'), { cut: false }); const r = R * .62 + (a % 30 ? .03 : .06); t.position.set(Math.cos(a * D2R) * r, Math.sin(a * D2R) * r, 0); t.rotation.z = a * D2R; ticks.add(t); }
  // sample stage
  const stage = ctx.cyl(.42, .25, M.steel(), { cut: false }); stage.position.set(0, O.y - .2, -.05); G.add(stage);
  const sample = new THREE.Group(); sample.position.copy(O); G.add(sample);
  const arm = (side) => { // side -1: left arm (X-ray tube), +1: right arm (detector)
    const pv = new THREE.Group(); pv.position.copy(O); G.add(pv);
    const a = new THREE.Group(); pv.add(a);
    const bar = ctx.box(R + .2, .14, .14, M.steelDark(), { cut: false, r: .03 }); bar.position.set((R + .2) / 2 + .3, -.32, -.5); a.add(bar);
    const hub = ctx.cyl(.22, .16, M.steel(), { cut: false }); hub.rotation.x = Math.PI / 2; hub.position.set(0, 0, -.52); a.add(hub);
    return { pv, a };
  };
  const T = arm(-1), Dt = arm(1);
  // X-ray tube (cross-section): vertical cylinder, filament on top -> Cu anode below, Be window on the side
  const tube = new THREE.Group(); tube.position.set(R, 0, 0); T.a.add(tube);
  tube.add(ctx.lathe([[.27, -.62], [.34, -.62], [.34, .62], [.27, .62], [.27, -.62]], M.steelDark({ color: '#4d535b' }), { capMat: M.section({ color: '#6c727a' }) }));
  tube.add(ctx.lathe([[.0, .62], [.34, .62], [.34, .7], [.0, .7], [.0, .62]], M.steelDark({ color: '#4d535b' }), { capMat: M.section({ color: '#6c727a' }) }));
  const ins = ctx.lathe([[.05, .2], [.18, .2], [.18, .6], [.05, .6], [.05, .2]], M.ceramic(), { capMat: M.ceramic() }); tube.add(ins);
  const fil = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 8, 20), new THREE.MeshBasicMaterial({ color: '#ffb35a', toneMapped: false })); fil.rotation.x = Math.PI / 2; fil.position.y = .16; fil.userData.noShadow = true; tube.add(fil);
  const anode = ctx.lathe([[.0, -.58], [.16, -.58], [.16, -.12], [.0, -.12], [.0, -.58]], M.cu(), { capMat: M.cu({ roughness: .4 }) }); tube.add(anode);
  const be = ctx.cyl(.08, .02, M.film('#d9dde3', { transmission: .5, roughness: .2 }), { cut: false }); be.rotation.z = Math.PI / 2; be.position.set(.34, -.12, 0); tube.add(be);
  const water = ctx.tube([[.05, -.62, -.1], [.05, -1.0, -.1], [-.5, -1.0, -.1]], .04, M.plastic('#2f6fb3')); tube.add(water);
  const water2 = ctx.tube([[-.05, -.62, -.1], [-.05, -.9, -.1], [-.5, -.9, -.1]], .04, M.plastic('#c0392b')); tube.add(water2);
  const eBeam = rod(.03, .03, beamMat('#8fd3ff', .6)); eBeam.userData.set(V(0, .14, 0), V(0, -.11, 0)); tube.add(eBeam);
  // slits (tube side): 2 divergence-slit blades + Soller slit (bundle of thin plates)
  const slit = (x, gap, h = .5) => { const g = new THREE.Group(); g.position.x = x; for (const s of [-1, 1]) { const b = ctx.box(.04, h, .4, M.steel({ color: '#a9aeb5' }), { cut: false }); b.position.y = s * (gap + h / 2); g.add(b); } return g; };
  const ds = slit(1.55, .03); T.a.add(ds);
  const sol = new THREE.Group(); sol.position.x = 1.9; T.a.add(sol);
  for (let i = 0; i < 9; i++) { const p = ctx.box(.34, .006, .5, M.steel({ color: '#c4c8ce' }), { cut: false }); p.position.y = -.12 + i * .03; sol.add(p); }
  const solF = ctx.box(.36, .32, .04, M.steelDark(), { cut: false }); solF.position.z = -.27; sol.add(solF);
  // detector side: receiving slit -> Ni Kβ filter -> detector
  const rs = slit(1.55, .02); Dt.a.add(rs);
  const nif = ctx.box(.02, .3, .3, M.steel({ color: '#d7d9db', roughness: .15 }), { cut: false }); nif.position.x = 1.85; Dt.a.add(nif);
  const det = ctx.box(.6, .55, .55, M.plastic('#2f3a48', { metalness: .3 }), { cut: false, r: .05 }); det.position.x = R + .05; Dt.a.add(det);
  const win = ctx.box(.02, .22, .4, M.plastic('#111', { roughness: .2 }), { cut: false }); win.position.x = R - .26; Dt.a.add(win);
  const detCab = ctx.tube([[R + .35, 0, 0], [R + .7, 0, 0], [R + .9, -.5, 0]], .03, M.plastic('#1b1d21')); Dt.a.add(detCab);
  // beam
  const xin = rod(.05, .02, beamMat('#c99bff', .5)), xout = rod(.02, .05, beamMat('#c99bff', .5)); G.add(xin, xout);
  const wA = V(), wB = V();
  const set = (thT, thD) => { // angle (radians): the tube and detector arm angles measured from horizontal
    T.a.rotation.z = Math.PI - thT; Dt.a.rotation.z = thD;
    // the tube arm is flipped, so the tube is set upright
    tube.rotation.z = -(Math.PI - thT); ds.rotation.z = sol.rotation.z = 0;
    be.getWorldPosition(wA); G.worldToLocal(wA); win.getWorldPosition(wB); G.worldToLocal(wB);
    xin.userData.set(wA, O); xout.userData.set(O, wB);
  };
  return { G, O, R, T, Dt, tube, fil, anode, be, ds, sol, rs, nif, det, sample, stage, disc, xin, xout, eBeam, set };
}

export default {
  title: 'XRD X-ray diffraction — θ-θ goniometer and the Bragg condition',
  spec: 'Specimen: oxide film on a glass substrate (doped oxide, cubic) · X-ray Cu Kα λ = 1.5406 Å · atomic spacing and wavelength in the zoom are on a different scale',
  view: { pos: [.4, 4.6, 19], target: [.2, 2.5, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const g = diffractometer(ctx); g.G.position.x = -3.2; add(g.G);
    // specimen: glass + oxide film
    const glass = ctx.box(1.3, .1, .9, M.glass(), { cut: false }); glass.position.y = -.05; g.sample.add(glass);
    const oxf = ctx.box(1.3, .025, .9, M.film('#cfc79a', { transparent: true, opacity: .75, roughness: .1 }), { cut: false }); oxf.position.y = .012; g.sample.add(oxf);
    explode(g.T.pv, [-.8, .4, 0]); explode(g.Dt.pv, [.8, .4, 0]); explode(g.sample, [0, .5, .8]);

    // ===== pattern screen =====
    const pan = screen(3.6, 2.0, 420); pan.grp.position.set(3.5, 5.0, -.6); add(pan.grp);
    const P = pan.g, PW = pan.c.width, PH = pan.c.height;
    const peaks = [[21.5, .14, '(211)'], [30.6, 1, '(222)'], [35.5, .3, '(400)'], [51.0, .35, '(440)'], [60.7, .25, '(622)']];
    const I = (t) => .1 * Math.exp(-(((t - 24) / 5.5) ** 2)) + .02 + peaks.reduce((s, [c, h]) => s + h * Math.exp(-(((t - c) / .28) ** 2)), 0);
    const tx = (t) => 34 + (PW - 46) * (t - 15) / 50, ty = (v) => PH - 30 - (PH - 50) * v;
    let lastT = -1;
    const plot = (tNow, gi) => {
      P.fillStyle = '#0b0e12'; P.fillRect(0, 0, PW, PH);
      P.strokeStyle = '#56606c'; P.lineWidth = 1; P.beginPath(); P.moveTo(34, 12); P.lineTo(34, PH - 30); P.lineTo(PW - 12, PH - 30); P.stroke();
      P.fillStyle = '#cfd8e3'; P.font = '13px sans-serif';
      for (const t of [20, 30, 40, 50, 60]) P.fillText(String(t), tx(t) - 7, PH - 14);
      P.fillText('2θ (°) →', PW - 70, PH - 14); P.fillText('Intensity', 2, 22);
      P.strokeStyle = gi ? '#7dff9a' : '#c99bff'; P.lineWidth = 2; P.beginPath();
      for (let t = 15; t <= tNow; t += .1) { const v = gi ? I(t) * .85 + .02 * Math.max(0, 1 - Math.abs(t - 24) / 9) : I(t); t === 15 ? P.moveTo(tx(t), ty(v)) : P.lineTo(tx(t), ty(v)); }
      P.stroke();
      for (const [c, h, n] of peaks) if (tNow >= c) P.fillText(n, tx(c) - 14, ty(h) - 6);
      if (tNow < 65) { P.strokeStyle = '#ffd166'; P.beginPath(); P.moveTo(tx(tNow), 12); P.lineTo(tx(tNow), PH - 30); P.stroke(); }
      P.fillStyle = '#9aa6b4'; P.fillText(gi ? 'GIXRD (fixed incidence <1°)' : 'θ-2θ · oxide calculated positions', 44, 26);
      if (tNow > 30) P.fillText('glass amorphous hump', tx(19), ty(.2));
      pan.tex.needsUpdate = true;
    };

    // ===== zoom: Bragg path difference =====
    const Z = add(new THREE.Group()); Z.position.set(3.5, 1.6, 0);
    insetFrame(ctx, Z, [5.4, 3.4, 1.0], [0, -.1, 0]);
    const d = .62, rows = 3;
    const latt = new THREE.Group(); Z.add(latt);
    const am = M.plastic('#c9a227', { roughness: .3, clearcoat: .6 }), om = M.plastic('#d24a3c', { roughness: .3, clearcoat: .6 });
    for (let r = 0; r < rows; r++) for (let i = -5; i <= 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(r % 2 ? .1 : .13, 18, 12), r % 2 ? om : am); s.position.set(i * .48 + (r % 2) * .24, -r * d, 0); s.userData.noShadow = true; latt.add(s); }
    for (let r = 0; r < rows; r++) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.2, .6), new THREE.MeshBasicMaterial({ color: '#8fa8c8', transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false })); pl.rotation.x = -Math.PI / 2; pl.position.y = -r * d; latt.add(pl); }
    const NW = 140, lam = 2 * d * Math.sin(30 * D2R);
    const waveLine = (col) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(NW)].map(() => V())), new THREE.LineBasicMaterial({ color: col, toneMapped: false })); Z.add(l); return l; };
    const w1i = waveLine('#c99bff'), w1o = waveLine('#c99bff'), w2i = waveLine('#c99bff'), w2o = waveLine('#c99bff');
    const pd1 = rod(.03, .03, new THREE.MeshBasicMaterial({ color: '#ffd166', toneMapped: false })), pd2 = rod(.03, .03, new THREE.MeshBasicMaterial({ color: '#ffd166', toneMapped: false })); Z.add(pd1, pd2);
    const pdAt = new THREE.Object3D(); Z.add(pdAt);
    const rays = [0, 1, 2, 3].map(() => { const r = rod(.018, .018, beamMat('#9b6bff', .55, false)); Z.add(r); return r; });
    const thArc = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(20)].map(() => V())), new THREE.LineBasicMaterial({ color: '#e2a400' })); Z.add(thArc);
    const thAt = new THREE.Object3D(); Z.add(thAt);
    const dBar = rod(.015, .015, new THREE.MeshBasicMaterial({ color: '#3a3f47' })); Z.add(dBar); dBar.userData.set(V(-2.35, 0, .05), V(-2.35, -d, .05));
    const dAt = new THREE.Object3D(); dAt.position.set(-2.35, -d / 2, 0); Z.add(dAt);
    const setWave = (line, a, dir, L, s0, ph, amp) => {
      const p = line.geometry.attributes.position, n = V(-dir.y, dir.x, 0);
      for (let i = 0; i < NW; i++) { const s = L * i / (NW - 1), w = amp * Math.sin(2 * Math.PI * (s0 + s) / lam - ph); p.setXYZ(i, a.x + dir.x * s + n.x * w, a.y + dir.y * s + n.y * w, .02); }
      p.needsUpdate = true;
    };

    // ===== labels =====
    label(g.tube, 'X-ray tube', 'Cu anode', { at: [.34, .4, 0], sub: 'most of it becomes heat -> cooling water', dir: [-1, -.5], steps: [0, 1] });
    label(g.fil, 'Filament', 'Cathode', { dir: [-1, .2], steps: [0] });
    label(g.anode, 'Cu anode', 'Anode → Cu Kα', { at: [.16, -.35, 0], dir: [-1, .5], steps: [0] });
    label(g.be, 'Be window', 'Be window', { dir: [1, .6], steps: [0] });
    label(g.ds, 'Divergence slit', 'DS', { at: [0, .3, 0], dir: [-.2, -1], steps: [0, 1] });
    label(g.sol, 'Soller slit', 'Soller slit', { at: [0, .15, 0], sub: 'bundle of thin parallel plates', dir: [.3, -1], steps: [0, 1] });
    label(g.disc, 'Goniometer', 'Goniometer θ-θ', { at: [.7, .6, .2], dir: [1, -.8], steps: [1, 3] });
    label(g.rs, 'Receiving slit', 'RS', { at: [0, .3, 0], dir: [.2, -1], steps: [1] });
    label(g.nif, 'Ni Kβ filter', 'Filter', { at: [0, .15, 0], dir: [.6, -1], steps: [1] });
    label(g.det, 'Detector', '1D strip', { at: [.2, .28, 0], dir: [1, -.3], steps: [1, 3] });
    label(oxf, 'Oxide film on glass', 'oxide', { at: [.6, .01, .45], sub: 'glass gives a broad hump at 20–30°', dir: [1, .7], steps: [1, 3] });
    label(pan.scr, 'Diffraction pattern', 'Diffractogram', { at: [1.8, .6, 0], dir: [1, -.3], steps: [1, 3] });
    label(latt, 'atomic plane spacing d', 'd_hkl', { at: [-2.35, -d / 2, 0], dir: [-1, 0], steps: [2] });
    label(thAt, 'θ', 'angle of incidence', { dir: [-1, -.6], steps: [2] });
    label(pdAt, 'path difference = 2d sinθ', '= nλ gives constructive interference', { dir: [1, .7], steps: [2] });

    const steps = [
      { name: 'X-ray generation (Cu Kα)', dur: 6, view: { pos: [-4.6, 4.2, 10], target: [-4.8, 2.6, 0] }, text: 'Electrons from the filament hit the Cu anode, Cu Kα X-rays (λ = 1.5406 Å) are produced and leave through a thin Be window. Most of the energy is heat, so cooling water is essential.' },
      { name: 'θ-2θ scan', dur: 10, text: 'The X-ray tube and detector arms rise together by the same θ (θ-θ). Only planes parallel to the sample surface are seen, which reveals the preferred orientation of a thin film. Peak position -> d -> phase identification, width -> grain size (Scherrer).' },
      { name: 'Bragg condition', dur: 8, view: { pos: [3.6, 2.6, 7.6], target: [3.5, 1.5, 0] }, text: 'X-rays reflected from the lower plane travel 2d sinθ farther than from the upper plane. Only when this path difference is an integer multiple of the wavelength (nλ = 2d sinθ) do the two waves line up and reinforce to make a peak.' },
      { name: 'GIXRD low-angle incidence', dur: 9, text: 'The incidence angle is fixed below 1° and only the detector sweeps 2θ. The X-rays travel a long way through the thin film, so the film signal grows and the substrate (glass) signal shrinks.' },
    ];

    return {
      steps,
      update({ step, k, time, e }) {
        let thT, thD, t2;
        if (step === 0) { thT = thD = 10 * D2R; t2 = 15; }
        else if (step === 1) { t2 = 15 + 50 * k; thT = thD = t2 / 2 * D2R; }
        else if (step === 2) { thT = thD = 15.3 * D2R; t2 = 65; }
        else { t2 = 15 + 50 * k; thT = .5 * D2R; thD = (t2 - .5) * D2R; }
        g.set(thT, thD);
        const on = e < .04;
        g.xin.visible = on && (step > 0 || k > .3);
        g.xout.visible = on && step >= 1;
        g.eBeam.visible = step === 0;
        g.fil.scale.setScalar(1 + .15 * Math.sin(time * 10));
        const tPlot = step === 1 || step === 3 ? t2 : step === 2 ? 65 : 15;
        const key = step * 1000 + Math.round(tPlot * 4);
        if (key !== lastT) { plot(tPlot, step === 3); lastT = key; }
        // zoom: sweep θ from 20° to 40° and compare the phase
        const th = (step === 2 ? 20 + 20 * sm(0, .5, k) - 10 * sm(.5, 1, k) : 30) * D2R;
        const u = V(Math.cos(th), -Math.sin(th), 0), v = V(Math.cos(th), Math.sin(th), 0);
        const P1 = V(0, 0, 0), P2 = V(0, -d, 0), Lin = 2.0, ex = d * Math.sin(th);
        const A = P2.clone().addScaledVector(u, -ex), Cc = P2.clone().addScaledVector(v, ex);
        const ph = time * 6;
        setWave(w1i, P1.clone().addScaledVector(u, -Lin), u, Lin, 0, ph, .07);
        setWave(w1o, P1, v, Lin, Lin, ph, .07);
        setWave(w2i, A.clone().addScaledVector(u, -Lin), u, Lin + ex, 0, ph, .07);
        setWave(w2o, P2, v, Lin + ex, Lin + ex, ph, .07);
        const inPhase = Math.abs(Math.sin(Math.PI * 2 * d * Math.sin(th) / lam)) < .25;
        const col = inPhase ? '#3ddc84' : '#c99bff';
        w1o.material.color.set(col); w2o.material.color.set(col);
        rays[0].userData.set(P1.clone().addScaledVector(u, -Lin), P1); rays[1].userData.set(P1, P1.clone().addScaledVector(v, Lin)); rays[2].userData.set(A.clone().addScaledVector(u, -Lin), P2); rays[3].userData.set(P2, P2.clone().addScaledVector(v, Lin + ex));
        { const p = thArc.geometry.attributes.position; for (let i = 0; i < 20; i++) { const a = Math.PI + th * i / 19; p.setXYZ(i, Math.cos(a) * -.55 * -1 + P1.x - 0, 0, 0); p.setXYZ(i, P1.x + Math.cos(Math.PI - th * i / 19) * .6, P1.y + Math.sin(Math.PI - th * i / 19) * .6, .03); } p.needsUpdate = true; thAt.position.set(-.75, .16, 0); }
        pd1.userData.set(A, P2); pd2.userData.set(P2, Cc); pdAt.position.copy(Cc);
        [w1i, w1o, w2i, w2o, pd1, pd2, thArc, ...rays].forEach((m) => { m.visible = step === 2; });
      },
    };
  },
};
