// Mavi Vatan Görevi: TCG Anadolu'yu rüzgâra çevir, güverteden Bayraktar TB2'yi kaldır
import { THREE, setup, brief, result, msg, gauges, holdBtn, slider, joystick, skyDome, clouds, water, ring, label3D, el, sfx } from './kit.js';
import { build } from '../models.js';
import { state } from '../ui.js';
import { engine } from '../sound.js';

const KN = 0.514;
export function mount(root) {
  const S = setup(root, 'Mavi Vatan Görevi', { fov: 55, near: 0.5, far: 30000, shadows: true });
  const { scene, cam, stage } = S;
  skyDome(scene, '#0a5f99', '#58bde3', '#e0f5fb', 14000);
  scene.fog = new THREE.Fog(0xbfe6f3, 2500, 11000);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.6); sun.position.set(400, 900, 300); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 10, far: 3000 }); scene.add(sun); scene.add(sun.target);
  scene.add(new THREE.HemisphereLight(0xcff3ff, 0x0a4060, 0.8));
  const sea = water(scene, 9000, 0x07507a); sea.mesh.material.metalness = .1; sea.mesh.material.roughness = .5; sea.mesh.material.envMapIntensity = .35;
  clouds(scene, 40, 12000, 900, 1600);

  // Gemi (1:10 model, x10)
  const shipM = build('anadolu'); const ship = new THREE.Group(); ship.add(shipM.g); shipM.g.scale.setScalar(10); shipM.g.position.y = -4; scene.add(ship);
  const DECK_Y = 2.06 * 10 - 4, DECK_STERN = -115, DECK_BOW = 92, RAMP_END = 118;
  // TB2 güvertede
  const tbM = build('tb2'); const tb = new THREE.Group(); tb.add(tbM.g); tbM.g.position.y = 0.62; ship.add(tb); tb.position.set(-3, DECK_Y, DECK_STERN + 12);
  // dümen suyu köpükleri
  const foamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const foam = []; const foamMat = new THREE.SpriteMaterial({ map: foamTex, transparent: true, depthWrite: false });

  // Rüzgâr ve rota
  const zor = state.kademe === 'lise' ? 1 : state.kademe === 'orta' ? 0.7 : 0.4;
  const WIND_FROM = (35 + Math.random() * 50) * Math.PI / 180; // rüzgârın geldiği yön (pusula, rad)
  const WIND_KN = 14;
  const gates = [[0, 700], [380, 1500], [420, 2350]].map(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    [[-70, 0xd62828], [70, 0x2a9d4a]].forEach(([dx, c]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 10, 16), new THREE.MeshStandardMaterial({ color: c, roughness: .5 })); b.position.set(dx, 3, 0); g.add(b); const top = new THREE.Mesh(new THREE.ConeGeometry(3.5, 7, 16), b.material); top.position.set(dx, 11, 0); g.add(top); });
    const l = label3D((i + 1) + '. Geçit'); l.scale.set(70, 17, 1); l.position.y = 45; g.add(l); return { g, ok: false };
  });
  const zone = new THREE.Mesh(new THREE.RingGeometry(230, 250, 64), new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: .75, side: THREE.DoubleSide }));
  zone.rotation.x = -Math.PI / 2; zone.position.set(420, 1.5, 3100); scene.add(zone);
  const zl = label3D('Kalkış Bölgesi'); zl.scale.set(140, 35, 1); zl.position.set(420, 80, 3100); scene.add(zl);

  const st = { faz: 'brif', x: 0, z: 0, psi: 0, v: 0, rud: 0, inWind: 0 };
  const say = msg(stage);
  const G = gauges(stage, { left: '24px', top: '100px' }, [['hiz', 'Gemi hızı'], ['rota', 'Rota'], ['ruzgar', 'Rüzgâr'], ['bagil', 'Bağıl rüzgâr']]);
  // pusula
  const pus = el('canvas', { width: 240, height: 240, style: { position: 'absolute', right: '24px', top: '96px', width: '200px', height: '200px' } }); stage.append(pus);
  const pg = pus.getContext('2d');
  function pusula() {
    pg.clearRect(0, 0, 240, 240); pg.save(); pg.translate(120, 120);
    pg.fillStyle = 'rgba(4,40,70,.6)'; pg.beginPath(); pg.arc(0, 0, 112, 0, 7); pg.fill(); pg.strokeStyle = '#fff'; pg.lineWidth = 3; pg.stroke();
    pg.rotate(-st.psi);
    pg.fillStyle = '#fff'; pg.font = 'bold 24px sans-serif'; pg.textAlign = 'center'; pg.textBaseline = 'middle';
    [['K', 0], ['D', 90], ['G', 180], ['B', 270]].forEach(([t, a]) => { const r = a * Math.PI / 180; pg.fillText(t, Math.sin(r) * 88, -Math.cos(r) * 88); });
    // rüzgâr oku (geldiği yönden merkeze)
    pg.save(); pg.rotate(WIND_FROM); pg.fillStyle = '#ffc23a'; pg.beginPath(); pg.moveTo(0, -70); pg.lineTo(-14, -100); pg.lineTo(14, -100); pg.fill(); pg.fillRect(-4, -70, 8, 40); pg.restore();
    pg.restore();
    pg.fillStyle = '#e30a17'; pg.beginPath(); pg.moveTo(120, 30); pg.lineTo(106, 62); pg.lineTo(134, 62); pg.fill();
    pg.fillStyle = '#fff'; pg.font = 'bold 18px sans-serif'; pg.textAlign = 'center'; pg.fillText('Gemi', 120, 140); pg.fillStyle = '#ffc23a'; pg.fillText('🌬 Rüzgâr', 120, 164);
  }
  // kontroller
  const thr = slider(stage, { right: '40px', bottom: '40px' }, 'Hız', 0.4); const thrEl = () => stage.querySelector('.surgu');
  const bl = holdBtn(stage, '◀ Sola', { left: '30px', bottom: '40px' });
  const br = holdBtn(stage, 'Sağa ▶', { left: '180px', bottom: '40px' });
  const ipucu = el('div', { class: 'hud', style: { left: '50%', bottom: '30px', transform: 'translateX(-50%)', fontSize: '24px', textAlign: 'center', maxWidth: '46%' } }); stage.append(ipucu);

  brief(stage, {
    baslik: '⚓ Görev: TCG Anadolu ile Mavi Vatan\'da',
    metin: 'TCG Anadolu, uçuş güvertesi ve pistin ucunda 12 derecelik kayak rampası olan dev bir gemidir. Önce gemiyi geçitlerden geçirerek kalkış bölgesine götür, sonra gemiyi rüzgâra çevir ve güverteden Bayraktar TB2\'yi havalandır.',
    adimlar: [['1. Seyir', 'Sola/Sağa düğmeleriyle dümen kır, sağdaki sürgüyle hızı ayarla.'], ['2. Geçitler', 'Kırmızı ve yeşil şamandıraların arasından geç.'], ['3. Rüzgâr', 'Kalkış bölgesinde geminin burnunu sarı rüzgâr okuna çevir.'], ['4. Kalkış', 'GAZ\'a basılı tut, hız yeterli olunca KALDIR!']],
    not: 'Gemiler kalkış için rüzgâra karşı döner: Böylece uçağın kanatlarına çarpan hava hızı (bağıl rüzgâr) artar ve kısa pistten kalkış kolaylaşır. Gerçek hayatta TCG Anadolu\'nun kısa pistinden kalkış ve iniş yapan ilk İHA, 19 Kasım 2024\'te Bayraktar TB3 oldu. Bu görev, TB2 ile yapılan bir eğitim canlandırmasıdır.'
  }, () => { st.faz = 'seyir'; say('Gemiyi 1. geçide götür ⛴️'); eng = engine('gemi'); sfx('korna'); });
  let eng = null;

  const tbS = { s: 0, v: 0, air: false, y: 0, vy: 0, pitch: 0, rotated: false, ph: 0, x: 0, z: 0, yaw: 0, rings: [], ringIdx: 0 };
  let flyJoy = null, gaz = null, kaldir = null;
  const camPos = new THREE.Vector3(0, 120, -260), camTgt = new THREE.Vector3();
  const ang = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  S.tick((dt, t) => {
    sea.update(t, ship.position);
    tbM.anim && tbM.anim(t * (gaz && gaz.down ? 1 : 0.15));
    // gemi dinamiği
    if (st.faz === 'seyir' || st.faz === 'ruzgar' || st.faz === 'kalkis' || st.faz === 'ucus') {
      const lock = st.faz === 'kalkis' || st.faz === 'ucus';
      const hedefV = lock ? st.v : thr.value * 22;
      st.v += (hedefV - st.v) * Math.min(1, dt * 0.35);
      if (!lock) { const r = (bl.down || S.keys['arrowleft'] ? -1 : 0) + (br.down || S.keys['arrowright'] ? 1 : 0); st.rud += (r - st.rud) * Math.min(1, dt * 2); }
      else st.rud *= 0.9;
      st.psi = ang(st.psi + st.rud * dt * 0.10 * Math.min(1, st.v / 6 + 0.2));
      const sp = st.v * KN * 3.2; // oyun hızlandırması
      st.x += Math.sin(st.psi) * sp * dt; st.z += Math.cos(st.psi) * sp * dt;
      ship.position.set(st.x, 0, st.z); ship.rotation.y = st.psi; ship.rotation.z = -st.rud * 0.03 * Math.min(1, st.v / 10); ship.position.y = Math.sin(t * 0.8) * 0.4;
      if (Math.random() < st.v / 22) { const f = new THREE.Sprite(foamMat); f.position.set(st.x - Math.sin(st.psi) * 120 + (Math.random() - .5) * 20, 1.5, st.z - Math.cos(st.psi) * 120 + (Math.random() - .5) * 20); f.scale.set(20, 20, 1); f.userData.b = t; scene.add(f); foam.push(f); }
    }
    for (let i = foam.length - 1; i >= 0; i--) { const f = foam[i]; const a = t - f.userData.b; if (a > 9) { scene.remove(f); foam.splice(i, 1); } else { const s = 20 + a * 9; f.scale.set(s, s, 1); f.material.opacity = 1; } }
    const rel = ang(st.psi - WIND_FROM);
    const headwind = WIND_KN * Math.cos(rel);
    const bagil = st.v + headwind;
    if (st.faz !== 'brif') {
      G.set('hiz', Math.round(st.v) + ' knot'); G.set('rota', Math.round(((st.psi * 180 / Math.PI) + 360) % 360) + '°');
      G.set('ruzgar', Math.round(((WIND_FROM * 180 / Math.PI) + 360) % 360) + '° · ' + WIND_KN + ' kn'); G.set('bagil', Math.round(bagil) + ' knot');
      pusula();
    }
    eng && eng.set(st.faz === 'kalkis' ? (gaz && gaz.down ? 1 : .2) : st.faz === 'ucus' ? 0.7 : st.v / 22);

    if (st.faz === 'seyir') {
      const gi = gates.findIndex(g => !g.ok);
      if (gi >= 0) {
        const g = gates[gi]; g.g.children.forEach(c => c.material && c.material.emissive && (c.material.emissiveIntensity = 0.5 + Math.sin(t * 6) * 0.5));
        const lp = new THREE.Vector3(st.x, 0, st.z).sub(g.g.position);
        ipucu.textContent = `${gi + 1}. geçide git → ${Math.round(Math.hypot(lp.x, lp.z))} m`;
        if (Math.abs(lp.z) < 30 && Math.abs(lp.x) < 75) { g.ok = true; sfx('halka'); say(`${gi + 1}. geçit tamam! ✅`); g.g.visible = false; }
        else if (lp.z > 60 && Math.abs(lp.x) < 400 && lp.z < 200) { if (t - (st.uyT || 0) > 3) { st.uyT = t; sfx('uyari'); } say('Geçidi kaçırdın, geri dön ve şamandıraların arasından geç!'); }
      } else {
        const d = Math.hypot(st.x - zone.position.x, st.z - zone.position.z);
        ipucu.textContent = d < 240 ? 'Kalkış bölgesindesin! Gemiyi rüzgâra çevir.' : `Kalkış bölgesine git → ${Math.round(d)} m`;
        if (d < 240) { st.faz = 'ruzgar'; sfx('korna'); say('Geminin burnunu SARI rüzgâr okuna çevir ve hızlan! 🌬️', 3500); }
      }
    } else if (st.faz === 'ruzgar') {
      const ok = Math.abs(rel) < (12 + 10 * (1 - zor)) * Math.PI / 180 && st.v >= 12;
      st.inWind = ok ? st.inWind + dt : 0;
      ipucu.innerHTML = ok ? `✓ Rüzgâra döndün! Bekle… ${Math.max(0, 3 - st.inWind).toFixed(1)}` : (Math.abs(rel) >= 0.2 ? `Burnu rüzgâra çevir (${Math.round(Math.abs(rel) * 180 / Math.PI)}° fark) · ` : '') + (st.v < 12 ? 'Hızı en az 12 knot yap' : '');
      if (st.inWind > 3) kalkisBasla();
    } else if (st.faz === 'kalkis') kalkis(dt, t, bagil);
    else if (st.faz === 'ucus') ucus(dt, t);

    // kamera
    if (st.faz !== 'kalkis' && st.faz !== 'ucus') {
      const back = new THREE.Vector3(-Math.sin(st.psi) * 300, 140, -Math.cos(st.psi) * 300).add(ship.position);
      camPos.lerp(back, 0.04); cam.position.copy(camPos); camTgt.lerp(new THREE.Vector3(st.x + Math.sin(st.psi) * 120, 20, st.z + Math.cos(st.psi) * 120), 0.08); cam.lookAt(camTgt);
    }
  });

  function kalkisBasla() {
    st.faz = 'kalkis'; sfx('dogru'); sfx('korna'); eng && eng.stop(); eng = engine('jet'); say('Gemi rüzgârda! Şimdi TB2\'yi havalandır. GAZ\'a basılı tut! ✈️', 3500);
    bl.el.style.display = br.el.style.display = 'none'; thrEl().style.display = 'none';
    gaz = holdBtn(stage, '⏫ GAZ', { right: '180px', bottom: '40px', width: '170px', height: '130px', fontSize: '30px' });
    kaldir = holdBtn(stage, '⤴ KALDIR', { left: '30px', bottom: '40px', width: '200px', height: '130px', fontSize: '28px' });
  }
  const VR = 60; // kalkış hızı (knot, bağıl)
  function kalkis(dt, t, bagil) {
    const T = tbS;
    if (!T.air) {
      if (gaz.down || S.keys['arrowup']) T.v += 2.6 * dt; else T.v = Math.max(0, T.v - 0.4 * dt);
      T.s += T.v * dt * 1.6;
      const air = bagil + T.v / KN; // knot
      const z = DECK_STERN + 12 + T.s; tb.position.z = z;
      let y = DECK_Y; if (z > DECK_BOW) { const k = Math.min(1, (z - DECK_BOW) / (RAMP_END - DECK_BOW)); y = DECK_Y + k * 5.5; tb.rotation.x = -0.21; }
      tb.position.y = y;
      if (kaldir.take() || S.keys['arrowdown']) { if (air >= VR - 3) T.rotated = true; else { sfx('yanlis'); say('Erken! Hız henüz yetersiz. Hız ' + VR + ' knot olunca KALDIR.'); } }
      if (T.rotated) tb.rotation.x = Math.max(tb.rotation.x - dt * 0.6, -0.25);
      if (air >= VR - 3 && !T.kSes) { T.kSes = true; sfx('bip'); setTimeout(() => sfx('bip'), 160); }
      ipucu.innerHTML = `Hava hızı: <b>${Math.round(air)} knot</b> / gerekli ${VR} knot` + (air >= VR - 3 ? ' — <span style="color:#ffc23a">KALDIR!</span>' : '');
      G.set('bagil', Math.round(air) + ' kn (uçak)');
      if (z >= RAMP_END || (T.rotated && air >= VR)) {
        if (air >= VR - 6) { T.air = true; T.vy = 6 + (T.rotated ? 4 : 0); sfx('jet'); say('Havalandık! 🎉 Şimdi gözlem halkalarından geç.', 3000); ucusBasla(); }
        else { sfx('yanlis'); T.v = 0; T.s = 0; tb.position.z = DECK_STERN + 12; tb.position.y = DECK_Y; tb.rotation.x = 0; T.rotated = false; say('Hız yetersiz, kalkış iptal edildi. Daha erken gaz ver ve geminin rüzgâra dönük olduğundan emin ol.', 4500); }
      }
      // kamera: TB2 arkası
      const wp = tb.getWorldPosition(new THREE.Vector3());
      const back = new THREE.Vector3(-Math.sin(st.psi) * 40, 14, -Math.cos(st.psi) * 40).add(wp);
      cam.position.lerp(back, 0.15); cam.lookAt(wp.clone().add(new THREE.Vector3(Math.sin(st.psi) * 60, 2, Math.cos(st.psi) * 60)));
    }
  }
  function ucusBasla() {
    st.faz = 'ucus';
    const wp = tb.getWorldPosition(new THREE.Vector3()); ship.remove(tb); scene.add(tb); tb.position.copy(wp); tb.rotation.set(0, st.psi, 0);
    Object.assign(tbS, { x: wp.x, z: wp.z, y: wp.y, yaw: st.psi, spd: 40, pitch: 0.15 });
    gaz.el.remove(); kaldir.el.remove(); thr.value = 0.6;
    flyJoy = joystick(stage, { left: '40px', bottom: '40px' }, 'Yön');
    for (let i = 0; i < 4; i++) { const r = ring(0xffc23a, 22); const a = st.psi + (i % 2 ? 0.25 : -0.2); const d = 380 + i * 420; r.position.set(wp.x + Math.sin(a) * d, 90 + i * 25, wp.z + Math.cos(a) * d); r.rotation.y = a; scene.add(r); tbS.rings.push(r); }
  }
  function ucus(dt, t) {
    const T = tbS;
    const jx = flyJoy.x + (S.keys['arrowright'] ? 1 : 0) - (S.keys['arrowleft'] ? 1 : 0), jy = flyJoy.y + (S.keys['arrowdown'] ? 1 : 0) - (S.keys['arrowup'] ? 1 : 0);
    T.yaw -= jx * dt * 0.8; T.pitch += (-jy * 0.35 - T.pitch) * Math.min(1, dt * 2);
    T.x += Math.sin(T.yaw) * T.spd * dt; T.z += Math.cos(T.yaw) * T.spd * dt; T.y = Math.max(15, T.y + Math.sin(T.pitch) * T.spd * dt);
    tb.position.set(T.x, T.y, T.z); tb.rotation.set(-T.pitch, T.yaw, 0, 'YXZ'); tb.rotation.z = jx * 0.5; tbM.anim && tbM.anim(t);
    const back = new THREE.Vector3(-Math.sin(T.yaw) * 50, 14, -Math.cos(T.yaw) * 50).add(tb.position);
    cam.position.lerp(back, 0.08); cam.lookAt(tb.position.clone().add(new THREE.Vector3(Math.sin(T.yaw) * 30, 0, Math.cos(T.yaw) * 30)));
    const r = T.rings[T.ringIdx];
    if (r) {
      r.material.emissiveIntensity = 0.6 + Math.sin(t * 6) * 0.4;
      const d = tb.position.distanceTo(r.position); ipucu.textContent = `${T.ringIdx + 1}. halkaya ${Math.round(d)} m`;
      if (d < 24) { sfx('halka'); r.visible = false; T.ringIdx++; say(T.ringIdx < T.rings.length ? 'Halka geçildi! ✅' : 'Tüm halkalar tamam!'); }
      if (d > 1400) { say('Halkadan uzaklaştın, geri dön!'); }
    } else if (st.faz === 'ucus') {
      st.faz = 'bitti'; eng && eng.stop();
      result(stage, { baslik: 'Mavi Vatan görevi tamam! ⚓✈️', metin: 'TCG Anadolu\'yu rüzgâra çevirdin ve İHA\'yı kısa pistten havalandırdın. Rüzgâra karşı seyir, kanatlara çarpan hava hızını artırarak kalkışı kolaylaştırır.', yildiz: 3, tekrar: () => location.reload() });
    }
  }

  return () => { eng && eng.stop(); S.dispose(); };
}
