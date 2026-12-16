// Prosedürel 3B modeller — yalnızca dış görünüş ve sivil/teknik parçalar; silah veya mühimmat modellenmemiştir.
import * as THREE from 'three';

// ---------- yardımcılar ----------
const matCache = {};
export function M(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color, metalness: o.m ?? 0.35, roughness: o.r ?? 0.45, emissive: o.e || 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide, map: o.map || null, flatShading: !!o.flat });
  return matCache[k];
}
const GLASS = () => M(0x0d2233, { m: 0.9, r: 0.08 });
function mesh(geo, mat, parent, pos, rot, scl) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scl) m.scale.set(...scl);
  parent && parent.add(m); return m;
}
// z ekseni boyunca dönel gövde. prof: [[z, r], ...] (z artan)
function lathe(prof, seg = 32) {
  const pts = prof.map(([z, r]) => new THREE.Vector2(Math.max(r, 0.0001), z));
  const g = new THREE.LatheGeometry(pts, seg); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2);
  // rotateX: y->z. LatheGeometry eksen y idi; dönüşten sonra eksen z.
  g.computeVertexNormals(); return g;
}
// yumuşak gövde profili
function body(len, r, nose = 0.3, tail = 0.35, tailR = 0.25, noseR = 0.02, n = 24) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n; const z = -len / 2 + u * len; let rr;
    if (u < tail) { const k = u / tail; rr = tailR * r + (r - tailR * r) * Math.sin(k * Math.PI / 2); }
    else if (u > 1 - nose) { const k = (1 - u) / nose; rr = noseR * r + (r - noseR * r) * Math.sqrt(Math.sin(k * Math.PI / 2)); }
    else rr = r;
    p.push([z, rr]);
  }
  return lathe(p);
}
// yatay plaka (kanat vb). pts: [[x, z], ...]
function plate(pts, t = 0.1, bevel = 0) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); g.translate(0, -t / 2, 0); g.computeVertexNormals(); return g;
}
// dikey plaka (dikey kuyruk vb). pts: [[z, y], ...]
function fin(pts, t = 0.08, bevel = 0) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
  g.rotateY(-Math.PI / 2); g.translate(t / 2, 0, 0); g.computeVertexNormals(); return g;
}
// simetrik kanat (sağ yarı noktaları verilir, aynalanır)
function wingPair(half, t, mat, parent, y = 0, dihedral = 0, bevel = 0) {
  const g = new THREE.Group(); parent.add(g); g.position.y = y;
  const r = mesh(plate(half, t, bevel), mat, g); r.rotation.z = dihedral;
  const l = mesh(plate(half.map(([x, z]) => [-x, z]).reverse(), t, bevel), mat, g); l.rotation.z = -dihedral;
  return g;
}
function prop(blades, len, chord, mat) {
  const g = new THREE.Group();
  for (let i = 0; i < blades; i++) {
    const b = mesh(new THREE.BoxGeometry(chord, len, chord * 0.18), mat, g, [0, len / 2, 0]);
    const piv = new THREE.Group(); piv.add(b); piv.rotation.z = i * Math.PI * 2 / blades; b.rotation.y = 0.35; g.add(piv);
  }
  mesh(new THREE.SphereGeometry(chord * 0.9, 16, 12), M(0x222222), g);
  return g;
}
function wheel(r, w, mat = M(0x1a1a1a, { m: 0, r: 0.9 }), rim = M(0xb9c0c6, { m: 0.9, r: 0.25 })) {
  const g = new THREE.Group();
  const tire = mesh(new THREE.CylinderGeometry(r, r, w, 28), mat, g); tire.rotation.z = Math.PI / 2;
  const rr = mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, w * 1.02, 20), rim, g); rr.rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const s = mesh(new THREE.BoxGeometry(w * 1.05, r * 0.11, r * 1.1), M(0x2b2f33, { m: 0.8 }), g); s.rotation.x = i * Math.PI / 5; }
  return g;
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function flagTex() {
  return canvasTex(300, 200, (g, w, h) => {
    g.fillStyle = '#E30A17'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
    g.beginPath(); g.arc(w * .375, h / 2, h * .25, 0, 7); g.fill(); g.fillStyle = '#E30A17'; g.beginPath(); g.arc(w * .4375 * .95 + 2, h / 2, h * .2, 0, 7); g.fill();
    g.fillStyle = '#fff'; star(g, w * .56, h / 2, h * .125, h * .05);
  });
}
function star(g, cx, cy, R, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5; const rr = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); }
function roundel() {
  return canvasTex(128, 128, (g) => { g.fillStyle = '#E30A17'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 36, 0, 7); g.fill(); g.fillStyle = '#E30A17'; g.beginPath(); g.arc(64, 64, 18, 0, 7); g.fill(); });
}
function decal(tex, w, h, parent, pos, rot) { return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }), parent, pos, rot); }

// ---------- modeller ----------
const H = (p, ad, ac) => ({ p, ad, ac });

