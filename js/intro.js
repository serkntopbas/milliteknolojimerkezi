// Açılış gösterisi: Logo → Yerli ve milli ürünler → Türk Yıldızları → Ay yıldız
import { sfx } from './sound.js';

const FLAG_PATH = 'm41750 0 13568-4408-8386 11541V-7133l8386 11541zm925 8021a15000 15000 0 1 1 0-16042 12000 12000 0 1 0 0 16042z';

const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp01((t - a) / (b - a));

// Ürün yerleşimi (merkeze göre oran) — w: genişlik oranı (ekran yüksekliğine göre)
const LAYOUT = [
  // y: ekran yüksekliğine oran (mutlak), x: merkeze göre (yükseklik birimi)
  { id: 'turksat6a', x: -0.62, y: 0.17, w: 0.26, float: 1 },
  { id: 'imece', x: 0.64, y: 0.17, w: 0.15, float: 1 },
  { id: 'tb2', x: -0.74, y: 0.55, w: 0.28, float: 1 },
  { id: 'akinci', x: -0.44, y: 0.64, w: 0.27, float: 1 },
  { id: 'anka3', x: -0.20, y: 0.54, w: 0.20, float: 1 },
  { id: 'hurjet', x: 0.22, y: 0.54, w: 0.24, float: 1 },
  { id: 'kizilelma', x: 0.47, y: 0.645, w: 0.28, float: 1 },
  { id: 'atak', x: 0.76, y: 0.56, w: 0.25, float: 1 },
  { id: 'anadolu', x: -0.70, y: 0.84, w: 0.25, float: 0 },
  { id: 'altay', x: -0.36, y: 0.86, w: 0.27, float: 0 },
  { id: 'togg', x: 0.33, y: 0.86, w: 0.26, float: 0 },
  { id: 'tren', x: 0.68, y: 0.85, w: 0.28, float: 0 }
];

