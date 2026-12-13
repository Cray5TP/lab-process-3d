// Contact-angle goniometer: LED backlight -> droplet on sample stage (XYZ) <- syringe (metered dispense) · telecentric-lens camera -> tangent fit on the shadow image
// inset: Young force balance at the contact line γSV = γSL + γLV·cosθ
import { THREE, M } from '../core.js';
import { V, sm, glow, arrow, tag, tagAt, insetFrame, phase, shaft, board, beam } from './surf-kit.js';

// spherical-cap cross-section: base radius a, contact angle th -> [r,y] points (bottom edge -> top)
function cap(a, th, n = 40) {
  const R = a / Math.sin(th), yc = -R * Math.cos(th), pts = [];
  for (let i = 0; i <= n; i++) { const t = th * (1 - i / n); pts.push([R * Math.sin(t), yc + R * Math.cos(t)]); }
  return pts; // y: 0 → h
}

export default {
  title: 'Contact-angle meter — goniometer setup and Young force balance',
  spec: 'Specimen: oxide film on a glass substrate — compared before / right after UV-ozone treatment (record the time elapsed after treatment) · liquid: water 72.8 mN/m · droplet size exaggerated',
  view: { pos: [2.2, 5.0, 13.5], target: [2.2, 1.9, 0] },
  aspect: 1.75, shadowBox: 8, noCut: true, exposure: .95,
  build(ctx) {
    const { add, label, explode } = ctx;
    const Ys = 1.42, A = .42; // specimen top surface, droplet base radius
    // ===== base rail =====
    const rail = ctx.box(7.4, .18, .7, M.steel({ color: '#aeb5be', roughness: .4 }), { cut: false, r: .03 }); rail.position.set(0, .5, 0); add(rail);
    for (const x of [-3.4, 3.4]) { const f = ctx.box(.5, .4, 1.4, M.plastic('#2c3440'), { cut: false, r: .05 }); f.position.set(x, .2, 0); add(f); }
    // LED backlight
    const light = new THREE.Group(); light.position.set(-2.8, 1.65, 0); add(light);
    const lH = ctx.box(.35, 1.2, 1.2, M.plastic('#2c3440'), { cut: false, r: .05 }); light.add(lH);
    const lD = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95), glow('#f8fafc', { opacity: 1 })); lD.rotation.y = Math.PI / 2; lD.position.x = .18; light.add(lD);
    const lP = ctx.cyl(.07, .95, M.steel(), { cut: false }); lP.position.set(0, -.95, 0); light.add(lP);
    const glowCone = new THREE.Mesh(new THREE.BoxGeometry(2.6, .9, .9), glow('#fffbeb', { opacity: .07 })); glowCone.position.x = 1.5; light.add(glowCone);
    // sample stage (XYZ)
    const stage = new THREE.Group(); add(stage);
    const sb1 = ctx.box(1.3, .25, 1.1, M.steelDark(), { cut: false, r: .03 }); sb1.position.set(0, .72, 0); stage.add(sb1);
    const sb2 = ctx.box(1.1, .22, 1.0, M.steel(), { cut: false, r: .03 }); sb2.position.set(0, .96, 0); stage.add(sb2);
    const sb3 = ctx.box(1.2, .18, 1.2, M.steel({ color: '#d4d8de' }), { cut: false, r: .03 }); sb3.position.set(0, 1.16, 0); stage.add(sb3);
    const knob = ctx.cyl(.1, .14, M.plastic('#1f2937'), { cut: false }); knob.rotation.x = Math.PI / 2; knob.position.set(.3, .96, .57); stage.add(knob);
    const sample = new THREE.Group(); sample.position.set(0, 1.25, 0); stage.add(sample);
    const gl = ctx.box(1.5, .14, 1.0, M.glass(), { cut: false }); gl.position.y = .07; sample.add(gl);
    const oxf = ctx.box(1.5, .015, 1.0, M.film('#d6cc8f', { transparent: true, opacity: .7 }), { cut: false }); oxf.position.y = .1475; sample.add(oxf);
    // droplet
    const dropMat = M.film('#cfeaff', { transparent: true, opacity: .55, roughness: .02, clearcoat: 1, side: THREE.DoubleSide });
    const drop = new THREE.Mesh(undefined, dropMat); drop.position.set(0, Ys + .005, 0); drop.userData.noShadow = true; add(drop);
    const pend = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), dropMat); pend.userData.noShadow = true; add(pend);
    let lastTh = -1;
    const setDrop = (th, scale) => { if (Math.abs(th - lastTh) < 1e-3 && drop.userData.s === scale) return; lastTh = th; drop.userData.s = scale; drop.geometry?.dispose(); drop.geometry = new THREE.LatheGeometry(cap(A * scale, th).map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 64); };
    // syringe
    const syr = new THREE.Group(); add(syr);
    const post = ctx.cyl(.07, 3.2, M.steel(), { cut: false }); post.position.set(0, 2.0, -.85); syr.add(post);
    const armB = ctx.box(.25, .2, .9, M.steel(), { cut: false, r: .03 }); armB.position.set(0, 3.25, -.45); syr.add(armB);
    const motor = ctx.box(.45, .6, .45, M.plastic('#2c3440'), { cut: false, r: .05 }); motor.position.set(0, 3.55, 0); syr.add(motor);
    const barrel = ctx.cyl(.11, .9, M.film('#eef6fb', { transparent: true, opacity: .4 }), { cut: false }); barrel.position.set(0, 2.82, 0); syr.add(barrel);
    const water = ctx.cyl(.095, .6, M.film('#93c5fd', { transparent: true, opacity: .6 }), { cut: false }); water.position.set(0, 2.7, 0); syr.add(water);
    const plunger = ctx.cyl(.03, .7, M.steelDark(), { cut: false }); plunger.position.set(0, 3.25, 0); syr.add(plunger);
    const hub = ctx.cyl(.06, .12, M.plastic('#60a5fa'), { cut: false, r2: .1 }); hub.position.set(0, 2.32, 0); syr.add(hub);
    const needle = ctx.cyl(.016, .62, M.steel({ roughness: .15 }), { cut: false }); needle.position.set(0, 1.96, 0); syr.add(needle);
    // camera (telecentric)
    const cam = new THREE.Group(); cam.position.set(2.35, 1.6, 0); add(cam);
    const lens = ctx.cyl(.22, 1.3, M.plastic('#1f2937', { metalness: .4 }), { cut: false }); lens.rotation.z = Math.PI / 2; lens.position.x = -.2; cam.add(lens);
    const lensF = ctx.cyl(.26, .12, M.steelDark(), { cut: false }); lensF.rotation.z = Math.PI / 2; lensF.position.x = -.85; cam.add(lensF);
    const glassL = ctx.cyl(.19, .02, M.film('#93c5fd', { transparent: true, opacity: .6, metalness: .5 }), { cut: false }); glassL.rotation.z = Math.PI / 2; glassL.position.x = -.92; cam.add(glassL);
    const body = ctx.box(.55, .5, .5, M.plastic('#e5e7eb', { metalness: .2 }), { cut: false, r: .05 }); body.position.x = .7; cam.add(body);
    const cP = ctx.cyl(.07, .95, M.steel(), { cut: false }); cP.position.set(0, -.9, 0); cam.add(cP);
    const sight = beam([[-2.8 + .18, 1.6, 0], [1.4, 1.6, 0]], '#fef3c7', .12, { opacity: .12, haloOp: .04 }); add(sight);
    // monitor (shadow image)
    const mon = new THREE.Group(); mon.position.set(-2.3, 3.35, -1.5); mon.rotation.y = .3; add(mon);
    const mB = ctx.box(2.5, 1.6, .1, M.plastic('#111827'), { cut: false, r: .05 }); mon.add(mB);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.4), glow('#f1f5f9', { opacity: 1 })); scr.position.z = .06; mon.add(scr);
    const mStand = ctx.cyl(.06, 1.5, M.steelDark(), { cut: false }); mStand.position.set(0, -1.5, 0); mon.add(mStand);
    const sil = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ color: '#1f2937', toneMapped: false })); sil.position.set(0, -.35, .07); mon.add(sil);
    const subS = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .35), new THREE.MeshBasicMaterial({ color: '#334155', toneMapped: false })); subS.position.set(0, -.525, .068); mon.add(subS);
    const baseL = shaft([-1.1, -.35, .08], [1.1, -.35, .08], .008, .008, glow('#ef4444'), 6); mon.add(baseL);
    const tanL = new THREE.Group(); mon.add(tanL);
    const thT = tagAt('θ', { color: '#15803d', h: .2 }, [0, 0, .1]); mon.add(thT);
    mon.add(tagAt('tangent fit -> θ', { color: '#e5e7eb', h: .12, bg: 'rgba(17,24,39,.85)' }, [.55, .5, .1]));
    let silK = '';
    const setSil = (th, sc) => { const key = th.toFixed(3) + sc.toFixed(3); if (key === silK) return; silK = key; const p = cap(.62 * sc, th), s = new THREE.Shape(); s.moveTo(-p[0][0], 0); for (const [r, y] of p) s.lineTo(-r, y); for (const [r, y] of [...p].reverse()) s.lineTo(r, y); sil.geometry?.dispose(); sil.geometry = new THREE.ShapeGeometry(s);
      const x0 = .62 * sc; tanL.clear(); tanL.add(shaft([x0 + Math.cos(th) * .15, -.35 - Math.sin(th) * .15, .1], [x0 - Math.cos(th) * .75, -.35 + Math.sin(th) * .75, .1], .014, .014, glow('#16a34a', { opacity: 1 }), 8)); thT.position.set(x0 + .18, -.22, .1); };

    explode(syr, [0, .8, 0]); explode(cam, [.9, 0, 0]); explode(light, [-.9, 0, 0]); explode(sample, [0, .2, .9]);

    // ===== inset: Young equation =====
    const Z = add(new THREE.Group()); Z.position.set(7.2, 1.7, 0);
    const frame = insetFrame(4.8, 3.6, 1.4); frame.position.set(0, .5, 0); Z.add(frame);
    const sub = ctx.box(4.4, .5, 1.0, M.film('#d6cc8f', { roughness: .3 }), { cut: false }); sub.position.y = -.85; Z.add(sub);
    const yDrop = new THREE.Mesh(undefined, M.film('#93c5fd', { transparent: true, opacity: .55, roughness: .05, side: THREE.DoubleSide })); yDrop.position.set(-.9, -.6, 0); yDrop.userData.noShadow = true; Z.add(yDrop);
    const CLp = V(0, 0, 0), arG = new THREE.Group(); arG.position.set(-.9 + 1.6, -.6, .55); Z.add(arG);
    const aSV = arrow([0, 0, 0], [1.3, 0, 0], '#ef4444', .03), aSL = arrow([0, 0, 0], [-1.3, 0, 0], '#3b82f6', .03), aLV = new THREE.Group(); arG.add(aSV, aSL, aLV);
    const tSV = tagAt('γSV', { color: '#b91c1c', h: .2, bg: 'rgba(255,255,255,.85)' }, [1.15, -.22, 0]), tSL = tagAt('γSL', { color: '#1d4ed8', h: .2, bg: 'rgba(255,255,255,.85)' }, [-1.1, -.22, 0]), tLV = tagAt('γLV', { color: '#15803d', h: .2, bg: 'rgba(255,255,255,.85)' }, [0, 0, 0]);
    arG.add(tSV, tSL, tLV);
    const arcG = new THREE.Group(); arG.add(arcG); const tTh = tagAt('θ', { color: '#15803d', h: .2 }, [0, 0, 0]); arG.add(tTh);
    Z.add(tagAt('γSV = γSL + γLV·cosθ', { color: '#1d2430', h: .22, bg: 'rgba(255,255,255,.92)' }, [0, 1.85, .4]));
    Z.add(tagAt('water 72.8 mN/m (polar 51.0 + dispersive 21.8)', { color: '#334155', h: .14 }, [0, 1.5, .4]));
    let yK = -1;
    const setYoung = (th) => {
      if (Math.abs(th - yK) < 2e-3) return; yK = th;
      const R = 1.6 / Math.sin(th); yDrop.geometry?.dispose();
      const p = cap(1.6, th, 48); const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); for (const [r, y] of p) sh.lineTo(-r, y); for (const [r, y] of [...p].reverse()) sh.lineTo(r, y);
      yDrop.geometry = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false }); yDrop.geometry.translate(0, 0, -.5);
      aLV.clear(); const d = V(-Math.cos(th), Math.sin(th), 0); aLV.add(arrow([0, 0, 0], d.clone().multiplyScalar(1.3), '#22c55e', .03));
      tLV.position.copy(d.clone().multiplyScalar(1.45)).add(V(-.1, .12, 0));
      arcG.clear(); const pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI - th * i / 30; pts.push(V(Math.cos(a) * .5, Math.sin(a) * .5, 0)); }
      arcG.add(beam(pts, '#16a34a', .012, { smooth: true }));
      tTh.position.set(-Math.cos(th / 2) * .7, Math.sin(th / 2) * .7, 0); void R;
    };

    // ===== labels =====
    label(lH, 'LED backlight', 'Diffuse backlight', { dir: [-1, -.4] });
    label(stage, 'Sample stage', 'XYZ stage', { at: [-.5, .8, .5], dir: [-1, .5] });
    label(sample, 'Specimen', 'Oxide film on glass', { at: [.6, .15, .4], sub: 'right after UV-ozone treatment', dir: [1, .7] });
    label(barrel, 'Syringe', 'Dosing syringe', { sub: 'metered dispense (µL)', dir: [-1, -.3] });
    label(needle, 'Needle', 'Needle', { dir: [-1, .2], steps: [0, 1] });
    label(lens, 'Telecentric lens + camera', 'Telecentric lens', { sub: 'shadow image without perspective distortion', dir: [.4, -1] });
    label(drop, 'Droplet', 'Sessile drop (water)', { at: [0, .25, 0], dir: [1, -.6], steps: [1, 2, 4] });
    label(mon, 'Shadow image', 'Profile image', { at: [-1.1, .7, 0], dir: [-1, -.4], steps: [2, 4] });

    const steps = [
      { name: 'Instrument layout', dur: 5, text: 'The LED backlight and the camera stand in a line with the sample stage between them. The specimen sits on the stage and a syringe dispenses a metered amount of liquid from above.' },
      { name: 'Drop the droplet', dur: 6, text: 'The syringe forms a µL-sized drop at the needle tip and lowers it gently onto the specimen. Right after treatment the surface gets contaminated again as time passes and the angle changes, so record the elapsed time.', view: { pos: [.9, 2.6, 5.2], target: [0, 1.75, 0] } },
      { name: 'Shadow image · tangent', dur: 6, text: 'A telecentric-lens camera images the droplet\'s shadow against the backlight; a curve is fitted to the droplet outline and the tangent angle θ is read where it meets the baseline.', view: { pos: [-1.2, 3.7, 5.4], target: [-1.7, 2.7, -1.1] } },
      { name: 'Young force balance', dur: 7, text: 'At the contact line the three interfacial tensions balance: γSV = γSL + γLV·cosθ. The higher the solid surface energy, the larger cosθ, so the smaller θ (wetting if θ < 90°).', view: { pos: [7.2, 2.6, 7.6], target: [7.2, 2.0, 0] } },
      { name: 'Surface-treatment comparison', dur: 7, text: 'UV-ozone removes organic contamination from the oxide surface, so water spreads and θ gets smaller. Computing OWRK from the angles of two liquids (water and diiodomethane) separates the polar and dispersive surface energy (θ = 0° cannot be computed).' },
    ];

    return {
      steps,
      update({ step, k, time }) {
        const ph = phase(step, k);
        // droplet: grows at the needle tip in step 1 and settles, spreads in step 4 (θ decreases)
        const grow = step === 1 ? sm(0, .45, k) : step > 1 ? 1 : 0, land = step === 1 ? sm(.5, .8, k) : step > 1 ? 1 : 0;
        const th = THREE.MathUtils.degToRad(step === 4 ? 78 - 58 * sm(.1, .8, k) : 78), spread = step === 4 ? 1 + .55 * sm(.1, .8, k) : 1;
        pend.visible = step === 1 && land < 1; pend.scale.setScalar(.06 + .14 * grow); pend.position.set(0, 1.65 - .14 * grow - land * .1, 0);
        drop.visible = land >= 1 || step > 1; setDrop(th, spread);
        plunger.position.y = 3.25 - .12 * grow; water.scale.y = 1 - .15 * grow; water.position.y = 2.7 - .045 * grow;
        needle.position.y = 1.96 + (step >= 2 ? .25 : 0);
        sil.visible = tanL.visible = thT.visible = step >= 2; setSil(th, spread);
        lD.material.opacity = .9 + .1 * Math.sin(time * 2);
        setYoung(step === 4 ? th : THREE.MathUtils.degToRad(65)); void ph;
      },
    };
  },
};