function togg() {
  const g = new THREE.Group(); const paint = M(0x1d4f6b, { m: 0.6, r: 0.3 }); const black = M(0x15181b, { m: .2, r: .6 });
  // yan profil (z, y): arka -2.3, ön +2.3
  const prof = [[-2.30, 0.42], [-2.32, 0.95], [-2.18, 1.30], [-1.95, 1.58], [-0.6, 1.66], [0.55, 1.62], [1.25, 1.25], [2.15, 1.05], [2.32, 0.80], [2.28, 0.45], [1.7, 0.32], [-1.7, 0.32]];
  const s = new THREE.Shape(); prof.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 4 });
  geo.rotateY(-Math.PI / 2); geo.translate(0.86, 0, 0); mesh(geo, paint, g);
  // camlar
  const wp = [[-2.05, 1.22], [-1.85, 1.50], [-0.6, 1.57], [0.5, 1.53], [1.12, 1.22]];
  const ws = new THREE.Shape(); wp.forEach(([z, y], i) => i ? ws.lineTo(z, y) : ws.moveTo(z, y));
  const wg = new THREE.ExtrudeGeometry(ws, { depth: 1.86, bevelEnabled: false }); wg.rotateY(-Math.PI / 2); wg.translate(0.93, 0, 0); mesh(wg, GLASS(), g);
  // tavan siyah
  mesh(new THREE.BoxGeometry(1.6, 0.05, 2.3), black, g, [0, 1.69, -0.6]);
  // tavan rayları
  [-0.7, 0.7].forEach(x => mesh(new THREE.BoxGeometry(0.06, 0.06, 2.2), M(0xb0b6bb, { m: .9, r: .3 }), g, [x, 1.74, -0.6]));
  // alt kaplama
  mesh(new THREE.BoxGeometry(2.0, 0.22, 4.3), black, g, [0, 0.38, 0]);
  // ızgara (lale motifli dikey çubuklar)
  const gr = new THREE.Group(); g.add(gr); gr.position.set(0, 0.74, 2.38);
  mesh(new THREE.BoxGeometry(1.3, 0.42, 0.05), M(0x0e1114, { m: .5, r: .4 }), gr);
  for (let i = -7; i <= 7; i++) mesh(new THREE.BoxGeometry(0.035, 0.38, 0.04), M(0xc9cfd4, { m: 1, r: .2 }), gr, [i * 0.083, 0, 0.03]);
  // farlar ve ışık çubukları
  [-1, 1].forEach(sx => {
    mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), M(0xffffff, { e: 0xddf3ff, ei: 1.6 }), g, [sx * 0.76, 1.0, 2.25], [0, 0, sx * 0.25]);
    mesh(new THREE.BoxGeometry(0.22, 0.04, 0.05), M(0xffffff, { e: 0xddf3ff, ei: 1.2 }), g, [sx * 0.8, 0.62, 2.33]);
  });
  mesh(new THREE.BoxGeometry(1.7, 0.05, 0.05), M(0xff2030, { e: 0xff1020, ei: 1.5 }), g, [0, 1.18, -2.4]);
  // tekerlekler
  [[-0.86, 1.45], [0.86, 1.45], [-0.86, -1.42], [0.86, -1.42]].forEach(([x, z]) => { const w = wheel(0.37, 0.26); w.position.set(x * 1.02, 0.37, z); g.add(w); });
  // plaka logosu
  decal(canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f6b'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('TOGG', w / 2, 46); }), 0.42, 0.11, g, [0, 0.42, 2.4]);
  return {
    g, hot: [
      H([0, 0.74, 2.42], 'Lale motifli ızgara', 'Ön ızgaradaki desen, Türk kültürünün sembollerinden lale motifinden ilham alır.'),
      H([0, 0.45, 0], 'Batarya', 'Elektrik enerjisi aracın tabanındaki bataryada depolanır. Batarya ağır olduğu için altta durur ve aracı dengeli kılar.'),
      H([0.9, 0.4, 1.45], 'Elektrik motoru', 'Elektrik motoru, bataryadaki enerjiyi hareket enerjisine dönüştürür. Egzoz gazı çıkarmaz.'),
      H([0, 1.6, 0.2], 'Akıllı cihaz', 'TOGG kendini "akıllı cihaz" olarak tanımlar: yazılımı güncellenebilir, internete bağlanabilir.')
    ]
  };
}

