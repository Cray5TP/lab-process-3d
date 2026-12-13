// Confocal Raman microscope: 532 nm laser -> line filter -> mirror -> edge filter (dichroic mirror) -> objective -> specimen (bare Si)
// -> returning light: edge filter (blocks Rayleigh) -> confocal pinhole -> spectrometer (slit · mirror · grating) -> cooled CCD
// inset: Rayleigh/Stokes/anti-Stokes energy levels + Si 520 cm⁻¹ spectrum
import { THREE, M } from '../core.js';
import { V, sm, glow, beam, arrow, tag, tagAt, insetFrame, loupeLines, stream, phase, plotLine, gauss, board, shaft, path, optic, bisect, breadboard } from './surf-kit.js';

export default {
  title: 'Raman spectrometer — confocal microscope, grating spectrometer and Raman scattering',
  spec: 'Specimen: bare Si(100) wafer piece (native oxide ~1–2 nm) — crystalline Si optical phonon ≈520 cm⁻¹ reference · sizes exaggerated, different scales',
  view: { pos: [2.4, 8.4, 15.2], target: [2.4, 2.6, -.4] },
  aspect: 1.75, shadowBox: 10, noCut: true, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const D = 3.2, Yl = 3.6, Ys = 4.3, Yspec = 3.9, Ysm = 1.72; // top plate, laser height, spectrometer height, spectrometer floor, specimen top surface
    // ===== microscope body =====
    const body = new THREE.Group(); add(body);
    const base = ctx.box(3.0, .25, 2.4, M.plastic('#e4e6ea', { metalness: .2 }), { cut: false, r: .06 }); base.position.set(0, .7, -.2); body.add(base);
    const pillar = ctx.box(.8, D - .82, .7, M.plastic('#e4e6ea', { metalness: .2 }), { cut: false, r: .06 }); pillar.position.set(0, (D + .82) / 2, -1.15); body.add(pillar);
    const deck = ctx.box(9.4, .14, 2.6, M.steel({ color: '#b9bfc8', roughness: .4 }), { cut: false, r: .04 }); deck.position.set(.4, D, -.5); body.add(deck);
    for (const x of [-4.1, 4.9]) for (const z of [-1.6, .6]) { const l = ctx.cyl(.07, D - .07, M.steelDark(), { cut: false }); l.position.set(x, (D - .07) / 2, z); body.add(l); }
    // objective turret + objective
    const tur = ctx.cyl(.55, .16, M.steel({ color: '#d4d8de' }), { cut: false }); tur.position.set(0, D - .18, 0); body.add(tur);
    const obj = new THREE.Group(); body.add(obj);
    const o1 = ctx.cyl(.24, .5, M.steel({ color: '#e5e7eb', roughness: .2 }), { cut: false }); o1.position.set(0, D - .52, 0); obj.add(o1);
    const o2 = ctx.cyl(.12, .4, M.steel({ color: '#cfd3d9', roughness: .2 }), { cut: false, r2: .22 }); o2.position.set(0, D - .97, 0); obj.add(o2);
    const oBand = ctx.cyl(.245, .06, M.plastic('#facc15'), { cut: false }); oBand.position.set(0, D - .4, 0); obj.add(oBand);
    const oLens = ctx.cyl(.07, .02, M.film('#bfe3f0', { transparent: true, opacity: .7 }), { cut: false }); oLens.position.set(0, D - 1.18, 0); obj.add(oLens);
    for (const a of [2.1, 4.2]) { const ob = ctx.cyl(.16, .55, M.steel({ color: '#d9dde2' }), { cut: false }); ob.position.set(Math.cos(a) * .36, D - .5, Math.sin(a) * .36); ob.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3); body.add(ob); }
    // XYZ stage + specimen
    const stage = new THREE.Group(); add(stage);
    const st1 = ctx.box(1.8, .2, 1.5, M.steelDark(), { cut: false, r: .03 }); st1.position.set(0, .93, 0); stage.add(st1);
    const st2 = ctx.box(1.5, .2, 1.3, M.steel(), { cut: false, r: .03 }); st2.position.set(0, 1.15, 0); stage.add(st2);
    const st3 = ctx.box(1.2, .25, 1.1, M.steel({ color: '#cfd3d9' }), { cut: false, r: .03 }); st3.position.set(0, 1.4, 0); stage.add(st3);
    const slide = ctx.box(1.0, .12, .7, M.steel({ color: '#e5e7eb' }), { cut: false, r: .02 }); slide.position.set(0, 1.585, 0); stage.add(slide);
    const chip = ctx.box(.55, .06, .55, M.si(1.5), { cut: false }); chip.position.set(0, Ysm - .03, 0); stage.add(chip);
    // ===== laser path =====
    const laser = new THREE.Group(); add(laser);
    const lb = ctx.box(1.3, .45, .55, M.plastic('#1f2937', { metalness: .3 }), { cut: false, r: .05 }); lb.position.set(-3.4, Yl, -1.0); laser.add(lb);
    const lap = ctx.cyl(.07, .1, M.steelDark(), { cut: false }); lap.rotation.z = Math.PI / 2; lap.position.set(-2.72, Yl, -1.0); laser.add(lap);
    const lf = optic(ctx, [-2.35, Yl, -1.0], [1, 0, 0], D + .07, { kind: 'lens', r: .17 }); add(lf);
    const lf2 = optic(ctx, [-2.05, Yl, -1.0], [1, 0, 0], D + .07, { kind: 'lens', r: .2 }); add(lf2);
    const m1 = optic(ctx, [-1.5, Yl, -1.0], bisect([1, 0, 0], [0, 0, 1]), D + .07, { r: .2 }); add(m1);
    const m2 = optic(ctx, [-1.5, Yl, 0], bisect([0, 0, 1], [1, 0, 0]), D + .07, { r: .2 }); add(m2);
    const edge = optic(ctx, [0, Yl, 0], bisect([1, 0, 0], [0, -1, 0]), null, { kind: 'split', r: .26 }); add(edge);
    edge.userData.face.material = M.film('#f9a8d4', { transparent: true, opacity: .6, metalness: .5, roughness: .05 });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(.7, .7, .7), M.plastic('#334155', { transparent: true, opacity: .25 })); cube.position.set(0, Yl, 0); add(cube);
    const m3 = optic(ctx, [0, Ys, 0], bisect([0, 1, 0], [1, 0, 0]), null, { r: .22 }); add(m3);
    const pl = optic(ctx, [.75, Ys, 0], [1, 0, 0], Yspec, { kind: 'lens', r: .18 }); add(pl);
    const pin = new THREE.Group(); pin.position.set(1.15, Ys, 0); add(pin);
    const pinP = new THREE.Mesh(new THREE.RingGeometry(.02, .2, 32), M.plastic('#111827', { side: THREE.DoubleSide })); pinP.rotation.y = Math.PI / 2; pin.add(pinP);
    const pinPost = ctx.cyl(.035, Ys - Yspec - .2, M.steel(), { cut: false }); pinPost.position.y = -(Ys - Yspec) / 2 - .1; pin.add(pinPost);
    // ===== spectrometer (Czerny–Turner) =====
    const spec = new THREE.Group(); add(spec);
    const sFloor = ctx.box(3.4, .1, 2.3, M.plastic('#2b3442', { metalness: .3 }), { cut: false, r: .03 }); sFloor.position.set(3.1, Yspec - .05, -.55); spec.add(sFloor);
    for (const [x, z, w, d] of [[3.1, -1.7, 3.4, .08], [4.8, -.55, .08, 2.3], [1.4, -.9, .08, 1.6]]) { const wl = ctx.box(w, .7, d, M.plastic('#2b3442', { metalness: .3 }), { cut: false }); wl.position.set(x, Yspec + .35, z); spec.add(wl); }
    for (const x of [1.3, 4.9]) for (const z of [-1.7, .6]) { const l = ctx.cyl(.05, Yspec - D, M.steelDark(), { cut: false }); l.position.set(x, (Yspec + D) / 2, z); spec.add(l); }
    const slit = new THREE.Group(); slit.position.set(1.55, Ys, 0); spec.add(slit);
    for (const s of [-1, 1]) { const b = ctx.box(.04, .3, .12, M.steel({ color: '#e5e7eb' }), { cut: false }); b.position.z = s * .075; slit.add(b); }
    const CM = V(4.35, Ys, .05), GR = V(2.8, Ys, -1.05), FM = V(4.35, Ys, -1.25), CC = V(2.0, Ys, -1.4);
    const cm = optic(ctx, CM, bisect(CM.clone().sub(V(1.55, Ys, 0)), GR.clone().sub(CM)), Yspec, { r: .3 }); spec.add(cm);
    const gr = optic(ctx, GR, bisect(GR.clone().sub(CM), FM.clone().sub(GR)), Yspec, { kind: 'grating', r: .28 }); spec.add(gr);
    const fm = optic(ctx, FM, bisect(FM.clone().sub(GR), CC.clone().sub(FM)), Yspec, { r: .3 }); spec.add(fm);
    const ccd = new THREE.Group(); ccd.position.copy(CC).add(V(-.25, 0, 0)); spec.add(ccd);
    const cB = ctx.box(.4, .5, .7, M.plastic('#111827'), { cut: false, r: .04 }); ccd.add(cB);
    for (let i = 0; i < 5; i++) { const f = ctx.box(.04, .55, .75, M.steelDark(), { cut: false }); f.position.x = -.25 - i * .07; ccd.add(f); }
    const sensor = ctx.box(.02, .14, .5, M.film('#3b2a5a', { iridescence: 1, iridescenceThicknessRange: [300, 500] }), { cut: false }); sensor.position.x = .21; ccd.add(sensor);
    // ===== beam =====
    const G532 = '#22c55e';
    const bL = beam([[-2.72, Yl, -1.0], [-1.5, Yl, -1.0], [-1.5, Yl, 0], [0, Yl, 0], [0, Ysm + .01, 0]], G532, .03);
    const bR = beam([[0, Ysm + .01, 0], [0, Ys, 0], [1.55, Ys, 0], CM], '#a3e635', .028, { opacity: .8 });
    const bRay = beam([[0, Ysm + .02, .05], [0, Yl - .02, .05]], G532, .022, { opacity: .7 });
    const fan = [['#84cc16', -.08], ['#eab308', 0], ['#f97316', .08]].map(([c, o]) => { const g = new THREE.Group(); g.add(beam([CM, GR, FM.clone().add(V(0, 0, o * 2.2))], c, .016), beam([FM.clone().add(V(0, 0, o * 2.2)), CC.clone().add(V(0, 0, o * 2))], c, .016)); spec.add(g); return g; });
    add(bL, bR, bRay);
    const spot = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), glow(G532, { opacity: 1 })); spot.position.set(0, Ysm + .01, 0); spot.userData.noShadow = true; add(spot);
    const ph = stream(bR.userData.curve, 20, '#bef264', .035); add(ph);

    explode(spec, [0, 1.1, -.4]); explode(laser, [-.6, .6, 0]); explode(stage, [0, -.4, .9]); explode(obj, [0, -.35, 0]);

    // ===== inset =====
    const Z = add(new THREE.Group()); Z.position.set(8.4, 2.4, -.3);
    const frame = insetFrame(4.8, 5.2, 1.6); frame.position.set(0, .4, 0); Z.add(frame);
    const brd = board(ctx, 4.4, 4.8); brd.position.set(0, .4, -.6); Z.add(brd);
    const lv = new THREE.Group(); lv.position.set(0, 1.4, -.52); Z.add(lv);
    const L = (y, x0, x1, c, w = .02, dash) => { if (!dash) { lv.add(shaft([x0, y, 0], [x1, y, 0], w, w, glow(c, { opacity: 1 }), 8)); return; } for (let x = x0; x < x1; x += .2) lv.add(shaft([x, y, 0], [Math.min(x1, x + .12), y, 0], w, w, glow(c, { opacity: .9 }), 6)); };
    L(-1.0, -2.0, 2.0, '#93c5fd', .024); L(-.62, -2.0, 2.0, '#93c5fd', .016); L(.85, -2.0, 2.0, '#e5e7eb', .012, true);
    lv.add(tagAt('v = 0', { color: '#93c5fd', h: .15 }, [-1.75, -1.15, .02]), tagAt('v = 1', { color: '#93c5fd', h: .15 }, [-1.75, -.48, .02]), tagAt('virtual level', { color: '#e5e7eb', h: .15 }, [-1.6, 1.0, .02]));
    const ar = [];
    const pair = (x, y0, y1, c0, c1, t, sub) => { const g = new THREE.Group(); g.add(arrow([x - .14, y0, .02], [x - .14, .85, .02], c0, .022), arrow([x + .14, .85, .02], [x + .14, y1, .02], c1, .022)); g.add(tagAt(t, { color: '#ffffff', h: .16 }, [x, 1.3, .02]), tagAt(sub, { color: '#cbd5e1', h: .12 }, [x, 1.1, .02])); lv.add(g); ar.push(g); };
    pair(-.8, -1.0, -1.0, G532, G532, 'Rayleigh', 'same energy'); pair(.25, -1.0, -.62, G532, '#eab308', 'Stokes', 'loses energy'); pair(1.3, -.62, -1.0, G532, '#06b6d4', 'Anti-Stokes', 'gains energy');
    const sp = new THREE.Group(); sp.position.set(0, -.95, -.52); Z.add(sp);
    const sx = (w) => w / 700 * 1.9; // Raman shift (cm⁻¹) -> x
    const f = (s) => { const w = -700 + s * 1400; return .03 + .25 * gauss(w, -520, 4) + .95 * gauss(w, 520, 4) + .04 * gauss(w, 960, 25); };
    const curve = plotLine(f, -1.9, 1.9, -.9, 1.5, '#a3e635', { n: 800 }); sp.add(curve);
    const blk = new THREE.Mesh(new THREE.PlaneGeometry(.45, 1.6), glow('#ef4444', { opacity: .25 })); blk.position.set(0, -.1, .01); sp.add(blk);
    sp.add(tagAt('Rayleigh\n(blocked by edge filter)', { color: '#fca5a5', h: .24 }, [0, .45, .02]));
    sp.add(tagAt('Si ≈520', { color: '#d9f99d', h: .15 }, [sx(520) + .05, .78, .02]), tagAt('−520', { color: '#67e8f9', h: .13 }, [sx(-520), -.35, .02]));
    sp.add(tagAt('Raman shift (cm⁻¹)   −700 · 0 · +700', { color: '#cbd5e1', h: .12 }, [0, -1.05, .02]));
    sp.add(shaft([-1.9, -.92, 0], [1.9, -.92, 0], .008, .008, glow('#9ca3af'), 6));
    const lp = loupeLines(add, chip, [0, .035, 0], Z, [V(-2.4, -2.2, .8), V(-2.4, 3.0, .8)]); lp.ring.rotation.x = -Math.PI / 2;

    // ===== labels =====
    label(lb, 'Laser', '532 nm', { sub: 'shorter wavelength gives a stronger signal (∝λ⁻⁴)', dir: [-1, -.4] });
    label(lf.userData.head, 'Line filter', 'Laser line filter', { dir: [-.3, -1], steps: [0] });
    label(edge.userData.head, 'Edge/notch filter', 'Dichroic', { sub: 'reflects the laser, blocks Rayleigh in the scattered light', dir: [-1, -.7], steps: [0, 2] });
    label(obj, 'Objective', '×50–100', { at: [0, D - .9, .2], sub: 'focuses to a µm spot', dir: [-1, .2] });
    label(chip, 'Specimen', 'bare Si(100)', { at: [.2, .03, .2], dir: [-1, .5] });
    label(stage, 'XYZ motorized stage', 'Raman mapping', { at: [.9, 1.15, .4], dir: [1, .5], steps: [0, 3] });
    label(pin, 'Confocal pinhole', 'Confocal pinhole', { sub: 'blocks light from outside the focal plane', dir: [-.3, -1], steps: [2] });
    label(slit, 'Entrance slit', 'Entrance slit', { dir: [-.2, 1], steps: [2, 3] });
    label(gr.userData.head, 'Grating', 'Grating', { sub: 'groove density sets the resolution', dir: [-1, -.5], steps: [3] });
    label(cm.userData.head, 'Collimating mirror', 'Collimating mirror', { dir: [1, -.6], steps: [3] });
    label(fm.userData.head, 'Focusing mirror', 'Focusing mirror', { dir: [1, .2], steps: [3] });
    label(ccd, 'Cooled CCD', 'Cooled CCD', { dir: [-1, .3], steps: [0, 3] });

    const steps = [
      { name: 'laser -> focus on the sample', dur: 6, text: 'A 532 nm laser has stray light removed by a line filter, is reflected by the dichroic mirror (edge filter) and focused by the objective to a µm-sized spot on the Si surface.' },
      { name: 'Rayleigh · Stokes · anti-Stokes', dur: 8, text: 'Most light bounces off with the same energy (Rayleigh scattering); only about 10⁻⁶–10⁻⁸ loses (Stokes) or gains (anti-Stokes) the molecular or crystal vibration energy. That difference is the Raman shift.', view: { pos: [7.4, 4.2, 10], target: [7.8, 2.6, -.4] } },
      { name: 'Edge filter · confocal pinhole', dur: 7, text: 'Of the returning light, the edge filter blocks the Rayleigh and only Stokes light passes. The confocal pinhole filters out fluorescence and substrate light from outside the focal plane to raise depth resolution.', view: { pos: [.6, 6.4, 8.5], target: [.6, 3.4, -.3] } },
      { name: 'Grating -> CCD spectrum', dur: 8, text: 'The collimating mirror makes the light that passed the slit parallel, the grating spreads it by wavelength and the cooled CCD records it all at once. Crystalline Si has a single peak at ≈520 cm⁻¹ — this position shifts under stress.', view: { pos: [3.2, 8.2, 7.5], target: [3.0, 3.9, -.6] } },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const p = phase(step, k), p0 = p(0);
        bL.userData.draw(step === 0 ? sm(.05, .8, k) : 1); spot.visible = p0 > .75; spot.scale.setScalar(1 + .3 * Math.sin(time * 8) ** 2);
        bR.userData.draw(step >= 2 ? sm(0, .7, p(2)) : 0); bRay.userData.draw(step >= 2 ? 1 : 0); bRay.visible = step >= 2;
        ph.visible = step >= 2; ph.userData.update(time, 1, .4);
        fan.forEach((g) => { g.visible = step === 3; g.children.forEach((b) => b.userData.draw(step === 3 ? sm(.1, .7, k) : 0)); });
        ar.forEach((g, i) => { g.visible = step >= 1 && p(1) > i * .25; });
        curve.userData.draw(step === 3 ? sm(.2, 1, k) : step > 3 ? 1 : 0); sp.visible = step >= 1;
        lp.update();
      },
    };
  },
};
