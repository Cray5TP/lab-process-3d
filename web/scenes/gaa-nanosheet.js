// FinFET (3-sided gate) vs GAA nanosheet (4-sided gate) + GAA process: Si/SiGe stack epi -> fin patterning -> dummy gate · spacer · S/D epi
// -> selective SiGe etch (releasing the sheets) -> ALD HfO₂ + metal gate. Current flows along z (rear source -> drain on the section side); the section plane z=0 is the middle of the gate.
import { THREE, M } from '../core.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, t) => a + (b - a) * t;
const SI = '#8a93a0', SIGE = '#d9a441', HFO = '#3fc1a8', MET = '#7d8796', SIN = '#c9ced8', OX = '#d6e4ee', POLY = '#a5683e', EPI = '#5a6fbf';

function glow(ctx, mesh, color, pad = .07) {
  mesh.geometry.computeBoundingBox(); const s = new THREE.Vector3(); mesh.geometry.boundingBox.getSize(s);
  const m = new THREE.Mesh(mesh.geometry, ctx.cutMat(new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false })));
  m.scale.set((s.x + 2 * pad) / s.x, (s.y + 2 * pad) / s.y, (s.z + 2 * pad) / s.z); m.userData.noShadow = true; m.visible = false; mesh.add(m);
  return (v) => { m.visible = v > .01; m.material.opacity = v; };
}
// adjust transparency together with the section cap (capped is attached as the first child)
// only the body is translucent (the section cap stays opaque so the wrapped shape of the cut face is clear)
function setOp(mesh, v) { mesh.material.opacity = v; mesh.material.depthWrite = v > .95; }