function tren() {
  const g = new THREE.Group(); const white = M(0xf4f7f9, { m: .2, r: .35 }); const blue = M(0x1aa7d8, { m: .3, r: .35 }); const dark = M(0x1c2630, { m: .3, r: .5 });
  const carLen = 9, w = 1.5, h = 1.9;
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Group(); g.add(c); c.position.z = -i * (carLen + 0.3);
    mesh(new THREE.BoxGeometry(w * 2, h, carLen), white, c, [0, 1.6, 0]);
    mesh(new THREE.CylinderGeometry(w, w, carLen, 24, 1, false, -Math.PI / 2, Math.PI), white, c, [0, 2.55, 0], [Math.PI / 2, 0, 0], [1, 1, 0.22]);
    mesh(new THREE.BoxGeometry(w * 2.02, 0.42, carLen * 0.96), GLASS(), c, [0, 2.0, 0]);
    mesh(new THREE.BoxGeometry(w * 2.03, 0.12, carLen), blue, c, [0, 1.55, 0]);
    mesh(new THREE.BoxGeometry(w * 2.03, 0.06, carLen), M(0x0b5f8a), c, [0, 1.42, 0]);
    [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(w * 1.6, 0.5, 2.2), dark, c, [0, 0.45, s * carLen * 0.33]); [-0.7, 0.7].forEach(zz => { const wl = wheel(0.32, 0.12, M(0x444a50, { m: .8 }), M(0x777c80, { m: .9 })); wl.position.set(w * 0.72, 0.32, s * carLen * 0.33 + zz); c.add(wl); const wr = wl.clone(); wr.position.x = -w * 0.72; c.add(wr); }); });
    // kapılar
    [-1, 1].forEach(sd => [-0.3, 0.3].forEach(zz => mesh(new THREE.BoxGeometry(0.02, 1.4, 0.9), blue, c, [sd * w * 1.01, 1.45, zz * carLen])));
    if (i === 0) { // pantograf
      const p = new THREE.Group(); c.add(p); p.position.set(0, 2.85, 0);
      mesh(new THREE.BoxGeometry(0.1, 0.9, 0.06), M(0x555b60, { m: 1 }), p, [0, 0.4, 0], [0.6, 0, 0]);
      mesh(new THREE.BoxGeometry(0.1, 0.9, 0.06), M(0x555b60, { m: 1 }), p, [0, 0.4, 0.35], [-0.6, 0, 0]);
      mesh(new THREE.BoxGeometry(1.4, 0.06, 0.12), M(0x333a40, { m: 1 }), p, [0, 0.8, 0.18]);
    }
  }
  // burun
  const nose = new THREE.Group(); g.add(nose); nose.position.z = carLen / 2;
  const np = [[0, 0.75], [0, 2.95], [1.0, 2.9], [2.6, 2.0], [3.3, 1.2], [3.4, 0.8], [3.1, 0.62], [0, 0.62]];
  const ns = new THREE.Shape(); np.forEach(([z, y], i) => i ? ns.lineTo(z, y) : ns.moveTo(z, y));
  const ng = new THREE.ExtrudeGeometry(ns, { depth: w * 2 - 0.3, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 4 }); ng.rotateY(-Math.PI / 2); ng.translate(w - 0.15, 0, 0);
  mesh(ng, white, nose);
  const wsp = [[0.9, 2.82], [2.2, 2.1], [2.5, 1.85], [1.0, 2.2]];
  const wss = new THREE.Shape(); wsp.forEach(([z, y], i) => i ? wss.lineTo(z, y) : wss.moveTo(z, y));
  const wsg = new THREE.ExtrudeGeometry(wss, { depth: w * 2 + 0.02, bevelEnabled: false }); wsg.rotateY(-Math.PI / 2); wsg.translate(w + 0.01, 0, 0); mesh(wsg, GLASS(), nose);
  mesh(new THREE.BoxGeometry(w * 2.02, 0.16, 2.6), blue, nose, [0, 1.6, 1.2], [-0.32, 0, 0]);
  [-1, 1].forEach(s => mesh(new THREE.SphereGeometry(0.13, 12, 8), M(0xffffff, { e: 0xffffff, ei: 1.5 }), nose, [s * 0.75, 1.05, 3.25]));
  // raylar
  const rail = M(0x8a8f93, { m: .9, r: .3 });
  [-0.72, 0.72].forEach(x => mesh(new THREE.BoxGeometry(0.08, 0.1, 24), rail, g, [x, 0.02, -3]));
  for (let i = 0; i < 31; i++) mesh(new THREE.BoxGeometry(2.4, 0.08, 0.25), M(0x6d5a48, { m: 0, r: .9 }), g, [0, -0.05, 9 - i * 0.78]);
  decal(flagTex(), 0.6, 0.4, g, [w + 0.02, 2.4, 3], [0, Math.PI / 2, 0]);
  return {
    g, hot: [
      H([0, 3.4, 0], 'Pantograf', 'Trenin tavanındaki bu kol, raylar üzerindeki elektrik hattına değerek treni elektrikle besler.'),
      H([0, 2.4, 7.0], 'Aerodinamik burun', 'Sivri burun, havanın kolayca yarılmasını sağlar; enerji tasarrufu yapılır.'),
      H([1.6, 0.5, 2.9], 'Boji ve tekerlekler', 'Tekerlekleri taşıyan bojiler, virajlarda trenin rayları rahatça izlemesini sağlar.'),
      H([1.55, 1.8, -8], 'Yolcu bölümü', 'Beş araçlık bir set 324 yolcu taşıyabilir.')
    ]
  };
}

function tb2() {
  const g = new THREE.Group(); const c = M(0xdfe3e6, { m: .3, r: .4 });
  mesh(body(6.4, 0.38, 0.28, 0.3, 0.25, 0.25), c, g, [0, 0.2, 0]);
  const half = [[0.2, 0.75], [6.0, 0.55], [6.0, 0.15], [0.2, -0.25]];
  wingPair(half, 0.12, c, g, 0.45, 0.02, 0.02);
  // kuyruk kirişleri ve ters V kuyruk
  [-1, 1].forEach(s => {
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.3, 10), c, g, [s * 1.15, 0.42, -1.7], [Math.PI / 2, 0, 0]);
    const t = mesh(plate([[0, -3.0], [0.0, -3.6], [1.1, -3.65], [1.1, -3.35]], 0.06), c, g, [s * 1.15, 0.42, 0]);
    t.scale.x = s; t.rotation.z = -s * 0.75; t.position.y = 0.42;
  });
  const p = prop(2, 0.85, 0.14, M(0x2a2d30)); p.position.set(0, 0.2, -3.35); g.add(p);
  mesh(new THREE.SphereGeometry(0.2, 16, 12), M(0x30363b, { m: .5 }), g, [0, -0.17, 2.1]);
  // iniş takımı
  [[-0.7, -0.4], [0.7, -0.4]].forEach(([x, z]) => { mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7), c, g, [x * 0.8, -0.15, z], [0, 0, x > 0 ? -0.5 : 0.5]); const w = wheel(0.14, 0.08); w.position.set(x, -0.48, z); g.add(w); });
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), c, g, [0, -0.2, 2.6]); const nw = wheel(0.11, 0.07); nw.position.set(0, -0.48, 2.6); g.add(nw);
  [-1, 1].forEach(s => decal(flagTex(), 0.5, 0.33, g, [s * 4.2, 0.52, 0.25], [-Math.PI / 2, 0, 0]));
  return {
    g, anim: (t) => { p.rotation.z = t * 40; }, hot: [
      H([0, 0.2, -3.4], 'İtici pervane', 'Arkadaki pervane aracı ileri iter. Motor gövdenin arka kısmındadır.'),
      H([4.5, 0.5, 0.3], 'Uzun kanatlar', 'Uzun ve ince kanatlar az yakıtla uzun süre süzülmeyi sağlar.'),
      H([0, -0.2, 2.1], 'Kamera sistemi', 'Burnun altındaki döner kamera, gece ve gündüz görüntü alır.'),
      H([1.15, 0.7, -3.4], 'Ters V kuyruk', 'İki kuyruk kirişinin ucundaki eğik yüzeyler aracın yönünü ve dengesini sağlar.')
    ]
  };
}

