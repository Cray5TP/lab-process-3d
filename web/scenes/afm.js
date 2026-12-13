// AFM atomic force microscope: head cross-section (laser · mirror · quad photodetector · cantilever) + piezo tube + zoomed tapping tip + height map
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, rod, ring, screen, insetFrame, loupeLines } from './sem.js';

// sample surface height (shared by zoom and map): SiO₂ line pattern + small grains
const hgt = (x, z) => { const u = ((x + 10) % 1.6) / 1.6; const line = sm(.12, .32, u) * (1 - sm(.6, .8, u)); return line * .32 + .05 * Math.sin(x * 9.1 + z * 5.3) * Math.sin(z * 7.7 - x * 2.1) + .03 * Math.sin(z * 3.1); };
const reflect = (d, n) => d.clone().addScaledVector(n, -2 * d.dot(n));
const hitPlane = (o, d, p, n) => o.clone().addScaledVector(d, p.clone().sub(o).dot(n) / d.dot(n));

export default {
  title: 'AFM atomic force microscope — optical lever, tapping mode, height map via feedback',
  spec: 'Specimen: Si wafer piece (coupon ~1 cm) + SiO₂ line pattern · in air, no coating needed · cantilever and tip size and deflection exaggerated',
  view: { pos: [.8, 5.0, 17.5], target: [.3, 2.4, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const A = add(new THREE.Group()); A.position.x = -3.4;

    // ===== vibration isolation · base plate =====
    const tbl = ctx.box(5.2, .35, 3.4, M.plastic('#3a3f47', { roughness: .5 }), { cut: false, r: .05 }); tbl.position.y = -.1; A.add(tbl);
    const feet = []; for (const [x, z] of [[-2.2, -1.3], [2.2, -1.3], [-2.2, 1.3], [2.2, 1.3]]) { const f = ctx.cyl(.22, .3, M.plastic('#15171a', { roughness: .8 }), { cut: false }); f.position.set(x, -.42, z); A.add(f); feet.push(f); }
    const basePl = ctx.box(4.2, .3, 3.0, M.steel({ color: '#c9ced5' }), { r: .04 }); basePl.position.y = .22; A.add(basePl);
    // ===== piezo tube scanner (sample-scanning type) =====
    const tubeG = new THREE.Group(); tubeG.position.y = .37; A.add(tubeG);
    const pzt = ctx.lathe([[.24, 0], [.33, 0], [.33, 1.5], [.24, 1.5], [.24, 0]], M.ceramic({ color: '#d8cfba' }), { capMat: M.ceramic({ color: '#cbbf9f' }) }); tubeG.add(pzt);
    for (let i = 0; i < 3; i++) { const a0 = Math.PI * .75 + i * Math.PI / 2 + .08; const el = new THREE.Mesh(new THREE.CylinderGeometry(.337, .337, 1.3, 24, 1, true, a0, Math.PI / 2 - .16), M.steel({ color: '#d9b45a', metalness: 1, roughness: .25, side: THREE.DoubleSide })); el.position.y = .78; tubeG.add(el); }
    const top = new THREE.Group(); A.add(top);
    const puck = ctx.cyl(.5, .1, M.steel(), { cut: false }); puck.position.y = .05; top.add(puck);
    const coupon = ctx.box(.7, .035, .7, M.si(1.5), { cut: false }); coupon.position.y = .118; coupon.rotation.y = .3; top.add(coupon);
    // ===== frame · z approach motor =====
    const postL = ctx.cyl(.12, 3.6, M.steel(), { cut: false }); postL.position.set(-1.8, 2.1, -1.1); A.add(postL);
    const postR = ctx.cyl(.12, 3.6, M.steel(), { cut: false }); postR.position.set(1.8, 2.1, -1.1); A.add(postR);
    const motor = ctx.cyl(.25, .55, M.plastic('#2a2f37'), { cut: false }); motor.position.set(0, 4.95, -1.1); A.add(motor);
    const screw = ctx.cyl(.05, 1.1, M.steel({ color: '#d0d4da' }), { cut: false }); screw.position.set(0, 4.25, -1.1); A.add(screw);
    // ===== head (hollow box) =====
    const head = new THREE.Group(); A.add(head);
    const hm = M.plastic('#e9ebee', { roughness: .5 });
    const HB = (w, h, d, x, y, z) => { const b = ctx.box(w, h, d, hm.clone()); b.position.set(x, y, z); head.add(b); return b; };
    HB(3.8, .12, 2.4, 0, 4.66, 0); HB(3.8, 1.9, .12, 0, 3.77, -1.14); HB(.12, 1.9, 2.4, -1.84, 3.77, 0); HB(.12, 1.9, 2.4, 1.84, 3.77, 0); HB(3.8, 1.9, .12, 0, 3.77, 1.14);
    const shelf = HB(1.4, .12, 2.4, -1.15, 2.88, 0);
    // cantilever chip holder + dither piezo + chip
    const holder = ctx.box(.9, .22, .8, M.steel({ color: '#bfc5cc' }), { cut: false, r: .03 }); holder.position.set(-1.25, 2.72, 0); head.add(holder);
    const dither = ctx.box(.4, .1, .5, M.ceramic({ color: '#d8cfba' }), { cut: false }); dither.position.set(-1.25, 2.56, 0); head.add(dither);
    const chip = ctx.box(.5, .1, .45, M.si(1.5, { color: '#6f7782' }), { cut: false }); chip.position.set(-1.05, 2.46, 0); chip.rotation.z = -.16; head.add(chip);
    // cantilever (rotates like a hinge at the chip end) + tip
    const cantP = new THREE.Group(); cantP.position.set(-.8, 2.43, 0); head.add(cantP);
    const cantT = new THREE.Group(); cantT.rotation.z = -.16; cantP.add(cantT);
    const LEN = .9;
    const cant = ctx.box(LEN, .025, .16, M.si(1.5, { color: '#8a929c' }), { cut: false }); cant.position.x = LEN / 2; cantT.add(cant);
    const coat = ctx.box(LEN * .98, .003, .15, M.steel({ color: '#e6c87a', roughness: .1 }), { cut: false }); coat.position.set(LEN / 2, .014, 0); cantT.add(coat); // back-side reflective coating
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.045, .17, 4), M.si(1.5, { color: '#9aa1aa' })); tip.rotation.x = Math.PI; tip.position.set(LEN - .05, -.095, 0); cantT.add(tip);
    // laser diode · mirror · quad PSPD
    const ld = ctx.cyl(.12, .5, M.steel({ color: '#30353d' }), { cut: false }); head.add(ld);
    const ldLens = ctx.cyl(.07, .03, M.glass(), { cut: false }); head.add(ldLens);
    const mirror = ctx.box(.45, .03, .4, M.steel({ color: '#f0f2f5', roughness: .02 }), { cut: false }); head.add(mirror);
    const pspd = new THREE.Group(); head.add(pspd);
    const pBody = ctx.box(.6, .6, .1, M.plastic('#22262c'), { cut: false }); pBody.position.z = -.06; pspd.add(pBody);
    const qcol = ['#1d3b5a', '#22476b', '#22476b', '#1d3b5a'];
    for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), M.film(qcol[i], { roughness: .2, metalness: .4 })); q.position.set((i % 2 ? .12 : -.12), (i < 2 ? .12 : -.12), 0); pspd.add(q); }
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.05, 20), new THREE.MeshBasicMaterial({ color: '#ff3b2f', toneMapped: false })); dot.position.z = .004; pspd.add(dot);
    // laser path (computed)
    const lsrc = V(-1.2, 4.35, 0), spot0 = V(-.8 + Math.cos(-.16) * (LEN - .08), 2.43 + Math.sin(-.16) * (LEN - .08) + .016, 0);
    const d0 = spot0.clone().sub(lsrc).normalize();
    ld.position.copy(lsrc).addScaledVector(d0, -.22); ld.quaternion.setFromUnitVectors(V(0, 1, 0), d0.clone().negate()); ldLens.position.copy(lsrc); ldLens.quaternion.copy(ld.quaternion);
    const n0 = V(-Math.sin(-.16), Math.cos(-.16), 0), r0 = reflect(d0, n0);
    const mP = spot0.clone().addScaledVector(r0, 1.5), outD = V(1, .25, 0).normalize(), mN = outD.clone().sub(r0).normalize();
    mirror.position.copy(mP); mirror.quaternion.setFromUnitVectors(V(0, 1, 0), mN);
    const pP = mP.clone().addScaledVector(outD, .75); pspd.position.copy(pP); pspd.quaternion.setFromUnitVectors(V(0, 0, 1), outD.clone().negate());
    const pN = outD.clone().negate(), pX = V(0, 0, 1).applyQuaternion(pspd.quaternion), pUp = V(0, 1, 0).applyQuaternion(pspd.quaternion);
    const lm = beamMat('#ff2a1a', .85, false);
    const L1 = rod(.014, .014, lm), L2 = rod(.014, .014, lm), L3 = rod(.014, .014, lm); head.add(L1, L2, L3);
    // ===== controller (PID) =====
    const ctrl = new THREE.Group(); ctrl.position.set(-1.6, .55, -2.5); A.add(ctrl);
    const cBox = ctx.box(1.7, .7, .9, M.plastic('#2f3540', { metalness: .2 }), { cut: false, r: .05 }); cBox.position.y = .35; ctrl.add(cBox);
    const scr = screen(1.5, .9, 256); scr.grp.position.set(0, 1.25, 0); ctrl.add(scr.grp);
    A.add(ctx.tube([[-1.6, .4, -2.05], [-.9, .4, -1.4], [-.4, .5, -.4], [-.34, .6, 0]], .025, M.plastic('#1b1d21')));
    A.add(ctx.tube([[-1.0, .4, -2.05], [-1.84, 2.0, -1.2], [-1.84, 3.6, -1.2]], .025, M.plastic('#1b1d21')));
    const trace = []; const drawTrace = () => {
      const g = scr.g, W = scr.c.width, H = scr.c.height; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#3a4350'; g.beginPath(); g.moveTo(0, H * .35); g.lineTo(W, H * .35); g.stroke();
      g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.beginPath(); trace.forEach((v, i) => { const x = i / 120 * W, y = H * .82 - v * H * .9; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      g.fillStyle = '#cfd8e3'; g.font = '13px sans-serif'; g.fillText('z piezo voltage = height', 6, 16); scr.tex.needsUpdate = true;
    };

    explode(head, [0, 1.4, 0]); explode(top, [0, .5, 0]); explode(ctrl, [-.5, 0, -.5]);

    // ===== zoom: tip and surface =====
    const Z = add(new THREE.Group()); Z.position.set(2.4, 1.2, 0);
    insetFrame(ctx, Z, [4.0, 3.2, 2.0], [0, .9, 0]);
    const sg = new THREE.PlaneGeometry(4.0, 2.0, 160, 60); sg.rotateX(-Math.PI / 2);
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i))); sg.computeVertexNormals(); }
    const surf = new THREE.Mesh(sg, M.film('#8f86a6', { roughness: .4, side: THREE.DoubleSide })); Z.add(surf);
    const skirt = ctx.box(4.0, .5, 2.0, M.siBulk(), { cut: false }); skirt.position.y = -.25; Z.add(skirt);
    const zt = new THREE.Group(); Z.add(zt);
    const zc = ctx.box(2.4, .1, .5, M.si(1.5, { color: '#8a929c' }), { cut: false }); zc.position.set(-1.1, .95, 0); zt.add(zc);
    const ztip = new THREE.Mesh(new THREE.ConeGeometry(.3, .9, 4), M.si(1.5, { color: '#9aa1aa' })); ztip.rotation.x = Math.PI; ztip.position.y = .45; zt.add(ztip);
    const env = new THREE.Mesh(new THREE.PlaneGeometry(.05, 1), new THREE.MeshBasicMaterial({ color: '#e2a400', transparent: true, opacity: .8 })); env.position.set(.55, .5, 0); Z.add(env);
    const lp = loupeLines(ctx, top, [0, .14, 0], Z, [[-2, -.5, 1], [-2, 2.5, 1]]); lp.lp.rotation.x = -Math.PI / 2;
    // height map (3D surface, gold colour scale)
    const H = add(new THREE.Group()); H.position.set(2.4, 4.3, -.6); H.rotation.x = .25;
    const NX = 120, NZ = 60, hg = new THREE.PlaneGeometry(4.0, 2.0, NX, NZ); hg.rotateX(-Math.PI / 2);
    { const p = hg.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const h = hgt(p.getX(i), p.getZ(i)); p.setY(i, h * .8); const c = new THREE.Color().setRGB(.15 + h * 1.6, .06 + h * 1.25, .02 + h * .5); col.push(c.r, c.g, c.b); } hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.computeVertexNormals(); }
    const hmap = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide })); hmap.userData.noShadow = true; H.add(hmap);
    const hb = ctx.box(4.1, .06, 2.1, M.plastic('#22262c'), { cut: false }); hb.position.y = -.05; H.add(hb);

    // ===== labels =====
    label(ld, 'Laser diode', 'Laser diode', { dir: [-1, -.2], steps: [0, 1] });
    label(mirror, 'Mirror', 'Mirror', { dir: [1, -.6], steps: [0] });
    label(pBody, 'Quad photodetector', 'PSPD', { at: [0, .3, 0], sub: '(A+B)−(C+D) = vertical deflection', dir: [1, -.4], steps: [0, 1, 2] });
    label(cant, 'Cantilever · tip', 'Cantilever (Si)', { at: [.3, 0, 0], sub: 'Back-side reflective coating', dir: [1, .5], steps: [0, 1] });
    label(dither, 'Dither piezo', 'Dither piezo', { dir: [-1, .2], steps: [1] });
    label(pzt, 'Piezo tube scanner', 'Piezo tube', { at: [-.33, .8, 0], sub: 'quad electrodes x·y, z corrects height', dir: [-1, .2], steps: [0, 2, 3] });
    label(coupon, 'Si wafer piece', 'Coupon + SiO₂ lines', { at: [.35, 0, .35], dir: [1, .6], steps: [0, 3] });
    label(motor, 'z approach motor', 'Coarse approach', { dir: [1, -.3], steps: [0] });
    label(tbl, 'Vibration isolator', 'Vibration isolation', { at: [2.4, 0, 1.7], dir: [1, .3], steps: [0, 3] });
    label(cBox, 'Feedback controller', 'PID controller', { at: [-.85, .2, .45], sub: 'holds the amplitude at the setpoint', dir: [-1, .3], steps: [2, 3] });
    label(ztip, 'tip end radius ~8 nm', 'Tip (RTESPA-300 nominal)', { at: [0, -.4, 0], dir: [1, -.2], steps: [1, 2] });
    label(env, 'Oscillation amplitude', 'Amplitude', { at: [0, .5, 0], sub: 'drops on contact with the surface', dir: [1, .1], steps: [1, 2] });
    label(surf, 'Sample surface', 'SiO₂ lines + grains', { at: [1.6, .05, .9], dir: [1, .6], steps: [1, 2] });
    label(hmap, 'Height map', 'Height image', { at: [1.8, .3, .5], sub: 'Rq · Ra · step height computed here', dir: [1, -.3], steps: [3] });

    const steps = [
      { name: 'Optical lever', dur: 7, text: 'A laser shines on the back of the cantilever and the reflected light goes via a mirror to a quad photodetector. Even a tiny bend moves the spot a lot (optical lever) — the signal difference between the upper and lower halves is the deflection.' },
      { name: 'Tapping-mode oscillation', dur: 7, view: { pos: [2.6, 3.2, 9.5], target: [1.0, 2.0, 0] }, text: 'A dither piezo shakes the cantilever near resonance (example for tapping: ~300 kHz, k ~40 N/m). When the tip taps the surface, interatomic forces reduce the oscillation amplitude.' },
      { name: 'z adjusted by feedback', dur: 8, view: { pos: [1.4, 3.4, 11], target: [.0, 1.8, 0] }, text: 'The controller (PID) raises and lowers the piezo tube z in real time to hold the amplitude at the setpoint. It lowers the sample over a tall line and raises it over a low area.' },
      { name: 'Scan -> height map', dur: 9, text: 'Scanning line by line in x·y and recording the z correction at each point gives the height map itself. From it you directly compute roughness Rq = √(Σ(zᵢ−z̄)²/N), step height and grain size.' },
    ];

    let lastN = -1;
    return {
      steps,
      update({ step, k, time, e }) {
        // scan position (zoom coordinate x: -1.8~1.8)
        const scanning = step >= 2, sx = scanning ? -1.8 + 3.6 * ((step === 3 ? k * 10 : k * 2) % 1) : .2;
        const hs = hgt(sx, 0);
        // tapping: oscillation amplitude (drops on contact with the surface)
        const tap = step >= 1, free = .26, amp = tap ? (step === 1 ? free - .12 * sm(.3, .7, k) : .14) : 0;
        const osc = tap ? Math.sin(time * 14) : 0;
        const zFb = scanning ? hs : 0; // height followed by the feedback
        // zoomed tip
        zt.position.set(sx, hs + .02 + amp * (1 + osc) * .5 + (step === 1 ? (1 - sm(.3, .7, k)) * .1 : 0), 0);
        env.position.set(sx + .55, hs + .02 + amp * .5 + .01, 0); env.scale.y = Math.max(.01, amp); env.visible = tap;
        // body: cantilever deflection (exaggerated), piezo z
        const defl = (step === 0 ? .04 * Math.sin(time * 1.6) : 0) + osc * amp * .12;
        cantT.rotation.z = -.16 + defl;
        tubeG.scale.y = 1 + (scanning ? -zFb * .06 : 0);
        top.userData.base.set(scanning ? (sx - .2) * .03 : 0, .37 + 1.5 * tubeG.scale.y, 0);
        // laser
        const on = e < .04;
        L1.visible = L2.visible = L3.visible = dot.visible = on;
        if (on) {
          const n = V(-Math.sin(-.16 + defl), Math.cos(-.16 + defl), 0), d = d0.clone();
          const sp = hitPlane(lsrc, d, cantP.position.clone().add(V(Math.cos(-.16 + defl), Math.sin(-.16 + defl), 0).multiplyScalar(LEN - .08)).add(V(0, .016, 0)), n);
          const r = reflect(d, n), m = hitPlane(sp, r, mP, mN), r2 = reflect(r, mN), q = hitPlane(m, r2, pP, pN);
          L1.userData.set(lsrc, sp); L2.userData.set(sp, m); L3.userData.set(m, q);
          const rel = q.clone().sub(pP); dot.position.set(Math.max(-.27, Math.min(.27, rel.dot(pX))), Math.max(-.27, Math.min(.27, rel.dot(pUp))), .004);
        }
        // height map: shows only up to the scanned line
        const rows = step === 3 ? Math.floor(NZ * k) : step > 3 ? NZ : 0;
        H.visible = step === 3;
        if (rows !== lastN) { hg.setDrawRange(0, rows * NX * 6); lastN = rows; }
        // controller screen
        if (scanning) { trace.push(hs); if (trace.length > 120) trace.shift(); drawTrace(); }
        lp.update();
      },
    };
  },
};
