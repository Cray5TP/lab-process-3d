// HBM stack cross-section: microbump + underfill (left) vs Cu-Cu hybrid bonding (right) + D2W process + zoom on the bonding interface
import { THREE, M } from '../core.js';
import { swarm } from './sem.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (i) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

function waferTex() { // top of a 300 mm wafer: die grid + scribe lines
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#4c5260'; g.fillRect(0, 0, 1024, 1024);
  const dw = 52, dh = 64;
  for (let y = 4; y < 1024; y += dh + 6) for (let x = 4; x < 1024; x += dw + 6) {
    const r = Math.hypot(x + dw / 2 - 512, y + dh / 2 - 512); if (r > 470) continue;
    g.fillStyle = '#6d6a8a'; g.fillRect(x, y, dw, dh);
    g.fillStyle = '#8a86ad'; g.fillRect(x + 4, y + 4, dw - 8, dh * .45);
    g.fillStyle = '#b58a62'; for (let k = 0; k < 6; k++) g.fillRect(x + 6 + k * 7, y + dh - 14, 4, 6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function glow1(mesh, color, I) { // make the box and the section cap glow together
  for (const m of [mesh, ...mesh.children.filter((c) => c.isMesh && c.geometry.type === 'PlaneGeometry')]) { m.material.emissive?.set(color); m.material.emissiveIntensity = I; }
}

export default {
  title: 'HBM stacking and Cu-Cu hybrid bonding — die-to-wafer (D2W)',
  spec: 'Die (chip) = a piece cut from a wafer · wafer = 300 mm Si disc · the front cross-section places the two methods side by side for comparison (one product uses one method) · thickness and spacing exaggerated',
  view: { pos: [1.5, 8.5, 22], target: [.2, 1.6, -1.6] },
  aspect: 1.7, shadowBox: 13, clipZ: 0, clipSweep: 3.5, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const si = M.siBulk({ color: '#6b727c' }), cu = M.cu(), solder = M.steel({ color: '#d8dadd', roughness: .3, roughnessMap: null });
    const sicn = M.film('#a99fd0'), uf = M.film('#c9a46a', { transparent: true, opacity: .62 }), emc = M.plastic('#1d1f22', { roughness: .7 });

    // ===== package cross-section (front) =====
    const P = add(new THREE.Group());
    const sub = ctx.box(10, .5, 4.4, M.plastic('#1f5137', { roughness: .55 })); sub.position.y = .59; P.add(sub);
    for (const y of [-.17, -.06, .06, .17]) { const l = ctx.box(9.8, .025, 4.3, cu, { front: 1 }); l.position.y = y; sub.add(l); }
    const ballM = ctx.cutMat(solder); ballM.side = THREE.DoubleSide;
    const balls = new THREE.Group(); P.add(balls);
    for (let x = -4.5; x <= 4.5; x += .6) for (let z = -1.8; z <= 1.8; z += .6) { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 12), ballM); b.position.set(x, .17, z); balls.add(b); }
    const c4 = new THREE.Group(); P.add(c4);
    for (let x = -4.3; x <= 4.3; x += .35) for (let z = -1.6; z <= 1.6; z += .4) { const b = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), ballM); b.position.set(x, .93, z); c4.add(b); }
    const ip = ctx.box(9, .3, 3.6, si); ip.position.y = 1.17; P.add(ip);
    for (let x = -4.2; x <= 4.2; x += .42) { const t = ctx.box(.05, .3, .05, cu, { front: 2 }); t.position.set(x, 0, -.02); ip.add(t); }
    const rdl = ctx.box(9, .07, 3.6, M.film('#c7cbd3')); rdl.position.y = 1.355; P.add(rdl);
    for (const [y, x0, x1] of [[-.018, -2.6, -1.0], [.012, -2.3, -.7], [-.018, 1.0, 2.6], [.012, .7, 2.3]]) { const l = ctx.box(x1 - x0, .014, 3.4, cu, { front: 2 }); l.position.set((x0 + x1) / 2, y, 0); rdl.add(l); }
    const bumpRow = (parent, xs, y, h) => { // Cu pillar + SnAg solder cap
      for (const z of [0, -.5, -1.0]) for (const x of xs) {
        const p = ctx.cyl(.05, h * .55, cu, { front: 2, seg: 16 }); p.position.set(x, y + h * .275, z); parent.add(p);
        const s = ctx.cyl(.052, h * .45, solder, { front: 2, seg: 16 }); s.position.set(x, y + h * .775, z); parent.add(s);
      }
    };
    const gpu = ctx.box(2.9, .75, 3.0, M.siBulk({ color: '#5d646e' })); gpu.position.set(0, 1.5 + .375, 0); P.add(gpu);
    const gxs = []; for (let x = -1.25; x <= 1.26; x += .25) gxs.push(x);
    bumpRow(P, gxs, 1.39, .11);
    const gUf = ctx.box(2.9, .11, 3.0, uf, { front: 1 }); gUf.position.set(0, 1.445, 0); P.add(gUf);

    const TX = [-.7, -.42, -.14, .14, .42, .7];
    const stack = (cx, hybrid) => {
      const S = new THREE.Group(); S.position.x = cx; P.add(S);
      bumpRow(S, TX, 1.39, .11);
      const u0 = ctx.box(2.0, .11, 2.6, uf, { front: 1 }); u0.position.y = 1.445; S.add(u0);
      const dies = []; let y = 1.5;
      const hs = [.22, .16, .16, .16, .3];
      hs.forEach((h, i) => {
        if (i > 0 && !hybrid) { // microbump layer
          bumpRow(S, TX, y, .1); const u = ctx.box(2.0, .1, 2.6, uf, { front: 1 }); u.position.y = y + .05; S.add(u); y += .1;
        }
        const d = ctx.box(2.0, h, 2.6, i === 0 ? M.siBulk({ color: '#58606b' }) : si); d.position.y = y + h / 2; S.add(d); dies.push(d);
        if (i < 4) for (const x of TX) { const t = ctx.box(.05, h, .05, cu, { front: 2 }); t.position.set(x, 0, -.02); d.add(t); }
        if (hybrid && i > 0) { // bonding interface: SiCN layer + Cu pad
          const b = ctx.box(2.0, .04, 2.6, sicn, { front: 1 }); b.position.y = y; S.add(b);
          for (const z of [0, -.5, -1.0]) for (const x of TX) { const p = ctx.box(.13, .05, .13, cu, { front: 2 }); p.position.set(x, y, z - .02); S.add(p); }
        }
        y += h;
      });
      for (const [w, d, x, z] of [[.18, 2.95, -1.09, -.15], [.18, 2.95, 1.09, -.15], [2.0, .18, 0, -1.39]]) { // EMC mold (side · rear)
        const m = ctx.box(w, y - 1.5, d, emc); m.position.set(x, 1.5 + (y - 1.5) / 2, z); S.add(m);
      }
      dies.forEach((d, i) => explode(d, [0, .22 * i, 0]));
      return { S, dies, top: y };
    };
    const A = stack(-3.15, false), B = stack(3.15, true);
    explode(gpu, [0, .3, 0]);

    // ===== D2W: dies one by one onto a 300 mm wafer =====
    const W = add(new THREE.Group()); W.position.set(-9.2, 0, -4.2);
    const base = ctx.box(6.4, 1.0, 6.4, M.plastic('#3a4250', { metalness: .3, roughness: .4 }), { cut: false, r: .08 }); base.position.y = .5; W.add(base);
    const chuck = ctx.cyl(2.85, .22, M.ceramic(), { cut: false, seg: 96 }); chuck.position.y = 1.11; W.add(chuck);
    const wafer = ctx.cyl(2.7, .05, M.si(1.5, { map: waferTex(), color: '#ffffff', metalness: .65, roughness: .12 }), { cut: false, seg: 128 }); wafer.position.y = 1.245; W.add(wafer);
    wafer.material.map.rotation = 0;
    const cell = 2 * 2.7 * 58 / 1024, sites = [];
    for (let iy = 0; iy < 16; iy++) for (let ix = 0; ix < 18; ix++) {
      const x = -2.7 + (4 + ix * 58 + 26) / 1024 * 5.4, z = -2.7 + (4 + iy * 70 + 32) / 1024 * 5.4;
      if (Math.hypot(x, z) < 2.1) sites.push([x, z]);
    }
    const dieM = M.si(1.5, { color: '#7b8290' });
    const placed = sites.map(([x, z], i) => { const d = ctx.box(.24, .07, .3, dieM, { cut: false }); d.position.set(x, 1.31, z); W.add(d); return d; });
    const target = sites.reduce((b, s) => Math.hypot(s[0] - .6, s[1] - .9) < Math.hypot(b[0] - .6, b[1] - .9) ? s : b);
    const ti = sites.indexOf(target);
    const head = new THREE.Group(); W.add(head);
    const hb = ctx.box(.8, 1.2, .8, M.steel(), { cut: false, r: .06 }); hb.position.y = 1.0; head.add(hb);
    const tip = ctx.cyl(.14, .4, M.steelDark(), { cut: false }); tip.position.y = .25; head.add(tip);
    const arm = ctx.box(.5, .4, 3.5, M.plastic('#2f3a48', { metalness: .3 }), { cut: false }); arm.position.set(0, 1.5, -1.6); head.add(arm);
    const carried = ctx.box(.24, .07, .3, dieM, { cut: false }); carried.position.y = .02; head.add(carried);
    const heat = new THREE.PointLight('#ff7a2a', 0, 9); heat.position.set(0, 2.2, 0); W.add(heat);

    // ===== bonding interface zoom =====
    const Zm = add(new THREE.Group()); Zm.position.set(9.4, 2.7, 0); Zm.scale.setScalar(.6);
    const piece = (up) => {
      const g = new THREE.Group(), s = up ? 1 : -1;
      const b = ctx.box(6, 1.4, 3, M.siBulk({ color: up ? '#6a717b' : '#5c636d' })); b.position.y = s * 1.2; g.add(b);
      const d = ctx.box(6, .5, 3, sicn, { front: 1 }); d.position.y = s * .25; g.add(d);
      const pads = [-1.8, 0, 1.8].map((x) => {
        const p = ctx.box(.9, .36, 1.2, cu, { front: 2 }); p.position.set(x, s * .32, 0); g.add(p);
        const v = ctx.box(.3, 1.4, .3, cu, { front: 2 }); v.position.set(x, s * 1.2, 0); g.add(v); return p;
      });
      const mk = new THREE.Group(); mk.position.set(2.65, s * .25, .03); g.add(mk); // alignment mark (cross)
      const mkM = new THREE.MeshBasicMaterial({ color: '#ffd23f' });
      mk.add(new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .02), mkM), new THREE.Mesh(new THREE.BoxGeometry(.07, .5, .02), mkM));
      return { g, b, pads, d, mk, mkM };
    };
    const lo = piece(false), hi = piece(true); Zm.add(lo.g, hi.g);
    const IV = { pos: [11.5, 5.2, 11], target: [9.4, 2.6, 0] };
    const glow = ctx.box(6, .03, 3, new THREE.MeshBasicMaterial({ color: '#58e1ff', transparent: true, opacity: 0 }), { front: 3 }); Zm.add(glow);
    const merged = new THREE.Group(); Zm.add(merged);
    [-1.8, 0, 1.8].forEach((x, i) => {
      const m = ctx.box(.9, 1.0, 1.2, cu, { front: 3 }); m.position.x = x; merged.add(m);
      for (let k = 0; k < 3; k++) { const gb = ctx.box(.02, .55, 1.21, M.plastic('#5a2e14'), { front: 4 }); gb.position.set((rnd(i * 5 + k) - .5) * .6, (rnd(i * 7 + k) - .5) * .4, 0); gb.rotation.z = (rnd(i * 3 + k) - .5) * 1.6; m.add(gb); }
    });
    const cuAt = swarm(30, .07, '#e8935a', '#a04a10'); cuAt.position.z = .05; Zm.add(cuAt);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.6, 6.2, 3.4)), new THREE.LineBasicMaterial({ color: '#6a7a8c', transparent: true, opacity: .5 }));
    frame.position.y = .3; Zm.add(frame);
    const lens = new THREE.Mesh(new THREE.TorusGeometry(.32, .03, 8, 40), new THREE.MeshBasicMaterial({ color: '#e2a400' })); lens.position.set(3.15 + .42, 1.88, .02); P.add(lens);
    const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
    const leader = new THREE.LineSegments(lg, new THREE.LineDashedMaterial({ color: '#e2a400', dashSize: .15, gapSize: .1 })); add(leader);

    // ===== labels (3–6 per step · the rest via the label button) =====
    label(sub, 'Package substrate', 'Organic substrate', { at: [-4.6, 0, 0], dir: [-1, .2] });
    label(balls.children[3], 'Solder ball', 'BGA', { dir: [-1, .6] });
    label(c4.children[30], 'C4 bump', 'C4 bump', { dir: [-1, .3] });
    label(ip, 'Silicon interposer', 'Si interposer', { at: [-4.3, 0, 0], sub: 'connects top and bottom via TSVs', dir: [-1, 0] });
    label(rdl, 'RDL wiring', 'thousands of lines between GPU and HBM', { at: [-1.8, 0, 0], dir: [.2, 1] });
    label(gpu, 'GPU/SoC die', 'Logic', { at: [0, .38, -.4], dir: [0, -1] });
    label(A.dies[0], 'Base (logic) die', 'Base die', { at: [-1, 0, 0], dir: [-1, 0] });
    label(A.dies[1].children[0], 'TSV', 'Cu through-via', { dir: [.4, .9] });
    label(B.S, 'EMC mold', 'Epoxy mold', { at: [1.09, 1.9, -.2], dir: [1, .3] });
    label(wafer, 'Wafer (300 mm Si disc)', 'Target wafer', { at: [-2.2, 0, .9], sub: 'base dies not yet diced', dir: [-1, .3], steps: [0] });
    label(carried, 'Die (chip)', 'Core DRAM die', { sub: 'piece cut from another wafer', dir: [1, -.5], steps: [0] });
    label(hb, 'Bonding head', 'Pick & place', { at: [-.4, .2, 0], dir: [-1, -.3], steps: [0] });
    label(hi.b, 'top: core DRAM die', 'Die (flipped and attached)', { at: [3, .3, 0], dir: [1, -.3], steps: [1] });
    label(lo.b, 'bottom: base wafer', 'Wafer side', { at: [3, -.3, 0], dir: [1, .3], steps: [1, 3] });
    label(hi.mk, 'Alignment mark', 'Alignment mark', { dir: [1, -.6], steps: [1] });
    label(lo.pads[2], 'Cu pad', 'Cu pad', { at: [.45, 0, 0], dir: [1, -.1], steps: [1] });
    label(lo.d, 'SiCN/SiO₂ dielectric', 'Bonding dielectric', { at: [-3, 0, 0], dir: [-1, .2], steps: [1, 2] });
    label(glow, 'dielectric-to-dielectric bonding at room temperature', 'plasma-activated surface', { at: [-2.4, 0, 0], steps: [2], dir: [-1, -.4] });
    label(lo.pads[0], 'Cu dished (dishing) -> gap', 'Recess · a few nm (exaggerated)', { at: [0, .18, 0], steps: [2], dir: [-1, .6] });
    label(hi.pads[1], 'Cu thermal expansion -> fills the gap', 'Cu expands more than the dielectric', { at: [0, -.2, 0], steps: [3], dir: [-1, -.8] });
    label(hi.b, 'anneal: heat the whole wafer', 'Anneal', { at: [-2.4, .3, 0], steps: [3], dir: [-1, -.4] });
    label(merged.children[1], 'Cu atoms diffuse across the interface', 'grains connect = one piece', { at: [0, 0, 0], steps: [4], dir: [-1, -.8] });
    label(A.S, 'Conventional: microbump', 'Cu pillar · SnAg + underfill', { at: [0, A.top + .05, -.6], sub: 'gap between dies', dir: [-.3, -1], steps: [4] });
    label(B.S, 'Hybrid bonding', 'Cu-Cu + SiCN/SiO₂', { at: [0, B.top + .05, -.6], sub: 'no bumps -> thinner at the same number of tiers', dir: [.3, -1], steps: [4] });
    label(A.dies[2], 'Core DRAM die', 'Core die ×4 (actually 8–16 tiers)', { at: [-1, 0, 0], dir: [-1, -.1], steps: [4] });

    const steps = [
      { name: 'Die onto the wafer', dur: 6, view: { pos: [-3.5, 7.5, 12.5], target: [-5.6, 1.6, -2.2] }, text: 'A bonding head picks up a core DRAM die (chip) cut from its wafer and moves it to a spot on the 300 mm wafer where the base dies are still intact. This way of attaching a die to a wafer is called D2W.' },
      { name: 'Alignment', dur: 6, view: IV, text: 'Zoomed in, the Cu pads and alignment marks of the top die and the bottom wafer are matched. The pad pitch is a few µm, so even a tiny misalignment becomes a bonding defect.' },
      { name: 'Room-temperature dielectric bonding', dur: 6, view: IV, text: 'When plasma-activated SiCN/SiO₂ faces touch they bond immediately at room temperature (blue line). The Cu pads are slightly recessed, so a gap still remains.' },
      { name: 'Anneal -> Cu expansion', dur: 6, view: IV, text: 'Heating the whole wafer makes Cu expand more than the dielectric, fill the recessed gap and bring the pads into contact. The dielectric bond also becomes stronger.' },
      { name: 'Cu diffusion bonding · done', dur: 7, view: { pos: [5.5, 6.5, 17.5], target: [4.6, 2.2, -.6] }, text: 'Cu atoms diffuse across the interface and the two pads become one piece. With no bumps or underfill the gap between tiers is almost zero, so more tiers fit in the same height and heat escapes better.' },
    ];
    return {
      steps,
      update({ step, k, time }) {
        const ph = (n) => step > n ? 1 : step < n ? 0 : k;
        const p0 = ph(0), p1 = ph(1), p2 = ph(2), p3 = ph(3), p4 = ph(4);
        // D2W head: 0 transfer -> 1 fine alignment -> 2 lower and attach
        const [tx, tz] = target, al = sm(0, .85, p0), fine = sm(.1, .8, p1), down = sm(.05, .5, p2);
        head.position.set(tx + (1 - al) * 1.6 + (1 - fine) * .03 * Math.sin(time * 9), 1.33 + (1 - al) * 1.4 + (1 - down) * .55 - down * .02 + sm(.7, 1, p2) * 1.4, tz + (1 - al) * -1.2);
        carried.visible = p2 < .5; placed[ti].visible = p2 >= .5;
        placed.forEach((d, i) => { if (i !== ti) d.visible = rnd(i) < .55 || step >= 4 && rnd(i + 9) < sm(0, 1, p4 * 1.4); });
        const hot = sm(0, .3, p3) * (1 - sm(.3, .9, p4));
        heat.intensity = hot * 40;
        // zoomed interface: lateral offset -> alignment -> descend into contact
        hi.g.position.set((1 - fine) * 1.3, (1 - down) * 1.1 + (1 - fine) * .3, 0);
        const ok = fine > .98;
        for (const pc of [lo, hi]) { pc.mk.visible = step <= 2; pc.mkM.color.set(ok ? '#36e07a' : '#ffd23f'); }
        glow.material.opacity = sm(.4, .6, p2) * (1 - sm(.6, 1, p4)) * (step === 2 ? .6 + .4 * Math.sin(time * 6) : .7);
        const ex = 1 + .39 * sm(.15, .8, p3);
        for (const [pp, s] of [[lo.pads, -1], [hi.pads, 1]]) pp.forEach((p) => { p.scale.y = ex; p.position.y = s * (.5 - .18 * ex); p.visible = p4 < .3; glow1(p, '#ff8a3d', step === 3 ? hot * (.4 + .3 * Math.sin(time * 5)) : 0); });
        merged.visible = p4 >= .3;
        for (const pc of [lo, hi]) glow1(pc.b, '#ff5a1a', hot * .45);
        // Cu atom diffusion (crossing back and forth over the interface)
        for (let i = 0; i < 30; i++) { const x = [-1.8, 0, 1.8][i % 3] + (rnd(i) - .5) * .7, u = Math.sin(time * 1.5 + rnd(i + 4) * 6.28); cuAt.userData.put(i, new THREE.Vector3(x, u * .35, 0), step === 4 ? sm(.2, .4, k) : 0); }
        cuAt.instanceMatrix.needsUpdate = true;
        // magnifier line
        const a = lens.getWorldPosition(new THREE.Vector3()), pos = lg.attributes.position;
        [[-3.3, 3.4, 1.7], [-3.3, -2.8, 1.7]].forEach((c, i) => { const w = Zm.localToWorld(new THREE.Vector3(...c)); pos.setXYZ(i * 2, a.x, a.y, a.z); pos.setXYZ(i * 2 + 1, w.x, w.y, w.z); });
        pos.needsUpdate = true; leader.computeLineDistances();
      },
    };
  },
};