function akinci() {
  const g = new THREE.Group(); const c = M(0xc7ccd0, { m: .35, r: .4 });
  mesh(body(12.2, 0.75, 0.22, 0.32, 0.22, 0.2), c, g, [0, 0, 0]);
  wingPair([[0.6, 1.2], [3.2, 1.1], [3.2, -0.3], [0.6, -0.45]], 0.24, c, g, 0.55, 0.12, 0.03);
  const outer = [[3.1, 1.1], [10, 0.7], [10, 0.1], [3.1, -0.3]];
  [-1, 1].forEach(s => { const o = mesh(plate(s > 0 ? outer : outer.map(([x, z]) => [-x, z]).reverse(), 0.2, 0.02), c, g); o.position.set(0, 0.55 + 0.38, 0); o.rotation.z = s * 0.03; });
  const props = [];
  [-1, 1].forEach(s => {
    mesh(body(3.2, 0.36, 0.3, 0.3, 0.4, 0.4), c, g, [s * 3.1, 0.75, 0.9]);
    const p = prop(3, 1.25, 0.18, M(0x2a2d30)); p.position.set(s * 3.1, 0.75, 2.55); g.add(p); props.push(p);
  });
  mesh(fin([[-4.6, 0.5], [-6.1, 0.5], [-6.3, 2.4], [-5.6, 2.4]], 0.14, 0.02), c, g);
  wingPair([[0, -4.9], [2.6, -5.5], [2.6, -6.0], [0, -6.1]], 0.12, c, g, 0.4, 0.05);
  mesh(new THREE.SphereGeometry(0.32, 16, 12), M(0x30363b, { m: .5 }), g, [0, -0.6, 3.8]);
  [-1, 1].forEach(s => { const w = wheel(0.3, 0.16); w.position.set(s * 3.1, -0.35, 0.6); g.add(w); mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0), c, g, [s * 3.1, 0.15, 0.6]); });
  const nw = wheel(0.22, 0.12); nw.position.set(0, -0.95, 4.2); g.add(nw);
  [-1, 1].forEach(s => decal(roundel(), 0.7, 0.7, g, [s * 7.5, 1.05, 0.4], [-Math.PI / 2, 0, 0]));
  return {
    g, anim: t => props.forEach((p, i) => p.rotation.z = t * 30 * (i ? 1 : -1)), hot: [
      H([3.1, 0.75, 2.6], 'Çift turboprop motor', 'İki motoru sayesinde ağır yük taşıyabilir ve çok yükseğe çıkabilir.'),
      H([7.5, 1.0, 0.3], 'Martı kanat', 'Kanat iç bölümünde yukarı kıvrılan "martı kanat" yapısı vardır.'),
      H([0, -0.6, 3.8], 'Gözlem sistemi', 'Burun altındaki kamera sistemi gece ve gündüz görüntü alır.'),
      H([0, 1.8, -5.8], 'Kuyruk', 'Dikey ve yatay kuyruk yüzeyleri uçuşta dengeyi sağlar.')
    ]
  };
}

function kizilelma() {
  const g = new THREE.Group(); const c = M(0x5f6870, { m: .45, r: .38 });
  const b = mesh(body(14.6, 0.95, 0.32, 0.18, 0.55, 0.02), c, g); b.scale.set(1.35, 0.75, 1);
  // gövde-kanat birleşimi
  mesh(plate([[0, 5.0], [1.6, 2.4], [5.0, -2.6], [5.0, -3.8], [1.4, -4.0], [1.0, -7.0], [-1.0, -7.0], [-1.4, -4.0], [-5.0, -3.8], [-5.0, -2.6], [-1.6, 2.4]], 0.35, 0.08), c, g);
  // kanardlar
  wingPair([[1.2, 3.6], [3.2, 2.5], [3.2, 2.0], [1.2, 2.3]], 0.1, c, g, 0.15);
  // eğik çift kuyruk
  [-1, 1].forEach(s => { const f = mesh(fin([[-4.2, 0], [-6.4, 0], [-6.9, 2.3], [-5.9, 2.3]], 0.12, 0.02), c, g, [s * 1.3, 0.3, 0]); f.rotation.z = -s * 0.45; });
  // hava alığı
  mesh(new THREE.BoxGeometry(1.4, 0.5, 2.2), M(0x3b4148, { m: .4 }), g, [0, -0.6, 2.2]);
  mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.8, 20), M(0x2b2f33, { m: .9, r: .3 }), g, [0, 0, -7.4], [Math.PI / 2, 0, 0]);
  return {
    g, hot: [
      H([0, 0.6, 3.5], 'Kanardlar', 'Burnun yakınındaki küçük kanatçıklar (kanard) çevik manevra yapılmasına yardımcı olur.'),
      H([0, -0.7, 2.2], 'Hava alığı', 'Jet motoru havayı gövdenin altındaki bu girişten alır.'),
      H([1.6, 2.2, -5.8], 'Eğik çift kuyruk', 'Dışa eğik kuyruklar, radar görünürlüğünü azaltan tasarımın parçasıdır.'),
      H([0, 0, -7.6], 'Jet motoru çıkışı', 'Jet motorundan çıkan sıcak gazlar aracı ileri iter.')
    ]
  };
}

