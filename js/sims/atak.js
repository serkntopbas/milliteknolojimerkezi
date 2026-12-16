// Bursa Semalarında ATAK: Bursa'nın simge yapıları üzerinde keşif uçuşu
import { THREE, setup, brief, result, msg, gauges, holdBtn, joystick, skyDome, clouds, ring, label3D, el, sfx } from './kit.js';
import { build } from '../models.js';
import { state } from '../ui.js';
import { engine } from '../sound.js';

const SIZE = 7000, SEG = 160;
function hAt(x, z) {
  // Uludağ kütlesi (güney), ova (merkez), Marmara/Gemlik Körfezi (kuzey-batı)
  let h = 1150 * Math.exp(-(((x - 200) / 1300) ** 2 + ((z + 2900) / 900) ** 2));
  h += 260 * Math.exp(-(((x + 1400) / 900) ** 2 + ((z + 2100) / 700) ** 2));
  h += 30 + 14 * Math.sin(x * 0.004) * Math.cos(z * 0.005) + 8 * Math.sin(x * 0.011 + z * 0.007);
  const cityFlat = Math.exp(-((x / 1500) ** 2 + ((z - 100) / 900) ** 2)); h = h * (1 - cityFlat * 0.85) + 6 * cityFlat;
  const sea = Math.max(0, Math.min(1, (z - 1700 - x * 0.15) / 400)); h = h * (1 - sea) - 40 * sea;
  return h;
}

