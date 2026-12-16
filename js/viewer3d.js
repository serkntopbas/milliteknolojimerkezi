// 3B İnceleme — dokunmatik döndürme, yakınlaştırma ve bilgi noktaları
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { build } from './models.js';
import { PRODUCTS, P, CATS } from './data.js';
import { el, cubuk, imgSrc, state, urunKarti } from './ui.js';
import { sfx, say } from './sound.js';

export function mount(root, id) {
  if (!id || !P[id]) return liste(root);
  return sahne(root, id);
}

function liste(root) {
  const wrap = el('div', { class: 'ekran' }); wrap.append(cubuk('3B İnceleme — Bir ürün seç'));
  const g = el('div', { class: 'galeri' });
  PRODUCTS.forEach(u => g.append(el('button', { class: 'urun', onclick: () => { sfx('tik'); location.hash = '#/3b/' + u.id; } },
    el('div', { class: 'gorsel' }, u.img ? el('img', { src: imgSrc(u.id), alt: u.ad, loading: 'lazy' }) : el('div', { style: { fontSize: '90px' } }, '🧊')),
    el('div', { class: 'metin' }, el('span', { class: 'etiket', style: { background: CATS[u.kat].renk } }, CATS[u.kat].ad), el('b', {}, u.ad), el('span', { style: { fontSize: '17px', color: '#3d5a70' } }, '🧊 3B modeli incele')))));
  wrap.append(g); root.append(wrap); return () => { };
}

export function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}