function anka3() {
  const g = new THREE.Group(); const c = M(0x8a9097, { m: .45, r: .35 });
  const pts = [[0, 4.2], [6.2, -1.6], [6.2, -2.6], [3.4, -1.2], [1.6, -2.7], [0, -1.9], [-1.6, -2.7], [-3.4, -1.2], [-6.2, -2.6], [-6.2, -1.6]];
  mesh(plate(pts, 0.3, 0.1), c, g);
  const hump = mesh(new THREE.SphereGeometry(1, 32, 16), c, g, [0, 0.12, 0.7]); hump.scale.set(1.5, 0.45, 3.0);
  mesh(new THREE.BoxGeometry(1.6, 0.3, 0.8), M(0x3a3f45), g, [0, 0.38, 1.4], [0.25, 0, 0]);
  mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.3, 16), M(0x2b2f33, { m: .9 }), g, [0, 0.12, -1.9], [Math.PI / 2, 0, 0]);
  return {
    g, hot: [
      H([4.5, 0.2, -0.8], 'Uçan kanat', 'Kuyruğu yoktur; gövde ile kanat tek parça gibidir. Bu biçim radarda zor görülmesini sağlar.'),
      H([0, 0.55, 1.4], 'Gömülü hava alığı', 'Motor havası üstteki girişten alınır; motor gövdenin içine gizlenmiştir.'),
      H([0, 0.2, -2.0], 'Motor çıkışı', 'Jet motoru gövdenin arka orta bölümünde bulunur.'),
      H([0, 0.3, 3.5], 'Burun', 'Keskin kenarlar ve düz yüzeyler, radar dalgalarını farklı yönlere yansıtır.')
    ]
  };
}

function kaan() {
  const g = new THREE.Group(); const c = M(0x6e7b86, { m: .5, r: .35 }); const c2 = M(0x5a6570, { m: .5, r: .4 });
  const b = mesh(body(21, 1.25, 0.3, 0.12, 0.7, 0.02), c, g); b.scale.set(1.5, 0.7, 1);
  mesh(plate([[0, 5.6], [2.4, 2.6], [7.0, -3.6], [7.0, -5.2], [2.4, -6.0], [2.4, -9.0], [-2.4, -9.0], [-2.4, -6.0], [-7.0, -5.2], [-7.0, -3.6], [-2.4, 2.6]], 0.45, 0.1), c, g);
  wingPair([[2.4, -7.0], [5.2, -8.9], [5.2, -10.0], [2.4, -10.0]], 0.15, c2, g, -0.05);
  [-1, 1].forEach(s => { const f = mesh(fin([[-5.4, 0], [-8.6, 0], [-9.2, 3.8], [-7.6, 3.8]], 0.16, 0.03), c2, g, [s * 1.9, 0.3, 0]); f.rotation.z = -s * 0.42; });
  const can = mesh(new THREE.SphereGeometry(1, 32, 16), M(0xb08a2e, { m: .9, r: .1, op: .85 }), g, [0, 0.85, 5.2]); can.scale.set(0.6, 0.55, 2.0);
  [-1, 1].forEach(s => { mesh(new THREE.CylinderGeometry(0.62, 0.7, 1.0, 20), M(0x2b2f33, { m: .9, r: .3 }), g, [s * 1.0, 0, -10.0], [Math.PI / 2, 0, 0]); mesh(new THREE.BoxGeometry(1.0, 0.9, 2.5), c2, g, [s * 1.9, -0.25, 3.2]); });
  return {
    g, hot: [
      H([0, 1.4, 5.2], 'Tek kişilik kokpit', 'Pilot, altın renkli kaplamalı kabin camının altında oturur.'),
      H([2.6, 3.2, -8.3], 'Eğik çift kuyruk', 'Dışa eğik kuyruklar düşük radar görünürlüğü sağlar.'),
      H([1.0, 0, -10.4], 'Çift motor', 'İki jet motoru yüksek hız ve güç sağlar.'),
      H([5.5, 0.3, -3.5], 'Kanatlar', 'Kanat açıklığı yaklaşık 14 metredir; uzunluk 21 metredir.')
    ]
  };
}

function hurjet() {
  const g = new THREE.Group(); const red = M(0xc8102e, { m: .45, r: .35 }); const wht = M(0xf2f2f2, { m: .3, r: .35 });
  const b = mesh(body(13, 0.8, 0.32, 0.2, 0.45, 0.02), red, g); b.scale.set(1.05, 1, 1);
  const can = mesh(new THREE.SphereGeometry(1, 32, 16), M(0x9fc6d8, { m: .9, r: .05, op: .7 }), g, [0, 0.62, 2.0]); can.scale.set(0.48, 0.55, 2.2);
  wingPair([[0.6, 0.6], [4.9, -1.4], [4.9, -2.1], [0.6, -2.6]], 0.16, red, g, -0.25, -0.04, 0.02);
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.06, 0.05, 1.4), wht, g, [s * 3.5, -0.15, -1.3]));
  mesh(fin([[-3.8, 0.5], [-6.3, 0.5], [-6.6, 3.0], [-5.6, 3.0]], 0.14, 0.02), red, g);
  wingPair([[0.3, -4.9], [2.4, -5.9], [2.4, -6.5], [0.3, -6.6]], 0.1, red, g, 0.1);
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.5, 0.7, 1.6), wht, g, [s * 0.85, -0.05, 0.4]));
  mesh(new THREE.BoxGeometry(0.1, 0.12, 8), wht, g, [0, 0.82, -1.5]);
  mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.6, 18), M(0x2b2f33, { m: .9 }), g, [0, 0, -6.6], [Math.PI / 2, 0, 0]);
  return {
    g, hot: [
      H([0, 1.2, 2.0], 'Ardışık kokpit', 'Öğrenci pilot önde, eğitmen arkada oturur.'),
      H([0.85, 0, 0.4], 'Hava alıkları', 'Gövdenin iki yanındaki girişler jet motoruna hava taşır.'),
      H([0, 2.6, -5.9], 'Dikey kuyruk', 'Yön dengesini sağlar.'),
      H([3.8, -0.2, -1.2], 'Kanat', 'Eğitim ve gösteri uçuşları için çevik bir yapıya sahiptir.')
    ]
  };
}

