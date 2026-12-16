// KAAN ve KIZILELMA Kol Uçuşu Testi — KIZILELMA'yı KAAN'ın yanındaki kol konumunda tut
import { THREE, setup, brief, result, msg, gauges, slider, joystick, skyDome, clouds, el, sfx } from './kit.js';
import { build } from '../models.js';
import { state } from '../ui.js';
import { engine } from '../sound.js';

const PLAN = [ // [süre sn, dönüş hızı rad/sn, tırmanış açısı, ad]
  [8, 0, 0, 'Düz ve yatay uçuş'], [12, 0.12, 0, 'Sola yumuşak dönüş'], [8, 0, 0.12, 'Tırmanış'], [6, 0, 0, 'Düz uçuş'],
  [12, -0.12, 0, 'Sağa yumuşak dönüş'], [8, 0, -0.1, 'Alçalış'], [8, 0, 0, 'Test sonu: düz uçuş']
];
const TOTAL = PLAN.reduce((a, p) => a + p[0], 0);

export function mount(root) {
  const S = setup(root, 'KAAN ve KIZILELMA Uçuş Testi', { fov: 60, near: 1, far: 60000 });
  const { scene, cam, stage } = S;
  skyDome(scene, '#0a4f8a', '#5fb6e2', '#e4f5fb', 40000);
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(2000, 4000, 1000); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xdff4ff, 0x40603a, 0.9));
  // zemin: tarlalar
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  for (let i = 0; i < 260; i++) { g.fillStyle = `hsl(${70 + Math.random() * 50}, ${30 + Math.random() * 25}%, ${32 + Math.random() * 22}%)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 40 + Math.random() * 160, 40 + Math.random() * 160); }
  const gt = new THREE.CanvasTexture(c); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(40, 40); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120000, 120000), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  scene.fog = new THREE.Fog(0xcfe9f5, 6000, 38000);
  const cl = clouds(scene, 120, 40000, 2400, 4200); cl.children.forEach(s => s.scale.multiplyScalar(1.6));

  const kaanM = build('kaan'), kizM = build('kizilelma');
  const kaan = new THREE.Group(); kaan.add(kaanM.g); scene.add(kaan);
  const kiz = new THREE.Group(); kiz.add(kizM.g); scene.add(kiz);
  // kol kutusu (KAAN'a göre sağ-arka)
  const SLOT = new THREE.Vector3(-34, 0, -38); // KAAN yerel: x sağ (-x), z ileri
  const box = new THREE.Mesh(new THREE.BoxGeometry(36, 24, 46), new THREE.MeshBasicMaterial({ color: 0x22c55e, wireframe: true, transparent: true, opacity: .55 }));
  kaan.add(box); box.position.copy(SLOT);
  const ghost = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); box.add(ghost);

  const A = { p: new THREE.Vector3(0, 3200, 0), yaw: 0, pitch: 0, bank: 0, v: 210 };
  const B = { p: new THREE.Vector3(-34, 3194, -90), yaw: 0, pitch: 0, bank: 0, v: 200 };
  let faz = 'brif', T = 0, inTime = 0, eng = null;
  const say = msg(stage);
  const G = gauges(stage, { left: '24px', top: '100px' }, [['adim', 'Test adımı'], ['hiz', 'Hız (KIZILELMA)'], ['kaan', 'Hız (KAAN)'], ['kol', 'Kolda kalma']]);
  const joy = joystick(stage, { left: '40px', bottom: '40px' }, 'Yön / Burun');
  const thr = slider(stage, { right: '40px', bottom: '40px' }, 'Gaz', 0.5);
  const bar = el('div', { style: { position: 'absolute', left: '50%', bottom: '78px', transform: 'translateX(-50%)', width: '46%', height: '26px', borderRadius: '13px', background: 'rgba(4,40,70,.55)', border: '2px solid #fff', overflow: 'hidden' } });
  const fill = el('div', { style: { height: '100%', width: '0%', background: 'linear-gradient(90deg,#22c55e,#ffc23a)' } }); bar.append(fill); stage.append(bar);
  const durum = el('div', { class: 'hud', style: { left: '50%', top: '104px', transform: 'translateX(-50%)', fontSize: '30px' } }); stage.append(durum);
  const ipucu = el('div', { class: 'hud', style: { left: '50%', bottom: '24px', transform: 'translateX(-50%)', fontSize: '24px', textAlign: 'center', maxWidth: '46%' } }); stage.append(ipucu);
  const yard = state.kademe === 'lise' ? 0.0 : state.kademe === 'orta' ? 0.35 : 0.7;

  brief(stage, {
    baslik: '✈️ Görev: Kol Uçuşu Testi',
    metin: 'Test pilotu sensin! KAAN önde uçuyor ve test planındaki manevraları yapıyor. Sen KIZILELMA\'yı yönetiyorsun. Görevin, KIZILELMA\'yı KAAN\'ın sağ-arkasındaki yeşil kol kutusunun içinde tutmak. İnsanlı ve insansız uçakların birlikte uçması, geleceğin hava gücünün önemli bir parçasıdır.',
    adimlar: [['Joystick', 'Sağa/sola: dön · Yukarı/aşağı: burnu indir/kaldır.'], ['Gaz', 'Sağdaki sürgüyle hızı KAAN\'a eşitle.'], ['Kol kutusu', 'Yeşil kutunun içindeyken puan toplarsın.'], ['Hedef', 'Test süresinin en az %60\'ında kolda kal.']],
    not: 'Bu bir eğitim canlandırmasıdır. KAAN 21 Şubat 2024\'te, KIZILELMA 14 Aralık 2022\'de ilk uçuşunu gerçekleştirdi. Oyunda hiçbir silah veya atış unsuru yoktur; yalnızca uçuş testi yapılır.'
  }, () => { faz = 'test'; eng = engine('jet'); say('Test başladı! Kol kutusuna gir. 🟩'); });

  const fwd = (o) => new THREE.Vector3(Math.sin(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.yaw) * Math.cos(o.pitch));
  const tmp = new THREE.Vector3();
  S.tick((dt, t) => {
    if (faz !== 'test') { kaan.position.copy(A.p); kiz.position.copy(B.p); cam.position.copy(B.p).add(new THREE.Vector3(-20, 18, -70)); cam.lookAt(A.p); return; }
    T += dt;
    // KAAN planı
    let acc = 0, step = PLAN[PLAN.length - 1]; for (const p of PLAN) { if (T < acc + p[0]) { step = p; break; } acc += p[0]; }
    A.yaw += step[1] * dt; A.pitch += (step[2] - A.pitch) * Math.min(1, dt * 0.8); A.bank += (step[1] * 4 - A.bank) * Math.min(1, dt * 1.5);
    A.p.addScaledVector(fwd(A), A.v * dt);
    kaan.position.copy(A.p); kaan.rotation.set(-A.pitch, A.yaw, A.bank, 'YXZ');
    // KIZILELMA kontrolü
    const jx = joy.x + (S.keys['arrowright'] ? 1 : 0) - (S.keys['arrowleft'] ? 1 : 0);
    const jy = joy.y + (S.keys['arrowdown'] ? 1 : 0) - (S.keys['arrowup'] ? 1 : 0);
    B.bank += (jx * 0.9 - B.bank) * Math.min(1, dt * 2.5);
    B.yaw -= B.bank * dt * 0.32;
    B.pitch += (-jy * 0.3 - B.pitch) * Math.min(1, dt * 1.5);
    const hedefV = 150 + thr.value * 120; B.v += (hedefV - B.v) * Math.min(1, dt * 0.6);
    // yardım: kol konumuna doğru hafif çekim (küçük yaş grupları)
    const slotW = box.getWorldPosition(new THREE.Vector3());
    if (yard > 0) { tmp.copy(slotW).sub(B.p); B.p.addScaledVector(tmp, Math.min(1, dt * 0.25 * yard)); B.yaw += (A.yaw - B.yaw) * dt * 0.4 * yard; B.v += (A.v - B.v) * dt * 0.5 * yard; }
    B.p.addScaledVector(fwd(B), B.v * dt);
    kiz.position.copy(B.p); kiz.rotation.set(-B.pitch, B.yaw, B.bank, 'YXZ');
    // kutu kontrolü
    const loc = kaan.worldToLocal(B.p.clone()).sub(SLOT);
    const inside = Math.abs(loc.x) < 18 && Math.abs(loc.y) < 12 && Math.abs(loc.z) < 23;
    box.material.color.set(inside ? 0x22c55e : 0xe30a17);
    if (inside) inTime += dt;
    if (inside !== B.ic) { if (inside) sfx('halka'); else if (t - (B.uyT || 0) > 1.5) { B.uyT = t; sfx('uyari'); } B.ic = inside; }
    const oran = inTime / Math.max(1, T);
    fill.style.width = Math.min(100, T / TOTAL * 100) + '%';
    durum.textContent = inside ? '🟩 KOLDASIN' : '🟥 KOL DIŞI';
    let ip = '';
    if (!inside) { if (loc.z < -23) ip = 'Gerideysin — gazı artır'; else if (loc.z > 23) ip = 'Öndesin — gazı azalt'; else if (loc.y > 12) ip = 'Yüksektesin — burnu indir'; else if (loc.y < -12) ip = 'Alçaktasın — burnu kaldır'; else ip = loc.x > 0 ? 'Sola gel' : 'Sağa gel'; }
    ipucu.textContent = ip;
    G.set('adim', step[3]); G.set('hiz', Math.round(B.v * 1.944) + ' kn'); G.set('kaan', Math.round(A.v * 1.944) + ' kn'); G.set('kol', '%' + Math.round(oran * 100));
    eng && eng.set(thr.value);
    // kamera: KIZILELMA arkası, KAAN'ı da görür
    const back = B.p.clone().addScaledVector(fwd(B), -40).add(new THREE.Vector3(0, 9, 0));
    cam.position.copy(back); cam.lookAt(B.p.clone().lerp(A.p, 0.35).addScaledVector(fwd(B), 40));
    if (T >= TOTAL) {
      faz = 'bitti'; eng && eng.stop(); const y = Math.round(oran * 100);
      result(stage, { baslik: y >= 60 ? 'Test başarılı! ✈️' : 'Test tamamlandı', metin: `Test süresinin %${y}\'ında kol konumunu korudun. ${y >= 60 ? 'İnsanlı ve insansız uçak birlikte başarıyla uçtu!' : 'Hedef %60. Gazı KAAN\'ın hızına göre ayarlamayı dene.'}`, yildiz: y >= 80 ? 3 : y >= 60 ? 2 : y >= 30 ? 1 : 0, tekrar: () => location.reload() });
    }
  });
  return () => { eng && eng.stop(); S.dispose(); };
}