function sahne(root, id) {
  const idx = PRODUCTS.findIndex(p => p.id === id); const u = P[id];
  const prev = PRODUCTS[(idx - 1 + PRODUCTS.length) % PRODUCTS.length].id, next = PRODUCTS[(idx + 1) % PRODUCTS.length].id;
  const wrap = el('div', { class: 'ekran tam' });
  const stage = el('div', { class: 'sahne' }); const canvas = el('canvas'); stage.append(canvas);
  wrap.append(stage);
  const bar = cubuk('3B · ' + u.ad, [
    el('button', { class: 'yuvarlak', onclick: () => { location.hash = '#/3b/' + prev; } }, '◀'),
    el('button', { class: 'yuvarlak', onclick: () => { location.hash = '#/3b/' + next; } }, '▶'),
    el('button', { class: 'yuvarlak', onclick: () => { location.hash = '#/3b'; } }, '☰ Liste')]);
  bar.style.position = 'absolute'; bar.style.left = bar.style.right = '0'; wrap.append(bar);
  root.append(wrap);

  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  // arka plan degrade
  const bgc = document.createElement('canvas'); bgc.width = 4; bgc.height = 256; const bg = bgc.getContext('2d');
  const gr = bg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#04365c'); gr.addColorStop(.6, '#0a86b8'); gr.addColorStop(1, '#9fe0ee'); bg.fillStyle = gr; bg.fillRect(0, 0, 4, 256);
  const bgt = new THREE.CanvasTexture(bgc); bgt.colorSpace = THREE.SRGBColorSpace; scene.background = bgt;

  const cam = new THREE.PerspectiveCamera(38, 1, 0.05, 500);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(6, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xcff3ff, 0x0a3550, 0.6));

  const model = build(id);
  const holder = new THREE.Group(); holder.add(model.g); scene.add(holder);
  // ölçekle ve ortala
  const box = new THREE.Box3().setFromObject(model.g); const size = box.getSize(new THREE.Vector3()); const ctr = box.getCenter(new THREE.Vector3());
  const space0 = u.kat === 'uzay'; const k = (space0 ? 8.5 : 7.2) / Math.max(size.x, size.y, size.z); holder.scale.setScalar(k);
  model.g.position.set(-ctr.x, -box.min.y, -ctr.z);
  const space = u.kat === 'uzay';
  if (space) { model.g.position.y = -ctr.y; holder.position.y = 1.6; }
  // platform
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.4, 0.25, 64), new THREE.MeshStandardMaterial({ color: 0xe9f7fb, metalness: .2, roughness: .35 }));
  plat.position.y = -0.13; plat.receiveShadow = true; if (!space) scene.add(plat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.3, 0.06, 8, 96), new THREE.MeshBasicMaterial({ color: 0xe30a17 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.01; if (!space) scene.add(ring);
  if (space) { // yıldızlar
    const sg = new THREE.BufferGeometry(); const pts = []; for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(80 + Math.random() * 40); pts.push(v.x, v.y, v.z); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35 })));
    const b2 = bg.createLinearGradient(0, 0, 0, 256); b2.addColorStop(0, '#02060f'); b2.addColorStop(1, '#0b1f3f'); bg.fillStyle = b2; bg.fillRect(0, 0, 4, 256); bgt.needsUpdate = true;
  }
  sun.target.position.set(0, 0, 0);
  cam.position.set(6.4, 3.6, 7.2);
  const controls = new OrbitControls(cam, canvas);
  controls.target.set(0, space ? 1.6 : Math.min(1.4, size.y * k * 0.45), 0); controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 3; controls.maxDistance = 22; controls.maxPolarAngle = space ? Math.PI : Math.PI * 0.49;
  controls.autoRotate = true; controls.autoRotateSpeed = 1.2; controls.rotateSpeed = 0.8;
  controls.addEventListener('start', () => { controls.autoRotate = false; btnDon.classList.remove('basili'); });

  // bilgi noktaları
  const hotLayer = el('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'none' } }); stage.append(hotLayer);
  let hotsOn = true;
  const hots = model.hot.map((h, i) => {
    const b = el('button', {
      class: 'hs', style: { position: 'absolute', width: '64px', height: '64px', marginLeft: '-32px', marginTop: '-32px', borderRadius: '50%', border: '4px solid #fff', background: '#e30a17', color: '#fff', fontSize: '28px', fontWeight: '800', pointerEvents: 'auto', boxShadow: '0 0 0 8px rgba(227,10,23,.25), 0 6px 16px rgba(0,0,0,.35)' },
      onclick: () => bilgi(h)
    }, String(i + 1));
    hotLayer.append(b); return { h, b, v: new THREE.Vector3() };
  });
  const info = el('div', { class: 'panel', style: { left: '50%', transform: 'translateX(-50%)', bottom: '24px', width: 'min(620px, 60%)', display: 'none' } });
  stage.append(info);
  function bilgi(h) {
    sfx('pop'); controls.autoRotate = false;
    const kisa = state.kademe === 'oo';
    info.innerHTML = ''; info.style.display = 'block';
    info.append(el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, el('b', { style: { fontSize: '30px', flex: 1 } }, h.ad),
      el('button', { class: 'btn kucuk', onclick: () => say(h.ad + '. ' + h.ac) }, '🔊'), el('button', { class: 'btn kucuk', onclick: () => info.style.display = 'none' }, '✕')),
      kisa ? null : el('p', { style: { fontSize: '22px', margin: '8px 0 0', lineHeight: 1.35 } }, h.ac));
    if (kisa) say(h.ad);
  }

  // yan panel: gerçek fotoğraf
  const foto = el('div', { class: 'panel foto', style: { right: '24px', top: '110px', width: '300px', padding: '12px' } },
    u.img ? el('img', { src: imgSrc(id), alt: u.ad, style: { width: '100%', borderRadius: '12px', background: '#e6f8fc' } }) : null,
    el('b', { style: { fontSize: '24px', display: 'block', marginTop: '6px' } }, u.ad),
    el('div', { style: { fontSize: '17px', color: '#3d5a70' } }, u.tur),
    el('button', { class: 'btn turk kucuk', style: { marginTop: '10px', width: '100%' }, onclick: () => urunKarti(id) }, 'ℹ️ Bilgi kartı'),
    el('div', { style: { fontSize: '13px', color: '#5d7586', marginTop: '8px' } }, '3B model, eğitim amaçlı temsilî bir canlandırmadır.'));
  stage.append(foto);

  // kontrol düğmeleri (akıllı tahta için büyük)
  const zoom = f => { const d = cam.position.clone().sub(controls.target); const L = THREE.MathUtils.clamp(d.length() * f, controls.minDistance, controls.maxDistance); cam.position.copy(controls.target).add(d.setLength(L)); sfx('tik'); };
  const btnDon = el('button', { class: 'basili', onclick: () => { sfx('tik'); controls.autoRotate = !controls.autoRotate; btnDon.classList.toggle('basili', controls.autoRotate); } }, '⟳ Döndür');
  const kol = el('div', { class: 'kol kol3b', style: { left: '24px', bottom: '24px' } },
    el('button', { onclick: () => zoom(0.8) }, '＋ Yakın'),
    el('button', { onclick: () => zoom(1.25) }, '－ Uzak'),
    btnDon,
    el('button', { onclick: () => { sfx('tik'); hotsOn = !hotsOn; hotLayer.style.display = hotsOn ? '' : 'none'; } }, '① Noktalar'),
    el('button', { onclick: () => { sfx('woosh'); cam.position.set(6.4, 3.6, 7.2); controls.autoRotate = true; btnDon.classList.add('basili'); } }, '⌂ Sıfırla'));
  kol.querySelectorAll('button').forEach(b => { b.style.height = '76px'; b.style.width = '150px'; });
  stage.append(kol);
  stage.append(el('div', { class: 'hud ipucu3b', style: { left: '24px', top: '104px', fontSize: '22px' } }, '👆 Sürükle: döndür · İki parmak: yakınlaştır'));

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  resize(); const ro = new ResizeObserver(resize); ro.observe(stage);
  let raf, t0 = performance.now(), alive = true;
  function loop() {
    if (!alive) return;
    const t = (performance.now() - t0) / 1000;
    model.anim && model.anim(t);
    controls.update();
    renderer.render(scene, cam);
    const w = stage.clientWidth, h = stage.clientHeight;
    hots.forEach(o => {
      o.v.set(...o.h.p); model.g.localToWorld(o.v); const d = o.v.clone().sub(cam.position);
      o.v.project(cam);
      const vis = o.v.z < 1; o.b.style.display = vis ? '' : 'none';
      o.b.style.left = ((o.v.x + 1) / 2 * w) + 'px'; o.b.style.top = ((1 - o.v.y) / 2 * h) + 'px';
    });
    raf = requestAnimationFrame(loop);
  }
  loop();
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); pm.dispose(); };
}