function atak() {
  const g = new THREE.Group(); const c = M(0x56605a, { m: .3, r: .55 });
  const b = mesh(body(8.2, 0.7, 0.28, 0.25, 0.45, 0.15), c, g, [0, 0, 1.2]); b.scale.set(0.75, 1.15, 1);
  const boom = mesh(lathe([[-6.4, 0.22], [-2.5, 0.38], [-1.8, 0.5]]), c, g, [0, 0.35, 0]);
  [[0.45, 3.4, 0.4], [0.75, 1.9, 0.5]].forEach(([y, z, s]) => { const k = mesh(new THREE.SphereGeometry(1, 24, 16), GLASS(), g, [0, y, z]); k.scale.set(0.5, s * 1.1, 1.0); });
  mesh(fin([[-5.4, 0.3], [-6.5, 0.3], [-6.9, 2.0], [-6.2, 2.0]], 0.12), c, g);
  wingPair([[0.0, -5.6], [1.1, -5.8], [1.1, -6.2], [0, -6.2]], 0.08, c, g, 0.4);
  // gövde üstü motor kaplaması
  const eng = mesh(new THREE.SphereGeometry(1, 24, 16), c, g, [0, 1.15, 0.2]); eng.scale.set(0.8, 0.5, 1.8);
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.7), M(0x333), g, [0, 1.75, 0.2]);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.15, 0.2); g.add(rotor);
  for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; rotor.add(p); mesh(new THREE.BoxGeometry(0.32, 0.05, 5.9), M(0x2c2f31), p, [0, 0, 3.0]); }
  mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 16), M(0x2c2f31), rotor);
  const tr = new THREE.Group(); tr.position.set(-0.2, 1.4, -6.5); g.add(tr);
  for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.x = i * Math.PI / 2; tr.add(p); mesh(new THREE.BoxGeometry(0.04, 0.12, 0.6), M(0x2c2f31), p, [0, 0, 0.32]); }
  // yan kısa kanatlar (boş)
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(1.4, 0.1, 0.7), c, g, [s * 0.95, 0.1, 0.0], [0, 0, s * -0.12]));
  // tekerlekler
  [-1, 1].forEach(s => { const w = wheel(0.25, 0.14); w.position.set(s * 0.95, -0.95, 1.0); g.add(w); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8), c, g, [s * 0.8, -0.6, 1.0], [0, 0, s * 0.5]); });
  const tw = wheel(0.15, 0.08); tw.position.set(0, -0.35, -5.6); g.add(tw);
  return {
    g, anim: t => { rotor.rotation.y = t * 12; tr.rotation.x = t * 40; }, hot: [
      H([0, 2.3, 2.5], 'Ana rotor', 'Dört palli ana rotor dönerek kaldırma kuvveti üretir; helikopter havada asılı kalabilir.'),
      H([-0.25, 1.4, -6.5], 'Kuyruk rotoru', 'Ana rotorun gövdeyi döndürme etkisini (tork) dengeler.'),
      H([0, 1.0, 2.5], 'İkili kokpit', 'Pilot arkada, yardımcı pilot önde oturur.'),
      H([0, 1.3, -0.5], 'Motorlar', 'İki motor, rotorları döndürecek gücü üretir.')
    ]
  };
}

function camoTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5b6a43'; g.fillRect(0, 0, w, h);
    const cols = ['#3d4a2c', '#7a7651', '#2f3424', '#8a8a63'];
    for (let i = 0; i < 70; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); const x = Math.random() * w, y = Math.random() * h; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; const r = 20 + Math.random() * 40; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); } g.fill(); }
  });
}
function altay() {
  const g = new THREE.Group(); const tex = camoTex(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const c = M(0xffffff, { m: .15, r: .8, map: tex });
  const hp = [[-3.7, 0.55], [-3.7, 1.55], [2.4, 1.6], [3.8, 1.3], [3.9, 0.9], [3.0, 0.55]];
  const hs = new THREE.Shape(); hp.forEach(([z, y], i) => i ? hs.lineTo(z, y) : hs.moveTo(z, y));
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 2.6, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 1 }); hg.rotateY(-Math.PI / 2); hg.translate(1.3, 0, 0); mesh(hg, c, g);
  mesh(new THREE.BoxGeometry(3.7, 0.1, 7.6), c, g, [0, 1.25, -0.1]);
  const trk = M(0x26292b, { m: .3, r: .8 });
  [-1, 1].forEach(s => {
    mesh(new THREE.BoxGeometry(0.6, 0.85, 7.6), trk, g, [s * 1.6, 0.5, -0.05]);
    for (let i = 0; i < 7; i++) { const w = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.62, 18), M(0x3a3f35), g, [s * 1.62, 0.42, -2.9 + i * 0.95]); w.rotation.z = Math.PI / 2; }
    mesh(new THREE.BoxGeometry(0.66, 0.08, 7.0), c, g, [s * 1.6, 1.0, 0]);
  });
  const tur = new THREE.Group(); tur.position.set(0, 1.6, -0.4); g.add(tur);
  const tp = [[-2.2, 0], [-2.2, 0.85], [1.6, 0.9], [2.6, 0.55], [2.6, 0], [1.4, 0]];
  const ts = new THREE.Shape(); tp.forEach(([z, y], i) => i ? ts.lineTo(z, y) : ts.moveTo(z, y));
  const tg = new THREE.ExtrudeGeometry(ts, { depth: 2.6, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 1 }); tg.rotateY(-Math.PI / 2); tg.translate(1.3, 0, 0); mesh(tg, c, tur);
  mesh(new THREE.CylinderGeometry(0.12, 0.17, 5.6, 16), c, tur, [0, 0.45, 5.2], [Math.PI / 2, 0, 0]);
  mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.8, 16), c, tur, [0, 0.45, 4.1], [Math.PI / 2, 0, 0]);
  mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), M(0x2f3424), tur, [0.7, 1.15, -0.3]);
  const fl = mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide }), tur, [-0.6, 1.8, -1.4], [0, Math.PI / 2, 0]);
  mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.0), M(0x333333), tur, [-0.6, 1.4, -1.15]);
  return {
    g, anim: t => { fl.rotation.y = Math.PI / 2 + Math.sin(t * 3) * 0.15; }, hot: [
      H([1.6, 0.4, 1], 'Paletler', 'Paletler aracın ağırlığını geniş bir alana yayar; çamurda ve kumda batmadan ilerler.'),
      H([0, 2.6, -0.2], 'Kule', 'Kule kendi ekseni etrafında 360 derece dönebilir.'),
      H([0, 1.6, -3.4], 'Güç grubu', 'Motor ve şanzıman arka bölümdedir; yerli güç grubu BATU üzerinde çalışılmaktadır.'),
      H([0.8, 1.4, 3.6], 'Zırh', 'Eğimli zırh yüzeyleri koruma seviyesini artırır.')
    ]
  };
}

