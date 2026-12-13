// Embed a 3D figure in an app page (plain <script src="embed.js">): el.innerHTML = fig3d('ald')  -> lazy-loading iframe + fullscreen button
// opts: { height = 560, title, base = './' (path to the folder that holds view.html), step, theme }
// shortcut: the iframe content is an ES module so it only works over http(s) (blank in an app opened via file://) — switch to a bundled file if file:// support is needed.
function fig3d(id, opts = {}) {
  if (!/^[\w-]+$/.test(id)) throw new Error('bad fig3d id');
  const { height = 560, title = '3D figure', base = './', step, theme } = opts;
  const q = new URLSearchParams({ scene: id });
  if (step != null) q.set('step', step);
  if (theme) q.set('theme', theme);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // first only the still picture (poster/<id>.jpg) — 3D loads only when pressed (prevents page lag). If there is no picture, go straight to 3D.
  const ifr = `<iframe src="${esc(base)}view.html?${q}" title="${esc(title)}" allow="fullscreen" allowfullscreen style="width:100%;height:100%;border:0;display:block"></iframe><button type="button" aria-label="Fullscreen" title="Fullscreen" onclick="this.previousElementSibling.requestFullscreen&&this.previousElementSibling.requestFullscreen()" style="position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:8px;border:1px solid rgba(127,127,127,.35);background:rgba(255,255,255,.85);font-size:18px;cursor:pointer">⛶</button>`;
  // still picture fills the box at its original ratio (1280×800), and the 3D button sits separately below the picture (so it doesn't cover list text)
  const open = `const b=this.closest('.fig3d-wrap');b.innerHTML=b.dataset.ifr;b.classList.add('on');b.style.height=Math.round(Math.max(${+height},Math.min(innerHeight*.86,900)))+'px'`; // large to fit the screen height
  return `<div class="fig3d-wrap" data-ifr="${esc(ifr)}" style="position:relative;border-radius:12px;overflow:hidden;border:1px solid rgba(127,127,127,.25);background:#fff;margin:4px 0 10px">
<img src="${esc(base)}poster/${id}.jpg" alt="${esc(title)}" loading="lazy" onclick="${open}" onerror="${open}" style="width:100%;height:auto;aspect-ratio:1280/800;display:block;cursor:pointer">
<button type="button" onclick="${open}" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:11px 14px;border:0;border-top:1px solid rgba(127,127,127,.2);background:#4f46e5;color:#fff;font-weight:700;font-size:15px;cursor:pointer;border-radius:0">🧊 Rotate in 3D · play the steps <span style="font-weight:500;opacity:.85;font-size:13px">(the picture is a preview)</span></button>
</div>`;
}