export function runIntro(canvas, imgs, logoImg, opts = {}) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  const flag = new Path2D(FLAG_PATH);
  let raf = 0, t0 = performance.now(), done = false, stopped = false;
  const puffs = []; const played = new Set(); const once = (k, n) => { if (!played.has(k)) { played.add(k); sfx(n); } };
  const sparks = [];
  let puffSprite;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // kırmızı duman parçacığı
    const s = 64; const c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(235,30,40,0.9)'); gr.addColorStop(.45, 'rgba(225,20,35,0.55)'); gr.addColorStop(1, 'rgba(220,20,35,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s); puffSprite = c;
  }
  resize();
  const onR = () => resize();
  window.addEventListener('resize', onR);

  // Türk Yıldızları — 8 uçak, elmas kol düzeni
  const FORM = [[0, 0], [-1, 1], [1, 1], [-2, 2], [2, 2], [0, 2], [-1, 3], [1, 3]];
  const DIRS = [-90, -140, -40, -175, -5, -112, -160, -20].map(d => d * Math.PI / 180);
  // Patlama sonrası her yöne: alttaki çapraz yönler de eklendi
  const BURST = [-90, -135, -45, 180, 0, 145, 35, -112].map(d => d * Math.PI / 180);
  const jets = FORM.map((f, i) => ({ fx: f[0], fy: f[1], ang: -Math.PI / 2, x: 0, y: 0, target: BURST[i], last: 0, on: false }));

  function drawSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#04365c'); g.addColorStop(.45, '#0a86b8'); g.addColorStop(.78, '#22b8d8'); g.addColorStop(1, '#8fe3f0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // yumuşak ışık
    const r = ctx.createRadialGradient(W / 2, H * .22, 0, W / 2, H * .22, H * .8);
    r.addColorStop(0, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    // ufuk
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.ellipse(W / 2, H * 1.18, W * .9, H * .42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(4,54,92,0.18)';
    ctx.beginPath(); ctx.ellipse(W / 2, H * 1.26, W * .95, H * .42, 0, 0, Math.PI * 2); ctx.fill();
  }

  function logoCard(cx, cy, size, alpha, glow) {
    if (size < 2) return;
    ctx.save(); ctx.globalAlpha = alpha;
    const ar = logoImg.width / logoImg.height; const h = size, w = size * ar;
    if (glow > 0) {
      ctx.shadowColor = 'rgba(255,255,255,' + (0.8 * glow) + ')'; ctx.shadowBlur = 60 * glow;
    }
    ctx.fillStyle = '#fff';
    const pad = size * .08, rr = size * .12;
    roundRect(cx - w / 2 - pad, cy - h / 2 - pad, w + pad * 2, h + pad * 2, rr); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.drawImage(logoImg, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawJet(x, y, ang, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); ctx.scale(s, s);
    // NF-5 üstten görünüm silüeti (burun yukarı)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -50); ctx.lineTo(4, -30); ctx.lineTo(5, -6); ctx.lineTo(30, 8); ctx.lineTo(31, 14); ctx.lineTo(5, 12);
    ctx.lineTo(5, 26); ctx.lineTo(14, 34); ctx.lineTo(14, 38); ctx.lineTo(4, 36); ctx.lineTo(3, 40); ctx.lineTo(-3, 40);
    ctx.lineTo(-4, 36); ctx.lineTo(-14, 38); ctx.lineTo(-14, 34); ctx.lineTo(-5, 26); ctx.lineTo(-5, 12); ctx.lineTo(-31, 14);
    ctx.lineTo(-30, 8); ctx.lineTo(-5, -6); ctx.lineTo(-4, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E30A17';
    ctx.beginPath(); ctx.moveTo(5, -4); ctx.lineTo(30, 9); ctx.lineTo(30.5, 12.5); ctx.lineTo(5, 7); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(-30, 9); ctx.lineTo(-30.5, 12.5); ctx.lineTo(-5, 7); ctx.closePath(); ctx.fill();
    ctx.fillRect(-3, -40, 6, 70);
    ctx.fillStyle = '#0b2a44'; ctx.beginPath(); ctx.ellipse(0, -24, 2.6, 7, 0, 0, Math.PI * 2); ctx.fill();
    // motor ışığı
    ctx.fillStyle = 'rgba(255,200,80,0.9)'; ctx.beginPath(); ctx.arc(0, 42, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    if (stopped) return;
    const t = (now - t0) / 1000 * (opts.speed || 1);
    const S = H; // dikey konumlar için
    const U = Math.min(H, W / 1.6); // boyutlar için (dar/dikey ekranlarda küçülür)
    drawSky(t);

    // ---- Ürünler
    const cx = W / 2;
    const prodStart = 3.1;
    LAYOUT.forEach((L, i) => {
      const im = imgs[L.id]; if (!im) return;
      const p = seg(t, prodStart + i * 0.16, prodStart + i * 0.16 + 0.7);
      if (p <= 0) return;
      once('u' + i, 'urun');
      const sc = easeOutBack(p);
      const w = L.w * U * sc; const h = w * im.height / im.width;
      const bob = L.float ? Math.sin(t * 1.4 + i) * U * 0.006 : 0;
      const sx = Math.min(1.05, (W / U) / 1.85); const x = cx + L.x * U * sx, y = L.y * S + bob;
      ctx.save(); ctx.globalAlpha = clamp01(p * 1.5);
      if (!L.float) { ctx.fillStyle = 'rgba(0,30,60,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + h * .46, w * .45, h * .08, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.drawImage(im, x - w / 2, y - h / 2, w, h); ctx.restore();
    });

    // ---- Türk Yıldızları
    const climbStart = 5.3, burstT = 6.75;
    const js = U * 0.0012;
    const startX = W / 2, startY = S * 0.80, spacing = U * 0.068;
    jets.forEach((j, i) => {
      if (t < climbStart) return;
      if (!j.on) { j.on = true; j.ang = -Math.PI / 2; j.x = startX + j.fx * spacing; j.y = startY + j.fy * spacing; j.last = t; if (i === 0) sfx('jet'); }
      const dt = Math.min(0.05, t - j.last); j.last = t;
      const speed = Math.max(U, S * 0.7) * (t < burstT ? 0.30 : 0.42);
      if (t >= burstT) {
        let d = j.target - j.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        j.ang += d * Math.min(1, dt * 1.7);
      }
      j.x += Math.cos(j.ang) * speed * dt; j.y += Math.sin(j.ang) * speed * dt;
      // duman
      if (dt > 0 && j.y < S * 0.72 && j.x > -200 && j.x < W + 200 && j.y > -200 && j.y < H + 200) {
        const tx = j.x - Math.cos(j.ang) * 42 * js, ty = j.y - Math.sin(j.ang) * 42 * js;
        const steps = 1;
        for (let k = 0; k < steps; k++) puffs.push({ x: tx - Math.cos(j.ang) * k * 4, y: ty - Math.sin(j.ang) * k * 4, b: t, vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 6 - 3 });
      }
    });
    if (t > burstT && t < burstT + 0.05 && !opts._flashed) { opts._flashed = true; sfx('burst'); for (let k = 0; k < 60; k++) sparks.push({ x: W / 2, y: S * 0.37, a: Math.random() * 6.28, v: S * (0.1 + Math.random() * 0.35), b: t }); }

    // duman çiz
    for (let k = puffs.length - 1; k >= 0; k--) {
      const p = puffs[k]; const age = t - p.b; const life = 5.2;
      if (age > life) { puffs.splice(k, 1); continue; }
      const r = U * (0.010 + 0.024 * Math.min(1, age / 2.0));
      const a = 0.42 * Math.pow(1 - age / life, 1.4);
      ctx.globalAlpha = a; ctx.drawImage(puffSprite, p.x + p.vx * age - r, p.y + p.vy * age - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k]; const age = t - s.b; if (age > 1.2) { sparks.splice(k, 1); continue; }
      ctx.fillStyle = `rgba(255,255,255,${1 - age / 1.2})`;
      ctx.beginPath(); ctx.arc(s.x + Math.cos(s.a) * s.v * age, s.y + Math.sin(s.a) * s.v * age, U * 0.004, 0, 6.28); ctx.fill();
    }
    jets.forEach(j => { if (j.on) drawJet(j.x, j.y, j.ang, js); });

    // ---- Ay yıldız (dumanın arkasında belirir)
    const moonA = seg(t, 7.9, 9.4);
    if (moonA > 0) {
      once('ay', 'ayyildiz');
      const G = U * 0.36 * (0.8 + 0.2 * easeOutBack(moonA));
      const cx = W / 2, cy = S * 0.165;
      ctx.save(); ctx.globalAlpha = moonA;
      ctx.translate(cx, cy); const k = G / 60000; ctx.scale(k, k); ctx.translate(-35160, 0);
      ctx.shadowColor = 'rgba(255,255,255,0.95)'; ctx.shadowBlur = 36; ctx.fillStyle = '#fff';
      ctx.fill(flag); ctx.restore();
    }


    // ---- Logo: merkezden büyüyerek gelir, sonra köşeye yerleşir
    const grow = seg(t, 0.25, 1.55), move = easeInOut(seg(t, 2.6, 3.5));
    if (grow > 0) once('logo', 'logo'); if (move > 0) once('mv', 'woosh');
    const bigSize = U * 0.46, smallSize = Math.max(44, U * 0.11);
    const lx = W / 2 + (smallSize * 0.6 + 24 - W / 2) * move, ly = H * 0.47 + (smallSize * 0.6 + 22 - H * 0.47) * move;
    const lsize = (bigSize * easeOutBack(grow)) * (1 - move) + smallSize * move;
    // halka ışıltısı
    if (grow > 0 && move < 1) {
      ctx.save(); ctx.globalAlpha = (1 - move) * 0.6 * grow; ctx.strokeStyle = '#fff'; ctx.lineWidth = U * 0.006;
      for (let k = 0; k < 3; k++) { const rr = lsize * (0.75 + k * 0.18 + 0.05 * Math.sin(t * 3 + k)); ctx.beginPath(); ctx.arc(lx, ly, rr, t * (1 + k * .3), t * (1 + k * .3) + 4.2); ctx.stroke(); }
      ctx.restore();
    }
    logoCard(lx, ly, lsize, clamp01(grow * 2), (1 - move) * 0.8);

    if (t > 10.2 && !done) { done = true; opts.onReady && opts.onReady(); }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return {
    restart() { t0 = performance.now(); played.clear(); puffs.length = 0; sparks.length = 0; done = false; opts._flashed = false; jets.forEach(j => j.on = false); },
    stop() { stopped = true; cancelAnimationFrame(raf); window.removeEventListener('resize', onR); },
    skipTo(sec) { t0 = performance.now() - sec * 1000; }
  };
}