function deckTex() {
  return canvasTex(256, 1024, (g, w, h) => {
    g.fillStyle = '#5b6168'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2f2f2'; g.lineWidth = 4; g.setLineDash([30, 22]); g.beginPath(); g.moveTo(w * .35, 40); g.lineTo(w * .35, h - 30); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ffd23f'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * .68, 220 + i * 120, 18, 0, 7); g.stroke(); }
    g.fillStyle = '#f2f2f2'; g.font = 'bold 70px sans-serif'; g.save(); g.translate(w * .62, h * .88); g.rotate(-Math.PI / 2); g.fillText('400', 0, 0); g.restore();
  });
}
function anadolu() {
  const g = new THREE.Group(); const gray = M(0x8d959c, { m: .3, r: .6 }); const dark = M(0x4a5056, { m: .3, r: .6 });
  const L = 23.1, B = 3.2; // ölçek 1:10
  const hp = [[0, 12.4], [1.0, 9.5], [1.6, 6], [1.6, -10.9], [1.2, -11.5], [-1.2, -11.5], [-1.6, -10.9], [-1.6, 6], [-1.0, 9.5]];
  const hull = mesh(plate(hp, 2.0, 0.05), gray, g, [0, 1.0, 0]);
  mesh(plate(hp.map(([x, z]) => [x * 0.9, z * 0.97]), 0.6), M(0xa0202a, { m: .1, r: .8 }), g, [0, 0.0, 0]);
  const deck = mesh(new THREE.PlaneGeometry(3.2, 20.7), new THREE.MeshStandardMaterial({ map: deckTex(), roughness: .8 }), g, [0, 2.06, -1.15], [-Math.PI / 2, 0, 0]);
  // kayak rampası (12°)
  const rp = [[0, 0], [2.6, 0.55], [2.6, 0], [0, 0]];
  const rs = new THREE.Shape(); rp.forEach(([z, y], i) => i ? rs.lineTo(z, y) : rs.moveTo(z, y));
  const rg = new THREE.ExtrudeGeometry(rs, { depth: 1.6, bevelEnabled: false }); rg.rotateY(-Math.PI / 2); rg.translate(-0.2, 0, 0);
  mesh(rg, M(0x5b6168, { r: .8 }), g, [0, 2.05, 9.2]);
  // ada
  const isl = new THREE.Group(); isl.position.set(1.35, 2.1, -1.5); g.add(isl);
  mesh(new THREE.BoxGeometry(0.6, 1.2, 5.4), gray, isl, [0, 0.6, 0]);
  mesh(new THREE.BoxGeometry(0.5, 0.8, 3.2), gray, isl, [0, 1.6, -0.6]);
  mesh(new THREE.BoxGeometry(0.52, 0.18, 2.4), GLASS(), isl, [0, 1.3, 0.8]);
  mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.6, 8), dark, isl, [0, 2.8, 0.3]);
  mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.3, 8), dark, isl, [0, 2.6, -1.6]);
  mesh(new THREE.BoxGeometry(0.4, 0.4, 0.05), dark, isl, [0, 3.3, 0.3], [0, 0.8, 0]);
  const fl = mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide }), isl, [0, 3.5, -1.6], [0, Math.PI / 2, 0]);
  [-1, 1].forEach(s => decal(canvasTex(256, 96, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#eef0f2'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.fillText('L 400', w / 2, 76); }), 1.6, 0.6, g, [s * 1.66, 1.6, 8.0], [0, s * Math.PI / 2, 0]));
  return {
    g, anim: t => { fl.rotation.y = Math.PI / 2 + Math.sin(t * 3) * 0.15; }, hot: [
      H([0, 2.5, 10.5], 'Kayak rampası', 'Pistin ucundaki 12 derecelik rampa, kısa mesafede kalkış yapılmasına yardım eder.'),
      H([1.35, 4.5, -1.5], 'Ada (köprü üstü)', 'Geminin yönetildiği ve uçuşların kontrol edildiği yapı.'),
      H([-0.6, 2.2, -4], 'Uçuş güvertesi', 'Helikopterler ve İHA\'lar bu geniş güvertede iner ve kalkar.'),
      H([0, 0.4, -11], 'Havuzlu kıç', 'Arkada çıkarma araçlarının girip çıktığı havuz bulunur.')
    ]
  };
}

function foilTex() { return canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#b8892b'); gr.addColorStop(.3, '#f3cf6a'); gr.addColorStop(.6, '#a77a22'); gr.addColorStop(1, '#e6bc55'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,50,0,.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } }); }
function solarTex() { return canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#0d1b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a6aa8'; g.lineWidth = 2; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }); }
function dish(r, depth, mat) { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(u * r, u * u * depth)); } const g = new THREE.LatheGeometry(pts, 32); return new THREE.Mesh(g, mat); }
function turksat6a() {
  const g = new THREE.Group(); const foil = M(0xffffff, { m: .8, r: .3, map: foilTex() });
  mesh(new THREE.BoxGeometry(2.0, 2.4, 2.0), foil, g);
  const panel = M(0xffffff, { m: .4, r: .35, map: solarTex() }); const arm = M(0x9aa0a6, { m: .8 });
  const wings = [];
  [-1, 1].forEach(s => { const w = new THREE.Group(); g.add(w); w.position.x = s * 1.0; wings.push(w); mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2), arm, w, [s * 0.6, 0, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(2.2, 0.05, 2.6), panel, w, [s * (2.3 + i * 2.25), 0, 0]); });
  const wm = M(0xeeeeee, { m: .3, r: .4, ds: true });
  const d1 = dish(1.2, 0.5, wm); d1.position.set(0, 1.25, 0.9); d1.rotation.x = -2.4; g.add(d1);
  const d2 = dish(1.0, 0.4, wm); d2.position.set(0, -1.25, 0.9); d2.rotation.x = -0.7; g.add(d2);
  mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.5, 16), M(0x777b80, { m: .9 }), g, [0, -1.45, -0.5]);
  decal(flagTex(), 0.6, 0.4, g, [0, 0.6, 1.01]);
  return {
    g, anim: t => { g.rotation.y = Math.sin(t * 0.2) * 0.3; }, hot: [
      H([6, 0.2, 0], 'Güneş panelleri', 'Güneş ışığını elektriğe çevirir; uydunun tüm sistemleri bu enerjiyle çalışır.'),
      H([0, 1.6, 1.4], 'Anten çanakları', 'Yayın sinyallerini Dünya\'ya gönderir ve Dünya\'dan sinyal alır.'),
      H([0, 0, 1.05], 'Gövde', 'Altın renkli ısı yalıtım örtüsü, uzaydaki aşırı sıcak ve soğuğa karşı korur.'),
      H([0, -1.7, -0.5], 'İtki sistemi', 'Uyduyu görev yörüngesine taşımak için ateşleme yapan motor.')
    ]
  };
}
function imece() {
  const g = new THREE.Group(); const foil = M(0xffffff, { m: .8, r: .3, map: foilTex() }); const frame = M(0xc0c6cc, { m: .9, r: .25 });
  const hex = mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 6), foil, g, [0, 0.3, 0]);
  mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 24), frame, g, [0, -1.0, 0]);
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), GLASS(), g, [0, -1.82, 0]);
  const panel = M(0xffffff, { m: .4, r: .35, map: solarTex() });
  mesh(new THREE.BoxGeometry(1.7, 0.05, 1.7), panel, g, [0, 1.15, 0]);
  [-1, 1].forEach(s => { const p = mesh(new THREE.BoxGeometry(2.6, 0.05, 1.2), panel, g, [s * 2.4, 0.6, 0]); p.rotation.z = s * 0.35; });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0), frame, g, [Math.cos(a) * 0.8, -0.6, Math.sin(a) * 0.8]); }
  return {
    g, anim: t => { g.rotation.y = t * 0.15; }, hot: [
      H([0, -1.9, 0], 'Elektro-optik kamera', 'Metre altı çözünürlükte görüntü çeker; TÜBİTAK UZAY tarafından geliştirildi.'),
      H([2.6, 1.1, 0], 'Güneş panelleri', 'Uydunun ihtiyacı olan elektrik enerjisini üretir.'),
      H([0, 0.3, 1.1], 'Uydu gövdesi', 'Uçuş bilgisayarı, haberleşme ve yönelim sistemleri gövdenin içindedir.'),
      H([0, 1.3, 0], 'Yörünge', 'Yaklaşık 680 km yükseklikte, güneşe eş zamanlı yörüngede döner.')
    ]
  };
}

export const MODELS = { togg, tren, tb2, akinci, kizilelma, anka3, kaan, hurjet, atak, altay, anadolu, turksat6a, imece };
export function build(id) { const r = MODELS[id](); r.g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return r; }
export { wheel, prop, body, plate, fin, flagTex, canvasTex, mesh };
