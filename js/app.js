// Milli Teknoloji Keşif Merkezi — ana uygulama
import { runIntro } from './intro.js';
import { unlockAudio, sfx, setSound, soundOn } from './sound.js';
import { LEVELS, PRODUCTS, CATS } from './data.js';
import { state, setKademe, el, imgSrc, cubuk, urunKarti } from './ui.js';

const $ = s => document.querySelector(s);

// ---------- Ana menü tanımı ----------
const BOLUMLER = [
  {
    baslik: '🔭 Keşfet', alt: 'Ürünlerimizi tanı', kartlar: [
      { yol: '#/galeri', ad: 'Ürün Galerisi', ac: 'Yerli ve milli ürünlerimizi tanı.', img: 'togg', k: ['oo', 'ilk', 'orta', 'lise'] },
      { yol: '#/3b', ad: '3B İnceleme', ac: 'Ürünleri çevir, yakınlaştır, parçalarını keşfet.', emoji: '🧊', k: ['oo', 'ilk', 'orta', 'lise'] }
    ]
  },
  {
    baslik: '🚀 Görevler', alt: '3B simülasyonlar', kartlar: [
      { yol: '#/gorev/uzay', ad: 'Uzay Görevi', ac: 'TÜRKSAT 6A\'yı yörüngesine yerleştir, İMECE ile fotoğraf çek.', img: 'turksat6a', k: ['ilk', 'orta', 'lise'] },
      { yol: '#/gorev/deniz', ad: 'Mavi Vatan Görevi', ac: 'TCG Anadolu\'yu yönet, güverteden TB2\'yi kaldır.', img: 'anadolu', k: ['ilk', 'orta', 'lise'] },
      { yol: '#/gorev/atak', ad: 'Bursa Semalarında ATAK', ac: 'ATAK helikopteriyle Bursa üzerinde keşif uçuşu.', img: 'atak', k: ['ilk', 'orta', 'lise'] },
      { yol: '#/gorev/test', ad: 'KAAN ve KIZILELMA Uçuş Testi', ac: 'Kol uçuşu testini başarıyla tamamla.', img: 'kizilelma', k: ['orta', 'lise'] }
    ]
  },
  {
    baslik: '🧩 Etkinlikler', alt: 'Oyna ve öğren', kartlar: [
      { yol: '#/etk/golge', ad: 'Gölge Eşleştirme', ac: 'Ürünü gölgesiyle eşleştir.', emoji: '🌓', k: ['oo', 'ilk'] },
      { yol: '#/etk/hafiza', ad: 'Hafıza Kartları', ac: 'Aynı ürünlerin kartlarını bul.', emoji: '🃏', k: ['oo', 'ilk', 'orta'] },
      { yol: '#/etk/yapboz', ad: 'Yapboz', ac: 'Parçaları birleştir, ürünü tamamla.', emoji: '🧩', k: ['oo', 'ilk', 'orta'] },
      { yol: '#/etk/yolculuk', ad: 'Bir Ürünün Yolculuğu', ac: 'Fikirden üretime adımları sırala.', emoji: '🏭', k: ['ilk', 'orta', 'lise'] },
      { yol: '#/etk/zaman', ad: 'Zaman Tüneli', ac: 'Ürünleri ilk uçuş ve üretim yıllarına göre sırala.', emoji: '⏳', k: ['orta', 'lise'] },
      { yol: '#/etk/harita', ad: 'Teknoloji Haritası', ac: 'Ürünler Türkiye\'nin neresinde üretiliyor?', emoji: '🗺️', k: ['ilk', 'orta', 'lise'] },
      { yol: '#/etk/yarisma', ad: 'Bilgi Yarışması', ac: 'İki takım, çark ve sorular!', emoji: '🎡', k: ['oo', 'ilk', 'orta', 'lise'] }
    ]
  },
  {
    baslik: '📥 İndir', alt: 'Yazdırılabilir dosyalar', kartlar: [
      { yol: '#/indir', ad: 'Boyama Sayfaları', ac: 'Okul öncesi ve ilkokul için PDF.', emoji: '🖍️', k: ['oo', 'ilk'] },
      { yol: '#/indir', ad: 'Araştırma Görevleri', ac: 'Ortaokul ve lise için PDF.', emoji: '🔎', k: ['orta', 'lise'] }
    ]
  }
];

function hub(root) {
  const k = state.kademe;
  const wrap = el('div', { class: 'ekran' }); const h = el('div', { class: 'hub' });
  BOLUMLER.forEach(b => {
    const grid = el('div', { class: 'kartlar' });
    b.kartlar.forEach(c => {
      const uygun = c.k.includes(k);
      grid.append(el('button', { class: 'kart' + (uygun ? '' : ' soluk'), onclick: () => { sfx('tik'); location.hash = c.yol; } },
        el('div', { class: 'gorsel' }, c.img ? el('img', { src: imgSrc(c.img), alt: '' }) : el('div', { class: 'emoji' }, c.emoji)),
        uygun && c.k.length < 4 ? el('div', { class: 'rozet' }, '★ Önerilen') : null,
        el('div', { class: 'metin' }, el('b', {}, c.ad), el('span', {}, c.ac))));
    });
    h.append(el('section', { class: 'bolum' }, el('h2', {}, b.baslik, el('small', {}, b.alt)), grid));
  });
  h.append(el('div', { style: { textAlign: 'center', marginTop: '10px' } },
    el('button', { class: 'btn kucuk', onclick: () => replayIntro() }, '✨ Açılış gösterisini tekrar izle')));
  wrap.append(h); root.append(wrap);
}