export default {
  title: 'FinFET -> GAA nanosheet — until the gate wraps all four sides of the channel',
  spec: 'Substrate: Si wafer (p-type, (100)) · section cut through the middle of the gate perpendicular to the channel (front drain side omitted) · dimensions are representative values, film thickness exaggerated',
  view: { pos: [1.5, 10.5, 19.5], target: [-4.3, 2.6, -1.4] },
  aspect: 1.7, shadowBox: 11, clipZ: 0, clipSweep: 4, groundY: -1.21, exposure: .95,
  build(ctx) {
    const { add, label } = ctx;
    const tr = (c, o = {}) => M.film(c, { transparent: true, opacity: 1, ...o });
    const siM = M.siBulk({ color: '#6c747f' }), oxM = M.film(OX, { roughness: .35 });
    const Z0 = -3.8, ZS = -1.4, ZG = -.9; // source end · spacer start · gate start. The body is kept symmetric up to z>0 and the section plane cuts it (speckle appears if the plane and a face overlap)
    const seg = (w, h, z0, z1, mat, x, y, o) => { const b = ctx.box(w, h, z1 - z0, mat, o); b.position.set(x, y, (z0 + z1) / 2); return b; };

    // ===== shared: substrate + STI =====
    const base = (cx, finW) => {
      const g = add(new THREE.Group()); g.position.x = cx;
      g.add(seg(6.2, 1.2, -4.2, 1.6, siM, 0, -.6));
      const subFin = seg(finW, .6, -4.2, 1.6, siM, 0, .3); g.add(subFin);
      const sti = [-1, 1].map((s) => { const m = seg((6.2 - finW) / 2, .55, -4.2, 1.6, oxM, s * (finW / 2 + (6.2 - finW) / 4), .275); g.add(m); return m; });
      return { g, subFin, sti };
    };

    // ===== FinFET (left) =====
    const F = base(-4.4, .8);
    const fin = seg(.8, 4.5, Z0, -ZS, tr(SI, { roughness: .4, metalness: .3 }), 0, .6 + 2.25, { front: 2 }); F.g.add(fin);
    const fHf = seg(1.1, 4.65, ZG, -ZG, tr(HFO), 0, .55 + 2.325, { front: 1 }); F.g.add(fHf);
    const fGate = seg(4.6, 5.6, ZG, -ZG, tr(MET, { metalness: .8, roughness: .3 }), 0, .55 + 2.8); F.g.add(fGate);
    const fSp = seg(4.6, 5.6, ZS, ZG, tr(SIN), 0, .55 + 2.8); F.g.add(fSp);
    const fEpi = seg(2.0, 4.9, Z0, ZS, tr(EPI, { roughness: .5 }), 0, .55 + 2.45); F.g.add(fEpi);
    const fHfG = glow(ctx, fHf, '#20e0b8');

    // ===== GAA (right) =====
    const G = base(4.4, 3.0);
    const SW = 3.0, ST = .5, GAP = 1.0, Y0 = .6; // sheet width 30 nm · thickness 5 nm · spacing 10 nm (1 = 10 nm)
    const ys = [0, 1, 2].map((i) => Y0 + GAP + i * (ST + GAP) + ST / 2); // Si sheet centre
    const yg = [0, 1, 2].map((i) => Y0 + i * (ST + GAP) + GAP / 2); // SiGe centre
    const sheets = ys.map((y) => { const s = seg(SW, ST, ZS, -ZS, tr(SI, { roughness: .35, metalness: .35 }), 0, y, { front: 3 }); G.g.add(s); return s; });
    const sheetsSrc = ys.map((y) => { const s = seg(SW, ST, Z0, ZS, M.film(SI, { roughness: .35, metalness: .35 }), 0, y); G.g.add(s); return s; });
    const sgGate = yg.map((y) => { const s = seg(SW, GAP, ZG, -ZG, M.film(SIGE, { roughness: .4 }), 0, y, { front: 3 }); G.g.add(s); return s; });
    const sgSp = yg.map((y) => { const s = seg(SW, GAP, ZS, ZG, M.film(SIGE, { roughness: .4 }), 0, y); G.g.add(s); return s; });
    const sgSrc = yg.map((y) => { const s = seg(SW, GAP, Z0, ZS, M.film(SIGE, { roughness: .4 }), 0, y); G.g.add(s); return s; });
    const shells = ys.map((y) => { const s = seg(SW + .3, ST + .3, ZG, -ZG, tr(HFO), 0, y, { front: 2 }); G.g.add(s); return s; });
    const subHf = seg(SW + .3, .15, ZG, -ZG, tr(HFO), 0, Y0 + .075, { front: 2 }); G.g.add(subHf);
    const voids = yg.map((y) => { const s = ctx.box(SW, GAP - .04, -ZG, new THREE.MeshBasicMaterial({ color: '#29b6f6', transparent: true, opacity: 0, depthWrite: false }), { cut: false }); s.position.set(0, y, ZG / 2 - .03); s.userData.noShadow = true; G.g.add(s); return s; });
    const gTop = Y0 + 3 * (ST + GAP) + .6, gH = gTop - .55;
    const gGate = seg(4.6, gH, ZG, -ZG, tr(MET, { metalness: .8, roughness: .3 }), 0, .55 + gH / 2); G.g.add(gGate);
    const dummy = seg(4.6, gH + .4, ZG, -ZG, tr(POLY, { roughness: .6 }), 0, .55 + (gH + .4) / 2); G.g.add(dummy);
    const gSp = seg(4.6, gH, ZS, ZG, tr(SIN), 0, .55 + gH / 2); G.g.add(gSp);
    const gEpi = seg(4.0, gTop - 1.0, Z0, ZS, tr(EPI, { roughness: .5 }), 0, .55 + (gTop - 1.0) / 2); G.g.add(gEpi);
    const hm = seg(SW, .35, Z0, -ZS, M.film('#e9edf2'), 0, Y0 + 3 * (ST + GAP) + .175); G.g.add(hm);
    const blank = [...yg.map((y, i) => [y, GAP, i * 2]), ...ys.map((y, i) => [y, ST, i * 2 + 1])]; // stacking order (from the bottom)
    const shellG = shells.map((s) => glow(ctx, s, '#20e0b8', .06)), sheetG = sheets.map((s) => glow(ctx, s, '#ffd54a', .06));
    const dummyG = glow(ctx, dummy, '#ff9d3a', .08), stackG = glow(ctx, hm, '#ffd54a', .08);

    // dimensions (section front) — sheet thickness · spacing · width
    const dimM = new THREE.MeshBasicMaterial({ color: '#1d2733' });
    const dims = new THREE.Group(); G.g.add(dims); dims.position.set(SW / 2 + .55, 0, .03);
    const bar = (x, y, w, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), dimM); m.position.set(x, y, 0); m.userData.noShadow = true; dims.add(m); return m; };
    const s2 = ys[2], gTopY = ys[1] + ST / 2;
    const dT = bar(.25, s2, .03, ST); bar(.1, s2 - ST / 2, .55, .025); bar(.1, s2 + ST / 2, .55, .025);
    const dG = bar(.55, (gTopY + s2 - ST / 2) / 2, .03, GAP); bar(.3, gTopY, .9, .025);
    const dW = bar(-SW / 2 - .55, gTop + .35, SW, .03); bar(-SW - .55, gTop + .35, .025, .3); bar(-.55, gTop + .35, .025, .3);

    // electrons (current) — rear source -> front (section side) drain
    const eM = new THREE.MeshBasicMaterial({ color: '#2fa8ff' }), eG = new THREE.SphereGeometry(.11, 12, 8);
    const mkE = (g, n, path) => [...Array(n)].map((_, i) => { const m = new THREE.Mesh(eG, eM); m.userData.noShadow = true; m.visible = false; g.add(m); return { m, r: rnd(i * 3 + n), p: path(i) }; });
    // FinFET: near the fin top and both sides (the 3 faces the gate touches)
    const eF = mkE(F.g, 30, (i) => { const f = i % 3; return f === 0 ? [(rnd(i) - .5) * .5, .6 + 4.3, 0] : [(f === 1 ? -1 : 1) * .3, .6 + .7 + rnd(i + 9) * 3.4, 0]; });
    // GAA: near all four faces of each sheet
    const eGa = mkE(G.g, 48, (i) => { const s = ys[i % 3], f = (i / 3 | 0) % 4, u = rnd(i + 5) - .5; return f < 2 ? [u * (SW - .3), s + (f ? 1 : -1) * .17, 0] : [(f === 2 ? -1 : 1) * (SW / 2 - .12), s + u * .3, 0]; });
    // etchant · ALD source particles
    const pk = [...Array(36)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#3ddc84' })); m.userData.noShadow = true; m.visible = false; G.g.add(m); return { m, r: rnd(i + 70), r2: rnd(i + 170), r3: rnd(i + 270) }; });

    // ===== labels =====
    label(fin, 'Si fin', 'FinFET channel', { at: [0, 2.0, -1.4], dir: [-1, -.4], steps: [0] });
    label(fHf, 'gate on only 3 sides', 'HfO₂ + metal', { at: [.55, 1.4, .45], sub: 'top and both sides (⊓ shape)', dir: [1, -.6], steps: [0, 1] });
    label(F.subFin, 'bottom is attached to the substrate', 'gate cannot reach', { at: [0, 0, .8], sub: 'current leaking here is the scaling limit', dir: [-.4, 1], steps: [0] });
    label(fGate, 'Metal gate', 'Metal gate', { at: [-2.1, 2.2, 0], dir: [-1, .1], steps: [0] });
    label(fEpi, 'Source (epi)', 'Source', { at: [-1, 1.2, -.8], dir: [-1, -.2], steps: [0] });
    label(F.sti[0], 'Isolation oxide', 'STI', { at: [-.6, .1, 0], dir: [-.6, 1], steps: [0] });
    label(sheets[2], 'Si nanosheets ×3', 'Channel', { at: [-1.1, 0, 0], sub: 'current is split among three sheets', dir: [-1, -.8], steps: [1] });
    label(shells[0], 'gate on all 4 sides', 'HfO₂ + metal (GAA)', { at: [1.6, -.2, 0], sub: 'wraps under, over and both sides of the sheet', dir: [1, .7], steps: [1] });
    label(dT, 'sheet thickness ~5 nm', 'representative value', { dir: [1, -.4], dist: 40, steps: [1, 4] });
    label(dG, 'sheet spacing ~10 nm', 'representative value', { dir: [1, .3], dist: 40, steps: [1, 4] });
    label(dW, 'sheet width tens of nm', 'representative value · width adjustable', { dir: [-.3, -1], steps: [1] });

    label(sgSrc[0], 'SiGe sacrificial layer', 'Sacrificial', { at: [-1.5, 0, 0], sub: 'dissolved later to leave a gap', dir: [-1, .2], steps: [2] });
    label(sheetsSrc[1], 'Si layer', 'layer that becomes the channel', { at: [-1.5, 0, 0], dir: [-1, -.3], steps: [2] });
    label(hm, 'Hard mask', 'SiN', { at: [0, .18, -1.2], dir: [.3, -1], steps: [2] });
    label(G.sti[1], 'Isolation oxide', 'STI', { at: [0, .2, -1], dir: [1, .5], steps: [2] });
    label(G.subFin, 'Si substrate', 'p-type (100)', { at: [1.6, -.6, -1], dir: [1, .7], steps: [2] });

    label(dummy, 'Dummy gate', 'Poly-Si', { at: [-2.3, 1.5, 0], sub: 'fake gate that just holds the place', dir: [-1, -.3], steps: [3] });
    label(gSp, 'Spacer', 'SiN', { at: [2.3, 2, 0], dir: [1, -.3], steps: [3] });
    label(sgSp[1], 'Inner spacer', 'Inner spacer', { at: [1.5, 0, 0], sub: 'etch back the SiGe ends and fill with insulator', dir: [1, .4], steps: [3] });
    label(gEpi, 'Source epi', 'n-type: Si:P', { at: [2, .6, -.4], dir: [1, .2], steps: [3] });

    label(voids[2], 'empty space', '≈ 10 nm gap', { at: [1.3, 0, .45], sub: 'dissolves only the SiGe', dir: [1, -.3], steps: [4] });
    label(sheets[0], 'suspended Si sheets', 'Released sheet', { at: [-1.4, 0, 0], sub: 'only the two ends attach to source and drain', dir: [-1, .3], steps: [4] });
    label(pk[3].m, 'etchant (vapour)', 'selective SiGe etch', { dir: [-1, -.6], steps: [4] });

    label(shells[1], 'ALD HfO₂', 'high-k film, uniform even inside the gap', { at: [-1.65, 0, 0], dir: [-1, -.2], steps: [5] });
    label(gGate, 'Metal gate', 'TiN etc. + W', { at: [2.3, 2.6, 0], sub: 'fills even the gaps between sheets', dir: [1, -.4], steps: [5] });
    label(eGa[0].m, 'Current path', 'source -> drain', { dir: [1, .5], steps: [5] });

    const steps = [
      { name: 'FinFET — 3-sided gate', dur: 7, text: 'The gate wraps a standing Si fin on only three faces: top and both sides. The bottom is attached to the substrate, so some places remain where the gate\'s control reaches less.' },
      { name: 'GAA — 4-sided gate', dur: 8, text: 'Several thin Si sheets are suspended and the gate wraps all four faces. Turn-off becomes solid, and you can also choose the current by changing the sheet width.', view: { pos: [9, 12.5, 24], target: [.4, 2.6, -1.6] } },
      { name: 'Si/SiGe stack epi -> fin patterning', dur: 9, text: 'SiGe and Si are grown alternately by epitaxy on the Si substrate. After masking with a hard mask, etching cuts them into a narrow fin shape.', view: { pos: [14, 10.5, 9.5], target: [4.4, 2.6, -1.6] } },
      { name: 'Dummy gate · spacer · S/D epi', dur: 9, text: 'A placeholder poly-Si dummy gate and SiN spacers are erected. After digging out both ends of the fin, the SiGe ends are filled with insulator and the source and drain are regrown by epitaxy.', view: { pos: [14.5, 10, 8], target: [4.4, 2.8, -1.8] } },
      { name: 'Selective SiGe etch — releasing the sheets', dur: 9, text: 'The dummy gate is removed and only SiGe is dissolved, leaving Si. A gap of about 10 nm opens between the Si sheets and the sheets float in the air.', view: { pos: [9.5, 9, 14.5], target: [4.4, 2.9, -1] } },
      { name: 'ALD HfO₂ + metal gate', dur: 10, text: 'ALD coats HfO₂ one layer at a time evenly on all four faces of the sheets, and metal fills even the gaps to complete the gate. Now the current splits across three sheets.', view: { pos: [13.5, 10.5, 9.5], target: [4.4, 2.9, -1.4] } },
    ];

    // many thin films cause shadow speckle (acne), so shadows are turned off for the device parts
    for (const g of [F.g, G.g]) g.traverse((m) => { m.userData.noShadow = true; });
    return {
      steps,
      update({ step, k, time }) {
        const q = step <= 1 ? 99 : step + k, P = (a, b) => sm(a, b, q), pulse = .5 + .4 * Math.sin(time * 4.5);
        F.g.visible = step <= 1; dims.visible = step === 1 || step === 4;
        // 2: stack the Si/SiGe layers -> patterning
        blank.forEach(([y, h, i]) => {
          const f = P(2.03 + i * .065, 2.09 + i * .065), wide = 1 + .9 * (1 - P(2.55, 2.85));
          const parts = h === ST ? [sheets[i >> 1], sheetsSrc[i >> 1]] : [sgGate[i >> 1], sgSp[i >> 1], sgSrc[i >> 1]];
          parts.forEach((m) => { m.visible = f > .01; m.scale.y = Math.max(.01, f); m.position.y = y - h / 2 + h * f / 2; m.scale.x = wide; });
        });
        G.subFin.scale.x = 1 + 1.07 * (1 - P(2.55, 2.85));
        G.sti.forEach((m) => { const f = P(2.82, 2.97); m.visible = f > .01; m.scale.y = Math.max(.01, f); m.position.y = .275 * f; });
        hm.visible = q > 2.48 && q < 3.05; hm.scale.x = 1 + .9 * (1 - P(2.55, 2.85)); stackG(step === 2 ? P(2.55, 2.7) * (1 - P(2.9, 3)) * pulse : 0);
        // 3: dummy gate · spacer · S/D recess -> inner spacer -> epi
        const dIn = P(3.0, 3.25), dOut = P(4.02, 4.3);
        dummy.visible = dIn > .01 && dOut < .99; dummy.position.y = .55 + (gH + .4) / 2 + (1 - dIn) * 4 + dOut * 5;
        dummyG(step === 3 ? (1 - P(3.3, 3.45)) * pulse : step === 4 ? (1 - dOut) * pulse : 0);
        const sp = P(3.25, 3.42); gSp.visible = sp > .01; gSp.scale.y = Math.max(.01, sp); gSp.position.y = .55 + gH * sp / 2;
        const rec = P(3.45, 3.6);
        [...sgSrc, ...sheetsSrc].forEach((m) => { if (rec > 0) { m.scale.y = Math.max(.01, 1 - rec); m.visible = rec < .99; } });
        const inner = P(3.58, 3.72); sgSp.forEach((m) => m.material.color.set(inner > .5 ? SIN : SIGE));
        const ep = P(3.7, 3.98); gEpi.visible = ep > .01; gEpi.scale.y = Math.max(.01, ep); gEpi.position.y = .55 + (gTop - 1.0) * ep / 2;
        // 4: selective SiGe etch
        const et = P(4.3, 4.85);
        if (et > 0) sgGate.forEach((m) => { m.scale.x = Math.max(.01, 1 - et); m.visible = et < .99; });
        voids.forEach((v) => { v.scale.x = Math.max(.01, et); v.visible = step === 4 && et > .02; v.material.opacity = .12 + .14 * pulse; });
        sheetG.forEach((g) => g(step === 4 ? P(4.6, 4.8) * pulse : 0));
        // 5: ALD HfO₂ -> metal gate
        const hf = P(5.03, 5.33), mf = P(5.35, 5.62);
        shells.forEach((s) => { s.visible = hf > .01; s.scale.set(lerp(SW / (SW + .3), 1, hf), lerp(ST / (ST + .3), 1, hf), 1); });
        subHf.visible = hf > .01; subHf.scale.y = Math.max(.05, hf); subHf.position.y = Y0 + .075 * hf;
        gGate.visible = mf > .01; gGate.scale.y = Math.max(.01, mf); gGate.position.y = .55 + gH * mf / 2;
        shellG.forEach((g) => g(step === 1 ? pulse : step === 5 ? (P(5.05, 5.2) - P(5.4, 5.55)) * pulse : 0));
        fHfG(step === 0 ? pulse : 0);
        // gate and channel made translucent so the current is visible
        const see = step === 0 || step === 1 ? 1 : step === 5 ? P(5.65, 5.75) : 0;
        setOp(fGate, 1 - .7 * see); setOp(fHf, 1 - .55 * see); setOp(fin, 1 - .45 * see);
        const xr = step === 3 ? P(3.4, 3.5) : 0; setOp(dummy, 1 - .65 * xr); setOp(gSp, 1 - .7 * Math.max(xr, see)); setOp(gEpi, 1 - .65 * see); setOp(fSp, 1 - .7 * see); setOp(fEpi, 1 - .65 * see);
        setOp(gGate, 1 - .72 * see); shells.forEach((s) => setOp(s, 1 - .55 * see)); sheets.forEach((s) => setOp(s, 1 - .45 * see));
        const flow = (E) => { const u = (time * .32 + E.r) % 1; E.m.visible = see > .5; E.m.position.set(E.p[0], E.p[1], lerp(-2.6, -.05, u)); };
        eF.forEach(flow); eGa.forEach(flow);
        // particles: step 4 etchant (green), step 5 ALD source (purple)
        const showP = (step === 4 && k > .3 && k < .9) || (step === 5 && k < .35);
        pk.forEach((p, i) => {
          p.m.visible = showP; if (!showP) return;
          p.m.material.color.set(step === 4 ? '#3ddc84' : '#b26bff');
          const u = (time * .5 + p.r) % 1, side = i % 2 ? 1 : -1;
          p.m.position.set(side * lerp(SW / 2 + 1.6, SW / 2 - .3 - p.r2 * 1.2, u), (step === 4 ? yg[i % 3] : ys[i % 3] + (p.r3 > .5 ? .35 : -.35)) + (p.r3 - .5) * .3, -.1 - p.r3 * .7);
        });
      },
    };
  },
};
