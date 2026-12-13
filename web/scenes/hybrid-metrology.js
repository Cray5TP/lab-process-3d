// Hybrid metrology: OCD · CD-SEM · AFM · XPS · TEM each look at the same patterned sample at different depths and areas,
// and at the end the data cards converge into one model (hybrid metrology · AI-assisted). Numerical basis: _work/structured/equip_*.json
import { THREE, M } from '../core.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, t) => a + (b - a) * t;
const C = { ocd: '#2f80ff', sem: '#ff7a1a', afm: '#18b863', xps: '#9b51e0', tem: '#e8334f' };
const FONT = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// data card: instrument name band + three lines
function card(title, color, lines, w = 3.3, h = 1.75, fs = 50) {
  const tex = canvasTex(Math.round(1000 * w / 3.3), 530, (g, W, H) => {
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 36); g.fill();
    g.lineWidth = 8; g.strokeStyle = color; g.stroke();
    g.fillStyle = color; g.beginPath(); g.roundRect(6, 6, W - 12, 120, [36, 36, 0, 0]); g.fill();
    g.fillStyle = '#fff'; g.font = `700 64px ${FONT}`; g.fillText(title, 40, 90);
    g.fillStyle = '#141b24'; g.font = `700 ${fs}px ${FONT}`; lines.forEach((l, i) => g.fillText(l, 40, (lines.length > 2 ? 210 : 235) + i * (lines.length > 2 ? 100 : 110)));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.userData.noShadow = true; m.renderOrder = 5; return m;
}
const basic = (color, opacity = 1, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, ...o });
const dot = (r, color) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), basic(color)); m.userData.noShadow = true; return m; };
function beam(a, b, r, mat) { // a->b cylinder (cone)
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r[0], r[1], 1, 24, 1, true), mat);
  m.scale.set(1, d.length(), 1); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); m.userData.noShadow = true; return m;
}
function glow(mesh, color, pad = .06) {
  mesh.geometry.computeBoundingBox(); const s = new THREE.Vector3(); mesh.geometry.boundingBox.getSize(s);
  const m = new THREE.Mesh(mesh.geometry, basic(color, 0, { side: THREE.BackSide, transparent: true }));
  m.scale.set((s.x + 2 * pad) / Math.max(s.x, 1e-3), (s.y + 2 * pad) / Math.max(s.y, 1e-3), (s.z + 2 * pad) / Math.max(s.z, 1e-3)); m.userData.noShadow = true; m.visible = false; mesh.add(m);
  return (v) => { m.visible = v > .01; m.material.opacity = v; };
}