function galeri(root) {
  const wrap = el('div', { class: 'ekran' });
  wrap.append(cubuk('Ürün Galerisi'));
  const g = el('div', { class: 'galeri' });
  PRODUCTS.forEach(u => {
    const kat = CATS[u.kat];
    g.append(el('button', { class: 'urun', onclick: () => { sfx('pop'); urunKarti(u.id); } },
      el('div', { class: 'gorsel' }, u.img ? el('img', { src: imgSrc(u.id), alt: u.ad, loading: 'lazy' }) : el('div', { style: { fontSize: '90px' } }, '✈️')),
      el('div', { class: 'metin' }, el('span', { class: 'etiket', style: { background: kat.renk } }, kat.ad), el('b', {}, u.ad), el('span', { style: { fontSize: '17px', color: '#3d5a70' } }, u.tur))));
  });
  wrap.append(g); root.append(wrap);
}

// ---------- Yönlendirici ----------
let cleanup = null;
async function route() {
  const v = $('#gorunum'); sfx('woosh'); document.querySelectorAll('.perde').forEach(x => x.remove());
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  v.innerHTML = '';
  const hsh = location.hash || '#/';
  const parts = hsh.slice(2).split('/');
  document.body.classList.toggle('sim', parts[0] === 'gorev' || (parts[0] === '3b' && !!parts[1]));
  try {
    if (!parts[0]) hub(v);
    else if (parts[0] === 'galeri') galeri(v);
    else if (parts[0] === '3b') { const m = await import('./viewer3d.js'); cleanup = m.mount(v, parts[1]); }
    else if (parts[0] === 'gorev') {
      const map = { uzay: './sims/uzay.js', deniz: './sims/deniz.js', atak: './sims/atak.js', test: './sims/test.js' };
      const m = await import(map[parts[1]]); cleanup = m.mount(v);
    }
    else if (parts[0] === 'etk') { const m = await import('./activities.js'); cleanup = m.mount(v, parts[1]); }
    else if (parts[0] === 'indir') { const m = await import('./indir.js'); cleanup = m.mount(v); }
    else hub(v);
  } catch (e) {
    console.error(e);
    v.append(el('div', { class: 'alan' }, el('p', { class: 'yonerge' }, 'Bu bölüm yüklenemedi. Lütfen sayfayı yenileyin.')));
  }
}

function kademeCiz() {
  const box = $('#kademeler'); box.innerHTML = '';
  LEVELS.forEach(L => box.append(el('button', {
    class: 'kademe' + (state.kademe === L.id ? ' secili' : ''),
    onclick: () => { sfx('tik'); setKademe(L.id); kademeCiz(); route(); }
  }, L.ikon, ' ', L.kisa)));
}

// ---------- Açılış ----------
let intro = null;
function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }

async function start() {
  kademeCiz();
  const ids = PRODUCTS.filter(p => p.img).map(p => p.id);
  const [logo, ...list] = await Promise.all([loadImg('assets/img/logo.png'), ...ids.map(id => loadImg(imgSrc(id)))]);
  ids.forEach((id, i) => state.imgs[id] = list[i]);
  const params = new URLSearchParams(location.search);
  if (params.has('acilissiz') || (location.hash && location.hash.length > 2)) { gotoApp(true); return; }
  intro = runIntro($('#introCanvas'), state.imgs, logo, {
    onReady: () => { sfx('parilti'); $('#introTitle').classList.add('on'); setTimeout(() => $('#btnBasla').classList.add('on'), 600); }
  });
}

function gotoApp(instant) {
  const i = $('#intro'); $('#app').classList.remove('gizli');
  if (instant) { i.style.display = 'none'; intro && intro.stop(); route(); return; }
  i.style.transition = 'opacity .7s'; i.style.opacity = '0';
  setTimeout(() => { i.style.display = 'none'; intro && intro.stop(); intro = null; }, 720);
  route();
}

function replayIntro() {
  const i = $('#intro'); i.style.display = ''; i.style.opacity = '1'; i.style.transition = '';
  $('#introTitle').classList.remove('on'); $('#btnBasla').classList.remove('on');
  loadImg('assets/img/logo.png').then(logo => {
    intro = runIntro($('#introCanvas'), state.imgs, logo, {
      onReady: () => { sfx('parilti'); $('#introTitle').classList.add('on'); setTimeout(() => $('#btnBasla').classList.add('on'), 600); }
    });
  });
}

function tamEkran() {
  const d = document.documentElement;
  if (!document.fullscreenElement) (d.requestFullscreen || d.webkitRequestFullscreen || (() => { })).call(d);
  else (document.exitFullscreen || document.webkitExitFullscreen).call(document);
}

function sesIkon() { $('#btnSes').textContent = soundOn() ? '🔊' : '🔇'; $('#btnSesIntro').textContent = soundOn() ? '🔊 Ses' : '🔇 Ses'; }

window.addEventListener('pointerdown', unlockAudio, { capture: true });
$('#btnBasla').addEventListener('click', () => { sfx('dogru'); if (!document.fullscreenElement) tamEkran(); history.replaceState(null, '', '#/'); gotoApp(); });
$('#btnGec').addEventListener('click', () => { history.replaceState(null, '', '#/'); gotoApp(); });
$('#btnSesIntro').addEventListener('click', () => { setSound(!soundOn()); sesIkon(); });
$('#btnSes').addEventListener('click', () => { setSound(!soundOn()); sesIkon(); });
$('#btnTam').addEventListener('click', tamEkran);
window.addEventListener('hashchange', () => { if ($('#app').classList.contains('gizli')) return; route(); });
document.addEventListener('contextmenu', e => e.preventDefault());
sesIkon();
start();
