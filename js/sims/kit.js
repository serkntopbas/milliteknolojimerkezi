// Simülasyon ortak araçları: sahne, dokunmatik kontroller, gösterge, brifing
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { el, cubuk, konfeti, toast } from '../ui.js';
import { sfx } from '../sound.js';

export { THREE };

// Dikey tutulan telefon/tablette yan çevirme önerisi
function yanCevir(stage) {
  const dikey = () => matchMedia('(orientation: portrait)').matches && matchMedia('(pointer: coarse)').matches;
  const k = el('div', { class: 'yancevir' }, el('div', { class: 'ikon' }, '📱'), el('b', {}, 'Cihazını yan çevir'), el('span', {}, 'Görevler yatay ekranda daha rahat oynanır.'),
    el('button', { class: 'btn kucuk', onclick: () => { k.remove(); removeEventListener('resize', f); } }, 'Yine de devam et'));
  const f = () => { k.style.display = dikey() ? 'flex' : 'none'; };
  stage.append(k); f(); addEventListener('resize', f);
}

export function setup(root, baslik, opts = {}) {
  const wrap = el('div', { class: 'ekran tam' }); const stage = el('div', { class: 'sahne' }); const canvas = el('canvas'); stage.append(canvas); wrap.append(stage);
  const bar = cubuk(baslik, opts.extra || []); bar.style.position = 'absolute'; bar.style.left = bar.style.right = '0'; wrap.append(bar);
  root.append(wrap);
  yanCevir(stage);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches && innerWidth < 1000 ? 1.25 : (opts.dpr || 1.75))); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  if (opts.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  if (opts.env !== false) scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(opts.fov || 55, 1, opts.near || 0.1, opts.far || 20000);
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  resize(); const ro = new ResizeObserver(resize); ro.observe(stage);
  let alive = true, raf = 0, last = performance.now(), paused = false; const tickers = [];
  function loop(now) {
    if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused) tickers.forEach(f => f(dt, now / 1000));
    renderer.render(scene, cam); raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  const keys = {}; const kd = e => keys[e.key.toLowerCase()] = true, ku = e => keys[e.key.toLowerCase()] = false;
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const disposers = [];
  return {
    wrap, stage, canvas, renderer, scene, cam, keys,
    tick: f => tickers.push(f),
    pause: v => { paused = v; },
    onDispose: f => disposers.push(f),
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); disposers.forEach(f => f()); renderer.dispose(); pm.dispose(); }
  };
}

// Sanal joystick: değer x,y ∈ [-1,1]
export function joystick(parent, pos, label = '') {
  const j = el('div', { class: 'joy', style: pos }); const top = el('div', { class: 'top' }); j.append(top);
  if (label) j.append(el('div', { style: { position: 'absolute', top: '-34px', left: 0, right: 0, textAlign: 'center', color: '#fff', fontWeight: 800, fontSize: '20px', textShadow: '0 2px 6px #000' } }, label));
  parent.append(j);
  const v = { x: 0, y: 0, active: false }; let id = null;
  const set = e => { const r = j.getBoundingClientRect(); const R = r.width / 2; let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const L = Math.hypot(dx, dy), m = R * 0.62; if (L > m) { dx *= m / L; dy *= m / L; } v.x = dx / m; v.y = dy / m; top.style.transform = `translate(${dx}px,${dy}px)`; };
  j.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { j.setPointerCapture(id); } catch (_) { } v.active = true; set(e); });
  j.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  const up = e => { if (e.pointerId !== id) return; id = null; v.x = v.y = 0; v.active = false; top.style.transform = ''; };
  j.addEventListener('pointerup', up); j.addEventListener('pointercancel', up);
  return v;
}

// Dikey sürgü: değer 0..1
export function slider(parent, pos, label, init = 0) {
  const s = el('div', { class: 'surgu', style: pos }); const fill = el('div', { class: 'dolu' }); const yz = el('div', { class: 'yazi' }, label);
  s.append(fill, yz); parent.append(s);
  const v = { value: init }; let id = null;
  const draw = () => fill.style.height = `calc(${v.value * 100}% - ${v.value * 16}px)`;
  const set = e => { const r = s.getBoundingClientRect(); v.value = Math.max(0, Math.min(1, 1 - (e.clientY - r.top - 8) / (r.height - 16))); draw(); };
  s.addEventListener('pointerdown', e => { id = e.pointerId; try { s.setPointerCapture(id); } catch (_) { } set(e); });
  s.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  s.addEventListener('pointerup', () => id = null); s.addEventListener('pointercancel', () => id = null);
  draw(); v.set = x => { v.value = x; draw(); };
  return v;
}

// Basılı tutulan düğme
export function holdBtn(parent, text, style = {}) {
  const b = el('button', { class: 'hb', style: { position: 'absolute', width: '130px', height: '110px', borderRadius: '26px', border: '3px solid rgba(255,255,255,.6)', background: 'rgba(4,40,70,.55)', color: '#fff', fontSize: '22px', fontWeight: 800, touchAction: 'none', ...style } }, text);
  parent.append(b); const v = { down: false, pressed: false };
  b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (_) { } v.down = true; v.pressed = true; b.style.background = 'rgba(255,194,58,.9)'; b.style.color = '#062a45'; sfx('tik'); });
  const up = () => { v.down = false; b.style.background = 'rgba(4,40,70,.55)'; b.style.color = '#fff'; };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  v.el = b; v.take = () => { const p = v.pressed; v.pressed = false; return p; };
  return v;
}

export function gauges(parent, pos, items) {
  const box = el('div', { class: 'hud gosterge', style: pos }); const refs = {};
  items.forEach(([k, label]) => { const d = el('div', {}, el('small', {}, label), el('span', {}, '–')); refs[k] = d.lastChild; box.append(d); });
  parent.append(box); return { set: (k, v) => { if (refs[k]) refs[k].textContent = v; }, el: box };
}

export function brief(parent, { baslik, metin, adimlar = [], not, dugme = 'Göreve Başla ▶' }, onGo) {
  const b = el('div', { class: 'brifing' });
  const k = el('div', { class: 'kutu' }, el('h3', {}, baslik), el('p', {}, metin));
  if (adimlar.length) k.append(el('ul', { class: 'adimlar' }, adimlar.map(([t, d]) => el('li', {}, el('b', {}, t), d))));
  if (not) k.append(el('p', { style: { fontSize: '18px', color: '#3d5a70', background: '#fff7e0', padding: '10px 14px', borderRadius: '12px' } }, 'ℹ️ ', not));
  k.append(el('div', { style: { textAlign: 'center', marginTop: '14px' } }, el('button', { class: 'btn kirmizi', onclick: () => { sfx('dogru'); b.remove(); onGo && onGo(); } }, dugme)));
  b.append(k); parent.append(b); return b;
}

export function result(parent, { baslik, metin, yildiz = 3, tekrar, devam, devamYazi = 'Devam ▶' }) {
  sfx('bitti'); if (yildiz >= 2) konfeti();
  const b = el('div', { class: 'brifing' });
  const k = el('div', { class: 'kutu', style: { textAlign: 'center' } }, el('div', { style: { fontSize: '64px', letterSpacing: '6px' } }, '⭐'.repeat(yildiz) + '☆'.repeat(3 - yildiz)), el('h3', {}, baslik), el('p', {}, metin));
  const bt = el('div', { style: { display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '10px' } });
  if (tekrar) bt.append(el('button', { class: 'btn', onclick: () => { b.remove(); tekrar(); } }, '↺ Tekrar Dene'));
  if (devam) bt.append(el('button', { class: 'btn kirmizi', onclick: () => { b.remove(); devam(); } }, devamYazi));
  bt.append(el('button', { class: 'btn turk', onclick: () => location.hash = '#/' }, '⌂ Ana Menü'));
  k.append(bt); b.append(k); parent.append(b); return b;
}

export function msg(parent) {
  const m = el('div', { class: 'hud mesaj', style: { left: '50%', top: '96px', transform: 'translateX(-50%)', fontSize: '30px', background: 'rgba(4,40,70,.6)', padding: '10px 24px', borderRadius: '18px', textAlign: 'center', maxWidth: '80%', transition: 'opacity .3s' } }); parent.append(m);
  let t; return (s, ms = 2600) => { m.innerHTML = s; m.style.opacity = 1; clearTimeout(t); if (ms) t = setTimeout(() => m.style.opacity = 0, ms); };
}

// Gökyüzü kubbesi
export function skyDome(scene, top = '#0a5f99', mid = '#4fb7e0', bottom = '#d8f3fb', r = 9000) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(.42, mid); gr.addColorStop(.5, bottom); gr.addColorStop(1, '#8aa3ad'); g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false }));
  scene.add(m); return m;
}

export function clouds(scene, n, area, yMin, yMax) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 9; i++) { const x = 30 + Math.random() * 68, y = 50 + Math.random() * 30, r = 18 + Math.random() * 22; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: .9 });
  const grp = new THREE.Group();
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(mat); const sc = 150 + Math.random() * 350; s.scale.set(sc * 2, sc, 1); s.position.set((Math.random() - .5) * area, yMin + Math.random() * (yMax - yMin), (Math.random() - .5) * area); grp.add(s); }
  scene.add(grp); return grp;
}

// Basit su yüzeyi (dalgalı)
export function water(scene, size = 20000, color = 0x0b6f9e) {
  const geo = new THREE.PlaneGeometry(size, size, 96, 96); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color, metalness: .35, roughness: .25 });
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; scene.add(m);
  const pos = geo.attributes.position; const base = Float32Array.from(pos.array);
  return {
    mesh: m, update(t, center) {
      if (center) { m.position.x = Math.round(center.x / 50) * 50; m.position.z = Math.round(center.z / 50) * 50; }
      const ox = m.position.x, oz = m.position.z;
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3] + ox, z = base[i * 3 + 2] + oz; pos.array[i * 3 + 1] = Math.sin(x * 0.02 + t * 1.2) * 0.6 + Math.cos(z * 0.025 + t * 0.9) * 0.5; }
      pos.needsUpdate = true; geo.computeVertexNormals();
    }
  };
}

export function ring(color = 0xffc23a, r = 12) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.08, 12, 48), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .6, metalness: .2, roughness: .4 }));
  return m;
}

export function label3D(text, color = '#e30a17') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 504, 92, 30) : g.rect(4, 4, 504, 92); g.fill();
  g.fillStyle = color; g.beginPath(); g.moveTo(236, 96); g.lineTo(256, 124); g.lineTo(276, 96); g.fill();
  g.fillStyle = '#062a45'; let fs = 56; do { g.font = `bold ${fs}px "Baloo 2", sans-serif`; fs -= 2; } while (g.measureText(text).width > 470 && fs > 18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 10; return s;
}

export { toast, sfx, el };