export default {
  title: 'Hybrid metrology — several instruments see the same pattern at different depths and areas',
  spec: 'Specimen: Si wafer (p-type, (100)) + poly-Si line/space pattern on SiO₂ film (example) · the same spot with several instruments · sizes and depths exaggerated, instruments on different scales',
  view: { pos: [-2.5, 9.5, 15.5], target: [-1.6, 1.6, -1.6] },
  aspect: 1.7, shadowBox: 12, clipZ: 0, clipSweep: 4, groundY: -1.21, exposure: .95,
  build(ctx) {
    const { add, label } = ctx;
    // ===== specimen =====
    const S = add(new THREE.Group());
    const si = ctx.box(12, 1.2, 7, M.siBulk()); si.position.y = -.6; S.add(si);
    const ox = ctx.box(12, .35, 7, M.film('#c9d9ea', { roughness: .25 })); ox.position.y = .175; S.add(ox);
    const LX = [...Array(9)].map((_, i) => -4.8 + i * 1.2), LB = .62, LT = .44, LH = 1.0, Y1 = .35, Y2 = Y1 + LH;
    const trap = new THREE.Shape([new THREE.Vector2(-LB / 2, 0), new THREE.Vector2(LB / 2, 0), new THREE.Vector2(LT / 2, LH), new THREE.Vector2(-LT / 2, LH)]);
    const lineGeo = new THREE.ExtrudeGeometry(trap, { depth: 7, bevelEnabled: false }); lineGeo.translate(0, 0, -7);
    const polyM = M.film('#8c97a8', { roughness: .35, metalness: .25 });
    const lines = LX.map((x) => { const m = new THREE.Mesh(lineGeo, ctx.cutMat(polyM)); m.position.set(x, Y1, 3.5); S.add(m); return m; });
    // cut face: trapezoid cross-section cap
    const capG = new THREE.ShapeGeometry(trap), capM = polyM.clone(); capM.side = THREE.DoubleSide;
    lines.forEach((l, i) => { const c = new THREE.Mesh(capG, capM); c.position.set(LX[i], Y1, .002); c.userData.noShadow = true; S.add(c); });
    // surface height (including sidewall slope)
    const prof = (x) => { let y = Y1; for (const c of LX) { const d = Math.abs(x - c); if (d < LT / 2) y = Y2; else if (d < LB / 2) y = Math.max(y, Y2 - (d - LT / 2) / ((LB - LT) / 2) * LH); } return y; };

    const Z = -1.6; // line the instrument sees (slightly inside the cross-section)
    const hw = {}; // instruments by step
    const zones = {}; // information region

    // ===== 0. OCD (optical scatterometry, large area) =====
    hw.ocd = add(new THREE.Group());
    const oSpot = V(-1.8, Y2, Z), lamp = ctx.box(1.3, .8, .8, M.steelDark(), { cut: false, r: .08 }); lamp.position.set(-9.2, 6.6, Z); lamp.rotation.z = -.55; hw.ocd.add(lamp);
    const spec = ctx.box(1.3, .8, .8, M.steelDark(), { cut: false, r: .08 }); spec.position.set(5.6, 6.6, Z); spec.rotation.z = .55; hw.ocd.add(spec);
    const grat = ctx.box(.5, .5, .06, M.film('#dfe6ff', { metalness: .6, roughness: .1, iridescence: 1, iridescenceThicknessRange: [300, 600] }), { cut: false }); grat.position.set(5.0, 6.15, Z + .42); hw.ocd.add(grat);
    const bIn = beam(lamp.position, oSpot, [.32, .55], basic('#fff3c4', .35, { side: THREE.DoubleSide })), bOut = beam(oSpot, spec.position, [.55, .32], basic('#c7e0ff', .35, { side: THREE.DoubleSide }));
    hw.ocd.add(bIn, bOut);
    const photons = [...Array(28)].map((_, i) => { const m = dot(.07, ['#ff5252', '#ffd23f', '#3ddc84', '#2f80ff', '#b26bff'][i % 5]); hw.ocd.add(m); return { m, r: rnd(i + 3) }; });
    zones.ocd = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48), basic(C.ocd, .2, { side: THREE.DoubleSide })); zones.ocd.scale.set(3.1, Y2 + .45, 1.55); zones.ocd.position.set(oSpot.x, (Y2 - .45) / 2, Z); zones.ocd.userData.noShadow = true; add(zones.ocd);
    const oRing = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 64), basic(C.ocd, 1, { side: THREE.DoubleSide })); oRing.rotation.x = -Math.PI / 2; oRing.scale.set(3.1, 1.55, 1); oRing.position.set(oSpot.x, Y2 + .02, Z); zones.ocd.parent.add(oRing);

    // ===== 1. CD-SEM (top-down linewidth) =====
    hw.sem = add(new THREE.Group());
    const semX = LX[0], col = new THREE.Group(); col.position.set(semX, 4.0, Z); hw.sem.add(col);
    col.add(ctx.cyl(.55, 2.2, M.steel(), { cut: false }).translateY(1.6));
    col.add(ctx.cyl(.55, .7, M.steel(), { cut: false, r2: .16 }).translateY(.15));
    col.add(ctx.cyl(.62, .18, M.steelDark(), { cut: false }).translateY(2.75));
    const etd = ctx.box(.7, .38, .38, M.steelDark(), { cut: false, r: .06 }); etd.position.set(semX + 1.25, 2.4, Z); etd.rotation.z = .6; hw.sem.add(etd);
    const eBeam = beam(V(semX, 3.8, Z), V(semX, Y2, Z), [.05, .015], basic('#5fd0ff', .85)); hw.sem.add(eBeam);
    const seP = [...Array(16)].map((_, i) => { const m = dot(.055, '#ffd23f'); hw.sem.add(m); return { m, r: rnd(i + 40) }; });
    zones.sem = new THREE.Group(); add(zones.sem);
    zones.sem.add(new THREE.Mesh(new THREE.BoxGeometry(LT + .04, .07, 2.4), basic(C.sem, .75)).translateX(semX).translateY(Y2 + .035).translateZ(Z));
    for (const s of [-1, 1]) zones.sem.add(new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 2.4), basic('#fff2b0')).translateX(semX + s * LT / 2).translateY(Y2 + .06).translateZ(Z));
    // top-down image (SE): edges bright + linewidth large
    const semTex = canvasTex(520, 360, (g, W, H) => {
      g.fillStyle = '#1b1e22'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) { const x = 30 + i * 130; const gr = g.createLinearGradient(x, 0, x + 70, 0); gr.addColorStop(0, '#f4f4f4'); gr.addColorStop(.15, '#7a7f86'); gr.addColorStop(.85, '#7a7f86'); gr.addColorStop(1, '#f4f4f4'); g.fillStyle = gr; g.fillRect(x, 0, 70, H); }
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .12})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
      g.strokeStyle = '#ffb020'; g.lineWidth = 4; g.setLineDash([10, 8]); for (const x of [160, 230]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, H - 40); g.stroke(); }
      g.setLineDash([]); g.fillStyle = '#ffb020'; g.font = `700 30px ${FONT}`; g.fillText('CD', 172, 32);
    });
    const semImg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ map: semTex, side: THREE.DoubleSide, toneMapped: false })); semImg.position.set(semX - 2.6, 5.4, Z); semImg.userData.noShadow = true; hw.sem.add(semImg);

    // ===== 2. AFM (height) =====
    hw.afm = add(new THREE.Group());
    const ax0 = .6, ax1 = 4.2, tipH = .7;
    const trace = (x) => { let y = -9; for (let i = -20; i <= 20; i++) { const s = i / 20 * .7, cone = Math.max(0, Math.abs(s) - .06) / Math.tan(.33); y = Math.max(y, prof(x + s) - cone); } return y; }; // tip radius and cone angle mean it reaches the bottom of narrow gaps less
    const N = 220, tr = [...Array(N + 1)].map((_, i) => { const x = lerp(ax0, ax1, i / N); return V(x, trace(x) + .03, Z); });
    const trLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(tr), new THREE.LineBasicMaterial({ color: C.afm })); add(trLine); zones.afm = trLine;
    const trTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tr), 440, .035, 6), basic(C.afm)); trTube.userData.noShadow = true; add(trTube);
    const cant = new THREE.Group(); hw.afm.add(cant);
    const chip = ctx.box(1.1, .35, .7, M.ceramic(), { cut: false, r: .04 }); chip.position.set(1.7, tipH + .22, 0); cant.add(chip);
    const beamC = ctx.box(1.5, .05, .28, M.steel({ roughnessMap: null, roughness: .15 }), { cut: false }); beamC.position.set(.6, tipH + .025, 0); cant.add(beamC);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.16, tipH, 16), M.steel({ roughnessMap: null })); tip.rotation.x = Math.PI; tip.position.set(0, tipH / 2, 0); cant.add(tip);
    const ld = ctx.box(.45, .3, .3, M.steelDark(), { cut: false, r: .04 }); ld.position.set(-.9, 2.3, 0); cant.add(ld);
    const pd = ctx.box(.5, .5, .2, M.plastic('#2a2f36'), { cut: false }); pd.position.set(2.2, 2.3, 0); cant.add(pd);
    const lzM = basic('#ff2a2a', .9), lz1 = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), lzM), lz2 = lz1.clone(); cant.add(lz1, lz2);
    const pdDot = dot(.08, '#ff4040'); cant.add(pdDot);
    const setBeam = (m, a, b) => { const d = b.clone().sub(a); m.scale.set(1, d.length(), 1); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };

    // ===== 3. XPS (surface 1–10 nm composition) =====
    hw.xps = add(new THREE.Group());
    const xC = V(2.4, Y2, -2.75), xSrc = ctx.box(1.0, .55, .55, M.steelDark(), { cut: false, r: .06 }); xSrc.position.set(-1.6, 5.2, -2.75); xSrc.rotation.z = -.75; hw.xps.add(xSrc);
    hw.xps.add(beam(xSrc.position, xC, [.12, 1.4], basic('#ffd23f', .22, { side: THREE.DoubleSide })));
    const ana = new THREE.Group(); ana.position.set(5.6, 5.0, -2.75); hw.xps.add(ana);
    ana.add(new THREE.Mesh(new THREE.SphereGeometry(1.0, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.steel({ side: THREE.DoubleSide })));
    const lens = ctx.cyl(.22, 1.6, M.steelDark(), { cut: false }); lens.position.set(-.9, -.75, 0); lens.rotation.z = .85; ana.add(lens);
    const peP = [...Array(18)].map((_, i) => { const m = dot(.065, '#3ddc84'); hw.xps.add(m); return { m, r: rnd(i + 90), r2: rnd(i + 190) }; });
    // thin surface shell: a band following the top, sidewalls and bottom (thickness exaggerated)
    const skin = (x0, x1, t) => { const top = [], bot = []; for (let x = x0; x <= x1 + 1e-6; x += .02) { top.push(new THREE.Vector2(x, prof(x) + t)); bot.push(new THREE.Vector2(x, prof(x) - .005)); } return new THREE.Shape([...top, ...bot.reverse()]); };
    const xpsGeo = new THREE.ExtrudeGeometry(skin(-.6, 5.4, .1), { depth: 2.3, bevelEnabled: false }); xpsGeo.translate(0, 0, -3.9);
    zones.xps = new THREE.Mesh(xpsGeo, basic(C.xps, .75, { side: THREE.DoubleSide })); zones.xps.userData.noShadow = true; add(zones.xps);

    // ===== 4. TEM (cross-section, atomic level) =====
    hw.tem = add(new THREE.Group());
    const lamTex = canvasTex(600, 400, (g, W, H) => { // thin-slice face: like a cross-section TEM (lines · films · Si lattice)
      g.fillStyle = '#4b4f55'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#7d8590'; g.fillRect(0, H * .62, W, H * .38);
      for (let y = H * .64; y < H; y += 9) for (let x = (y / 9 % 2) * 4.5; x < W; x += 9) { g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
      g.fillStyle = '#b8c6d6'; g.fillRect(0, H * .52, W, H * .1);
      g.fillStyle = '#9aa3b0'; for (const cx of [100, 300, 500]) { g.beginPath(); g.moveTo(cx - 52, H * .52); g.lineTo(cx + 52, H * .52); g.lineTo(cx + 38, H * .12); g.lineTo(cx - 38, H * .12); g.fill(); }
      g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.strokeRect(255, H * .4, 90, H * .3);
    });
    const lam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, .08), [basic('#9aa3b0'), basic('#9aa3b0'), basic('#9aa3b0'), basic('#9aa3b0'), new THREE.MeshBasicMaterial({ map: lamTex, toneMapped: false }), basic('#9aa3b0')]);
    lam.userData.noShadow = true; const lamHome = V(-.6, .25, -.55); lam.position.copy(lamHome); add(lam);
    const lamG = glow(lam, C.tem, .08);
    const temCol = new THREE.Group(); temCol.position.set(-.6, 8.2, -1.2); hw.tem.add(temCol);
    temCol.add(ctx.cyl(.6, 1.6, M.steel(), { cut: false })); temCol.add(ctx.cyl(.68, .2, M.steelDark(), { cut: false }).translateY(-.85));
    const tBeam = beam(V(-.6, 7.3, -1.2), V(-.6, 3.2, -1.2), [.1, .1], basic('#5fd0ff', .45)); hw.tem.add(tBeam);
    const screen = ctx.cyl(1.0, .06, M.film('#c9f27a', { emissive: '#7bbf2a', emissiveIntensity: .4 }), { cut: false }); screen.position.set(-.6, 3.1, -1.2); hw.tem.add(screen);
    const temE = [...Array(14)].map((_, i) => { const m = dot(.06, '#5fd0ff'); hw.tem.add(m); return { m, r: rnd(i + 300) }; });
    const atomTex = canvasTex(400, 300, (g, W, H) => { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); for (let y = 10; y < H; y += 22) for (let x = 10 + (y / 22 % 2) * 11; x < W; x += 22) { const gr = g.createRadialGradient(x, y, 0, x, y, 9); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 10, y - 10, 20, 20); } g.fillStyle = '#ffd23f'; g.font = `700 26px ${FONT}`; g.fillText('Si lattice · interface', 12, H - 14); });
    const atomImg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.65), new THREE.MeshBasicMaterial({ map: atomTex, side: THREE.DoubleSide, toneMapped: false })); atomImg.position.set(2.3, 4.0, -1.2); atomImg.userData.noShadow = true; hw.tem.add(atomImg);
    const trench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.5, .5), basic('#20242a', .55)); trench.position.set(-.6, .2, -.55); trench.userData.noShadow = true; add(trench);
    zones.tem = lam;

    // ===== data cards =====
    const cards = {
      ocd: card('OCD · optical scattering', C.ocd, ['average over a wide pad · full film depth', 'CD · height · sidewall angle -> model fit']),
      sem: card('CD-SEM · top-down linewidth', C.sem, ['resolution ~1 nm class · depth a few nm of surface', 'cannot measure height or sidewall shape']),
      afm: card('AFM · height', C.afm, ['height sub-nm · tip radius ~8 nm', 'tip cannot reach the bottom of narrow gaps']),
      xps: card('XPS · surface composition', C.xps, ['depth 1–10 nm · area 10 µm–2 mm', 'detection limit 0.1–1 at%']),
      tem: card('TEM/EDS · cross-section', C.tem, ['slice ~50–100 nm · atomic level', 'only a single-digit µm · destructive analysis']),
    };
    const home = { ocd: V(-6.8, 4.4, Z), sem: V(semX - 2.6, 3.2, Z), afm: V(-2.0, 4.4, Z), xps: V(-1.8, 3.6, -2.75), tem: V(2.3, 6.2, -1.2) };
    const order = ['ocd', 'sem', 'afm', 'xps', 'tem'];
    order.forEach((k) => { cards[k].position.copy(home[k]); add(cards[k]); });
    // hybrid model: digital twin of one line (trapezoid + films) + result cards
    const MD = add(new THREE.Group()); MD.position.set(0, 6.3, -2.2);
    const mLine = new THREE.Mesh(new THREE.ExtrudeGeometry(trap, { depth: 1.2, bevelEnabled: false }), M.film('#8c97a8', { emissive: '#2f80ff', emissiveIntensity: 0 })); mLine.scale.setScalar(1.6); mLine.position.set(0, .4, -1); MD.add(mLine);
    const mOx = new THREE.Mesh(new THREE.BoxGeometry(2.6, .3, 1.9), M.film('#c9d9ea')); mOx.position.set(0, .25, -.05); MD.add(mOx);
    const mSi = new THREE.Mesh(new THREE.BoxGeometry(2.6, .5, 1.9), M.siBulk()); mSi.position.set(0, -.15, -.05); MD.add(mSi);
    const mSkin = new THREE.Mesh(new THREE.BoxGeometry(LT * 1.6 + .04, .06, 1.95), basic(C.xps, .85)); mSkin.position.set(0, .4 + LH * 1.6 + .03, -.4); MD.add(mSkin);
    MD.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.0, 2.6, 2.3)), new THREE.LineBasicMaterial({ color: '#2f80ff' })).translateY(.85).translateZ(-.05));
    const mdG = glow(mLine, '#ffd23f', .05);
    MD.traverse((m) => { m.userData.noShadow = true; });
    const result = card('Hybrid metrology · AI', '#1d2733', ['fits data from several instruments to one structural model simultaneously', 'Example: CD-SEM↔OCD cross-calibration ->', 'high-k thickness accuracy improved by about 40% (SPIE report)'], 5.2, 1.75, 46);
    result.position.set(5.2, 6.9, -2.2); add(result);

    // ===== labels =====
    label(lamp, 'Light source', 'broadband light', { dir: [-.4, -1], steps: [0] });
    label(spec, 'Spectrometer', 'intensity · polarization by wavelength', { dir: [.4, -1], steps: [0] });
    label(oRing, 'range the OCD sees', 'average over the whole pad', { at: [0, 0, .98], sub: 'light reaches into the film -> full film depth', dir: [-.6, 1], steps: [0] });
    label(lines[4], 'poly-Si line pattern', 'Line/space (example)', { at: [0, LH, -2.8], dir: [.6, -1], steps: [0] });
    label(si, 'Si wafer', 'p-type (100)', { at: [5.6, -.3, 0], sub: '+ SiO₂ film', dir: [1, .3], steps: [0] });

    label(col, 'CD-SEM electron beam', 'low-landing ~1 kV class', { at: [.55, 1.6, 0], dir: [1, -.4], steps: [1] });
    label(zones.sem.children[0], 'sees: top and edges of the line', 'Secondary electrons (SE)', { sub: 'signal from the top few nm of the surface', dir: [1, .7], steps: [1] });
    label(semImg, 'top-down image', 'Top-down SEM', { at: [0, -.9, 0], sub: 'between bright edges = linewidth (CD)', dir: [-.4, 1], steps: [1] });
    label(etd, 'SE detector', 'ETD', { dir: [1, -.2], steps: [1] });

    label(tip, 'AFM tip', 'radius ~8 nm', { at: [0, -tipH / 2, 0], dir: [-1, .3], steps: [2] });
    label(beamC, 'Cantilever', 'Cantilever', { at: [.5, 0, 0], dir: [-.4, -1], steps: [2] });
    label(pd, 'Photodetector', 'reads deflection from the laser reflection', { dir: [1, -.3], steps: [2] });
    label(trTube, 'Height profile', 'sub-nm height', { at: [3.6, 1.2, -1.6], sub: 'gap bottoms read shallower because of the tip shape', dir: [1, .5], steps: [2] });

    label(xSrc, 'X-rays', 'Al Kα', { dir: [-1, -.3], steps: [3] });
    label(ana.children[0], 'Electron energy analyzer', 'Hemispherical', { at: [.8, .4, 0], dir: [1, -.4], steps: [3] });
    label(zones.xps, 'sees: surface 1–10 nm', 'composition · bonding state', { at: [2.4, Y2 + .1, -2.2], sub: 'wide area, shallow depth', dir: [-.5, 1], steps: [3] });

    label(lam, 'FIB slice', 'Lamella ~50–100 nm', { at: [-1.8, 1.2, 0], sub: 'cut out just this one spot', dir: [-1, -.3], steps: [4] });
    label(temCol, 'TEM electron beam', '80–300 kV transmission', { at: [-.6, 0, 0], dir: [-1, -.2], steps: [4] });
    label(atomImg, 'atomic-level cross-section image', 'HR-TEM/STEM', { at: [0, .85, 0], dir: [.4, -1], steps: [4] });

    label(MD, 'Hybrid model', 'Digital twin', { at: [-1.5, 1.6, 0], sub: 'one shape explains all the data', dir: [-1, -.4], steps: [5] });
    label(cards.ocd, 'data from each instrument', 'Data cards', { at: [-1.6, .8, 0], dir: [-1, -.2], steps: [5] });

    const steps = [
      { name: 'OCD — wide-area average', dur: 8, text: 'Broadband light shines on the whole pattern and the reflection spectrum is measured. The light reaches into the film, so model fitting gives the wide-area average of linewidth, height and film thickness.' },
      { name: 'CD-SEM — top-down linewidth', dur: 8, text: 'Scanning a line with a fine electron beam gives many secondary electrons at the edges, so they look bright. The distance between the two bright edges is the linewidth; height is unknown.', view: { pos: [-6.5, 7.6, 11], target: [-4.6, 3.0, -1.6] } },
      { name: 'AFM — height', dur: 9, text: 'A sharp tip feels along the surface and measures height to sub-nm. But the tip is thick, so it cannot go down to the bottom of narrow gaps.', view: { pos: [5.5, 7.8, 13.5], target: [2.4, 2.6, -1.6] } },
      { name: 'XPS — composition of the top few nm', dur: 8, text: 'X-rays are shone over a wide area, and the energy of the ejected photoelectrons shows the elements and bonding states. Only the top 1–10 nm is visible; the films below are not.', view: { pos: [2.5, 8.6, 13], target: [2.2, 2.9, -2.4] } },
      { name: 'TEM — cross-section at atomic level', dur: 9, text: 'A thin slice cut from one spot with FIB and passed through with an electron beam shows even the atomic rows. It is the most accurate, but destroys the specimen and sees only a single spot.', view: { pos: [1.5, 8.6, 17], target: [.8, 4.2, -1.2] } },
      { name: 'Hybrid metrology · AI', dur: 10, text: 'The information each instrument saw is fitted simultaneously to one structural model so they fill each other\'s gaps. Machine learning helps with this combination and with fast prediction.', view: { pos: [1, 11, 21.5], target: [.6, 4.0, -2] } },
    ];
    const keyOf = ['ocd', 'sem', 'afm', 'xps', 'tem'];
    const tmp = V(), tmp2 = V();
    return {
      steps,
      update({ step, k, time }) {
        const pulse = .55 + .35 * Math.sin(time * 4.5), fin = step === 5;
        keyOf.forEach((key, i) => { hw[key].visible = step === i; });
        // region: appears at that step and all appear again at the last step
        const zOn = (i) => step === i ? sm(.15, .4, k) : fin ? 1 : 0;
        zones.ocd.material.opacity = .2 * zOn(0) + (step === 0 ? .08 * pulse : 0); zones.ocd.visible = oRing.visible = zOn(0) > .01;
        zones.sem.visible = zOn(1) > .01; zones.sem.children[0].material.opacity = .45 + .4 * (step === 1 ? pulse : .6);
        zones.xps.visible = zOn(3) > .01; zones.xps.material.opacity = (.55 + .3 * (step === 3 ? pulse : .5)) * zOn(3);
        // 0: OCD light particles
        photons.forEach((P, i) => { const u = (time * .45 + P.r) % 1; (u < .5 ? tmp.lerpVectors(lamp.position, oSpot, u * 2) : tmp.lerpVectors(oSpot, spec.position, u * 2 - 1)); P.m.position.copy(tmp).add(V(0, 0, (P.r - .5) * .4)); P.m.visible = step === 0 && k > .1; });
        // 1: CD-SEM scan
        if (step === 1) {
          const sx = semX + Math.sin(time * 2.2) * .5, sz = Z + (((time * .35) % 1) - .5) * 2.2, sy = prof(sx);
          const d = V(sx, sy, sz).sub(V(semX, 3.8, Z)); eBeam.scale.set(1, d.length(), 1); eBeam.position.set(semX, 3.8, Z).addScaledVector(d, .5); eBeam.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize());
          const edge = Math.abs(Math.abs(sx - semX) - LT / 2) < .12;
          seP.forEach((P) => { const u = (time * 1.3 + P.r) % 1; P.m.visible = edge || P.r < .45; P.m.position.set(lerp(sx, etd.position.x - .3, u), sy + Math.sin(u * Math.PI) * .9 + u * (etd.position.y - sy - .2), lerp(sz, Z, u)); });
          const rv = sm(.2, .9, k); semImg.scale.y = Math.max(.01, rv); semImg.position.y = 5.4 + .9 * (1 - rv); semTex.repeat.y = rv; semTex.offset.y = 1 - rv;
        }
        // 2: AFM scan — the tip rises and falls with the height and leaves a trace
        const ap = step === 2 ? sm(.1, .95, k) : fin ? 1 : 0, ni = Math.round(ap * N);
        trLine.geometry.setDrawRange(0, ni + 1); trTube.geometry.setDrawRange(0, ni * 6 * 6 * 2); trLine.visible = trTube.visible = ni > 1;
        if (step === 2) {
          const p = tr[ni]; cant.position.set(p.x, p.y, Z);
          // the cantilever bends by the slope (height change) and the reflected spot moves on the photodetector
          const slope = (tr[Math.min(N, ni + 2)].y - tr[Math.max(0, ni - 2)].y) / (4 * (ax1 - ax0) / N);
          const hit = V(.9, tipH + .05, 0), pdP = V(2.2 - .26, 2.3 + Math.max(-.2, Math.min(.2, slope * .08)), 0);
          setBeam(lz1, V(-.9, 2.3, 0), hit); setBeam(lz2, hit, pdP); pdDot.position.copy(pdP);
        }
        // 3: XPS photoelectrons
        peP.forEach((P) => { const u = (time * .55 + P.r) % 1; const a = V(xC.x + (P.r2 - .5) * 3, prof(xC.x + (P.r2 - .5) * 3) + .05, -2.75 + (P.r - .5)); P.m.position.lerpVectors(a, V(ana.position.x - 1.5, ana.position.y - 1.4, -2.75), u).add(V(0, Math.sin(u * Math.PI) * .5, 0)); P.m.visible = step === 3 && k > .2; });
        // 4: TEM — the slice is lifted, laid down and the electron beam passes through
        const lift = step === 4 ? sm(.25, .6, k) : 0;
        lam.visible = step === 4 || fin; trench.visible = step === 4 && k > .2;
        lam.position.set(lerp(lamHome.x, -.6, lift), lerp(lamHome.y, 3.65, lift), lerp(lamHome.z, -1.2, lift)); lam.rotation.x = -lift * Math.PI / 2;
        lamG(step === 4 ? pulse * (k < .3 ? sm(.05, .2, k) : 1) : fin ? .5 : 0);
        tBeam.visible = step === 4 && k > .62; atomImg.visible = step === 4 && k > .7;
        temE.forEach((P) => { const u = (time * .8 + P.r) % 1; P.m.visible = step === 4 && k > .62; P.m.position.set(-.6 + (P.r - .5) * .15, lerp(7.3, 3.2, u), -1.2); });
        // card: appears at that step -> gathers into the model at the last step
        keyOf.forEach((key, i) => {
          const c = cards[key];
          if (!fin) { c.visible = step === i && k > .35; c.position.copy(home[key]); c.scale.setScalar(sm(.35, .5, k)); c.material.opacity = 1; return; }
          const a = .08 + i * .07, f = sm(a, a + .38, k);
          tmp.copy(home[key]); tmp2.set(0, 7.0, -2.2);
          c.position.lerpVectors(tmp, tmp2, f).add(V(0, Math.sin(f * Math.PI) * 1.6, 0));
          c.scale.setScalar(lerp(1, .25, f)); c.material.opacity = 1 - sm(.85, 1, f); c.visible = f < .99;
          c.lookAt(c.position.x, c.position.y, c.position.z + 10);
        });
        const mg = fin ? sm(.45, .7, k) : 0;
        MD.visible = fin && k > .3; MD.scale.setScalar(lerp(.6, 1, sm(.3, .55, k))); MD.rotation.y = Math.sin(time * .5) * .35;
        mLine.material.emissiveIntensity = mg * (.3 + .2 * Math.sin(time * 3)); mdG(mg * pulse);
        result.visible = fin && k > .62; result.scale.setScalar(sm(.62, .75, k));
      },
    };
  },
};
