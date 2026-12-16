// Uzay Görevi: TÜRKSAT 6A yörünge transferi + İMECE fotoğraf görevi
import { THREE, setup, brief, result, msg, gauges, holdBtn, label3D, el, sfx } from './kit.js';
import { build } from '../models.js';
import { state } from '../ui.js';

const RE = 10, RGEO = 66.2, D2R = Math.PI / 180;
const MAPX = [0.0188349672, 25.5121864], MAPY = [-0.0147427883, 44.4532221];
const LON0 = 25.6, LON1 = 45.2, LAT0 = 35.6, LAT1 = 42.6;
const llv = (lat, lon, r) => new THREE.Vector3(r * Math.cos(lat * D2R) * Math.cos(lon * D2R), r * Math.sin(lat * D2R), -r * Math.cos(lat * D2R) * Math.sin(lon * D2R));

export function mount(root) {
  const S = setup(root, 'Uzay Görevi', { fov: 45, near: 0.05, far: 3000, dpr: 1.5 });
  const { scene, cam, stage } = S;
  scene.background = new THREE.Color(0x01040b);
  const tl = new THREE.TextureLoader(); const tex = n => { const t = tl.load('assets/tex/' + n); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const sun = new THREE.DirectionalLight(0xffffff, 3.0); sun.position.set(-60, 25, 80); scene.add(sun);
  scene.add(new THREE.AmbientLight(0x334455, 0.6));
  // yıldızlar
  { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 3000; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(900 + Math.random() * 600); p.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false }))); }
  // Dünya
  const earth = new THREE.Group(); scene.add(earth);
  const em = new THREE.MeshPhongMaterial({ map: tex('earth.jpg'), normalMap: tl.load('assets/tex/earth_normal_2048.jpg'), specularMap: tl.load('assets/tex/earth_specular_2048.jpg'), specular: 0x335577, shininess: 18, normalScale: new THREE.Vector2(0.6, 0.6) });
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(RE, 128, 64), em));
  const cl = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.008, 96, 48), new THREE.MeshPhongMaterial({ map: tl.load('assets/tex/earth_clouds_1024.png'), transparent: true, opacity: .55, depthWrite: false }));
  earth.add(cl);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(RE * 1.06, 64, 32), new THREE.MeshBasicMaterial({ color: 0x4fb7ff, transparent: true, opacity: .13, side: THREE.BackSide })));
  // Türkiye katmanı (il sınırları — net görüntü için)
  const trPatch = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.0012, 96, 48, (LON0 + 180) * D2R, (LON1 - LON0) * D2R, (90 - LAT1) * D2R, (LAT1 - LAT0) * D2R), new THREE.MeshPhongMaterial({ transparent: true, depthWrite: false, shininess: 5 }));
  earth.add(trPatch);
  fetch('assets/turkiye.json').then(r => r.json()).then(list => {
    const W = 4096, H = Math.round(W * (LAT1 - LAT0) / (LON1 - LON0)); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const kx = W / (LON1 - LON0), ky = H / (LAT1 - LAT0);
    g.setTransform(MAPX[0] * kx, 0, 0, -MAPY[0] * ky, (MAPX[1] - LON0) * kx, (LAT1 - MAPY[1]) * ky);
    list.forEach((it, i) => { const p = new Path2D(it.d); g.fillStyle = `hsl(${80 + (i * 37) % 40}, 32%, ${44 + (i * 13) % 12}%)`; g.fill(p); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.35; g.stroke(p); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; trPatch.material.map = t; trPatch.material.needsUpdate = true;
  });
  earth.rotation.y = 0;

  // Uydu
  const satM = build('turksat6a'); const sat = new THREE.Group(); sat.add(satM.g); satM.g.scale.setScalar(0.32); scene.add(sat);
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,120,.9)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); h.scale.set(5, 5, 1); h.material.opacity = .65; sat.add(h); sat.userData.halo = h; }
  const wingParts = satM.g.children.filter(c => c.isGroup); wingParts.forEach(w => w.scale.x = 0.12);
  const kosul = { faz: 'brif', rp: 22, burns: 0, fuel: 100, nu: 0.3, L: 8, done: false };
  const mu = 4 * Math.PI * Math.PI * Math.pow(RGEO, 3) / (24 * 24);
  // yörünge çizgileri
  const geoLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 180 }, (_, i) => new THREE.Vector3(Math.cos(i / 180 * 6.283) * RGEO, 0, Math.sin(i / 180 * 6.283) * RGEO))), new THREE.LineDashedMaterial({ color: 0xe30a17, dashSize: 2, gapSize: 1.2 }));
  geoLine.computeLineDistances(); scene.add(geoLine);
  const orbLine = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffc23a })); scene.add(orbLine);
  const apoMark = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: .8 })); scene.add(apoMark);
  const apoLbl = label3D('APOJE'); apoLbl.scale.set(26, 6.5, 1); scene.add(apoLbl);
  const periLbl = label3D('PERİJE', '#0a9cc6'); periLbl.scale.set(26, 6.5, 1); scene.add(periLbl);
  const geoLbl = label3D('Yer eş zamanlı yörünge'); geoLbl.scale.set(40, 10, 1); geoLbl.position.set(0, 8, -RGEO); scene.add(geoLbl);
  function orbit() { const a = (RGEO + kosul.rp) / 2, e = (RGEO - kosul.rp) / (RGEO + kosul.rp); return { a, e }; }
  function rAt(nu) { const { a, e } = orbit(); return a * (1 - e * e) / (1 + e * Math.cos(nu)); }
  // perije +x yönünde: konum = r(cos ν, 0, -sin ν)
  function posAt(nu) { const r = rAt(nu); return new THREE.Vector3(r * Math.cos(nu), 0, -r * Math.sin(nu)); }
  function drawOrbit() { const pts = []; for (let i = 0; i < 200; i++) pts.push(posAt(i / 200 * 6.2832)); orbLine.geometry.setFromPoints(pts); apoMark.position.copy(posAt(Math.PI)); apoLbl.position.copy(posAt(Math.PI)).add(new THREE.Vector3(0, 5, 0)); periLbl.position.copy(posAt(0)).add(new THREE.Vector3(0, 5, 0)); periLbl.visible = kosul.rp < 64; }
  drawOrbit();

  // Kamera
  cam.position.set(-14, 92, 102); cam.lookAt(-18, 0, -4);
  const say = msg(stage);
  const G = gauges(stage, { left: '24px', top: '100px' }, [['gorev', 'Aşama'], ['yakit', 'Yakıt'], ['atesleme', 'Ateşleme'], ['irtifa', 'Uzaklık']]);
  const btnFire = holdBtn(stage, '🔥 ATEŞLE', { right: '30px', bottom: '40px', width: '200px', height: '130px', fontSize: '30px' });
  const btnL = holdBtn(stage, '◀ Batı', { left: '30px', bottom: '40px', display: 'none' });
  const btnR = holdBtn(stage, 'Doğu ▶', { left: '180px', bottom: '40px', display: 'none' });
  const btnOk = holdBtn(stage, '✓ YERLEŞTİR', { right: '30px', bottom: '40px', width: '220px', display: 'none' });
  const ipucu = el('div', { class: 'hud', style: { left: '50%', bottom: '30px', transform: 'translateX(-50%)', fontSize: '22px', textAlign: 'center', maxWidth: '50%' } }); stage.append(ipucu);
  let camGoal = new THREE.Vector3(-14, 92, 102), camLook = new THREE.Vector3(-18, 0, -4);

  const basit = state.kademe === 'ilk' || state.kademe === 'oo';
  brief(stage, {
    baslik: '🛰️ Görev 1: TÜRKSAT 6A\'yı yörüngesine taşı',
    metin: 'TÜRKSAT 6A, Türkiye\'nin ilk yerli ve milli haberleşme uydusudur. Roket onu Dünya\'nın etrafında uzun, yumurta biçimli bir yörüngeye bıraktı. Senin görevin motoru doğru anda ateşleyerek uyduyu 35.786 km yükseklikteki yer eş zamanlı yörüngeye taşımak.',
    adimlar: [['1. Bekle', 'Uydu sarı yörüngede döner.'], ['2. Ateşle', 'Uydu APOJE noktasına (en uzak nokta) gelince ATEŞLE düğmesine bas.'], ['3. Yerleş', 'Kırmızı daireye ulaşınca uyduyu 42° Doğu boylamına kaydır.'], ['4. Aç', 'Güneş panellerini açıp antenleri Türkiye\'ye çevir.']],
    not: basit ? 'İpucu: Sarı top en uzak noktadır. Uydu oraya yaklaşınca düğmeye bas!' : 'Gerçekte TÜRKSAT 6A, 9 Temmuz 2024\'te fırlatıldı ve 6 ateşlemeyle 28 Aralık 2024\'te 42° Doğu\'daki görev yörüngesine yerleşti. Yörünge yükseltmek için ateşleme apojede yapılır; bu, perijeyi yükseltir.'
  }, () => { kosul.faz = 'transfer'; say('Uydu apojeye yaklaşınca ATEŞLE! 🔥'); });

  let warnT = 0, imeceMode = null;
  S.tick((dt, t) => {
    cl.rotation.y += dt * 0.004;
    if (imeceMode) { imeceMode(dt, t); return; }
    if (kosul.faz === 'transfer' || kosul.faz === 'brif') {
      const r = rAt(kosul.nu); const { a, e } = orbit(); const h = Math.sqrt(mu * a * (1 - e * e));
      kosul.nu = (kosul.nu + h / (r * r) * dt) % (Math.PI * 2);
      sat.position.copy(posAt(kosul.nu)); sat.lookAt(0, 0, 0);
      earth.rotation.y += dt * 0.05;
      const near = Math.abs(kosul.nu - Math.PI) < 0.38;
      if (near && !kosul.bip && kosul.faz === 'transfer') { kosul.bip = true; sfx('bip'); setTimeout(() => sfx('bip'), 180); } if (!near) kosul.bip = false;
      apoMark.scale.setScalar(near ? 1.4 + Math.sin(t * 10) * 0.3 : 1);
      ipucu.textContent = near ? '🔥 ŞİMDİ! Apojedesin — ateşle!' : 'Uydu apojeye (sarı top) gidiyor…';
      ipucu.style.color = near ? '#ffc23a' : '#fff';
      if (kosul.faz === 'transfer' && btnFire.take()) {
        if (kosul.fuel <= 0) { say('Yakıt bitti! Görevi tekrar dene.'); }
        else if (near) {
          kosul.burns++; kosul.fuel = Math.max(0, kosul.fuel - 14); sfx('roket');
          kosul.rp = kosul.rp + (RGEO - kosul.rp) * 0.42 + 2;
          if (kosul.rp > 63.5) { kosul.rp = RGEO; drawOrbit(); kosul.faz = 'boylam'; kosul.L = (Math.atan2(-sat.position.z, sat.position.x) / D2R - earth.rotation.y / D2R + 720) % 360; boylamBasla(); }
          else { drawOrbit(); say(`Harika! Perije yükseldi. (${kosul.burns}. ateşleme)`); }
        } else { kosul.fuel = Math.max(0, kosul.fuel - 9); sfx('yanlis'); say('Yanlış an! Yakıt boşa gitti. Ateşlemeyi APOJEDE yapmalısın.'); }
      }
      G.set('gorev', 'Yörünge transferi'); G.set('yakit', '%' + Math.round(kosul.fuel)); G.set('atesleme', kosul.burns);
      G.set('irtifa', Math.round((sat.position.length() / RE) * 6371 - 6371).toLocaleString('tr-TR') + ' km');
      if (kosul.fuel <= 0 && kosul.faz === 'transfer' && t - warnT > 4) { warnT = t; result(stage, { baslik: 'Yakıt bitti', metin: 'Ateşlemeleri apojede yapmayı unutma. Bir daha deneyelim!', yildiz: 0, tekrar: () => { Object.assign(kosul, { rp: 22, burns: 0, fuel: 100, faz: 'transfer' }); drawOrbit(); } }); kosul.faz = 'bekle'; }
    }
    if (kosul.faz === 'boylam' || kosul.faz === 'acilis') {
      earth.rotation.y += (0 - earth.rotation.y) * Math.min(1, dt * 1.5);
      if (kosul.faz === 'boylam') {
        const hz = Math.max(3, Math.min(28, Math.abs(((kosul.L - 42 + 540) % 360) - 180) * 0.9));
        if (btnL.down || S.keys['arrowleft']) kosul.L -= dt * hz; if (btnR.down || S.keys['arrowright']) kosul.L += dt * hz;
        if ((btnL.down || btnR.down) && t - (kosul.itkiT || 0) > 0.45) { kosul.itkiT = t; sfx('itki'); }
        kosul.L = (kosul.L + 360) % 360;
      }
      const Lw = kosul.L * D2R + earth.rotation.y;
      sat.position.set(RGEO * Math.cos(Lw), 0, -RGEO * Math.sin(Lw)); sat.lookAt(0, 0, 0);
      const fark = ((kosul.L - 42 + 540) % 360) - 180; const ok = Math.abs(fark) < 1.2;
      G.set('gorev', kosul.faz === 'boylam' ? 'Boylama yerleşme' : 'Panel açılışı'); G.set('irtifa', '35.786 km');
      ipucu.textContent = kosul.faz === 'boylam' ? (ok ? '✓ 42° Doğu\'dasın! YERLEŞTİR\'e bas.' : `Boylam: ${(kosul.L > 180 ? (360 - kosul.L).toFixed(1) + '° Batı' : kosul.L.toFixed(1) + '° Doğu')} — Hedef 42,0° Doğu (${fark < 0 ? 'doğuya' : 'batıya'} kaydır)`) : 'Paneller açılıyor…';
      btnOk.el.style.display = kosul.faz === 'boylam' && ok ? '' : 'none';
      if (kosul.faz === 'boylam' && ok && !kosul.okSes) { kosul.okSes = true; sfx('dogru'); } if (!ok) kosul.okSes = false;
      if (kosul.faz === 'boylam' && ok && btnOk.take()) { kosul.faz = 'acilis'; acilis(t); }
      // kamera uyduyu ve Türkiye'yi gösterir
      camGoal.copy(llv(48, 5, 160)); camLook.lerp(sat.position.clone().multiplyScalar(0.35), 0.05);
      cam.position.lerp(camGoal, 0.03); cam.lookAt(camLook);
      sun.position.lerp(llv(25, 70, 400), 0.05);
      if (beam) { beam.position.copy(sat.position); const tr = llv(39, 35, RE); earth.localToWorld(tr); beam.lookAt(tr); beam.scale.z = sat.position.distanceTo(tr); }
      if (acT0 >= 0) { const k = Math.min(1, (t - acT0) / 3); wingParts.forEach(w => w.scale.x = 0.12 + 0.88 * k); if (k >= 1 && !beam) beamAc(t); }
    }
  });
  let acT0 = -1, beam = null;
  function boylamBasla() {
    sfx('dogru'); say('Tebrikler! Uydu yer eş zamanlı yörüngede. 🎉 Şimdi 42° Doğu boylamına kaydır.', 4000);
    btnFire.el.style.display = 'none'; btnL.el.style.display = ''; btnR.el.style.display = '';
    apoMark.visible = apoLbl.visible = periLbl.visible = false; orbLine.visible = false;
    const hedef = label3D('42° Doğu'); hedef.scale.set(26, 6.5, 1); const hp = llv(0, 42, RGEO + 6); hedef.position.copy(hp); earth.add(hedef);
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), llv(0, 42, RGEO + 3)]), new THREE.LineDashedMaterial({ color: 0xffc23a, dashSize: 1.5, gapSize: 1 })); ln.computeLineDistances(); earth.add(ln);
  }
  function acilis(t) {
    btnL.el.style.display = btnR.el.style.display = 'none'; acT0 = t; sfx('panel'); say('Güneş panelleri açılıyor… ☀️');
  }
  function beamAc() {
    const geo = new THREE.ConeGeometry(1, 1, 32, 1, true); geo.translate(0, -0.5, 0); geo.rotateX(-Math.PI / 2);
    beam = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }));
    beam.scale.set(14, 9, 1); scene.add(beam); sfx('bitti');
    setTimeout(() => result(stage, {
      baslik: 'TÜRKSAT 6A görevde! 📡', metin: `Uyduyu ${kosul.burns} ateşlemeyle görev yörüngesine taşıdın ve 42° Doğu'ya yerleştirdin. Artık Türkiye, Avrupa, Orta Doğu ve Asya'ya yayın yapabilir. Sıradaki görev: İMECE ile uzaydan fotoğraf çekmek!`,
      yildiz: kosul.fuel > 40 ? 3 : kosul.fuel > 15 ? 2 : 1, devam: () => imeceBasla(), devamYazi: '📸 İMECE Görevi ▶', tekrar: () => { location.reload(); }
    }), 2600);
  }

  // ---------------- İMECE görevi ----------------
  function imeceBasla() {
    sat.visible = false; geoLine.visible = false; cl.visible = false; sun.position.copy(llv(39, 31, 500)); sun.intensity = 2.6; if (beam) beam.visible = false; geoLbl.visible = false;
    earth.rotation.y = 0;
    const im = build('imece'); im.g.scale.setScalar(0.004); scene.add(im.g);
    const hedefler = [
      { ad: 'İstanbul Boğazı', lat: 41.12, lon: 29.06 }, { ad: 'TOGG Gemlik Kampüsü', lat: 40.43, lon: 29.13 },
      { ad: 'Eskişehir (TEI motor fabrikası)', lat: 39.78, lon: 30.52 }, { ad: 'Tuz Gölü', lat: 38.75, lon: 33.40 }, { ad: 'Mersin', lat: 36.80, lon: 34.63 }
    ].map(h => { const s = label3D(h.ad); s.scale.set(0.2, 0.05, 1); s.position.copy(llv(h.lat + 0.18, h.lon, RE * 1.004)); earth.add(s); const pin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe30a17 })); pin.position.copy(llv(h.lat, h.lon, RE * 1.002)); earth.add(pin); return { ...h, s, pin, ok: false }; });
    const ret = el('div', { style: { position: 'absolute', left: '50%', top: '50%', width: '26vh', height: '26vh', transform: 'translate(-50%,-50%)', border: '4px solid rgba(255,255,255,.9)', borderRadius: '18px', boxShadow: '0 0 0 2000px rgba(0,0,0,.18)', pointerEvents: 'none' } });
    ret.append(el('div', { style: { position: 'absolute', left: '50%', top: '-6px', bottom: '-6px', width: '2px', background: 'rgba(255,255,255,.5)' } }), el('div', { style: { position: 'absolute', top: '50%', left: '-6px', right: '-6px', height: '2px', background: 'rgba(255,255,255,.5)' } }));
    stage.append(ret);
    const liste = el('div', { class: 'panel liste', style: { right: '24px', top: '100px', width: '330px', fontSize: '20px' } }); stage.append(liste);
    const ciz = () => { liste.innerHTML = '<b style="font-size:24px">📸 Çekilecek hedefler</b>'; hedefler.forEach(h => liste.append(el('div', { style: { padding: '4px 0', color: h.ok ? '#059669' : '#062a45', fontWeight: 700 } }, (h.ok ? '✅ ' : '⬜ ') + h.ad))); };
    ciz();
    btnL.el.style.display = btnR.el.style.display = ''; btnL.el.textContent = '◀ Batıya bak'; btnR.el.textContent = 'Doğuya bak ▶';
    btnOk.el.style.display = 'none'; btnFire.el.style.display = '';
    btnFire.el.textContent = '📸 ÇEK'; ipucu.textContent = 'Hedef karenin içine girince ÇEK düğmesine bas.';
    say('İMECE yaklaşık 680 km yükseklikte, kuzeyden güneye geçiyor. 🛰️', 3500);
    let s = 0, off = 0, bitti = false; const hiz = state.kademe === 'lise' ? 0.024 : state.kademe === 'orta' ? 0.02 : 0.016;
    G.set('gorev', 'İMECE geçişi'); G.set('irtifa', '≈ 680 km'); G.set('yakit', '—');
    imeceMode = (dt, t) => {
      if (bitti) return;
      s += dt * hiz; if (btnL.down || S.keys['arrowleft']) off -= dt * 1.3; if (btnR.down || S.keys['arrowright']) off += dt * 1.3; off = Math.max(-3.2, Math.min(3.2, off));
      const lat = 42.6 - 6.8 * s, lon = 28.6 + 5.2 * s + off;
      const p = llv(lat, lon, RE * 1.107); const up = p.clone().normalize();
      const fwd = llv(lat - 0.5, lon + 0.38, RE * 1.107).sub(p).normalize();
      const north = new THREE.Vector3(0, 1, 0).addScaledVector(up, -up.y).normalize();
      cam.position.copy(p); cam.up.copy(north); cam.lookAt(0, 0, 0); cam.fov = 38; cam.updateProjectionMatrix();
      im.g.position.copy(p.clone().add(up.clone().multiplyScalar(0.02)).add(fwd.clone().multiplyScalar(0.03)));
      im.anim && im.anim(t);
      { const w = stage.clientWidth, h = stage.clientHeight; hedefler.forEach(hd => { if (hd.ok) return; const v = hd.pin.getWorldPosition(new THREE.Vector3()).project(cam); const ic = Math.hypot(v.x * w / 2, v.y * h / 2) < h * 0.13 && v.z < 1; if (ic && !hd.bip) { hd.bip = true; sfx('bip'); } if (!ic) hd.bip = false; }); }
      G.set('atesleme', hedefler.filter(h => h.ok).length + ' / ' + hedefler.length);
      if (btnFire.take()) {
        sfx('kamera'); stage.animate([{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 300 });
        const w = stage.clientWidth, h = stage.clientHeight; const lim = h * 0.13;
        let hit = null; hedefler.forEach(hd => { if (hd.ok) return; const v = hd.pin.getWorldPosition(new THREE.Vector3()).project(cam); const dx = (v.x * w / 2), dy = (v.y * h / 2); if (Math.hypot(dx, dy) < lim && v.z < 1) hit = hd; });
        if (hit) { hit.ok = true; hit.pin.material = new THREE.MeshBasicMaterial({ color: 0x22c55e }); sfx('dogru'); say('Başarılı çekim: ' + hit.ad + ' ✅'); ciz(); }
        else say('Karede hedef yok. Hedef karenin içindeyken çek!');
      }
      if (s >= 1.0) {
        bitti = true; const n = hedefler.filter(h => h.ok).length;
        result(stage, { baslik: n >= 4 ? 'Mükemmel görüntüler! 🛰️' : 'Geçiş tamamlandı', metin: `${hedefler.length} hedeften ${n} tanesini görüntüledin. İMECE, metre altı çözünürlükle afet, tarım ve harita çalışmalarına yardımcı olur.`, yildiz: n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, tekrar: () => { s = 0; off = 0; bitti = false; hedefler.forEach(h => { h.ok = false; h.pin.material = new THREE.MeshBasicMaterial({ color: 0xe30a17 }); }); ciz(); } });
      }
    };
  }

  return () => S.dispose();
}
