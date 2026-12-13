// Four-point-probe sheet resistance + van der Pauw · Hall measurement: probe head cross-section, current lines in the film, electromagnet and Lorentz force
import { THREE, M } from '../core.js';
import { V, rnd, sm, beamMat, rod, ring, screen, swarm, coilMat, ironSect } from './sem.js';

export default {
  title: 'Four-point-probe sheet resistance · van der Pauw Hall measurement — why current and voltage terminals are separate',
  spec: 'Sample: n-type oxide film on a glass substrate · four-point probe in a line with spacing s ≈ 1 mm · Hall sample is a ~1 cm × 1 cm square piece with In contacts at the four corners · sizes exaggerated',
  view: { pos: [-.2, 6.4, 17], target: [-.3, 1.4, 0] },
  aspect: 1.75, shadowBox: 9, clipZ: 0, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    // ================= four-point probe =================
    const F = add(new THREE.Group()); F.position.x = -3.6;
    const bench = ctx.box(5.4, .3, 3.6, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .05 }); bench.position.y = .15; F.add(bench);
    const stage = ctx.box(3.4, .2, 2.4, M.steel({ color: '#cfd4da' }), { r: .03 }); stage.position.y = .4; F.add(stage);
    const glass = ctx.box(3.0, .12, 2.0, M.glass(), { cut: false }); glass.position.y = .56; F.add(glass);
    const oxf = ctx.box(3.0, .015, 2.0, M.film('#d6cf9e', { transparent: true, opacity: .6, roughness: .08 }), { cut: false }); oxf.position.y = .627; F.add(oxf);
    const Ytop = .635, s = .42, px = [-1.5, -.5, .5, 1.5].map((i) => i * s);
    // head (cross-section): 4 spring probes in a cylindrical housing
    const head = new THREE.Group(); F.add(head);
    head.add(ctx.lathe([[.2, 1.2], [.95, 1.2], [.95, 2.3], [.2, 2.3], [.2, 2.22], [.87, 2.22], [.87, 1.28], [.2, 1.28], [.2, 1.2]], M.steel(), { capMat: M.section() }));
    const insul = ctx.box(1.6, .14, .3, M.plastic('#e8e2d0', { roughness: .5 }), { cut: false }); insul.position.y = 1.36; head.add(insul);
    const probes = px.map((x, i) => {
      const g = new THREE.Group(); g.position.x = x; head.add(g);
      const n = ctx.cyl(.022, .78, M.steel({ color: '#8b8f94', roughness: .2 }), { cut: false }); n.position.y = 1.0; g.add(n); // WC probe
      const tipc = new THREE.Mesh(new THREE.ConeGeometry(.022, .06, 12), M.steel({ color: '#8b8f94' })); tipc.rotation.x = Math.PI; tipc.position.y = .58; g.add(tipc);
      const pts = []; for (let a = 0; a <= 1; a += .01) pts.push(V(Math.cos(a * 50) * .055, 1.45 + a * .6, Math.sin(a * 50) * .055));
      const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, .009, 6), M.steel({ color: '#d8c49a' })); g.add(spring);
      const pl = ctx.cyl(.035, .65, M.steel({ color: '#cfd2d6' }), { cut: false }); pl.position.y = 1.75; g.add(pl);
      return g;
    });
    const arm = ctx.box(.3, .3, 1.8, M.steelDark(), { cut: false, r: .04 }); arm.position.set(0, 2.45, -.8); head.add(arm);
    const post = ctx.cyl(.14, 2.4, M.steel(), { cut: false }); post.position.set(0, 1.45, -1.6); F.add(post);
    // instrument: constant-current source (red line) · voltmeter (blue line)
    const inst = (x, col, txt) => {
      const g = new THREE.Group(); g.position.set(x, .3, -1.45); F.add(g);
      const b = ctx.box(1.5, .75, .7, M.plastic('#2c323b', { metalness: .2 }), { cut: false, r: .05 }); b.position.y = .38; g.add(b);
      const sc = screen(1.0, .32, 200); sc.grp.position.set(0, .48, .36); sc.grp.scale.setScalar(.95); g.add(sc.grp);
      sc.g.fillStyle = '#071018'; sc.g.fillRect(0, 0, 200, 64); sc.g.fillStyle = col; sc.g.font = 'bold 26px sans-serif'; sc.g.fillText(txt, 12, 42); sc.tex.needsUpdate = true;
      for (const dx of [-.45, -.25]) { const j = ctx.cyl(.05, .06, M.plastic(col), { cut: false }); j.rotation.x = Math.PI / 2; j.position.set(dx, .2, .37); g.add(j); }
      return { g, b, sc };
    };
    const iSrc = inst(-1.6, '#ff5a4f', 'I  constant current'), vM = inst(1.3, '#5aa8ff', 'V  voltage');
    const wire = (pts, col) => { const w = ctx.tube(pts, .025, M.plastic(col, { roughness: .4 })); F.add(w); return w; };
    wire([[px[0], 2.1, 0], [px[0], 2.9, 0], [-1.8, 2.9, -.6], [-2.05, .5, -1.08]], '#d23b31');
    wire([[px[3], 2.1, 0], [px[3], 3.1, 0], [-1.85, 3.1, -.7], [-1.85, .5, -1.08]], '#d23b31');
    wire([[px[1], 2.1, 0], [px[1], 2.7, 0], [.85, 2.7, -.6], [.85, .5, -1.08]], '#2f7bd6');
    wire([[px[2], 2.1, 0], [px[2], 2.5, 0], [1.05, 2.5, -.6], [1.05, .5, -1.08]], '#2f7bd6');
    explode(head, [0, 1.0, 0]); explode(iSrc.g, [-.4, 0, -.6]); explode(vM.g, [.4, 0, -.6]);
    // current lines in the film (points flowing along dipole arcs)
    const a = px[3], NI = 90, cur = swarm(NI, .028, '#ffcf5a', '#c47a00'); F.add(cur);
    const arcs = [-2.2, -1.3, -.75, -.4, -.15, .15, .4, .75, 1.3, 2.2];
    const eqm = new THREE.LineBasicMaterial({ color: '#5aa8ff', transparent: true, opacity: .9 });
    const eq = [px[1], px[2]].map((x0) => { // equipotential line (circle) through the inner probe
      const cx = (x0 * x0 + a * a) / (2 * x0), r = Math.abs(cx - x0), pts = [];
      for (let i = 0; i <= 80; i++) { const t = i / 80 * Math.PI * 2, x = cx + r * Math.cos(t), z = r * Math.sin(t); if (Math.abs(x) < 1.5 && Math.abs(z) < 1.0) pts.push(V(x, Ytop + .004, z)); }
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), eqm); F.add(l); return l;
    });

    // ================= Hall · van der Pauw =================
    const H = add(new THREE.Group()); H.position.x = 3.4;
    const hb = ctx.box(5.0, .3, 3.6, M.plastic('#e7e9ec', { roughness: .6 }), { cut: false, r: .05 }); hb.position.y = .15; H.add(hb);
    // electromagnet: C-shaped iron yoke + pole pieces + copper coil (cross-section)
    const yk = M.steelDark({ color: '#5d636b' });
    const yB = ctx.box(.6, 3.4, 1.4, yk.clone()); yB.position.set(-1.9, 2.0, -.2); H.add(yB);
    const yT = ctx.box(2.3, .55, 1.4, yk.clone()); yT.position.set(-.95, 3.42, -.2); H.add(yT);
    const yBo = ctx.box(2.3, .55, 1.4, yk.clone()); yBo.position.set(-.95, .58, -.2); H.add(yBo);
    const magT = new THREE.Group(); H.add(magT);
    magT.add(ctx.lathe([[0, 2.2], [.55, 2.2], [.55, 3.15], [0, 3.15], [0, 2.2]], M.steelDark({ color: '#6a7078' }), { capMat: ironSect() }));
    magT.add(ctx.lathe([[.6, 2.4], [1.05, 2.4], [1.05, 3.12], [.6, 3.12], [.6, 2.4]], M.cu(), { capMat: coilMat() }));
    const magB = new THREE.Group(); H.add(magB);
    magB.add(ctx.lathe([[0, .85], [.55, .85], [.55, 1.75], [0, 1.75], [0, .85]], M.steelDark({ color: '#6a7078' }), { capMat: ironSect() }));
    magB.add(ctx.lathe([[.6, .88], [1.05, .88], [1.05, 1.6], [.6, 1.6], [.6, .88]], M.cu(), { capMat: coilMat() }));
    // sample board (PCB) + oxide/glass square + In contacts at four corners
    const smp = new THREE.Group(); smp.position.y = 1.98; H.add(smp);
    const pcb = ctx.box(2.4, .05, 1.6, M.plastic('#1f6b3a', { roughness: .5 }), { cut: false }); pcb.position.set(.55, -.07, 0); smp.add(pcb);
    const sq = ctx.box(.9, .05, .9, M.glass(), { cut: false }); smp.add(sq);
    const sqI = ctx.box(.9, .01, .9, M.film('#d6cf9e', { transparent: true, opacity: .65 }), { cut: false }); sqI.position.y = .03; smp.add(sqI);
    const CRN = [[-.45, .45], [.45, .45], [.45, -.45], [-.45, -.45]];
    const contacts = CRN.map(([x, z], i) => { const c = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 10), M.steel({ color: '#cfd2d6', roughness: .3 })); c.scale.y = .5; c.position.set(x, .04, z); smp.add(c);
      const w = ctx.tube([[x, .05, z], [x + (x > 0 ? .25 : .35), .2, z], [1.6, .05, z * 1.4]], .012, M.cu({ roughness: .3 })); smp.add(w); return c; });
    const sw = ctx.box(.9, .7, 1.2, M.plastic('#2c323b', { metalness: .2 }), { cut: false, r: .05 }); sw.position.set(2.05, .65, .9); H.add(sw);
    explode(magT, [0, .9, 0]); explode(magB, [0, -.5, 0]); explode(smp, [.8, 0, .9]);
    // magnetic-field arrow · electrons · charge accumulation
    const Bg = new THREE.Group(); H.add(Bg);
    for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3], [0, 0]]) { const r = rod(.012, .012, beamMat('#7dd3fc', .7, false)); r.userData.set(V(x, 1.8, z), V(x, 2.15, z)); Bg.add(r); const cn = new THREE.Mesh(new THREE.ConeGeometry(.04, .1, 12), new THREE.MeshBasicMaterial({ color: '#7dd3fc' })); cn.position.set(x, 2.2, z); Bg.add(cn); }
    const el = swarm(46, .026, '#4aa3ff', '#1d5fd6'); smp.add(el);
    const neg = swarm(14, .03, '#4aa3ff', '#1d5fd6'), pos = swarm(14, .03, '#ff6a5a', '#c0392b'); smp.add(neg, pos);
    const hiA = rod(.02, .02, beamMat('#ffcf5a', .9, false)), hiB = rod(.02, .02, beamMat('#5aa8ff', .9, false)); smp.add(hiA, hiB);

    // ===== equation screen (principle card) =====
    const card = screen(3.0, 1.35, 420); card.grp.position.set(-.1, 4.55, -1.8); add(card.grp);
    const CW = card.c.width, CH = card.c.height;
    let lastCard = -1;
    const drawCard = (i) => {
      const g = card.g; g.fillStyle = '#0b0e12'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#e8eef5'; g.font = 'bold 20px sans-serif';
      const L = [
        ['2-terminal: wire and contact resistance get mixed in', '-> current terminals ≠ voltage terminals (Kelvin)'],
        ['Rs = (π / ln2)·V / I ≈ 4.532·V / I', '(t ≪ s, wide film) · ρ = Rs·t'],
        ['exp(−πR_A/Rs) + exp(−πR_B/Rs) = 1', 'four corner contacts, shape doesn\'t matter'],
        ['n_s = I·B / (q·|V_H|)', 'μ = 1 / (q·n_s·Rs) · sign -> n/p type'],
      ][i];
      g.fillText(L[0], 16, 50); g.font = '17px sans-serif'; g.fillStyle = '#9fb3c8'; g.fillText(L[1], 16, 92);
      card.tex.needsUpdate = true;
    };

    // ===== labels =====
    label(probes[0], '4-point probe head', 'Four-point probe', { at: [-.4, 1.9, 0], sub: 'spring probes, spacing s ≈ 1 mm', dir: [-1, -.4], steps: [0, 1] });
    label(probes[0], 'Outer probes 1·4', 'current I', { at: [0, .6, 0], dir: [-1, .5], steps: [1] });
    label(probes[1], 'Inner probes 2·3', 'voltage V', { at: [0, .6, 0], dir: [-.2, 1], steps: [1] });
    label(iSrc.b, 'Constant-current source', 'Current source', { at: [0, .4, 0], dir: [-1, -.3], steps: [0, 1] });
    label(vM.b, 'High-input-resistance voltmeter', 'Voltmeter', { at: [0, .4, 0], sub: 'almost zero current -> contact resistance has no effect', dir: [1, -.3], steps: [0, 1] });
    label(oxf, 'Oxide film on glass', 'Thin film', { at: [1.3, 0, .9], dir: [1, .6], steps: [0, 1] });
    label(eq[0], 'Equipotential lines', 'Equipotential', { at: [0, 0, 0], dir: [-.5, 1], steps: [1] });
    label(sqI, 'Van der Pauw sample', '~1 cm square', { at: [-.4, 0, .4], dir: [-1, .6], steps: [2] });
    label(contacts[0], 'Contact 1', 'In', { dir: [-1, .3], steps: [2, 3] });
    label(contacts[1], 'Contact 2', 'In', { dir: [.3, 1], steps: [2, 3] });
    label(contacts[2], 'Contact 3', 'In', { dir: [1, -.3], steps: [2, 3] });
    label(contacts[3], 'Contact 4', 'In', { dir: [-1, -.4], steps: [2, 3] });
    label(sw, 'Switching matrix', 'Switch matrix', { dir: [1, .3], steps: [2] });
    label(yT, 'Electromagnet', 'Electromagnet', { at: [0, .3, 0], sub: 'iron yoke + copper coil', dir: [-.6, -1], steps: [3] });
    label(Bg, 'Magnetic field B', 'perpendicular to the film', { at: [.3, 2.2, .3], dir: [1, -.6], steps: [3] });
    label(neg, 'electron deflection', 'Lorentz force', { at: [.45, .05, .45], sub: '-> Hall voltage V_H (2–4)', dir: [1, .5], steps: [3] });

    const steps = [
      { name: 'Why separate terminals', dur: 6, text: 'If two wires carry current and measure voltage together, wire and contact resistance get mixed in and the film resistance is badly overestimated. So the terminals that carry current and the ones that measure voltage are separate (Kelvin measurement).' },
      { name: 'Four-point sheet resistance', dur: 8, view: { pos: [-3.2, 5.2, 7.5], target: [-3.6, .9, 0] }, text: 'A constant current I flows through the outer probes (1→4) and the voltage V between the two inner probes is measured. If the film is much thinner and wider than the probe spacing, Rs = 4.532·V/I (Ω/□). Near an edge, multiply by a correction factor.' },
      { name: 'Van der Pauw', dur: 8, view: { pos: [3.6, 6.0, 6.8], target: [3.5, 1.9, 0] }, text: 'With four contacts at the edge of an arbitrarily shaped sample, rotate the terminals to measure R_A (current 1→2, voltage 4–3) and R_B (current 2→3, voltage 1–4), then solve the van der Pauw equation for Rs.' },
      { name: 'Hall measurement', dur: 9, view: { pos: [4.4, 5.6, 8.5], target: [3.0, 2.0, 0] }, text: 'Apply a magnetic field B perpendicular to the film and run current along the diagonal (1→3): the Lorentz force pushes electrons to one side and a Hall voltage appears across the other diagonal (2–4). The sign gives n/p type; the magnitude gives carrier density and mobility.' },
    ];

    const ghost = []; [magT, yT].forEach((o) => o.traverse((m) => { if (m.material) ghost.push(m.material); }));
    const tmp = V();
    return {
      steps,
      update({ step, k, time, e }) {
        // probe lowering (step 0)
        const down = step === 0 ? sm(.2, .8, k) : 1;
        head.position.y = (1 - down) * .5; if (head.userData.base) head.userData.base.y = (1 - down) * .5;
        // current in the film
        const flow = step === 1 && e < .04;
        cur.visible = flow; eq.forEach((l) => { l.visible = flow; });
        if (flow) {
          for (let i = 0; i < NI; i++) {
            const c = arcs[i % arcs.length], R = Math.hypot(a, c), a0 = Math.atan2(-c, -a), a1 = Math.atan2(-c, a);
            let span = a1 - a0; if (c > 0) span = span > 0 ? span - Math.PI * 2 : span; else span = span < 0 ? span + Math.PI * 2 : span;
            const u = (time * .25 + rnd(i)) % 1, t = a0 + span * u, x = R * Math.cos(t), z = c + R * Math.sin(t);
            cur.userData.put(i, tmp.set(x, Ytop + .01, z), Math.abs(x) < 1.5 && Math.abs(z) < 1 ? 1 : 0);
          }
          cur.instanceMatrix.needsUpdate = true;
        }
        // van der Pauw: R_A / R_B highlighted alternately
        const cr = (i) => V(CRN[i][0], .06, CRN[i][1]);
        hiA.visible = hiB.visible = step >= 2;
        if (step === 2) { const A = k < .5; hiA.userData.set(cr(A ? 0 : 1), cr(A ? 1 : 2)); hiB.userData.set(cr(A ? 3 : 0), cr(A ? 2 : 3)); }
        if (step === 3) { hiA.userData.set(cr(0), cr(2)); hiB.userData.set(cr(1), cr(3)); }
        // Hall: B on, electrons flow 3→1 and are pushed toward side 2
        const Bon = step === 3 ? sm(0, .25, k) : 0;
        Bg.visible = Bon > .02; Bg.children.forEach((m) => { if (m.material) m.material.opacity = .7 * Bon; });
        el.visible = step === 3;
        if (el.visible) {
          const side = V(.707, 0, .707);
          for (let i = 0; i < 46; i++) { const u = (time * .22 + rnd(i)) % 1, off = (rnd(i + 5) - .5) * .5, p = cr(2).lerp(cr(0), u); p.addScaledVector(V(-.707, 0, .707).cross(V(0, 1, 0)).normalize(), 0); p.add(V(.707, 0, .707).multiplyScalar(off + Bon * .18 * Math.sin(Math.PI * u))); p.x = Math.max(-.43, Math.min(.43, p.x)); p.z = Math.max(-.43, Math.min(.43, p.z)); p.y = .045; el.userData.put(i, p, 1); }
          el.instanceMatrix.needsUpdate = true;
        }
        neg.visible = pos.visible = step === 3 && Bon > .3;
        if (neg.visible) { for (let i = 0; i < 14; i++) { const t = (i / 13 - .5) * .7; neg.userData.put(i, tmp.set(.38 + t * .3, .05, .38 - t * .3), 1); pos.userData.put(i, tmp.set(-.38 + t * .3, .05, -.38 - t * .3), 1); } neg.instanceMatrix.needsUpdate = pos.instanceMatrix.needsUpdate = true; }
        const op = step >= 2 ? .22 : 1; ghost.forEach((m) => { m.transparent = op < 1; m.opacity = op; m.depthWrite = op === 1; });
        if (step !== lastCard) { drawCard(step); lastCard = step; }
      },
    };
  },
};