export function mount(root) {
  const S = setup(root, 'Bursa Semalarında ATAK', { fov: 60, near: 1, far: 20000, shadows: false });
  const { scene, cam, stage } = S;
  skyDome(scene, '#0b5f9a', '#6fc3e6', '#e7f6fb', 12000);
  scene.fog = new THREE.Fog(0xd4eef7, 2500, 9500);
  const sun = new THREE.DirectionalLight(0xfff2dc, 2.4); sun.position.set(-1500, 2500, 1200); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xd8f2ff, 0x4a5a3a, 0.9));
  clouds(scene, 30, 12000, 1500, 2300);

  // Arazi
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position; const cols = [];
  const cc = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const h = hAt(x, z); pos.setY(i, h);
    if (h < -2) cc.set(0x2f7fb0); else if (h > 820) cc.set(0xf4f7fa); else if (h > 450) cc.set(0x55704a); else if (h > 120) cc.set(0x5f8a4c);
    else { const city = Math.exp(-((x / 1300) ** 2 + ((z - 100) / 800) ** 2)); cc.setRGB(0.42 + city * 0.35, 0.6 + city * 0.12, 0.34 + city * 0.36); }
    cols.push(cc.r, cc.g, cc.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 })));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(SIZE * 2, SIZE * 2), new THREE.MeshStandardMaterial({ color: 0x1f78ad, roughness: .25, metalness: .3 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -3; scene.add(sea);

  // Şehir dokusu (instanced binalar)
  const N = 2200; const bgeo = new THREE.BoxGeometry(1, 1, 1); bgeo.translate(0, 0.5, 0);
  const bmat = new THREE.MeshStandardMaterial({ roughness: .8 }); const city = new THREE.InstancedMesh(bgeo, bmat, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(); const bc = new THREE.Color();
  const free = [[0, 0, 140], [0, 150, 90], [650, -150, 140], [-380, -60, 70], [-2300, 2000, 420]];
  let n = 0;
  while (n < N) {
    const x = (Math.random() - .5) * 3000, z = 100 + (Math.random() - .5) * 1800;
    if (Math.random() > Math.exp(-((x / 1250) ** 2 + ((z - 100) / 750) ** 2))) continue;
    if (free.some(([fx, fz, r]) => Math.hypot(x - fx, z - fz) < r)) continue;
    if (Math.abs(x % 160) < 14 || Math.abs((z + 1000) % 160) < 14) continue; // caddeler
    const w = 12 + Math.random() * 22, d = 12 + Math.random() * 22, hh = 9 + Math.random() * (Math.random() < .08 ? 70 : 28);
    m4.compose(v.set(x, hAt(x, z) - 1, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.round(Math.random()) * 0.1), sc.set(w, hh, d)); city.setMatrixAt(n, m4);
    bc.setHSL(0.08 + Math.random() * 0.05, 0.25 + Math.random() * 0.2, 0.72 + Math.random() * 0.15); city.setColorAt(n, bc); n++;
  }
  scene.add(city);

  // Simge yapılar
  const stone = new THREE.MeshStandardMaterial({ color: 0xd9cdb3, roughness: .85 }), lead = new THREE.MeshStandardMaterial({ color: 0x8f989e, roughness: .5, metalness: .6 });
  const tile = new THREE.MeshStandardMaterial({ color: 0x2bb3a4, roughness: .45 });
  const add = (g, x, z) => { g.position.set(x, hAt(x, z), z); scene.add(g); return g; };
  // Ulu Cami (20 kubbe)
  const ulu = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(68, 14, 56), stone); b.position.y = 7; ulu.add(b); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const d = new THREE.Mesh(new THREE.SphereGeometry(5.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead); d.position.set(-27 + i * 13.5, 14, -20 + j * 13.3); ulu.add(d); } [[-36, -30], [36, -30]].forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 52, 12), stone); m.position.set(x, 26, z); ulu.add(m); const c = new THREE.Mesh(new THREE.ConeGeometry(2.2, 8, 12), lead); c.position.set(x, 56, z); ulu.add(c); }); }
  add(ulu, 0, 0);
  // Koza Han
  const koza = new THREE.Group(); { [[0, -28, 70, 12], [0, 28, 70, 12], [-30, 0, 12, 56], [30, 0, 12, 56]].forEach(([x, z, w, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 12, d), stone); b.position.set(x, 6, z); koza.add(b); }); const s = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 6, 8), stone); s.position.y = 3; koza.add(s); const d = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead); d.position.y = 6; koza.add(d); }
  add(koza, 0, 150);
  // Yeşil Türbe
  const yesil = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 22, 8), tile); b.position.y = 11; yesil.add(b); const d = new THREE.Mesh(new THREE.SphereGeometry(14, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), tile); d.position.y = 22; yesil.add(d); const c = new THREE.Mesh(new THREE.BoxGeometry(46, 13, 34), stone); c.position.set(0, 6.5, 62); yesil.add(c); const cd = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead); cd.position.set(0, 13, 62); yesil.add(cd); }
  add(yesil, 650, -150);
  // Tophane Saat Kulesi
  const saat = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(8, 34, 8), stone); b.position.y = 17; saat.add(b); const c = new THREE.Mesh(new THREE.ConeGeometry(6.2, 8, 4), lead); c.rotation.y = Math.PI / 4; c.position.y = 38; saat.add(c); const f = new THREE.Mesh(new THREE.CircleGeometry(2.6, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); f.position.set(0, 29, 4.05); saat.add(f); }
  add(saat, -380, -60);
  // TOGG Gemlik Kampüsü
  const togg = new THREE.Group(); { const wm = new THREE.MeshStandardMaterial({ color: 0xeef2f5, roughness: .5 }); [[0, 0, 260, 24, 140], [-200, 40, 120, 20, 90], [180, -90, 120, 18, 70]].forEach(([x, z, w, h, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wm); b.position.set(x, h / 2, z); togg.add(b); }); const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#1d4f6b'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = 'bold 90px sans-serif'; g.textAlign = 'center'; g.fillText('TOGG', 256, 100); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sign = new THREE.Mesh(new THREE.PlaneGeometry(120, 30), new THREE.MeshBasicMaterial({ map: t })); sign.rotation.x = -Math.PI / 2; sign.position.y = 24.5; togg.add(sign); const pad = new THREE.Mesh(new THREE.CircleGeometry(30, 32), new THREE.MeshStandardMaterial({ color: 0x2a2f33 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.6, 150); togg.add(pad); const hh = new THREE.Mesh(new THREE.RingGeometry(14, 18, 32), new THREE.MeshBasicMaterial({ color: 0xffffff })); hh.rotation.x = -Math.PI / 2; hh.position.set(0, 0.8, 150); togg.add(hh); }
  add(togg, -2300, 2000);

  const durak = [
    { ad: 'Ulu Cami', p: [0, 0], y: 90, bilgi: 'Bursa Ulu Cami, 20 kubbesiyle Osmanlı mimarisinin en önemli eserlerindendir.' },
    { ad: 'Koza Han', p: [0, 150], y: 80, bilgi: 'Koza Han, Bursa\'nın ipek ticaretinin merkezi olan tarihî bir handır.' },
    { ad: 'Yeşil Türbe', p: [650, -150], y: 85, bilgi: 'Yeşil Türbe, turkuaz çinileriyle Bursa\'nın simgelerinden biridir.' },
    { ad: 'Tophane Saat Kulesi', p: [-380, -60], y: 80, bilgi: 'Tophane\'deki saat kulesi şehri yukarıdan seyreden bir tepededir.' },
    { ad: 'Uludağ', p: [200, -2900], y: 0, bilgi: 'Uludağ, Bursa\'nın güneyinde yükselen ve kışın karla kaplanan dağdır.' },
    { ad: 'TOGG Gemlik Kampüsü', p: [-2300, 2000], y: 90, bilgi: 'TOGG T10X, Gemlik Kampüsü\'nde üretilir. Bursa, yerli otomobilin evidir!' }
  ].map((d, i) => {
    const y = (d.y ? hAt(d.p[0], d.p[1]) + d.y : hAt(d.p[0], d.p[1]) + 140);
    const r = ring(0xffc23a, 26); r.position.set(d.p[0], y, d.p[1]); r.visible = i === 0; scene.add(r);
    const l = label3D(d.ad); l.scale.set(150, 37, 1); l.position.set(d.p[0], y + 60, d.p[1]); l.visible = i === 0; scene.add(l);
    return { ...d, r, l };
  });
  const startP = [500, 900];

  // Helikopter
  const hm = build('atak'); const heli = new THREE.Group(); heli.add(hm.g); hm.g.scale.setScalar(1.6); scene.add(heli);
  const H = { x: startP[0], y: hAt(startP[0], startP[1]) + 60, z: startP[1], yaw: Math.atan2(-500, -900), v: 0, vy: 0, tilt: 0, bank: 0, idx: 0, t0: 0 };
  const say = msg(stage);
  const G = gauges(stage, { left: '24px', top: '100px' }, [['hiz', 'Hız'], ['irtifa', 'İrtifa'], ['hedef', 'Hedef'], ['mesafe', 'Mesafe']]);
  const joy = joystick(stage, { left: '40px', bottom: '40px' }, 'İleri / Dön');
  const up = holdBtn(stage, '▲ Yüksel', { right: '30px', bottom: '170px' }); up.el.classList.add('hb-ust');
  const dn = holdBtn(stage, '▼ Alçal', { right: '30px', bottom: '40px' });
  // mini harita
  const mm = el('canvas', { width: 260, height: 260, style: { position: 'absolute', right: '24px', top: '96px', width: '220px', height: '220px', borderRadius: '50%', border: '3px solid #fff', background: 'rgba(4,40,70,.55)' } }); stage.append(mm);
  const mg = mm.getContext('2d');
  const ipucu = el('div', { class: 'hud', style: { left: '50%', bottom: '30px', transform: 'translateX(-50%)', fontSize: '24px', textAlign: 'center', maxWidth: '44%' } }); stage.append(ipucu);
  let eng = null, faz = 'brif';
  const k = state.kademe;
  brief(stage, {
    baslik: '🚁 Görev: Bursa semalarında keşif uçuşu',
    metin: 'T129 ATAK helikopteriyle Bursa\'nın simge yapılarının üzerinden geçerek bir keşif uçuşu yapacaksın. Her durakta altın halkanın içinden geç; helikopterin kamerası o yapıyı otomatik olarak görüntüleyecek. Son durak: TOGG Gemlik Kampüsü!',
    adimlar: [['Joystick', 'Yukarı: ileri, aşağı: geri, sağ/sol: dön.'], ['▲ / ▼', 'Yüksel ve alçal düğmeleri.'], ['Mini harita', 'Sarı nokta sıradaki hedefi gösterir.'], ['Altı durak', 'Ulu Cami, Koza Han, Yeşil Türbe, Saat Kulesi, Uludağ, TOGG.']],
    not: 'Şehir modeli eğitim amaçlı temsilî bir canlandırmadır; uzaklıklar oyuna uygun olarak kısaltılmıştır.'
  }, () => { faz = 'ucus'; H.t0 = performance.now(); eng = engine('heli'); say('Ulu Cami\'ye doğru uç! 🕌'); });
  // brifing görseli
  const br = stage.querySelector('.brifing .kutu'); if (br) br.insertBefore(el('img', { src: 'assets/img/bursa.jpg', alt: 'Bursa\'nın havadan görünümü', style: { width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '16px', margin: '6px 0 10px' } }), br.children[1]);

  S.tick((dt, t) => {
    hm.anim && hm.anim(t);
    if (faz === 'ucus') {
      const jx = joy.x + (S.keys['arrowright'] ? 1 : 0) - (S.keys['arrowleft'] ? 1 : 0);
      const jy = joy.y + (S.keys['arrowdown'] ? 1 : 0) - (S.keys['arrowup'] ? 1 : 0);
      const vmax = k === 'lise' ? 75 : 60;
      H.v += ((-jy) * vmax - H.v) * Math.min(1, dt * 0.9);
      H.yaw -= jx * dt * 0.9;
      const vy = (up.down || S.keys['w'] ? 1 : 0) - (dn.down || S.keys['s'] ? 1 : 0);
      H.vy += (vy * 22 - H.vy) * Math.min(1, dt * 2);
      H.x += Math.sin(H.yaw) * H.v * dt; H.z += Math.cos(H.yaw) * H.v * dt; H.y += H.vy * dt;
      const g = hAt(H.x, H.z); if (H.y < g + 8) { H.y = g + 8; H.vy = Math.max(0, H.vy); }
      H.y = Math.min(H.y, 1900); H.x = Math.max(-3300, Math.min(3300, H.x)); H.z = Math.max(-3300, Math.min(3300, H.z));
      H.tilt += ((-jy) * 0.22 - H.tilt) * Math.min(1, dt * 3); H.bank += (jx * 0.35 - H.bank) * Math.min(1, dt * 3);
      eng && eng.set(Math.min(1, Math.abs(H.v) / 60 + Math.abs(H.vy) / 30));
      const d = durak[H.idx];
      if (d) {
        const dist = Math.hypot(H.x - d.r.position.x, H.y - d.r.position.y, H.z - d.r.position.z);
        d.r.rotation.y = t * 0.6; d.r.material.emissiveIntensity = .5 + Math.sin(t * 5) * .4;
        G.set('hedef', d.ad); G.set('mesafe', Math.round(dist) + ' m');
        ipucu.textContent = `Sıradaki durak: ${d.ad}`;
        if (dist < 34) {
          sfx('kamera'); stage.animate([{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], { duration: 300 });
          say('📸 ' + d.ad + '<br><span style="font-size:22px">' + (k === 'oo' ? '' : d.bilgi) + '</span>', 4200);
          d.r.visible = false; d.l.visible = false; H.idx++;
          const nx = durak[H.idx]; if (nx) { nx.r.visible = true; nx.l.visible = true; }
        }
      } else if (faz === 'ucus') {
        faz = 'bitti'; eng && eng.stop();
        const sure = Math.round((performance.now() - H.t0) / 1000);
        result(stage, { baslik: 'Keşif uçuşu tamamlandı! 🚁', metin: `Bursa'nın altı simge noktasını ${sure} saniyede görüntüledin. Ulu Cami'den Uludağ'a, oradan TOGG Gemlik Kampüsü'ne kadar uçtun.`, yildiz: sure < 240 ? 3 : sure < 420 ? 2 : 1, tekrar: () => location.reload() });
      }
      if (H.y - g < 14 && Math.abs(H.v) > 8 && t - (H.uyT || 0) > 1.6) { H.uyT = t; sfx('uyari'); say('⚠️ Çok alçaktasın, yüksel!', 1500); }
      G.set('hiz', Math.round(Math.abs(H.v) * 3.6) + ' km/sa'); G.set('irtifa', Math.round(H.y - g) + ' m');
    }
    heli.position.set(H.x, H.y, H.z); heli.rotation.set(H.tilt, H.yaw, H.bank, 'YXZ');
    const back = new THREE.Vector3(-Math.sin(H.yaw) * 70, 26, -Math.cos(H.yaw) * 70).add(heli.position);
    const gb = hAt(back.x, back.z) + 10; if (back.y < gb) back.y = gb;
    if (!H.cam) { H.cam = 1; cam.position.copy(back); } cam.position.lerp(back, 0.07); cam.lookAt(heli.position.clone().add(new THREE.Vector3(Math.sin(H.yaw) * 40, 4, Math.cos(H.yaw) * 40)));
    // mini harita
    mg.clearRect(0, 0, 260, 260); mg.save(); mg.beginPath(); mg.arc(130, 130, 128, 0, 7); mg.clip();
    mg.fillStyle = 'rgba(4,40,70,.55)'; mg.fillRect(0, 0, 260, 260);
    const ms = 260 / 7000; const toM = (x, z) => [130 + x * ms, 130 - z * ms];
    mg.fillStyle = 'rgba(31,120,173,.85)'; mg.beginPath(); mg.moveTo(...toM(-3500, 1600)); mg.lineTo(...toM(3500, 2700)); mg.lineTo(...toM(3500, 3500)); mg.lineTo(...toM(-3500, 3500)); mg.fill();
    mg.fillStyle = 'rgba(255,255,255,.6)'; mg.beginPath(); mg.ellipse(...toM(200, -2900), 1300 * ms * 0.5, 900 * ms * 0.5, 0, 0, 7); mg.fill();
    durak.forEach((d, i) => { const [x, y] = toM(d.p[0], d.p[1]); mg.fillStyle = i < H.idx ? '#22c55e' : i === H.idx ? '#ffc23a' : 'rgba(255,255,255,.7)'; mg.beginPath(); mg.arc(x, y, i === H.idx ? 9 : 5, 0, 7); mg.fill(); });
    const [hx, hy] = toM(H.x, H.z); mg.translate(hx, hy); mg.rotate(H.yaw); mg.fillStyle = '#e30a17'; mg.beginPath(); mg.moveTo(0, -11); mg.lineTo(8, 9); mg.lineTo(-8, 9); mg.fill(); mg.restore();
  });
  return () => { eng && eng.stop(); S.dispose(); };
}
