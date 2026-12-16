// Ortak arayüz yardımcıları
import { sfx, say } from './sound.js';
import { P, CATS } from './data.js';

export const state = {
  kademe: (() => { try { return localStorage.getItem('mtkm-kademe') || 'ilk'; } catch (e) { return 'ilk'; } })(),
  imgs: {}
};
export function setKademe(k) { state.kademe = k; try { localStorage.setItem('mtkm-kademe', k); } catch (e) { } }

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}

export function imgSrc(id) { return `assets/img/${id}.webp`; }

// Ekran üst çubuğu
export function cubuk(baslik, extra = []) {
  return el('div', { class: 'cubuk' },
    el('button', { class: 'yuvarlak', onclick: () => { sfx('tik'); location.hash = '#/'; } }, '⌂ Ana Menü'),
    el('h2', {}, baslik), el('div', { class: 'bosluk' }), ...extra);
}

let tmr;
export function toast(msg, ms = 1600) {
  let b = document.querySelector('.bildirim');
  if (!b) { b = el('div', { class: 'bildirim' }); document.body.append(b); }
  b.innerHTML = msg; b.classList.add('on'); clearTimeout(tmr); tmr = setTimeout(() => b.classList.remove('on'), ms);
}

export function konfeti(n = 160) {
  const c = el('canvas', { class: 'konfeti' }); document.body.append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight; const g = c.getContext('2d');
  const cols = ['#e30a17', '#ffffff', '#ffc23a', '#22b8d8', '#40d0dc'];
  const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 18, vy: -Math.random() * 18 - 6, r: Math.random() * 6.28, s: 8 + Math.random() * 10, c: cols[Math.random() * cols.length | 0] }));
  let f = 0;
  (function loop() {
    g.clearRect(0, 0, W, H); f++;
    ps.forEach(p => { p.vy += 0.5; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
    if (f < 160) requestAnimationFrame(loop); else c.remove();
  })();
}

export function modal(content, onClose) {
  const p = el('div', { class: 'perde' });
  const close = () => { sfx('tik'); p.remove(); onClose && onClose(); };
  p.addEventListener('pointerdown', e => { if (e.target === p) close(); });
  p.append(content); document.body.append(p);
  return close;
}

// Ürün bilgi kartı
export function urunKarti(id) {
  const u = P[id]; const k = state.kademe; const kat = CATS[u.kat];
  let close;
  const sag = el('div', { class: 'sag' },
    el('span', { class: 'etiket', style: { background: kat.renk } }, kat.ad),
    el('h3', {}, u.ad), el('div', { class: 'tur' }, u.tur));
  if (k === 'oo') {
    sag.append(el('p', { class: 'cocuk' }, u.cocuk));
  } else {
    const list = el('ul');
    const bilgiler = k === 'ilk' ? u.bilgi.slice(0, 2) : u.bilgi;
    if (k === 'ilk') list.append(el('li', {}, u.cocuk));
    bilgiler.forEach(b => list.append(el('li', {}, b)));
    sag.append(el('div', { style: { fontSize: '19px', marginTop: '8px' } }, el('b', {}, 'Üretici: '), u.uretici, el('br'), el('b', {}, 'Üretim yeri: '), u.yer), list);
  }
  sag.append(el('div', { class: 'eylemler' },
    el('button', { class: 'btn turk', onclick: () => { close(); location.hash = '#/3b/' + id; } }, '🧊 3B İncele'),
    el('button', { class: 'btn', onclick: () => say(u.ad + '. ' + u.cocuk) }, '🔊 Dinle'),
    el('button', { class: 'btn', onclick: () => close() }, 'Kapat ✕')));
  const sol = el('div', { class: 'sol', style: { flexDirection: 'column' } }, u.img ? el('img', { src: imgSrc(id), alt: u.ad }) : el('div', { style: { fontSize: '120px' } }, '✈️'), u.render ? el('small', { style: { fontSize: '15px', color: '#3d5a70', marginTop: '8px' } }, 'Görsel: temsilî 3B model') : null);
  close = modal(el('div', { class: 'pencere' }, el('div', { class: 'ic' }, sol, sag)));
  if (k === 'oo') say(u.ad);
}

// Basit sürükleme yardımcısı (pointer events, çoklu dokunma uyumlu)
export function draggable(node, { onStart, onMove, onEnd } = {}) {
  let id = null, sx = 0, sy = 0, ox = 0, oy = 0;
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', e => {
    if (id !== null) return; id = e.pointerId; try { node.setPointerCapture(id); } catch (_) { }
    sx = e.clientX; sy = e.clientY; ox = 0; oy = 0; node.classList.add('suruk'); sfx('tut'); onStart && onStart(e);
  });
  node.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; ox = e.clientX - sx; oy = e.clientY - sy;
    node.style.transform = `translate(${ox}px,${oy}px) scale(1.06)`; onMove && onMove(e, ox, oy);
  });
  const up = e => {
    if (e.pointerId !== id) return; id = null; node.classList.remove('suruk');
    const res = onEnd ? onEnd(e, ox, oy) : false;
    if (!res) { sfx('birak'); node.style.transition = 'transform .25s'; node.style.transform = ''; setTimeout(() => node.style.transition = '', 260); }
  };
  node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}

export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }
