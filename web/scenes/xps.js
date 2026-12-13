// XPS cross-section: Al Kα anode -> quartz crystal monochromator (Rowland circle) -> specimen -> electrostatic lens -> hemispherical analyzer (HSA) -> MCP/delay-line detector
// inset: 1s core-level photoelectron emission energy levels (BE = hν − KE − φ) -> spectrum (oxide film: In 3d · Sn 3d · O 1s)
import { THREE, M, sio2Color } from '../core.js';
import { V, sm, glow, beam, coneBeam, wave, arrow, tag, dashCircle, flange, pipe, insetFrame, loupeLines, stream, phase, plotLine, gauss, board, shaft, path, tagAt } from './surf-kit.js';

export default {
  title: 'XPS X-ray photoelectron spectrometer — monochromatic X-ray source · hemispherical analyzer cross-section and photoelectron emission',
  spec: 'Specimen: oxide film thin film on a Si wafer piece + 300 nm thermal SiO₂ (on an insulating layer, so charge correction is needed) · instrument and inset sizes exaggerated, different scales',
  view: { pos: [3.2, 7.6, 22], target: [2.9, 4.0, 0] },
  aspect: 1.75, shadowBox: 12, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const sect = M.section(), G = add(new THREE.Group());
    const S = V(0, 2.86, 0), Cc = V(0, 3.1, 0), R = 1.45; // specimen top surface, chamber centre

    // ===== ultra-high-vacuum analysis chamber (spherical) =====
    const arc = (r, a0, a1, n = 40) => [...Array(n + 1)].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), Cc.y + r * Math.sin(a)]; });
    const aT = Math.acos(.46 / R), aB = -Math.acos(.34 / R), ri = R - .07;
    const shell = [...arc(R, aB, aT), ...arc(ri, Math.acos(.46 / ri), -Math.acos(.34 / ri))]; shell.push(shell[0]);
    const chamber = ctx.lathe(shell, M.steel(), { face: 0, span: Math.PI, capMat: sect, seg: 128 }); G.add(chamber);
    const topF = flange(ctx, .62, .1); topF.position.set(0, Cc.y + R * Math.sin(aT) - .02, 0); G.add(topF);
    // support frame
    for (const [x, z] of [[-1.1, -.9], [1.1, -.9], [-1.1, .9], [1.1, .9]]) { const l = ctx.cyl(.06, 1.7, M.steelDark(), { cut: false }); l.position.set(x, .85, z); G.add(l); }
    const table = ctx.box(2.7, .08, 2.2, M.steelDark(), { cut: false, r: .03 }); table.position.set(0, 1.72, 0); G.add(table);

    // ===== sample: manipulator rod (from behind) + holder plate + specimen =====
    const manip = new THREE.Group(); G.add(manip);
    manip.add(shaft([0, 2.7, -.2], [0, 2.7, -3.2], .07, .07, M.steel()));
    const bel = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .7, 32, 14, true), M.steelDark({ roughness: .3 }));
    bel.geometry.attributes.position.array.forEach((_, i, a) => { if (i % 3 === 0) { const x = a[i], z = a[i + 2], y = a[i + 1], f = 1 + .12 * Math.cos(y * 60); a[i] = x * f; a[i + 2] = z * f; } });
    bel.geometry.computeVertexNormals(); bel.rotation.x = Math.PI / 2; bel.position.set(0, 2.7, -2.1); manip.add(bel);
    const mF = flange(ctx, .36, .08); mF.rotation.x = Math.PI / 2; mF.position.set(0, 2.7, -1.62); manip.add(mF);
    const knob = ctx.cyl(.22, .16, M.plastic('#2c3440'), { cut: false }); knob.rotation.x = Math.PI / 2; knob.position.set(0, 2.7, -3.25); manip.add(knob);
    const plat = ctx.box(.95, .07, .95, M.steel({ color: '#c9a86a', roughness: .3 }), { cut: false }); plat.position.set(0, 2.765, 0); G.add(plat); // Mo holder plate
    const chip = new THREE.Group(); chip.position.set(0, 2.8, 0); G.add(chip);
    const chipSi = ctx.box(.5, .035, .5, M.si(300), { cut: false }); chipSi.position.y = .0175; chip.add(chipSi);
    const chipOx = ctx.box(.5, .012, .5, M.film('#d9cf9a', { transparent: true, opacity: .55, roughness: .1 }), { cut: false }); chipOx.position.y = .041; chip.add(chipOx);
    for (const s of [-1, 1]) { const clip = ctx.box(.08, .03, .62, M.steel(), { cut: false }); clip.position.set(s * .29, .05, 0); chip.add(clip); }

    // ===== monochromated X-ray source: anode -> quartz crystal (Rowland circle) -> specimen =====
    const Cr = V(-3.6, .7, 0), dS = S.clone().sub(Cr).normalize(), ang = THREE.MathUtils.degToRad(23); // quartz (10-10), 2θ ≈ 157° at Al Kα -> about 23° between the two beams
    const dA = dS.clone().applyAxisAngle(V(0, 0, 1), ang), A = Cr.clone().addScaledVector(dA, 2.9);
    const u = dS.clone().add(dA).normalize();
    const mono = pipe(ctx, Cr.clone().addScaledVector(u, -.25), Cr.clone().addScaledVector(u, 2.95), .72, .78, M.steel(), { capMat: sect }); G.add(mono);
    const monoCap = flange(ctx, .92, .14); monoCap.position.copy(Cr).addScaledVector(u, -.32); monoCap.quaternion.setFromUnitVectors(V(0, 1, 0), u); G.add(monoCap);
    const monoF = flange(ctx, .9, .1); monoF.position.copy(Cr).addScaledVector(u, 2.9); monoF.quaternion.setFromUnitVectors(V(0, 1, 0), u); G.add(monoF);
    // bent quartz crystal + mount
    const xtal = new THREE.Group(); xtal.position.copy(Cr); xtal.quaternion.setFromUnitVectors(V(0, 1, 0), u); G.add(xtal);
    const xg = new THREE.CylinderGeometry(2.1, 2.1, .9, 48, 1, true, -.2, .4); xg.translate(0, 0, -2.1); xg.rotateX(Math.PI / 2);
    const xm = new THREE.Mesh(xg, M.quartz({ color: '#eaf2ff', thickness: .05, side: THREE.DoubleSide, roughness: .05 })); xtal.add(xm);
    const xb = ctx.box(.95, .12, .95, M.steelDark(), { cut: false }); xb.position.y = -.09; xtal.add(xb);
    const xrod = ctx.cyl(.08, .3, M.steel(), { cut: false }); xrod.position.y = -.3; xtal.add(xrod);
    // anode (water-cooled Cu body + Al film tip) + filament
    const anode = new THREE.Group(); anode.position.copy(A); G.add(anode);
    const aBody = shaft(A.clone().addScaledVector(V(-dA.y, dA.x, 0), .62).sub(A), V(), .13, .13, M.cu()); anode.add(aBody);
    const aTip = new THREE.Mesh(new THREE.SphereGeometry(.135, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.steel({ color: '#d7dbe0', roughness: .18 }));
    aTip.quaternion.setFromUnitVectors(V(0, 1, 0), V(dA.y, -dA.x, 0)); anode.add(aTip);
    const fil = new THREE.Mesh(new THREE.TorusGeometry(.07, .014, 8, 24), glow('#ff9a3c')); fil.position.copy(dA.clone().multiplyScalar(-.32)).add(V(.18, -.2, 0)); anode.add(fil);
    const water = ctx.tube([[A.x - .3, A.y + .45, 0], [A.x - .45, A.y + 1.05, 0], [A.x - .45, A.y + 1.6, -.2]], .05, M.plastic('#2f7bd6'));
    G.add(water);
    const ring = dashCircle(circleThrough(A, Cr, S).c, circleThrough(A, Cr, S).r, [0, 0, 1], '#b48cff', { opacity: .75 }); G.add(ring);
    const rcMark = new THREE.Object3D(); rcMark.position.copy(circleThrough(A, Cr, S).c).add(V(-circleThrough(A, Cr, S).r, 0, 0)); G.add(rcMark);

    // beam
    const eF = stream(path([A.clone().add(fil.position), A.clone().add(V(.05, -.08, 0))]), 14, '#ffb340', .025); G.add(eF);
    const xr1 = beam([A, Cr], '#9b6bff', .035), xr2 = beam([Cr, S.clone().add(V(0, .05, 0))], '#9b6bff', .035); G.add(xr1, xr2);

    // ===== electrostatic lens column =====
    const yTop = Cc.y + R * Math.sin(aT), Hy = 5.45;
    const lensHouse = pipe(ctx, [0, yTop - .1, 0], [0, Hy, 0], .36, .42, M.steel(), { capMat: sect }); G.add(lensHouse);
    const lensEl = [];
    [[3.25, .34], [3.75, .4], [4.3, .36], [4.85, .4]].forEach(([y0, h], i) => {
      const r0 = i % 2 ? .2 : .16, e = pipe(ctx, [0, y0, 0], [0, y0 + h, 0], r0, .3, M.steel({ color: i % 2 ? '#d8c08a' : '#c9cdd4', roughness: .25 }), { capMat: sect }); G.add(e); lensEl.push(e);
    });
    const noz = pipe(ctx, [0, 3.0, 0], [0, 3.25, 0], .08, .2, M.steel({ color: '#c9cdd4' }), { capMat: sect, profile: [[.08, 0], [.2, 0], [.3, .25], [.16, .25], [.08, 0]] }); G.add(noz);

    // ===== hemispherical analyzer HSA =====
    const Hc = V(1.5, Hy, 0), R0 = 1.5, R1 = 1.1, R2 = 1.9;
    const HSA = new THREE.Group(); HSA.position.copy(Hc); G.add(HSA);
    const harc = (r, a0, a1, n = 48) => [...Array(n + 1)].map((_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), r * Math.sin(a)]; });
    const inner = ctx.lathe([[0, 0], ...harc(R1, 0, Math.PI / 2), [0, 0]], M.steel({ color: '#c5b27a', roughness: .22 }), { face: 0, span: Math.PI, capMat: sect }); HSA.add(inner);
    const outer = ctx.lathe([...harc(R2, 0, Math.PI / 2), ...harc(R2 + .1, Math.PI / 2, 0)].concat([[R2, 0]]), M.steel({ roughness: .3 }), { face: 0, span: Math.PI, capMat: sect }); HSA.add(outer);
    const base = ctx.lathe([[0, -.08], [R2 + .14, -.08], [R2 + .14, 0], [0, 0], [0, -.08]], M.steelDark(), { face: 0, span: Math.PI, capMat: sect }); HSA.add(base);
    // detector: 2 MCPs at the exit plane + delay-line anode + housing
    const det = new THREE.Group(); det.position.set(R0, 0, 0); HSA.add(det);
    const mcp1 = ctx.cyl(.44, .03, M.film('#2a2f36', { roughness: .4 })); mcp1.position.y = .02; det.add(mcp1);
    const mcp2 = ctx.cyl(.44, .03, M.film('#33383f', { roughness: .4 })); mcp2.position.y = -.12; det.add(mcp2);
    const dl = ctx.cyl(.4, .05, M.cu({ roughness: .35 })); dl.position.y = -.3; det.add(dl);
    const dHouse = pipe(ctx, [R0, -1.05, 0], [R0, -.08, 0], .46, .52, M.steel(), { capMat: sect }); HSA.add(dHouse);
    const dF = flange(ctx, .66, .1); dF.position.set(R0, -1.12, 0); HSA.add(dF);
    const cable = ctx.tube([[R0 + .3, -1.15, -.2], [R0 + .3, -1.7, -.2], [R0 + 1.3, -1.9, -.5]], .045, M.plastic('#22262c')); HSA.add(cable);
    // trajectory: 1/r² field -> Kepler ellipse r(θ)=r0(1+e)/(1+e cosθ), e=E/E0−1 (θ=0 entrance, π exit)
    const trajE = [[1, '#22c55e'], [1.05, '#eab308'], [.95, '#0ea5e9'], [1.14, '#ef4444'], [.82, '#8b5cf6']];
    const traj = trajE.map(([E, col]) => {
      const e = E - 1, pts = [];
      for (let i = 0; i <= 120; i++) { const th = Math.PI * i / 120, r = R0 * (1 + e) / (1 + e * Math.cos(th)); pts.push(V(-r * Math.cos(th), r * Math.sin(th), .02)); if (r > R2 - .02 || r < R1 + .02) break; }
      if (pts.at(-1).y < .02 || pts.length > 120) pts.push(pts.at(-1).clone().setY(-.02)); // lands on the exit plane
      const b = beam(pts, col, .02, { smooth: true }); HSA.add(b);
      const st = stream(b.userData.curve, 6, col, .04, { seed: E * 10 }); HSA.add(st);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), glow(col, { opacity: .9 })); hit.position.copy(pts.at(-1)); HSA.add(hit);
      return { b, st, hit, E };
    });

    // ===== charge-neutralizing electron gun (lower right) · Ar⁺ ion gun (rear right) =====
    const fd = V(.94, -.34, 0).normalize(), fA = S.clone().addScaledVector(fd, 1.55), fB = S.clone().addScaledVector(fd, 2.6);
    const flood = pipe(ctx, fA, fB, .1, .17, M.steel(), { capMat: sect }); G.add(flood);
    const floodBox = ctx.box(.42, .42, .42, M.plastic('#3a4452'), { cut: false, r: .05 }); floodBox.position.copy(fB).addScaledVector(fd, .2); G.add(floodBox);
    const eFlood = stream(path([fA, S.clone().add(V(.05, .06, 0))]), 26, '#38bdf8', .022, { jitter: .08 }); G.add(eFlood);
    const id = V(.72, .42, -.55).normalize(), iA = S.clone().addScaledVector(id, 1.6), iB = S.clone().addScaledVector(id, 3.1);
    const ionGun = new THREE.Group(); G.add(ionGun);
    ionGun.add(shaft(iA, iB, .16, .22, M.steel()), shaft(iB, iB.clone().addScaledVector(id, .55), .3, .3, M.plastic('#4a5160')));
    const iF = flange(ctx, .34, .08); iF.position.copy(iA).addScaledVector(id, .25); iF.quaternion.setFromUnitVectors(V(0, 1, 0), id); ionGun.add(iF);
    const ionB = beam([iA, S.clone().add(V(0, .05, 0))], '#f472b6', .03); G.add(ionB);

    // ===== pumps: turbo (below) · ion pump (rear) =====
    const tPort = pipe(ctx, [0, .95, 0], [0, Cc.y - R * .98, 0], .26, .32, M.steel(), { capMat: sect }); G.add(tPort);
    const turbo = new THREE.Group(); turbo.position.set(0, .2, 0); G.add(turbo);
    turbo.add(ctx.cyl(.52, .75, M.steel({ color: '#d0d4da' }), { cut: false }));
    const tf = flange(ctx, .58, .08); tf.position.y = .4; turbo.add(tf);
    const blades = new THREE.Group(); blades.position.y = .1; turbo.add(blades);
    for (let i = 0; i < 18; i++) { const b = ctx.box(.42, .015, .09, M.steel({ color: '#e4e7eb' }), { cut: false }); b.position.x = .24; b.rotation.x = .5; const p = new THREE.Group(); p.rotation.y = i / 18 * Math.PI * 2; p.add(b); blades.add(p); }
    blades.position.y = .55; blades.visible = true;
    const ionP = new THREE.Group(); ionP.position.set(-1.25, .75, -1.75); G.add(ionP);
    ionP.add(ctx.box(1.05, .9, .5, M.steel({ color: '#cfd3d9' }), { cut: false, r: .04 }));
    for (const s of [-1, 1]) { const mg = ctx.box(1.1, .78, .14, M.plastic('#9b2c2c', { metalness: .3 }), { cut: false, r: .03 }); mg.position.z = s * .32; ionP.add(mg); }
    ionP.add(shaft([0, .45, 0], [.9, 1.9, 1.2], .16, .16, M.steel()));

    // photoelectrons going specimen -> lens entrance -> analyzer entrance
    const lensFlow = stream(path([[0, 2.9, 0], [0, 3.2, 0], [0, Hy, 0]]), 40, '#22c55e', .03, { jitter: .12, fade: true }); G.add(lensFlow);
    const spray = coneBeam([0, 2.9, 0], [0, 3.25, 0], .05, .3, '#22c55e', .18); G.add(spray);
    explode(HSA, [0, 1.4, 0]); explode(mono, [-.9, -.6, 0]); explode(monoCap, [-.9, -.6, 0]); explode(xtal, [-1.3, -.9, 0]); explode(chip, [0, .7, 0]); explode(ionGun, [.8, .6, -.4]);

    // ===== inset: specimen cross-section + atom + energy-level plate =====
    const Z = add(new THREE.Group()); Z.position.set(7.6, 2.55, 0);
    const slab = new THREE.Group(); Z.add(slab);
    const L1 = ctx.box(5, 1.0, 2.2, M.siBulk(), { cut: false }); L1.position.y = -1.25; slab.add(L1);
    const L2 = ctx.box(5, .45, 2.2, M.film(sio2Color(300), { roughness: .2 }), { cut: false }); L2.position.y = -.525; slab.add(L2);
    const L3 = ctx.box(5, .3, 2.2, M.film('#d6cc8f', { transparent: true, opacity: .8, roughness: .15 }), { cut: false }); L3.position.y = -.15; slab.add(L3);
    const frame = insetFrame(5.4, 6.3, 2.6); frame.position.set(.15, 1.25, 0); Z.add(frame);
    // atom (core 1s = K, L shell)
    const atomG = new THREE.Group(); atomG.position.set(-1.45, .72, .55); Z.add(atomG);
    atomG.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), M.plastic('#d9534f', { clearcoat: .8 })), { userData: { noShadow: true } }));
    const shellM = new THREE.MeshBasicMaterial({ color: '#8fa3b8', transparent: true, opacity: .7 });
    const elM = M.plastic('#2f6fe4', { clearcoat: .8, emissive: '#0c2a66' }), els = [];
    [[.32, 2], [.6, 8]].forEach(([r, n], si) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, .008, 6, 64), shellM); t.rotation.x = Math.PI / 2 - .35; atomG.add(t);
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + si * .3, e = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), elM); e.position.set(Math.cos(a) * r, 0, Math.sin(a) * r).applyAxisAngle(V(1, 0, 0), Math.PI / 2 - .35 - Math.PI / 2); e.userData.noShadow = true; atomG.add(e); els.push({ e, si, a, r }); }
    });
    const hole = new THREE.Mesh(new THREE.TorusGeometry(.06, .012, 8, 24), glow('#ef4444')); hole.userData.noShadow = true; atomG.add(hole);
    const k1 = els[0]; hole.position.copy(k1.e.position);
    const photon = wave([-2.6, 2.4, .55], [-1.5, .82, .55], '#9b6bff', { amp: .07, lambda: .22 }); Z.add(photon);
    const peFly = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), glow('#22c55e', { opacity: 1 })); peFly.userData.noShadow = true; Z.add(peFly);
    const peTrail = beam([[-1.45, .9, .55], [-.6, 2.0, .9], [.4, 3.3, 1.1]], '#22c55e', .016, { smooth: true }); Z.add(peTrail);
    // deep electrons: lose energy by inelastic collisions -> background
    const deep = beam([[-.2, -.75, .6], [.05, -.45, .7], [-.1, -.25, .75], [.25, .05, .8], [.4, .5, .9]], '#94a3b8', .014, { smooth: true }); Z.add(deep);
    const brd = board(ctx, 3.7, 3.9); brd.position.set(1.05, 2.45, -.95); Z.add(brd);
    const lv = new THREE.Group(); lv.position.set(1.05, 2.45, -.88); Z.add(lv);
    const lvl = (y, x0, x1, col, w = .02) => { const m = shaft([x0, y, 0], [x1, y, 0], w, w, glow(col, { opacity: 1 }), 8); lv.add(m); return m; };
    lvl(-1.25, -1.6, 1.0, '#93c5fd', .028); lvl(.25, -1.6, .55, '#e5e7eb'); lvl(.72, -1.6, .55, '#e5e7eb', .014); lvl(1.35, -1.6, .55, '#22c55e', .014);
    lv.add(tagAt('1s', { color: '#93c5fd', h: .24 }, [1.32, -1.25, 0]));
    lv.add(tagAt('EF Fermi', { color: '#e5e7eb', h: .17 }, [1.05, .25, 0]));
    lv.add(tagAt('vacuum level', { color: '#e5e7eb', h: .17 }, [1.05, .72, 0]));
    const lvA = new THREE.Group(); lv.add(lvA);
    lvA.add(wave([-1.35, -1.2, .02], [-1.35, 1.35, .02], '#b48cff', { amp: .06, lambda: .25, nrm: [1, 0, 0], head: .14 }));
    lvA.add(arrow([-.8, -1.25, .02], [-.8, .25, .02], '#fbbf24', .018, { both: true }));
    lvA.add(arrow([-.35, .25, .02], [-.35, .72, .02], '#f9a8d4', .016, { both: true, head: .1 }));
    lvA.add(arrow([.12, .72, .02], [.12, 1.35, .02], '#22c55e', .018, { both: true, head: .12 }));
    const tg = (t, x, y, col, h = .2) => { const s = tag(t, { color: col, h }); s.position.set(x, y, .03); lvA.add(s); return s; };
    tg('hν', -1.35, 1.6, '#c4b5fd', .24); tg('BE', -.55, -.5, '#fbbf24', .22); tg('φ', -.12, .48, '#f9a8d4', .2); tg('KE', .4, 1.05, '#4ade80', .22);
    lvA.add(tagAt('BE = hν − KE − φ', { color: '#ffffff', h: .26 }, [0, -1.62, .03]));
    lvA.add(tagAt('hν = 1486.6 eV (Al Kα)', { color: '#c4b5fd', h: .17 }, [.3, 1.72, .03]));
    const lvE = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), glow('#22c55e', { opacity: 1 })); lv.add(lvE);
    // spectrum (step 5): BE 540 -> 435 eV (higher BE on the left)
    const spec = new THREE.Group(); spec.position.set(1.05, 2.45, -.86); Z.add(spec);
    const BEs = (s) => 540 - s * 105, sx = (be) => -1.6 + 3.2 * (540 - be) / 105;
    const sp = (s) => { const b = BEs(s); return (.08 + .1 / (1 + Math.exp((b - 452) / 4)) * 0 + .06 * (b > 455 ? 1 : 0) + .05 * (b > 495 ? 1 : 0) + .04 * (b > 532 ? 1 : 0)
      + .9 * gauss(b, 444.6, .7) + .63 * gauss(b, 452.2, .7) + .16 * gauss(b, 486.4, .7) + .11 * gauss(b, 494.8, .7) + .42 * gauss(b, 530.5, .75) + .16 * gauss(b, 531.8, .8)) * .95; };
    const curve = plotLine(sp, -1.6, 1.6, -1.15, 2.5, '#4ade80', { n: 520 }); spec.add(curve);
    spec.add(shaft([-1.65, -1.2, 0], [1.65, -1.2, 0], .008, .008, glow('#9ca3af'), 6));
    [[530.5, 'O 1s\n530.5'], [486.4, 'Sn 3d₅/₂\n486.4'], [444.6, 'In 3d₅/₂\n444.6']].forEach(([be, t]) => { const s = tag(t, { color: '#e5e7eb', h: .3, bold: false }); s.position.set(sx(be) + (be < 450 ? -.2 : 0), -1.15 + 2.5 * sp((540 - be) / 105) + .32, .03); spec.add(s); });
    [[540, '540'], [500, '500'], [460, '460']].forEach(([be, t]) => { const s = tag(t, { color: '#9ca3af', h: .15 }); s.position.set(sx(be), -1.38, .03); spec.add(s); });
    spec.add(tagAt('<- binding energy BE (eV)   ·   oxide film, pass energy 50 eV', { color: '#cbd5e1', h: .15 }, [0, -1.62, .03]));
    const lp = loupeLines(add, chip, [0, .06, 0], Z, [V(-2.55, -1.9, 1.3), V(-2.55, 4.4, 1.3)]);
    lp.ring.rotation.x = -Math.PI / 2;

    // ===== labels =====
    label(anode, 'Al anode X-ray source', 'Al Kα 1486.6 eV', { sub: 'electrons hit Al to make X-rays · water-cooled', dir: [-1, -.7], steps: [0, 2, 4] });
    label(xtal, 'Quartz crystal monochromator', 'Quartz monochromator', { at: [0, 0, 0], sub: 'Bragg diffraction picks only Al Kα and focuses it to a point', dir: [-1, .3], steps: [0, 2, 4] });
    label(rcMark, 'Rowland circle', 'Rowland circle', { steps: [0], dir: [-.4, 1] });
    label(chamber, 'Ultra-high-vacuum analysis chamber', 'UHV chamber', { at: [-1.0, 3.1 + .9, -.6], dir: [-1, -.4], steps: [2, 4] });
    label(chip, 'Specimen', 'oxide film on Si + thermal SiO₂ 300 nm', { at: [.2, .05, .2], sub: 'film on an insulating layer -> charge correction', dir: [1, .55] });
    label(lensEl[2], 'Electrostatic lens', 'Transfer · retard lens', { at: [-.3, .2, 0], sub: 'collects photoelectrons and decelerates to a pass energy of 50 eV', dir: [-1, -.1], steps: [0, 2, 3, 4] });
    label(inner, 'Inner hemisphere (+)', 'Inner hemisphere', { at: [.2, .9, -.3], dir: [-.5, -1] , steps: [0, 2, 3, 4] });
    label(outer, 'Outer hemisphere (−)', 'Outer hemisphere · HSA', { at: [-1.2, 1.4, -.4], dir: [-1, -.5] , steps: [0, 2, 3, 4] });
    label(det, 'Detector', 'MCP + delay-line DLD', { at: [.3, -.3, 0], sub: 'arrival position = energy channel', dir: [1, .3] , steps: [0, 2, 3, 4] });
    label(floodBox, 'Charge-neutralizing electron gun', 'Flood gun 1–10 eV', { dir: [1, .4], steps: [2, 4] });
    label(ionGun, 'Ar⁺ ion gun', 'Sputter gun', { at: [iB.x, iB.y, iB.z], sub: 'contamination removal · depth profiling', dir: [1, -.3], steps: [0, 1, 4] });
    label(turbo, 'Turbo pump', 'Turbo pump', { at: [.5, 0, 0], dir: [1, .3], steps: [0, 4] });
    label(ionP, 'Ion pump', 'Ion pump', { at: [-.5, 0, 0], sub: 'maintains ultra-high vacuum', dir: [-1, .4], steps: [0, 4] });
    label(manip, 'Sample manipulator', 'XYZ · rotation · tilt', { at: [0, 2.7, -3.25], dir: [-1, -.2], steps: [1, 2] });
    label(L3, 'oxide film thin film', 'Transparent conductive oxide', { at: [2.5, 0, 1.1], dir: [1, -.2] });
    label(L2, 'thermal SiO₂ 300 nm', 'Thermal oxide', { at: [2.5, 0, 1.1], dir: [1, 0] });
    label(L1, 'Si substrate', 'p-type (100)', { at: [2.5, 0, 1.1], dir: [1, .2] });
    label(atomG, 'core (1s) electron', 'Core-level photoemission', { at: [-.3, -.1, 0], steps: [1, 2], sub: 'a vacancy (hole) remains', dir: [-1, .5] });
    label(deep, 'deep electrons', 'inelastic collision -> background', { at: [.4, .5, .9], steps: [1, 2], dir: [1, .3] });

    const steps = [
      { name: 'Making X-rays · monochromation', dur: 7, text: 'Filament electrons hit the water-cooled Al anode and Al Kα (1486.6 eV) X-rays come out. A quartz crystal bent on the Rowland circle picks only Al Kα by Bragg diffraction and focuses it on one point of the specimen — the linewidth narrows and satellite peaks disappear.', view: { pos: [-.4, 5.2, 15.5], target: [-1.2, 3.1, 0] } },
      { name: 'Photoelectron emission', dur: 8, text: 'X-rays knock out core (1s) electrons. The electron leaves with kinetic energy (KE) equal to hν minus the binding energy (BE) and the work function (φ). Deep electrons lose energy by inelastic collisions and become background; only electrons within ~3λ (1–10 nm) of the surface form peaks.', view: { pos: [6.2, 5.6, 16], target: [6.4, 3.4, 0] } },
      { name: 'Collected by the lens and decelerated', dur: 6, text: 'The electrostatic lens collects photoelectrons coming out in all directions, sends them to the analyzer entrance and decelerates them to a constant pass energy (e.g. 50 eV). Sweeping the lens voltage gives a spectrum along the KE axis.' },
      { name: 'Energy selection in the hemispheres', dur: 8, text: 'In the field between the inner (+) and outer (−) hemispheres, electrons trace elliptical orbits. Only electrons equal to the pass energy reach the exit on the radius-R₀ orbit; faster ones hit the outer hemisphere and slower ones the inner.', view: { pos: [2.6, 7.9, 10.5], target: [1.6, 5.6, 0] } },
      { name: 'Detection · charge correction · spectrum', dur: 8, text: 'The MCP amplifies electrons and the delay line records the arrival position (= energy). Positive charge builds up on the oxide film on the insulating layer (SiO₂), so it is neutralized with a 1–10 eV electron gun. Converted to BE, peaks appear at In 3d₅/₂ 444.6 · Sn 3d₅/₂ 486.4 · O 1s 530.5 eV.' },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k), p0 = ph(0), p1 = ph(1), p3 = ph(3);
        eF.userData.update(time, 1, 1.2);
        xr1.userData.draw(sm(.05, .4, p0)); xr2.userData.draw(sm(.35, .75, p0));
        ring.visible = step === 0; fil.material.opacity = .6 + .4 * Math.sin(time * 9) ** 2;
        // photoelectrons in the lens (from step 2) · HSA trajectories (from step 4)
        traj.forEach((T, i) => {
          const f = sm(.0 + i * .08, .55 + i * .08, p3); T.b.userData.draw(step >= 3 ? f : 0);
          T.st.visible = step >= 3 && f > .99; T.st.userData.update(time, 1, .45);
          T.hit.visible = step >= 3 && f > .99; T.hit.scale.setScalar(step === 4 ? 1 + .4 * Math.sin(time * 6 + i) ** 2 : 1);
        });
        lensFlow.visible = step >= 2; lensFlow.userData.update(time, 1, .5);
        spray.visible = step >= 1; spray.material.opacity = .14 + .06 * Math.sin(time * 4);
        eFlood.visible = step === 4; eFlood.userData.update(time, 1, .35);
        ionB.userData.draw(step === 0 ? 0 : 0); // sputtering is off during measurement
        blades.rotation.y = time * 6;
        // inset
        photon.userData.draw(sm(0, .3, p1)); photon.visible = step >= 1;
        const fly = sm(.3, .75, p1);
        k1.e.visible = fly < .02; hole.visible = fly > .02 && step >= 1;
        peFly.visible = step >= 1 && fly > .02; peFly.position.copy(peTrail.userData.curve.getPointAt(Math.min(1, step > 1 ? (time * .35) % 1 : fly)));
        peTrail.userData.draw(step >= 1 ? fly : 0); deep.userData.draw(step >= 1 ? sm(.45, .9, p1) : 0);
        els.forEach((E, i) => { if (i) { const a = E.a + time * (E.si ? .35 : .6); E.e.position.set(Math.cos(a) * E.r, 0, Math.sin(a) * E.r).applyAxisAngle(V(1, 0, 0), -.35); } });
        lv.visible = step < 4; spec.visible = step === 4;
        lvA.visible = step >= 1; lvE.visible = step >= 1; lvE.position.set(-1.0, -1.25 + 2.6 * sm(.3, .75, p1), .03);
        curve.userData.draw(step === 4 ? sm(.05, .7, k) : 0);
        lp.update();
      },
    };
  },
};

// circle through three points (z=0 plane)
function circleThrough(a, b, c) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const ux = ((a.x ** 2 + a.y ** 2) * (b.y - c.y) + (b.x ** 2 + b.y ** 2) * (c.y - a.y) + (c.x ** 2 + c.y ** 2) * (a.y - b.y)) / d;
  const uy = ((a.x ** 2 + a.y ** 2) * (c.x - b.x) + (b.x ** 2 + b.y ** 2) * (a.x - c.x) + (c.x ** 2 + c.y ** 2) * (b.x - a.x)) / d;
  return { c: new THREE.Vector3(ux, uy, 0), r: Math.hypot(a.x - ux, a.y - uy) };
}
