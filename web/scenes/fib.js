// FIB-SEM dual beam: chamber cross-section (Ga⁺ ion column at 52° + electron column) + zoom on the lamella lift-out steps
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, rod, magLens, ring, chamber, insetFrame, loupeLines, swarm } from './sem.js';

const A52 = 52 * Math.PI / 180;

export default {
  title: 'FIB focused ion beam (dual beam) — cross-section milling and TEM lamella lift-out',
  spec: 'Specimen: defect coordinate on a die (a chip piece cut from the wafer) · product: TEM lamella (thickness ~50–100 nm) · zoomed drawings exaggerate size',
  view: { pos: [.9, 5.4, 18.5], target: [.1, 2.5, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const C = add(new THREE.Group()); C.position.set(-4.2, 0, 0);
    const P0 = V(0, 1.6, 0); // point where the two beams meet (eucentric height)

    // ===== chamber =====
    C.add(chamber(ctx, -2.7, 2.5, .3, 3.0, 4.2, .12, M.steel({ color: '#c3c8cf' }), [[-1.75, .5], [0, .45]]));
    const legs = ctx.box(5.4, .3, 4.2, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .05 }); legs.position.set(-.1, .15, 0); C.add(legs);

    // ===== electron column (vertical) =====
    const eG = new THREE.Group(); C.add(eG);
    eG.add(ctx.lathe([[.06, 2.15], [.2, 2.15], [.45, 2.6], [.45, 4.6], [.36, 4.85], [.06, 4.85], [.06, 4.75], [.37, 4.75], [.37, 2.65], [.17, 2.25], [.06, 2.25], [.06, 2.15]], M.steel(), { capMat: M.section() }));
    eG.add(magLens(ctx, 3.0, .36, .4, { rb: .06, t: .06 }), magLens(ctx, 3.9, .36, .4, { rb: .06, t: .06 }));
    const eTop = ctx.cyl(.3, .5, M.steelDark(), { cut: false }); eTop.position.y = 5.1; eG.add(eTop);

    // ===== ion column (tilted 52°) =====
    const iG = new THREE.Group(); iG.position.copy(P0).add(V(-Math.sin(A52), Math.cos(A52), 0).multiplyScalar(.5)); iG.rotation.z = A52; C.add(iG);
    iG.add(ctx.lathe([[.04, 0], [.12, 0], [.3, .45], [.3, .75], [.04, .75], [.04, .68], [.24, .68], [.24, .47], [.1, .1], [.04, .1], [.04, 0]], M.steel({ color: '#cfd4da' }), { capMat: M.section() }));
    iG.add(ctx.lathe([[.27, .75], [.33, .75], [.33, 3.15], [.27, 3.15], [.27, .75]], M.steel(), { capMat: M.section() }));
    const cap = ctx.cyl(.36, .3, M.steelDark(), { cut: false }); cap.position.y = 3.3; iG.add(cap);
    const oct = new THREE.Group(); iG.add(oct);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; if (Math.cos(a - Math.PI / 4) > .7) continue; const r = ctx.cyl(.016, .34, M.steel({ color: '#d8c49a' }), { cut: false }); r.position.set(Math.sin(a) * .11, 1.07, Math.cos(a) * .11); oct.add(r); }
    const blk = new THREE.Group(); iG.add(blk);
    for (const s of [-1, 1]) { const p = ctx.box(.02, .2, .15, M.steel({ color: '#d8c49a' }), { cut: false }); p.position.set(s * .08, 1.45, -.02); blk.add(p); }
    const apS = ctx.box(1.1, .015, .12, M.steel({ color: '#b8b2a6' }), { cut: false }); apS.position.set(.3, 1.72, 0); iG.add(apS);
    const apR = ctx.cyl(.02, .5, M.steel(), { cut: false }); apR.rotation.z = Math.PI / 2; apR.position.set(1.05, 1.72, 0); iG.add(apR);
    const einz = new THREE.Group(); iG.add(einz);
    [1.95, 2.13, 2.31].forEach((y, i) => einz.add(ring(ctx, y, .05, .23, .08, M.steel({ color: i === 1 ? '#c9a46a' : '#d0d5db' }))));
    const extr = ring(ctx, 2.52, .02, .22, .03, M.steel({ color: '#d0d5db' })); iG.add(extr);
    const needle = new THREE.Mesh(new THREE.ConeGeometry(.018, .22, 16), M.steel({ color: '#cfd2d6' })); needle.rotation.x = Math.PI; needle.position.y = 2.7; iG.add(needle);
    const ga = new THREE.Mesh(new THREE.SphereGeometry(.05, 20, 14), M.steel({ color: '#e8e9ee', roughness: .04 })); ga.position.y = 2.86; iG.add(ga);
    const heat = new THREE.Mesh(new THREE.TorusGeometry(.07, .012, 8, 24), M.steel({ color: '#d7a46a' })); heat.rotation.x = Math.PI / 2; heat.position.y = 2.86; iG.add(heat);
    const tipGlow = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffc27a', toneMapped: false })); tipGlow.position.y = 2.59; tipGlow.userData.noShadow = true; iG.add(tipGlow);

    // ===== stage (tilted 52°) + die =====
    const stG = new THREE.Group(); C.add(stG);
    const base = ctx.box(2.0, .16, 1.6, M.steelDark(), { r: .03 }); base.position.y = .5; stG.add(base);
    const post = ctx.cyl(.18, .6, M.steel(), { cut: false }); post.position.y = .88; stG.add(post);
    const tilt = new THREE.Group(); tilt.position.copy(P0).add(V(Math.sin(A52), -Math.cos(A52), 0).multiplyScalar(.13)); tilt.rotation.z = A52; stG.add(tilt);
    const plate = ctx.cyl(.5, .1, M.steel({ color: '#d9dde3' }), { cut: false }); tilt.add(plate);
    const die = ctx.box(.42, .06, .42, M.si(1.5, { color: '#5d6672' }), { cut: false }); die.position.y = .08; tilt.add(die);
    const pad = ctx.box(.3, .062, .3, M.film('#8a7a9a', { roughness: .3 }), { cut: false }); pad.position.y = .082; tilt.add(pad);
    const hinge = ctx.cyl(.1, .5, M.steelDark(), { cut: false }); hinge.rotation.x = Math.PI / 2; hinge.position.set(.2, 1.15, 0); stG.add(hinge);

    // ===== GIS nozzle · micromanipulator =====
    const gis = new THREE.Group(); C.add(gis);
    gis.add(ctx.tube([[2.9, 2.2, -.7], [1.5, 2.2, -.7], [.18, 1.78, -.18]], .035, M.steel({ roughness: .2 })));
    const gisR = ctx.cyl(.22, .55, M.steelDark(), { cut: false }); gisR.rotation.z = Math.PI / 2; gisR.position.set(3.0, 2.2, -.7); gis.add(gisR);
    const man = new THREE.Group(); C.add(man);
    man.add(ctx.tube([[1.6, .95, -1.6], [.9, 1.15, -1.0], [.12, 1.58, -.12]], .018, M.steel({ color: '#dadde1', roughness: .15 })));
    const manB = ctx.box(.5, .4, .5, M.plastic('#3a4250', { metalness: .3 }), { cut: false, r: .05 }); manB.position.set(1.75, .95, -1.65); man.add(manB);

    explode(eG, [0, 1.1, 0]); explode(iG, [-.9, .7, 0]); explode(stG, [0, -.1, 1.2]); explode(gis, [.8, 0, 0]);

    // beam
    const eb = rod(.03, .002, beamMat('#8fd3ff', .55)), ib = rod(.035, .002, beamMat('#ff9d3c', .6)); C.add(eb, ib);
    eb.userData.set(V(0, 2.15, 0), P0); ib.userData.set(iG.position.clone(), P0);
    const arcPts = []; for (let i = 0; i <= 24; i++) { const a = -A52 * i / 24; arcPts.push(V(Math.sin(a) * .42, Math.cos(a) * .42, .02).add(P0)); }
    const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineBasicMaterial({ color: '#e2a400' })); C.add(arc);
    const arcAt = new THREE.Object3D(); arcAt.position.copy(arcPts[12]); C.add(arcAt);

    // ===== zoom: machining at the defect =====
    const Z = add(new THREE.Group()); Z.position.set(2.3, 2.1, 0); Z.scale.setScalar(.58);
    insetFrame(ctx, Z, [12.6, 7.6, 4.6], [2.7, .6, 0]);
    const siM = M.siBulk(), topM = M.film('#7d6f8e', { roughness: .35 });
    const S = (w, h, d, x, y, z, m = siM) => { const b = ctx.box(w, h, d, m, { cut: false }); b.position.set(x, y, z); Z.add(b); return b; };
    const hw = 1.7, th0 = .36, depth = 1.3;
    S(1.5, 2, 4, -hw - .75, -1, 0); S(1.5, 2, 4, hw + .75, -1, 0);
    S(2 * hw, 2, .4, 0, -1, 1.8); S(2 * hw, 2, .8, 0, -1, -1.6);
    S(2 * hw, .7, 2.8, 0, -1.65, .2);
    // top device-layer marker (thin film on the edge block)
    for (const [x, w] of [[-hw - .75, 1.5], [hw + .75, 1.5]]) { const t = S(w, .04, 4, x, .02, 0, topM); t.userData.noShadow = true; }
    // material filling the trench (top surface lowers as it is milled): front 6 lines (stairs), back 3 lines
    const fills = [];
    const fz = [], fzB = [];
    for (let i = 0; i < 6; i++) fz.push([th0 / 2 + .225 + i * .235, depth * (1 - i * .15)]);
    for (let i = 0; i < 3; i++) fzB.push([-th0 / 2 - .2 - i * .27, depth * (1 - i * .25)]);
    for (const [z, dep] of fz) { const b = new THREE.Mesh(new THREE.BoxGeometry(2 * hw, 1, .235), siM); b.position.z = z; Z.add(b); fills.push({ b, dep }); }
    for (const [z, dep] of fzB) { const b = new THREE.Mesh(new THREE.BoxGeometry(2 * hw, 1, .27), siM); b.position.z = z; Z.add(b); fills.push({ b, dep }); }
    // lamella (layer structure) — Si / SiO₂ / metal / Pt
    const lam = new THREE.Group(); Z.add(lam);
    const L = (h, y, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(2 * hw, h, 1), m); b.position.y = y; lam.add(b); return b; };
    const lSi = L(.95, -depth + .475, siM), lOx = L(.17, -.265, M.film('#c9bfe6', { roughness: .4 })), lMe = L(.12, -.12, M.cu({ roughness: .35 })), lTop = L(.06, -.03, topM);
    const pt = L(1, 0, M.steel({ color: '#a7acb2', roughness: .55 }));
    const slits = new THREE.Group(); Z.add(slits);
    const slitM = new THREE.MeshBasicMaterial({ color: '#15181c' });
    const sl = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), slitM); b.position.set(x, y, z); slits.add(b); return b; };
    const slB = sl(2 * hw + .1, .07, th0 + .02, 0, -depth - .02, 0), slL = sl(.07, depth, th0 + .02, -hw - .03, -depth / 2, 0), slR = sl(.07, depth * .75, th0 + .02, hw + .03, -depth * .625, 0);
    // Cu grid post
    const gp = new THREE.Group(); gp.position.set(7.7, 0, 0); Z.add(gp);
    const gpost = ctx.box(.8, 2.6, 1.0, M.cu(), { cut: false }); gpost.position.y = -.9; gp.add(gpost);
    const gbase = ctx.box(1.8, .6, 1.4, M.cu(), { cut: false }); gbase.position.set(.2, -2.4, 0); gp.add(gbase);
    // W probe
    const probe = new THREE.Group(); Z.add(probe);
    const pc = new THREE.Mesh(new THREE.ConeGeometry(.12, 5, 20), M.steel({ color: '#dadde1', roughness: .15 })); pc.position.y = 2.5; probe.add(pc);
    probe.quaternion.setFromUnitVectors(V(0, 1, 0), V(-1, .75, .35).normalize());
    const weld1 = new THREE.Mesh(new THREE.SphereGeometry(.12, 14, 10), M.steel({ color: '#a7acb2', roughness: .55 })), weld2 = weld1.clone(); Z.add(weld1, weld2);
    // beams (zoom): ion beam perpendicular to the sample surface, electron beam obliquely at 52°
    const zi = rod(.18, .01, beamMat('#ff9d3c', .5)), ze = rod(.12, .01, beamMat('#8fd3ff', .45)); Z.add(zi, ze);
    const spt = swarm(40, .05, '#c7ccd3', '#55606c'), gas = swarm(30, .05, '#9fe7ff', '#2a7fa8'); Z.add(spt, gas);
    const gisZ = ctx.tube([[3.5, 3.0, -2.6], [1.0, 1.4, -1.3]], .14, M.steel({ roughness: .2 })); Z.add(gisZ);
    const lp = loupeLines(ctx, die, [0, .04, 0], Z, [[-3.6, -2.6, 2.3], [-3.6, 4.4, 2.3]]); lp.lp.rotation.x = -Math.PI / 2;

    // ===== labels =====
    const MAIN = [0];
    label(eTop, 'Electron column (SEM)', 'E-beam column', { sub: 'observe without damage during milling', dir: [1, -.3], steps: MAIN });
    label(cap, 'Ga⁺ ion column', 'FIB column', { sub: 'several kV–30 kV, electrostatic lens', dir: [-1, -.4], steps: MAIN });
    label(ga, 'Ga liquid-metal ion source', 'LMIS', { sub: 'W needle tip -> Ga⁺ emission', dir: [-1, .1], steps: MAIN });
    label(einz, 'electrostatic focusing lens', 'Electrostatic lens', { at: [-.25, 2.13, 0], dir: [-1, .3], steps: MAIN });
    label(apS, 'variable aperture', 'Aperture strip', { at: [.4, 0, 0], sub: 'pA fine ↔ nA fast', dir: [1, -.6], steps: MAIN });
    label(oct, 'blanker · octupole deflector', 'Blanker / Octupole', { at: [-.12, 1.25, 0], dir: [-1, .5], steps: MAIN });
    label(arcAt, '52° between the two columns', 'Coincident point', { dir: [1, -1], steps: MAIN });
    label(gisR, 'GIS gas injection', 'Pt precursor', { dir: [1, -.3], steps: [0] });
    label(manB, 'Micromanipulator', 'Nanomanipulator', { dir: [1, .4], steps: [0] });
    label(die, 'Die (chip)', 'piece cut from the wafer', { at: [.2, .03, .2], sub: 'stage tilted 52°', dir: [1, .6], steps: [0] });
    label(pt, 'Pt protective layer', 'GIS deposition', { at: [-1.2, .5, 0], sub: 'prevents ion-beam damage and rounding', dir: [-1, -.6], steps: [0] });
    label(fills[2].b, 'front trench (stepped)', 'Trench', { at: [1.2, 0, 0], sub: 'polish from large to small current', dir: [1, .5], steps: [1] });
    label(lMe, 'layers exposed on the cross-section', 'Si / SiO₂ / metal', { at: [-1.4, 0, .5], dir: [-1, .3], steps: [1] });
    label(slB, 'U-shaped cut', 'U-cut', { at: [0, 0, .2], dir: [.2, 1], steps: [2] });
    label(pc, 'W probe', 'Probe needle', { at: [0, 1.5, 0], sub: 'welded with Pt and lifted out', dir: [-1, -.4], steps: [2, 3] });
    label(gpost, 'Cu grid post', 'Lift-out grid post', { at: [.4, .8, .5], dir: [1, -.2], steps: [3, 4] });
    label(lSi, 'TEM lamella', 'Lamella', { at: [0, -.3, .5], sub: 'target thickness ~50–100 nm', dir: [-.4, 1], steps: [3, 4] });
    label(zi, 'Ion beam Ga⁺', 'FIB', { at: [0, 0, 0], dir: [-1, -.3], steps: [1, 4] });
    label(ze, 'electron beam (observation)', 'SEM', { at: [0, 0, 0], dir: [1, -.3], steps: [1] });

    const steps = [
      { name: 'Pt protective layer deposition', dur: 7, text: 'The electron column and the Ga⁺ ion column meet at one point at 52°. Pt precursor is sprayed at the defect coordinate from the GIS and decomposed by the beam to build a protective layer first — it keeps the top surface from being sputtered and damaged by the ion beam.' },
      { name: 'Trench milling', dur: 8, view: { pos: [3.0, 9.6, 8.6], target: [2.5, 1.5, 0] }, text: 'Ga⁺ ions knock off surface atoms (sputtering) to mill. A large current (nA) digs a stepped pit quickly and a small current (pA) polishes the cross-section. You watch the milling in real time with the electron beam.' },
      { name: 'U-cut · lift-out', dur: 8, view: { pos: [3.4, 8.0, 10.5], target: [2.8, 2.0, 0] }, text: 'Cut under and beside the lamella in a U shape, touch it with the W probe and weld it with Pt, then cut the last bridge and lift it out.' },
      { name: 'Attach to the grid', dur: 7, view: { pos: [4.6, 6.4, 11], target: [4.0, 2.0, 0] }, text: 'Place the lamella next to a Cu grid post, weld it with Pt, then cut the probe free.' },
      { name: 'Thinning ~50–100 nm', dur: 8, view: { pos: [6.4, 6.0, 8.2], target: [5.4, 1.9, 0] }, text: 'Milling the two faces alternately reduces the thickness to below 100 nm, and finally a low-energy 2–5 kV Ga (or Ar) beam removes the sidewall damage layer (the 30 kV Ga damage layer is about 20 nm in Si).' },
    ];

    const tmp = V(), tgt = V();
    return {
      steps,
      update({ step, k, time, e }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const p0 = ph(0), p1 = ph(1), p2 = ph(2), p3 = ph(3), p4 = ph(4);
        eb.visible = ib.visible = e < .04; tipGlow.scale.setScalar(1 + .3 * Math.sin(time * 11));
        // Pt growth
        const ptH = .18 * sm(.1, .9, p0); pt.scale.y = Math.max(.001, ptH); pt.position.y = ptH / 2; pt.visible = ptH > .002;
        // trench
        for (const f of fills) {
          const top = -f.dep * sm(.05, .9, p1); const h = depth + top;
          f.b.visible = h > .01; f.b.scale.y = Math.max(.001, h); f.b.position.y = -depth + h / 2;
        }
        // lamella thickness, position
        const th = th0 - (th0 - .08) * sm(.15, .85, p4);
        lam.scale.z = th; slits.visible = step === 2 && p2 < .78;
        slB.visible = p2 > .05; slL.visible = p2 > .2; slR.visible = p2 > .35 && p2 < .62;
        slB.scale.y = sm(.05, .2, p2); slL.scale.y = sm(.2, .35, p2);
        const lift = sm(.75, 1, p2), move = sm(.05, .6, p3);
        lam.position.set(move * (7.7 - .4 - hw), lift * 2.6 * (1 - move) + move * .3, 0);
        // probe tip position
        const tipFree = V(-3.2, 3.6, 1.2), tipOn = V(-hw + .2, .25, 0).add(lam.position);
        const nIn = sm(.35, .55, p2), nOut = sm(.72, 1, p3);
        probe.visible = step >= 2 && p3 < 1;
        probe.position.copy(tipFree).lerp(tipOn, nIn).lerp(tipFree.clone().add(V(-1, 1.2, 0)), nOut);
        weld1.visible = p2 > .52 && p3 < .72; weld1.position.copy(tipOn).add(V(0, -.08, 0));
        weld2.visible = p3 > .62; weld2.position.copy(lam.position).add(V(hw + .05, -.2, 0));
        // beam target
        let on = true;
        if (step === 0) tgt.set(-hw + 2 * hw * ((time * .8) % 1), .1, (Math.sin(time * 7) * .15));
        else if (step === 1) { const u = (time * 1.3) % 1, front = Math.floor(time * 1.3) % 3 !== 2; tgt.set(-hw + 2 * hw * u, -depth * .5 * sm(0, 1, p1), front ? .5 + Math.sin(time * 5) * .45 : -.5); }
        else if (step === 2) { if (p2 < .35) tgt.set(-hw + 2 * hw * ((time * 1.2) % 1), -depth, 0); else if (p2 < .55) tgt.copy(tipOn); else if (p2 < .75) tgt.set(hw + .03, -depth * .4, 0); else on = false; }
        else if (step === 3) { if (p3 > .5 && p3 < .8) tgt.copy(lam.position).add(V(hw + .05, -.2, 0)); else on = false; }
        else tgt.set(lam.position.x - hw + 2 * hw * ((time * 1.4) % 1), lam.position.y - .4, .3 * (Math.floor(time * 1.4) % 2 ? 1 : -1) * th / th0);
        zi.visible = ze.visible = on;
        if (on) { zi.userData.set(tgt.clone().add(V(0, 4.0, 0)), tgt); ze.userData.set(tgt.clone().add(V(Math.sin(A52) * 4.2, Math.cos(A52) * 4.2, 0)), tgt); }
        // sputtered particles / GIS gas
        spt.visible = on && (step === 1 || step === 4 || (step === 2 && p2 < .35));
        if (spt.visible) { for (let i = 0; i < 40; i++) { const u = (time * 1.6 + rnd(i)) % 1, a = rnd(i + 7) * 6.28; tmp.set(tgt.x + Math.cos(a) * u * 1.4, tgt.y + u * 2.2 * (.4 + rnd(i + 3)), tgt.z + Math.sin(a) * u * 1.4); spt.userData.put(i, tmp, 1 - u * .6); } spt.instanceMatrix.needsUpdate = true; }
        gas.visible = step === 0;
        if (gas.visible) { for (let i = 0; i < 30; i++) { const u = (time * .7 + rnd(i + 50)) % 1; tmp.set(1.0 + (-1.0 - 1.0 + (rnd(i + 3) - .5) * 3) * u, 1.4 - 1.3 * u, -1.3 + 1.3 * u + (rnd(i + 9) - .5) * .4); gas.userData.put(i, tmp, 1); } gas.instanceMatrix.needsUpdate = true; }
        lp.update();
      },
    };
  },
};
