// ALD (atomic layer deposition) chamber cross-section + zoom on substrate surface molecules: TMA -> N₂ purge -> H₂O -> N₂ purge
import { THREE, M, atom, bond } from '../core.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- molecule fragments ----
function methyl() { // C + 3H, +y points away from Al, Al–C bond on the -y side
  const g = new THREE.Group(); g.add(atom('C'));
  for (let k = 0; k < 3; k++) {
    const f = k * 2 * Math.PI / 3, h = V(.943 * Math.cos(f), .334, .943 * Math.sin(f)).multiplyScalar(.62);
    const a = atom('H'); a.position.copy(h); g.add(a, bond(V(0, 0, 0), h, .06));
  }
  g.add(bond(V(0, 0, 0), V(0, -1, 0)));
  return g;
}
function hydroxyl(withBond = true) { // O–H, H toward +y
  const g = new THREE.Group(), h = atom('H'); h.position.set(0, .62, 0);
  g.add(atom('O'), h, bond(V(0, 0, 0), V(0, .62, 0), .06));
  if (withBond) g.add(bond(V(0, 0, 0), V(0, -1, 0)));
  return g;
}
function methane() {
  const g = new THREE.Group(); g.add(atom('C'));
  for (const d of [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) { const p = V(...d).normalize().multiplyScalar(.62); const a = atom('H'); a.position.copy(p); g.add(a, bond(V(0, 0, 0), p, .06)); }
  return g;
}
function water() {
  const g = new THREE.Group(); g.add(atom('O'));
  for (const s of [-1, 1]) { const p = V(s * .49, .38, 0); const a = atom('H'); a.position.copy(p); g.add(a, bond(V(0, 0, 0), p, .06)); }
  return g;
}
function nitrogen() { const g = new THREE.Group(), a = atom('N'), b = atom('N'); a.position.x = -.36; b.position.x = .36; g.add(a, b, bond(V(-.36, 0, 0), V(.36, 0, 0), .1)); return g; }
const UP = V(0, 1, 0);
const orient = (g, dir) => g.quaternion.setFromUnitVectors(UP, dir.clone().normalize());

export default {
  title: 'ALD atomic layer deposition — chamber cross-section and surface reactions (Al₂O₃, TMA/H₂O)',
  spec: 'Substrate: Si wafer (p-type, (100) face) + native oxide SiO₂ ~1–2 nm (surface -OH terminated) · molecule size and chamber size are on different scales',
  view: { pos: [3.0, 7.9, 18.5], target: [1.3, 3.3, 0] },
  exposure: .92,
  aspect: 1.75, shadowBox: 11, clipZ: 0,
  build(ctx) {
    const { add, label, explode } = ctx;
    const steel = M.steel(), sect = M.section();

    // ===== chamber =====
    const C = add(new THREE.Group()); C.position.set(-2.6, 1.6, 0);
    const body = ctx.lathe([[.55, 0], [2.7, 0], [2.7, 2.22], [3.0, 2.22], [3.0, 2.4], [2.5, 2.4], [2.5, .25], [.55, .25], [.55, 0]], steel, { capMat: sect });
    C.add(body);
    for (let i = 0; i < 3; i++) { // support legs
      const a = i * 2 * Math.PI / 3 + .5, leg = ctx.cyl(.09, 1.6, M.steelDark(), { cut: false });
      leg.position.set(Math.sin(a) * 2.3, -.8, Math.cos(a) * 2.3); C.add(leg);
    }
    // lid + gas system (lifts together when exploded)
    const lidG = new THREE.Group(); C.add(lidG);
    lidG.add(ctx.lathe([[.17, 2.4], [3.0, 2.4], [3.0, 2.7], [.17, 2.7], [.17, 2.4]], M.steel(), { capMat: sect }));
    // O-ring (Viton) — cut away by one section quadrant
    const oring = new THREE.Mesh(undefined, M.plastic('#1b1b1d', { roughness: .6 })), oG = new THREE.Group();
    oring.rotation.x = -Math.PI / 2; oG.add(oring); oG.position.y = 2.4; lidG.add(oG);
    ctx.onCut((f) => { const open = f * Math.PI / 2; oring.geometry?.dispose(); oring.geometry = new THREE.TorusGeometry(2.78, .035, 8, 96, Math.PI * 2 - open); oG.rotation.y = Math.PI / 4 + open / 2 - Math.PI / 2; });
    // showerhead (gas distribution plate) + holes
    const shG = new THREE.Group(); C.add(shG);
    shG.add(ctx.lathe([[.17, 2.02], [2.38, 2.02], [2.38, 2.4], [2.3, 2.4], [2.3, 2.12], [.17, 2.12], [.17, 2.02]], M.steel({ color: '#d9dde3' }), { capMat: sect }));
    const holes = [];
    for (let x = -2.1; x <= 2.1; x += .22) for (let z = -2.1; z <= 2.1; z += .22) {
      const xx = x + ((Math.round(z / .22) & 1) * .11), r = Math.hypot(xx, z);
      if (r < 2.15 && r > .25 && !(xx > 0 && z > 0)) holes.push([xx, z]);
    }
    const hm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .03, .012, 10), new THREE.MeshBasicMaterial({ color: '#14171b' }), holes.length);
    holes.forEach(([x, z], i) => hm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 2.014, z)));
    hm.userData.noShadow = true; shG.add(hm);
    // heater chuck (AlN ceramic) + shaft
    const chuck = ctx.cyl(1.95, .32, M.ceramic({ color: '#dcd8cf' }), { cut: false }); chuck.position.y = 1.11; C.add(chuck);
    const ring = ctx.cyl(2.0, .06, M.steelDark(), { cut: false }); ring.position.y = .97; C.add(ring);
    const shaft = ctx.cyl(.34, 1.9, M.steel(), { cut: false }); shaft.position.y = .0; C.add(shaft);
    // substrate (wafer)
    const wafer = ctx.cyl(1.5, .035, M.si(1.5), { cut: false, seg: 96 }); wafer.position.y = 1.29; C.add(wafer);
    const notch = ctx.box(.06, .036, .05, M.ceramic({ color: '#dcd8cf' }), { cut: false }); notch.position.set(0, 1.29, -1.49); C.add(notch);
    // quartz viewport (rear wall)
    const vp = ctx.cyl(.46, .05, M.quartz(), { cut: false }); vp.rotation.x = Math.PI / 2; vp.position.set(0, 1.35, -2.47); C.add(vp);
    const vpF = new THREE.Mesh(new THREE.TorusGeometry(.5, .05, 10, 48), M.steelDark()); vpF.position.set(0, 1.35, -2.46); C.add(vpF);
    // pump port (bottom, front left) -> throttle valve -> vacuum pump
    const pp = [-1.45, .0, 1.45];
    const port = ctx.cyl(.3, 1.0, M.steel(), { cut: false }); port.position.set(pp[0], -.45, pp[2]); C.add(port);
    const thr = ctx.cyl(.42, .22, M.steelDark(), { cut: false }); thr.position.set(pp[0], -.55, pp[2]); C.add(thr);
    const thrA = ctx.box(.34, .26, .26, M.plastic('#2c3440'), { cut: false, r: .04 }); thrA.position.set(pp[0] - .55, -.55, pp[2]); C.add(thrA);
    C.add(ctx.tube([[pp[0], -.9, pp[2]], [pp[0], -1.15, pp[2]], [pp[0] - 1.6, -1.15, pp[2]]], .26, M.steel(), .3));
    const pump = ctx.box(1.5, .95, 1.0, M.plastic('#3d5a80', { metalness: .3, roughness: .35 }), { cut: false, r: .1 }); pump.position.set(pp[0] - 2.25, -1.12, pp[2]); C.add(pump);
    const fins = ctx.box(1.3, .7, .02, M.steelDark(), { cut: false }); fins.position.set(0, 0, .51); pump.add(fins);
    // gas supply: inlet -> manifold -> 3 ALD valves -> TMA vessel / H₂O vessel / N₂ (MFC)
    const gas = new THREE.Group(); lidG.add(gas);
    const tubeM = M.steel({ roughness: .22 });
    gas.add(ctx.tube([[0, 2.12, 0], [0, 3.6, 0], [0, 3.6, -1.6]], .11, tubeM));
    const inletF = ctx.cyl(.26, .14, M.steelDark(), { cut: false }); inletF.position.y = 2.78; gas.add(inletF);
    gas.add(ctx.tube([[-1.4, 3.6, -1.6], [1.4, 3.6, -1.6]], .1, tubeM));
    const srcX = [-1.4, 0, 1.4], valves = [];
    srcX.forEach((x, i) => {
      gas.add(ctx.tube([[x, 3.6, -1.6], [x, 3.6, -3.2], [x, 3.25, -3.2]], .07, tubeM));
      const vb = ctx.cyl(.15, .28, M.steel(), { cut: false }); vb.position.set(x, 3.6, -2.15); gas.add(vb);
      const act = ctx.cyl(.17, .3, M.plastic('#8a9099'), { cut: false }); act.position.set(x, 3.89, -2.15); gas.add(act);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshStandardMaterial({ color: '#333', emissive: '#000' }));
      lamp.position.set(x, 4.08, -2.15); lamp.userData.noShadow = true; gas.add(lamp); valves.push(lamp);
    });
    const shelf = ctx.box(4.2, .1, 1.4, M.steelDark(), { cut: false }); shelf.position.set(0, 2.06, -3.2); gas.add(shelf);
    const bottle = (x, col) => {
      const b = new THREE.Group(); b.position.set(x, 2.11, -3.2);
      const c1 = ctx.cyl(.34, .95, M.steel(), { cut: false }); c1.position.y = .48; b.add(c1);
      const d = new THREE.Mesh(new THREE.SphereGeometry(.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.steel()); d.position.y = .95; b.add(d);
      const band = ctx.cyl(.345, .14, M.plastic(col), { cut: false }); band.position.y = .55; b.add(band);
      gas.add(b); return b;
    };
    const tmaB = bottle(-1.4, '#7b4fc9'), h2oB = bottle(0, '#1f9bb5');
    const mfc = ctx.box(.42, .62, .7, M.plastic('#5b6b7d', { metalness: .2 }), { cut: false, r: .05 }); mfc.position.set(1.4, 2.95, -3.2); gas.add(mfc);
    const scr = ctx.box(.02, .14, .3, new THREE.MeshBasicMaterial({ color: '#36e07a' }), { cut: false }); scr.position.set(.22, .12, 0); mfc.add(scr);
    gas.add(ctx.tube([[1.4, 2.64, -3.2], [1.4, 2.5, -3.2], [2.6, 2.5, -3.2]], .06, tubeM));

    explode(lidG, [0, 1.7, 0]); explode(shG, [0, .95, 0]); explode(wafer, [0, .5, 0]);

    // gas-flow particles
    const NP = 320, pm = new THREE.MeshStandardMaterial({ color: '#9b5de5', emissive: '#4a1f8a', roughness: .4, transparent: true, opacity: .9 });
    const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 8, 6), pm, NP); parts.userData.noShadow = true; C.add(parts);
    const pdat = [...Array(NP)].map((_, i) => { const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 999)) * 2.0; let x = Math.sin(a) * r, z = Math.cos(a) * r; if (x > 0 && z > 0) x = -x; return { x, z, ph: rnd(i + 55) }; });
    const mtx = new THREE.Matrix4(), pv = new THREE.Vector3(), port0 = V(pp[0] * .85, .3, pp[2] * .85);

    // ===== surface zoom (molecules) =====
    const Z = add(new THREE.Group()); Z.position.set(5.6, 2.6, .4); Z.scale.setScalar(.5);
    const bulk = ctx.box(10.4, 2.6, 7.4, M.siBulk(), { cut: false }); bulk.position.y = -2.75; Z.add(bulk);
    const ox = ctx.box(10.4, 1.25, 7.4, M.film('#b9b3c9', { transparent: true, opacity: .75, roughness: .3 }), { cut: false }); ox.position.y = -.85; Z.add(ox);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(10.6, 11.4, 7.6)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .55 }));
    frame.position.y = 1.6; Z.add(frame);
    const sites = [];
    for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 3; iz++) {
      const g = new THREE.Group(); g.position.set(-3.6 + ix * 2.4, 0, -2.2 + iz * 2.2); Z.add(g);
      const si = atom('Si'); si.position.y = -.95; g.add(si, atom('O'), bond(V(0, -.95, 0), V(0, 0, 0)));
      const oh = new THREE.Group(), h = atom('H'); h.position.y = .62; oh.add(h, bond(V(0, 0, 0), V(0, .62, 0), .06)); g.add(oh);
      const alB = bond(V(0, 0, 0), V(0, 1.55, 0)); g.add(alB);
      const tma = new THREE.Group(), al = atom('Al'); tma.add(al); const me = [];
      for (let k = 0; k < 3; k++) { const m = methyl(); tma.add(m); me.push(m); }
      const oh2 = [hydroxyl(), hydroxyl()]; oh2.forEach((o) => tma.add(o));
      g.add(tma);
      const ch4 = [methane(), methane(), methane()], w = [water(), water()];
      ch4.forEach((c) => Z.add(c)); w.forEach((x) => Z.add(x));
      sites.push({ g, oh, alB, tma, me, oh2, ch4, w, r: rnd(ix * 7 + iz * 3 + 1), r2: rnd(ix * 5 + iz * 11 + 7), r3: rnd(ix * 13 + iz * 2 + 3) });
    }
    // leftover molecules (no site free, bounce away)
    const extraT = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); g.add(atom('Al')); for (let k = 0; k < 3; k++) { const m = methyl(); const f = k * 2 * Math.PI / 3; m.position.set(Math.cos(f), 0, Math.sin(f)); orient(m, m.position); g.add(m); } Z.add(g); return g; });
    const extraW = [0, 1, 2].map(() => { const g = water(); Z.add(g); return g; });
    const n2 = [...Array(9)].map(() => { const g = nitrogen(); Z.add(g); return g; });
    const alox = ctx.box(10.2, .5, 7.2, M.film('#9fb7d6', { transparent: true, opacity: 0, transmission: .3 }), { cut: false }); alox.position.y = 1.55; alox.userData.noShadow = true; Z.add(alox);
    // magnifier: ring on the wafer -> zoom frame
    const loupe = new THREE.Mesh(new THREE.TorusGeometry(.22, .025, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); loupe.rotation.x = -Math.PI / 2; loupe.position.set(.85, .03, .6); wafer.add(loupe);
    const lg = new THREE.BufferGeometry().setFromPoints([V(), V(), V(), V()]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);
    const corners = [V(-5.3, -4.1, 3.8), V(-5.3, 7.3, 3.8)];

    // ===== labels =====
    label(body, 'Chamber wall', 'SUS316L', { at: [-2.15, 1.75, -1.6], dir: [-1, -.6] });
    label(shG, 'Showerhead', 'Showerhead', { at: [-1.7, 2.05, .9], sub: 'perforated plate that spreads the gas evenly', dir: [-1, -.2] });
    label(gas, 'Gas inlet', 'Gas inlet', { at: [0, 3.2, 0], dir: [-1, -.3] });
    label(chuck, 'Heater chuck', 'Heater chuck', { at: [-1.6, 0, .9], sub: 'AlN ceramic, built-in heater', dir: [-1, .3] });
    label(wafer, 'Si wafer', 'p-type (100)', { at: [.9, .02, -.2], sub: 'native oxide SiO₂ ~1–2 nm · -OH terminated', dir: [.1, 1] });
    label(vp, 'Viewport', 'Quartz viewport', { at: [0, .4, 0], dir: [.3, -1] });
    label(thr, 'Throttle valve', 'Throttle valve', { at: [.3, 0, .3], sub: 'sets the chamber pressure', dir: [.6, .6] });
    label(pump, 'Vacuum pump', 'Dry pump', { at: [-.5, .3, .5], dir: [-1, .4] });
    label(port, 'Pump port', 'Pump port', { at: [.3, .4, 0], dir: [1, .4] });
    label(tmaB, 'TMA vessel', 'Al(CH₃)₃', { at: [0, 1.1, 0], dir: [-1, -.6] });
    label(h2oB, 'H₂O vessel', 'Water', { at: [0, 1.1, 0], dir: [-.1, -1] });
    label(mfc, 'N₂ flow controller', 'MFC', { at: [0, .3, 0], dir: [.5, -1] });
    label(gas, 'ALD valve', 'ALD valve ×3', { at: [1.4, 4.08, -2.15], sub: 'opens and closes on a 0.1 s scale', dir: [.4, -1] });
    label(bulk, 'Si substrate (p-type, (100))', 'Bulk Si', { at: [5.2, -.6, 3.7], dir: [1, .3] });
    label(ox, 'Native oxide SiO₂', 'Native oxide ~1–2 nm', { at: [5.2, 0, 3.7], dir: [1, 0] });
    const s0 = sites[11], s1 = sites[0];
    label(s0.oh, '-OH surface hydroxyls', 'Hydroxyl', { at: [0, .62, 0], steps: [0], dir: [1, -.4] });
    label(s1.tma, 'TMA', 'Al(CH₃)₃', { steps: [0], dir: [-1, -.5] });
    label(s1.ch4[0], 'CH₄ by-product', 'Methane', { steps: [0, 1], dir: [-1, -.2] });
    label(extraT[1], 'Excess TMA', 'no site left -> bounces off', { steps: [0, 1], dir: [1, -.6] });
    label(n2[4], 'N₂ purge', 'Purge', { steps: [1, 3], dir: [1, -.5] });
    label(sites[5].w[0], 'H₂O', 'Water pulse', { steps: [2], dir: [1, -.6] });
    label(sites[3].oh2[0], '-Al-OH', 'new hydroxyls', { steps: [2, 3], dir: [-1, -.4] });
    label(alox, 'One Al₂O₃ layer', '1 cycle ≈ about 1 Å', { at: [5, .25, 3.6], steps: [3], dir: [1, -.2] });

    const steps = [
      { name: 'TMA pulse', dur: 8, text: 'The TMA valve opens and Al(CH₃)₃ enters and attaches one per -OH site (-O-Al(CH₃)₂ + CH₄↑). Once the sites are full, extra TMA cannot attach and bounces off — a self-limiting reaction.' },
      { name: 'N₂ purge', dur: 6, text: 'Only N₂ flows, sweeping leftover TMA and the CH₄ by-product toward the pump. This step prevents gas-phase mixing that would grow the film like CVD.' },
      { name: 'H₂O pulse', dur: 8, text: 'H₂O enters, converts the -CH₃ on Al to -OH, and CH₄ leaves. The surface is covered with -OH again and ready for the next TMA.' },
      { name: 'N₂ purge', dur: 6, text: 'Sweeping out leftover H₂O and CH₄ leaves one Al₂O₃ layer (roughly 1 Å) grown. The number of repeats of these four steps sets the thickness in atomic-layer units.' },
    ];
    const gasCol = [['#9b5de5', '#4a1f8a'], ['#a8cfff', '#2b5a99'], ['#2ec4d6', '#0e6670'], ['#a8cfff', '#2b5a99']];
    const valveOn = [[0, 2], [2], [1, 2], [2]];

    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        // valves · particles
        valves.forEach((l, i) => { const on = valveOn[step].includes(i); l.material.color.set(on ? '#36e07a' : '#444a52'); l.material.emissive.set(on ? '#1a9c4a' : '#000'); });
        pm.color.set(gasCol[step][0]); pm.emissive.set(gasCol[step][1]);
        const flow = step % 2 === 0 ? sm(0, .1, k) * (1 - sm(.8, 1, k) * .6) : 1;
        pdat.forEach((p, i) => {
          const u = (time * .35 + p.ph) % 1, on = rnd(i + 3) < flow;
          if (u < .35) { const s = u / .35; pv.set(p.x, 2.0 - s * .62, p.z); }
          else { const s = (u - .35) / .65, r = Math.hypot(p.x, p.z) || 1, e = V(p.x / r * 2.25, 1.0, p.z / r * 2.25); pv.set(p.x, 1.38, p.z).lerp(e, Math.min(1, s * 2)); if (s > .5) pv.lerp(port0, (s - .5) * 2); }
          mtx.makeScale(on ? 1 : 0, on ? 1 : 0, on ? 1 : 0).setPosition(pv);
          parts.setMatrixAt(i, mtx);
        });
        parts.instanceMatrix.needsUpdate = true;
        // surface reaction
        const p0 = ph(0), p1 = ph(1), p2 = ph(2), p3 = ph(3);
        for (const S of sites) {
          const land = .08 + .55 * S.r, t0 = land - .16;
          const landed = p0 >= land;
          S.oh.visible = !landed; S.alB.visible = landed;
          S.tma.visible = p0 > t0;
          if (!landed) { const f = sm(t0, land, p0); S.tma.position.set((S.r2 - .5) * 3 * (1 - f), 1.55 + (1 - f) * 5.5, (S.r3 - .5) * 3 * (1 - f)); S.tma.rotation.y = (1 - f) * 4 * S.r; }
          else { S.tma.position.set(0, 1.55, 0); S.tma.rotation.y = 0; }
          const re = sm(land, land + .06, p0); // two methyls tilt upward after reaction
          S.me.forEach((m, j) => {
            const f = j * 2 * Math.PI / 3, flat = V(Math.cos(f), 0, Math.sin(f));
            const up = j === 0 ? flat : V(j === 1 ? -.82 : .82, .58, 0);
            const d = flat.clone().lerp(up, re).normalize(); m.position.copy(d); orient(m, d);
            m.visible = j === 0 ? !landed : true;
          });
          // H₂O step: methyl -> OH
          S.oh2.forEach((o, j) => {
            const tb = .1 + .55 * (j ? S.r3 : S.r2), conv = p2 >= tb, d = V(j ? .82 : -.82, .58, 0).normalize();
            o.position.copy(d); orient(o, d); o.visible = conv; S.me[j + 1].visible = S.me[j + 1].visible && !conv;
            const w = S.w[j], tw = tb - .14, fw = sm(tw, tb, p2);
            w.visible = p2 > Math.max(tw, .001) && !conv; w.position.set(S.g.position.x + d.x * 1.1 + (1 - fw) * (S.r - .5) * 3, 1.55 + d.y * 1.1 + 1.0 + (1 - fw) * 4.5, S.g.position.z + (1 - fw) * (S.r2 - .5) * 2);
            // CH₄ formed
            const c = S.ch4[j + 1], ag = Math.max(0, p2 - tb);
            c.visible = conv && p3 < 1; c.position.set(S.g.position.x + d.x * 1.2 + p3 * 24 + ag * 3 * (S.r - .5), 1.55 + d.y + Math.min(3.2, ag * 30) + .6, S.g.position.z + (S.r3 - .5));
            if (c.position.x > 6.5) c.visible = false;
          });
          const c0 = S.ch4[0], a0 = Math.max(0, p0 - land);
          c0.visible = landed && p1 < 1; c0.position.set(S.g.position.x + 1 + p1 * 24 + a0 * 4 * (S.r - .5), 2.4 + Math.min(3.4, a0 * 28), S.g.position.z + (S.r2 - .5) * .8);
          if (c0.position.x > 6.5) c0.visible = false;
        }
        // leftover TMA / H₂O: arrives at a filled site and bounces off
        extraT.forEach((g, i) => {
          const a = .66 + i * .06, b = a + .1, f = p0 < b ? sm(a, b, p0) : 1 - sm(b, b + .12, p0) * .55;
          g.visible = p0 > a && p1 < 1;
          g.position.set(-3 + i * 2 + p1 * 22, 3.4 + (1 - f) * 3.2, (i % 2 - .5) * 2.4); g.rotation.set(i, time * .8 + i, 0);
          if (g.position.x > 6.5) g.visible = false;
        });
        extraW.forEach((g, i) => {
          const a = .72 + i * .06, b = a + .1, f = p2 < b ? sm(a, b, p2) : 1 - sm(b, b + .12, p2) * .55;
          g.visible = p2 > a && p3 < 1;
          g.position.set(-2 + i * 2.2 + p3 * 22, 3.4 + (1 - f) * 3.2, (i % 2 - .5) * 2); g.rotation.y = time + i;
          if (g.position.x > 6.5) g.visible = false;
        });
        n2.forEach((g, i) => {
          const on = step === 1 || step === 3, u = (k * 1.4 + rnd(i + 40)) % 1;
          g.visible = on; g.position.set(-5 + u * 10, 3.2 + rnd(i + 70) * 3.4, (rnd(i + 90) - .5) * 6); g.rotation.set(0, i, time * 2 + i);
        });
        alox.material.opacity = .45 * sm(.2, .7, p3); alox.visible = p3 > .2;
        // magnifier line
        const a = loupe.getWorldPosition(V()), pos = lg.attributes.position;
        corners.forEach((c, i) => { const w = Z.localToWorld(c.clone()); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
