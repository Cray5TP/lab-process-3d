// Shared viewer for 3D figures — view.html?scene=<scene> loads scenes/<scene>.js and calls run(def).
// Scene module format: export default { title, spec, view:{pos,target}, clipZ, build(ctx) -> { steps:[{name,text,dur,view?}], update(s) } }
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };

const V3 = (a) => new THREE.Vector3(...a);

// Thermal SiO₂/Si interference colours (normal incidence, fluorescent light). Source: BYU Cleanroom color chart · PVEducation "Color chart for films of SiO₂".
// 100 nm = deep purple to red-purple, 300 nm = blue to blue-purple. A native oxide (1–2 nm) has almost no colour, so it looks mirror grey like bare Si.
const OX = [[0, '#8d929a'], [50, '#b39a6c'], [70, '#7d5530'], [100, '#5a2d74'], [120, '#2b45a6'], [150, '#6ea6da'], [170, '#c9d8b0'], [200, '#d9c46c'], [220, '#d9a23e'], [250, '#e2853c'], [270, '#a3407a'], [300, '#4b4fb3']];
export function sio2Color(nm) { let c = OX[0][1]; for (const [t, col] of OX) if (nm >= t) c = col; return c; }

// ---------- materials ----------
let _brushed;
function brushed() {
  if (_brushed) return _brushed;
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 1400; i++) { // horizontal grain (hairline) — shelf · polishing marks
    const y = Math.random() * 64, v = 90 + Math.random() * 90 | 0;
    g.strokeStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.4})`; g.lineWidth = Math.random() * 0.9 + 0.2;
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (Math.random() - .5) * 0.6); g.stroke();
  }
  _brushed = new THREE.CanvasTexture(c); _brushed.wrapS = _brushed.wrapT = THREE.RepeatWrapping; _brushed.repeat.set(1, 6);
  return _brushed;
}
const P = (o) => new THREE.MeshPhysicalMaterial(o);
export const M = {
  steel: (o = {}) => P({ color: '#b9bfc8', metalness: 1, roughness: 0.34, roughnessMap: brushed(), anisotropy: 0.7, ...o }),
  steelDark: (o = {}) => P({ color: '#8d939c', metalness: 1, roughness: 0.42, roughnessMap: brushed(), ...o }),
  section: (o = {}) => P({ color: '#c2c7cf', metalness: 0.6, roughness: 0.62, side: THREE.DoubleSide, ...o }), // cut metal face (machined face)
  quartz: (o = {}) => P({ color: '#ffffff', metalness: 0, roughness: 0.03, transmission: 1, ior: 1.46, thickness: 0.15, ...o }),
  glass: (o = {}) => P({ color: '#e6f3ef', metalness: 0, roughness: 0.02, transmission: 1, ior: 1.52, thickness: 0.4, attenuationColor: '#bfe3d6', attenuationDistance: 3, ...o }),
  // Si wafer: the polished face is mirror-like grey. With a large oxideNm, thin-film interference (iridescence) gives the real interference colour.
  si: (oxideNm = 1.5, o = {}) => P({ color: '#767c86', metalness: 0.85, roughness: 0.05, iridescence: oxideNm > 20 ? 1 : 0, iridescenceIOR: 1.46, iridescenceThicknessRange: [oxideNm, oxideNm], ...o }),
  siBulk: (o = {}) => P({ color: '#5f6670', metalness: 0.55, roughness: 0.38, ...o }), // cut Si section (matte)
  cu: (o = {}) => P({ color: '#c8784a', metalness: 1, roughness: 0.24, ...o }),
  pi: (o = {}) => P({ color: '#d98a1c', metalness: 0, roughness: 0.25, transmission: 0.5, ior: 1.7, thickness: 0.3, ...o }),
  ceramic: (o = {}) => P({ color: '#e8e4dc', metalness: 0, roughness: 0.55, clearcoat: 0.15, ...o }),
  plastic: (color, o = {}) => P({ color, metalness: 0, roughness: 0.45, clearcoat: 0.3, ...o }),
  film: (color, o = {}) => P({ color, metalness: 0, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.15, ...o }),
};

// atoms: CPK (Jmol) colours, sizes scaled down for a pleasant look
export const ATOM = { H: ['#f2f4f7', .24], C: ['#3b4047', .36], O: ['#e0342a', .34], Al: ['#c3a1a6', .48], Si: ['#e6c79c', .46], N: ['#3a5cf0', .34] };
const _sph = new THREE.SphereGeometry(1, 28, 18), _bondG = new THREE.CylinderGeometry(1, 1, 1, 12, 1);
const _am = {}, _bm = P({ color: '#9aa3ad', roughness: .35, metalness: .1 });
export function atom(el) {
  const [c, r] = ATOM[el];
  _am[el] ??= P({ color: c, roughness: .26, clearcoat: .7, clearcoatRoughness: .15 });
  const m = new THREE.Mesh(_sph, _am[el]); m.scale.setScalar(r); m.userData.noShadow = true; return m;
}
export function bond(a, b, r = .075) { // a,b: Vector3 (same parent coordinates)
  const m = new THREE.Mesh(_bondG, _bm), d = b.clone().sub(a);
  m.scale.set(r, d.length(), r); m.position.copy(a).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.userData.noShadow = true; return m;
}

// ---------- viewer ----------
const $ = (s) => document.querySelector(s);
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export async function run(def) {
  const q = new URLSearchParams(location.search);
  let onScreen = true, dirty = 3; // if dirty>0 the next few frames are redrawn (size change · interaction · step change)
  if (q.get('theme')) document.documentElement.dataset.theme = q.get('theme');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.title = def.title;
  $('#ttl').textContent = def.title; $('#spec').textContent = def.spec || '';

  const stage = $('#stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); // prevents a blank screen when the browser discards the last frame while idle
  // lightweight: resolution scale capped at 1.5, plain shadows instead of soft shadows (less lag)
  renderer.setPixelRatio(Math.min(devicePixelRatio, q.has('shot') ? 2 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = def.exposure ?? 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  // if the GPU drops the picture (context loss), shows a reload prompt instead of a blank screen
  renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stage.insertAdjacentHTML('beforeend', '<button style="position:absolute;inset:auto 0 45% 0;margin:auto;width:220px;z-index:5;padding:10px;border-radius:10px" onclick="location.reload()">The picture was interrupted — reload</button>'); });
  renderer.localClippingEnabled = true;
  stage.prepend(renderer.domElement);
  const css = new CSS2DRenderer(); css.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1'; stage.appendChild(css.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = def.env ?? 0.9;
  const cam = new THREE.PerspectiveCamera(def.fov ?? 30, 1, 0.05, 400);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.dampingFactor = .08;
  ctl.maxPolarAngle = Math.PI * .58; ctl.minDistance = def.minDist ?? 2; ctl.maxDistance = def.maxDist ?? 60;

  const key = new THREE.DirectionalLight('#ffffff', def.key ?? 1.7);
  key.position.set(7, 14, 9); key.castShadow = true;
  const sb = def.shadowBox ?? 12;
  Object.assign(key.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 1, far: 60 });
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key, new THREE.HemisphereLight('#ffffff', '#8090a0', 0.35));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = def.groundY ?? 0; ground.receiveShadow = true; scene.add(ground);

  // section plane: keep only z <= clip.constant
  const clipZ = def.clipZ ?? 0, clipFar = 200;
  const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), clipZ);
  const cutHooks = [];
  const labels = [], explodes = [];

  const ctx = {
    THREE, M, atom, bond, sio2Color, scene, clip, V3,
    add: (...o) => { scene.add(...o); return o[0]; },
    cutMat(m) { const c = m.clone(); c.clippingPlanes = [clip]; c.clipShadows = true; return c; },
    // section box: when cut by the plane, draw a cap of the same material at the cut so the inside looks solid
    box(w, h, d, mat, o = {}) {
      const geo = o.r ? new RoundedBoxGeometry(w, h, d, 3, o.r) : new THREE.BoxGeometry(w, h, d);
      return capped(new THREE.Mesh(geo, o.cut === false ? mat : ctx.cutMat(mat)), (lz) => [w, h, Math.abs(lz) < d / 2], o, mat);
    },
    cyl(r, h, mat, o = {}) { // y-axis cylinder
      const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 48), o.cut === false ? mat : ctx.cutMat(mat));
      return capped(m, (lz) => [2 * Math.sqrt(Math.max(0, r * r - lz * lz)), h, Math.abs(lz) < r], o, mat);
    },
    // solid of revolution (section quadrant removed). profile = closed list of [r,y]
    lathe(profile, mat, o = {}) {
      const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
      const g = new THREE.Group(), body = new THREE.Mesh(undefined, mat);
      mat.side = THREE.DoubleSide;
      const capG = new THREE.ShapeGeometry(new THREE.Shape(pts)), capM = o.capMat ?? M.section();
      const c1 = new THREE.Mesh(capG, capM), c2 = new THREE.Mesh(capG, capM);
      g.add(body, c1, c2);
      const face = o.face ?? Math.PI / 4, span = o.span ?? Math.PI / 2;
      let last = -1;
      g.userData.setOpen = (f) => {
        if (Math.abs(f - last) < 1e-3) return; last = f;
        const open = f * span, a0 = face + open / 2, len = Math.PI * 2 - open;
        body.geometry?.dispose(); body.geometry = new THREE.LatheGeometry(pts, o.seg ?? 128, a0, len);
        c1.visible = c2.visible = open > 1e-3;
        c1.rotation.y = a0 - Math.PI / 2; c2.rotation.y = a0 + len - Math.PI / 2;
      };
      g.userData.setOpen(1); cutHooks.push((f) => g.userData.setOpen(f));
      return g;
    },
    // bent pipe: tube with rounded corners
    tube(points, r, mat, bend = .18) {
      const p = points.map(V3), curve = new THREE.CurvePath();
      let prev = p[0];
      for (let i = 1; i < p.length - 1; i++) { // straight line + quadratic Bézier at each corner
        const a = p[i].clone().sub(p[i - 1]), b = p[i + 1].clone().sub(p[i]);
        const s0 = p[i].clone().addScaledVector(a.normalize(), -Math.min(bend, a.length() / 2.2));
        const s1 = p[i].clone().addScaledVector(b.normalize(), Math.min(bend, b.length() / 2.2));
        curve.add(new THREE.LineCurve3(prev, s0)); curve.add(new THREE.QuadraticBezierCurve3(s0, p[i].clone(), s1)); prev = s1;
      }
      curve.add(new THREE.LineCurve3(prev, p.at(-1)));
      return new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(32, p.length * 24), r, 16, false), mat);
    },
    label(obj, name, en, o = {}) { labels.push({ obj, name, en, ...o, local: V3(o.at ?? [0, 0, 0]) }); },
    explode(obj, dir) { obj.userData.base = obj.position.clone(); explodes.push([obj, V3(dir)]); },
    onCut: (fn) => cutHooks.push(fn),
  };
  function capped(mesh, dims, o, mat) {
    if (o.cut === false) return mesh;
    const capMat = (o.capMat ?? mat).clone(); capMat.side = THREE.DoubleSide; capMat.clippingPlanes = [];
    if (o.front) Object.assign(capMat, { polygonOffset: true, polygonOffsetFactor: -2 * o.front, polygonOffsetUnits: -4 * o.front }); // which of the overlapping sections to draw in front
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), capMat); cap.userData.noShadow = true; cap.visible = false;
    mesh.add(cap);
    const p = new THREE.Vector3(), s = new THREE.Vector3();
    cutHooks.push(() => {
      mesh.getWorldPosition(p); mesh.getWorldScale(s);
      const lz = (clip.constant - p.z) / s.z, [w, h, inside] = dims(lz);
      cap.visible = inside && clip.constant < clipFar - 1; cap.position.z = lz; cap.scale.set(w, h, 1);
    });
    return mesh;
  }

  const built = def.build(ctx);
  if (def.noCut) $('#bCut').hidden = true;
  scene.traverse((m) => { if (m.isMesh && m !== ground && !m.userData.noShadow) { m.castShadow = true; m.receiveShadow = true; } });

  // ---------- labels ----------
  const labelBox = $('#labels'), svg = $('#leaders'), legend = $('#legend');
  for (const L of labels) {
    L.el = document.createElement('div'); L.el.className = 'lb';
    L.html = L.el.innerHTML = `${L.name}${L.en && L.en !== L.name ? `<i>${L.en}</i>` : ''}${L.sub ? `<small>${L.sub}</small>` : ''}`;
    labelBox.appendChild(L.el);
    // labels are hidden by default with only number dots: hovering or pressing a dot shows only that label (🏷 button = all)
    L.dotEl = document.createElement('div'); L.dotEl.className = 'dot';
    L.dotEl.style.cssText = 'width:17px;height:17px;border-radius:50%;background:rgba(79,70,229,.82);color:#fff;font:700 10px/17px system-ui;text-align:center;border:1.5px solid rgba(255,255,255,.9);box-shadow:0 1px 3px rgba(0,0,0,.25);pointer-events:auto;cursor:pointer';
    L.dotEl.onmouseenter = () => { L.hover = true; dirty = 3; }; L.dotEl.onmouseleave = () => { L.hover = false; dirty = 3; };
    L.dotEl.onclick = () => { L.pin = !L.pin; dirty = 3; };
    L.dot = new CSS2DObject(L.dotEl); L.dot.position.copy(L.local); L.obj.add(L.dot);
    L.line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    L.line.setAttribute('stroke-width', '1.3'); L.line.style.stroke = 'var(--line)'; L.line.style.opacity = '.75';
    svg.appendChild(L.line);
    L.x = L.y = null;
  }
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const pw = new THREE.Vector3();
  let legendKey = '';
  function layout(step) {
    const W = stage.clientWidth, H = stage.clientHeight, small = W <= 640, vis = [];
    for (const L of labels) {
      const on = shown(L.obj) && (!L.steps || L.steps.includes(step));
      // by default only the picture, clean: number dots only when the 🔢 button is on or that label is chosen
      // step labels (focus): the 2–4 a scene specifies with label(…, {focus:[steps…]}) are always visible in those steps
      L.on = !!(on && (st.nums || st.all || L.pin || L.hover || ((L.focus || L.steps)?.includes(step))));
      L.dot.visible = L.on; // three.js hides only on exactly false
      if (on) { L.obj.localToWorld(pw.copy(L.local)); pw.project(cam); }
      if (!on || pw.z > 1) { L.el.style.display = 'none'; L.line.style.display = 'none'; L.x = null; continue; }
      L.sx = (pw.x + 1) / 2 * W; L.sy = (1 - pw.y) / 2 * H;
      if (L.sx < 0 || L.sx > W || L.sy < 0 || L.sy > H) { L.dot.visible = false; L.el.style.display = 'none'; L.line.style.display = 'none'; L.x = null; continue; }
      vis.push(L);
    }
    const keyNow = vis.map((L) => labels.indexOf(L)).join(',');
    if (keyNow !== legendKey) {
      legendKey = keyNow;
      legend.innerHTML = vis.map((L, i) => `<li data-i="${labels.indexOf(L)}" style="cursor:pointer"><b>${i + 1}</b> ${L.name}${L.en && L.en !== L.name ? ` <small>${L.en}</small>` : ''}${L.sub ? ` — <small>${L.sub}</small>` : ''}</li>`).join('');
      legend.querySelectorAll('li').forEach((li) => { li.onclick = () => { const L = labels[+li.dataset.i]; L.pin = !L.pin; dirty = 3; }; });
    }
    vis.forEach((L, i) => { if (L.dotEl.textContent !== String(i + 1)) L.dotEl.textContent = i + 1; });
    // text labels only for the chosen ones (hover · press · press in the legend) — 🏷 button turns all on. The rest are number dots + the legend below
    for (let i = vis.length - 1; i >= 0; i--) {
      const L = vis[i];
      if (!(st.all || L.hover || L.pin || ((L.focus || L.steps)?.includes(step)))) { L.el.style.display = 'none'; L.line.style.display = 'none'; L.x = null; vis.splice(i, 1); }
      else if (L.small) { L.small = false; L.el.className = 'lb'; L.el.innerHTML = L.html; L.w = 0; }
    }
    let cx = 0, cy = 0; vis.forEach((L) => { cx += L.sx; cy += L.sy; }); cx /= vis.length || 1; cy /= vis.length || 1;
    for (const L of vis) {
      L.el.style.display = ''; L.line.style.display = '';
      if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
      let dx, dy;
      if (L.dir) [dx, dy] = L.dir; else { dx = L.sx - cx; dy = L.sy - cy; }
      const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
      const dist = small ? 0 : L.dist ?? 54, tx = L.sx + dx * dist, ty = L.sy + dy * dist;
      L.tx = small ? tx - L.w / 2 : dx >= 0 ? tx : tx - L.w; L.ty = ty - L.h / 2;
    }
    for (let it = 0; it < 60; it++) { // push apart overlaps
      let moved = false;
      for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
        const a = vis[i], b = vis[j];
        const ox = Math.min(a.tx + a.w, b.tx + b.w) - Math.max(a.tx, b.tx) + 6;
        const oy = Math.min(a.ty + a.h, b.ty + b.h) - Math.max(a.ty, b.ty) + 4;
        if (ox > 0 && oy > 0) {
          moved = true;
          if (oy <= ox * 1.4) { const s = (a.ty + a.h / 2 < b.ty + b.h / 2 ? -1 : 1) * oy / 2; a.ty += s; b.ty -= s; }
          else { const s = (a.tx + a.w / 2 < b.tx + b.w / 2 ? -1 : 1) * ox / 2; a.tx += s; b.tx -= s; }
        }
      }
      for (const L of vis) { L.tx = Math.min(Math.max(4, L.tx), W - L.w - 4); L.ty = Math.min(Math.max(4, L.ty), H - L.h - 4); }
      if (!moved) break;
    }
    for (const L of vis) {
      if (L.x == null) { L.x = L.tx; L.y = L.ty; } else { L.x += (L.tx - L.x) * .3; L.y += (L.ty - L.y) * .3; }
      L.el.style.transform = `translate(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px)`;
      const ex = Math.min(Math.max(L.sx, L.x), L.x + L.w), ey = Math.min(Math.max(L.sy, L.y), L.y + L.h);
      L.line.setAttribute('x1', L.sx); L.line.setAttribute('y1', L.sy); L.line.setAttribute('x2', ex); L.line.setAttribute('y2', ey);
    }
  }

  // ---------- steps · viewpoints ----------
  const steps = built.steps, starts = [];
  let total = 0; for (const s of steps) { starts.push(total); total += s.dur ?? 6; }
  // step playback runs even when Windows "animation effects off" (reduced-motion) is set (user request) — only camera moves are instant
  const st = { t: 0, playing: q.get('play') !== '0', step: -1, e: 0, eT: 0, cut: 1, cutT: 1, userMoved: false };
  if (q.has('step')) st.t = starts[+q.get('step')] + (+(q.get('k') ?? 0.5)) * (steps[+q.get('step')].dur ?? 6);
  if (q.has('ex')) st.e = st.eT = +q.get('ex');
  const dots = $('#dots');
  steps.forEach((s, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.title = s.name; b.onclick = () => go(i); dots.appendChild(b); });

  let tween = null;
  function fitView(v) {
    const t = V3(v.target), p = V3(v.pos), asp = stage.clientWidth / Math.max(1, stage.clientHeight);
    // 15% closer by default so the figure does not look small (?zoom=1 gives the original framing)
    const f = Math.pow(Math.max(1, (def.aspect ?? 1.7) / asp), 0.85) * (+(q.get('zoom') ?? 0.85));
    return { p: t.clone().add(p.sub(t).multiplyScalar(f)), t };
  }
  function flyTo(v, instant) {
    const { p, t } = fitView(v);
    if (instant || reduced) { cam.position.copy(p); ctl.target.copy(t); tween = null; return; }
    tween = { p0: cam.position.clone(), t0: ctl.target.clone(), p, t, k: 0 };
  }
  ctl.addEventListener('start', () => { tween = null; st.userMoved = true; });
  function go(i) { st.t = starts[i] + 0.001; st.userMoved = false; dirty = 3; }
  function stepOf(t) { let i = 0; while (i < steps.length - 1 && t >= starts[i + 1]) i++; return i; }

  $('#bPlay').onclick = () => { st.playing = !st.playing; syncPlay(); };
  function syncPlay() { $('#bPlay').textContent = st.playing ? '⏸' : '▶'; $('#bPlay').setAttribute('aria-label', st.playing ? 'Pause' : 'Play'); }
  $('#bPrev').onclick = () => go((stepOf(st.t) - 1 + steps.length) % steps.length);
  $('#bNext').onclick = () => go((stepOf(st.t) + 1) % steps.length);
  $('#rEx').value = st.eT; $('#rEx').oninput = (e) => { st.eT = +e.target.value; };
  $('#bCut').onclick = () => { st.cutT = st.cutT ? 0 : 1; $('#bCut').setAttribute('aria-pressed', !!st.cutT); };
  $('#bHome').onclick = () => { st.userMoved = false; flyTo(steps[stepOf(st.t)].view ?? def.view); };
  $('#bTheme').onclick = () => {
    const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme = dark ? 'light' : 'dark';
  };
  $('#bFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); $('#bPlay').click(); } else if (e.key === 'ArrowRight') $('#bNext').click(); else if (e.key === 'ArrowLeft') $('#bPrev').click();
  });
  syncPlay();

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); css.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); labels.forEach((L) => { L.w = 0; });
    dirty = 3; // resizing clears the canvas, so always redraw
  }
  new ResizeObserver(() => { resize(); if (!st.userMoved) flyTo(steps[stepOf(st.t)].view ?? def.view, true); }).observe(stage);
  resize(); flyTo(steps[stepOf(st.t)].view ?? def.view, true);

  // 🏷 turn all labels on/off + the numbered legend below is always visible
  st.all = q.has('labels') || q.has('shot');
  const bAll = document.createElement('button'); bAll.textContent = '🏷 Labels'; bAll.title = 'Show/hide all labels';
  bAll.setAttribute('aria-pressed', st.all); bAll.onclick = () => { st.all = !st.all; bAll.setAttribute('aria-pressed', st.all); dirty = 3; };
  $('#bCut').after(bAll);
  st.nums = q.has('nums');
  const bNum = document.createElement('button'); bNum.textContent = '🔢 Numbers'; bNum.title = 'Show/hide position numbers on the figure (press an item in the list below to show only that label)';
  bNum.setAttribute('aria-pressed', st.nums); bNum.onclick = () => { st.nums = !st.nums; bNum.setAttribute('aria-pressed', st.nums); dirty = 3; };
  bAll.after(bNum);
  // the name list is folded and unfolded with a button — maximizes the figure area (unfolding the list shrinks the figure area)
  let legOpen = q.has('legend');
  const bLeg = document.createElement('button'); bLeg.textContent = '📋 List'; bLeg.title = 'Unfold/fold the part-name list';
  const syncLeg = () => { legend.style.display = legOpen ? 'block' : 'none'; bLeg.setAttribute('aria-pressed', legOpen); dirty = 3; };
  bLeg.onclick = () => { legOpen = !legOpen; syncLeg(); }; bNum.after(bLeg); syncLeg();
  // pause when not visible on screen or the tab is hidden, do not draw when nothing moves (less lag)
  new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; dirty = 3; }).observe(stage);
  ctl.addEventListener('change', () => { dirty = 2; });
  addEventListener('resize', () => { dirty = 3; });
  document.addEventListener('pointerdown', () => { dirty = 3; });
  const clock = new THREE.Clock();
  window.__fig = { st, go, steps, ready: false };
  let frames = 0;
  renderer.setAnimationLoop(() => {
    const dtRaw = clock.getDelta();
    const settled = !st.playing && !tween && Math.abs(st.e - st.eT) < 1e-3 && Math.abs(st.cut - st.cutT) < 1e-3;
    if (frames > 3 && (!onScreen || document.hidden || (settled && dirty <= 0))) return;
    dirty--;
    const dt = Math.min(dtRaw, 0.05), dtPlay = Math.min(dtRaw, 0.25); // playback time follows real time (so it doesn't look frozen on a slow PC)
    // stop after one loop (continuous looping lags) — ▶ plays again, ?loop repeats
    if (st.playing) { st.t += dtPlay; if (st.t >= total) { st.t = 0; if (!q.has('loop')) { st.playing = false; syncPlay(); } } }
    const i = stepOf(st.t), s = steps[i], k = Math.min(1, (st.t - starts[i]) / (s.dur ?? 6));
    if (i !== st.step) {
      st.step = i; $('#sn').textContent = `${i + 1}/${steps.length} ${s.name}`; $('#st').textContent = s.text;
      [...dots.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      if (!st.userMoved) flyTo(s.view ?? def.view, frames === 0);
    }
    st.e += (st.eT - st.e) * Math.min(1, dt * 8); st.cut += (st.cutT - st.cut) * Math.min(1, dt * 5);
    if (Math.abs(st.cut - st.cutT) < 1e-3) st.cut = st.cutT;
    // section off: the plane sweeps toward the front and is moved far away when finished
    clip.constant = st.cut < 1e-3 ? clipFar : clipZ + (1 - ease(st.cut)) * (def.clipSweep ?? 6);
    built.update({ t: st.t, step: i, k, e: st.e, cut: st.cut, time: clock.elapsedTime, dt });
    for (const [o, d] of explodes) o.position.copy(o.userData.base).addScaledVector(d, st.e);
    for (const h of cutHooks) h(ease(st.cut));
    if (tween) {
      tween.k = Math.min(1, tween.k + dt / 1.3); const e = ease(tween.k);
      cam.position.lerpVectors(tween.p0, tween.p, e); ctl.target.lerpVectors(tween.t0, tween.t, e);
      if (tween.k >= 1) tween = null;
    }
    ctl.update();
    renderer.render(scene, cam); layout(i); css.render(scene, cam); // decide label · number visibility first, then draw
    if (++frames === 3) window.__fig.ready = true;
  });
}
