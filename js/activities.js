// 2B etkinlikler: gölge, hafıza, yapboz, yolculuk, zaman tüneli, harita, bilgi yarışması
import { PRODUCTS, P, YOLCULUK, SORULAR, HARITA, CATS } from './data.js';
import { el, cubuk, imgSrc, state, toast, konfeti, shuffle, draggable, urunKarti } from './ui.js';
import { sfx, say } from './sound.js';

const IMG = PRODUCTS.filter(p => p.img).map(p => p.id);
const dar = () => innerWidth < 760;
const TARIH = { atak: '2009-09-28', tb2: '2014-01-01', akinci: '2019-12-06', togg: '2022-10-29', kizilelma: '2022-12-14', anadolu: '2023-04-10', imece: '2023-04-15', hurjet: '2023-04-25', tren: '2023-05-27', anka3: '2023-12-28', kaan: '2024-02-21', turksat6a: '2024-07-09', altay: '2025-10-28' };
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const trTarih = id => { const [y, m, d] = TARIH[id].split('-').map(Number); return id === 'tb2' ? '2014' : `${d} ${AY[m - 1]} ${y}`; };

export function mount(root, kind) {
  const map = { golge, hafiza, yapboz, yolculuk, zaman, harita, yarisma };
  const f = map[kind] || golge;
  const wrap = el('div', { class: 'ekran' }); root.append(wrap);
  return f(wrap) || (() => { });
}

function basla(wrap, baslik, extra) { wrap.innerHTML = ''; wrap.append(cubuk(baslik, extra)); const a = el('div', { class: 'alan' }); wrap.append(a); return a; }
function bitti(alan, metin, tekrar) {
  sfx('bitti'); konfeti();
  alan.append(el('div', { style: { textAlign: 'center', marginTop: '20px' } },
    el('div', { style: { fontSize: dar() ? '28px' : '48px', fontWeight: 800, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,.3)' } }, metin),
    el('div', { style: { display: 'flex', gap: '14px', justifyContent: 'center', marginTop: '14px' } },
      el('button', { class: 'btn kirmizi', onclick: tekrar }, '↺ Yeniden Oyna'), el('button', { class: 'btn turk', onclick: () => location.hash = '#/' }, '⌂ Ana Menü'))));
}
const pimg = (id, style = {}) => el('img', { src: imgSrc(id), alt: P[id].ad, draggable: 'false', style: { maxWidth: '100%', maxHeight: '100%', ...style } });

// ---------- 1. Gölge Eşleştirme ----------
function golge(wrap) {
  let tur = 0; const TUR = 3;
  function yeni() {
    const alan = basla(wrap, 'Gölge Eşleştirme', [el('span', { class: 'skor' }, `Tur ${tur + 1} / ${TUR}`)]);
    const n = state.kademe === 'oo' ? 3 : 4;
    const ids = shuffle(IMG).slice(0, n);
    alan.append(el('div', { class: 'yonerge' }, 'Her ürünü kendi gölgesinin üzerine sürükle!'));
    const ust = el('div', { style: { display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' } });
    const alt = el('div', { style: { display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '28px' } });
    let kalan = n;
    shuffle(ids).forEach(id => alt.append(el('div', { 'data-id': id, class: 'golge', style: { width: dar() ? '150px' : '260px', height: dar() ? '110px' : '190px', borderRadius: '22px', background: 'rgba(255,255,255,.85)', border: '4px dashed #0a9cc6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px' } }, pimg(id, { filter: 'brightness(0) opacity(.75)' }))));
    ids.forEach(id => {
      const k = el('div', { style: { width: dar() ? '140px' : '230px', height: dar() ? '100px' : '170px', borderRadius: '22px', background: '#fff', boxShadow: '0 10px 24px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', cursor: 'grab', zIndex: 2, position: 'relative' } }, pimg(id));
      draggable(k, {
        onStart: () => { say(P[id].ad); },
        onEnd: (e) => {
          k.style.visibility = 'hidden'; const t = document.elementFromPoint(e.clientX, e.clientY); k.style.visibility = '';
          const hedef = t && t.closest('.golge');
          if (hedef && hedef.dataset.id === id) {
            sfx('dogru'); hedef.innerHTML = ''; hedef.append(pimg(id)); hedef.style.border = '4px solid #22c55e'; k.remove(); kalan--;
            toast('Aferin! ' + P[id].ad + ' ✅'); if (kalan === 0) setTimeout(() => { tur++; if (tur < TUR) yeni(); else bitti(alan, 'Harika! Tüm gölgeleri buldun! 🌟', () => { tur = 0; yeni(); }); }, 900);
            return true;
          }
          if (hedef) { sfx('yanlis'); toast('Tekrar dene!'); }
          return false;
        }
      });
      ust.append(k);
    });
    alan.append(ust, alt);
  }
  yeni();
}

// ---------- 2. Hafıza Kartları ----------
function hafiza(wrap) {
  function yeni() {
    const k = state.kademe; const cift = k === 'oo' ? 4 : k === 'ilk' ? 6 : 8; const metinli = k === 'orta' || k === 'lise';
    let hamle = 0, bulunan = 0;
    const sk = el('span', { class: 'skor' }, 'Hamle: 0');
    const alan = basla(wrap, 'Hafıza Kartları', [sk]);
    alan.append(el('div', { class: 'yonerge' }, metinli ? 'Ürünün görselini adıyla eşleştir!' : 'Aynı iki kartı bul!'));
    const ids = shuffle(IMG).slice(0, cift);
    const kartlar = shuffle(ids.flatMap(id => [{ id, tip: 'g' }, { id, tip: metinli ? 'm' : 'g' }]));
    const cols = cift <= 4 ? 4 : cift <= 6 ? 4 : 4;
    const grid = el('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${dar() ? 4 : (cift === 6 ? 6 : cols * (cift === 8 ? 2 : 1))}, 1fr)`, gap: '14px', maxWidth: cift === 4 ? '900px' : '1500px', margin: '0 auto' } });
    let acik = [], kilit = false;
    kartlar.forEach(c => {
      const on = el('div', { style: { position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: '18px', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px', transform: 'rotateY(180deg)' } }, c.tip === 'g' ? pimg(c.id) : el('b', { style: { fontSize: '26px', textAlign: 'center', color: '#062a45' } }, P[c.id].ad));
      const arka = el('div', { style: { position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: '18px', background: 'linear-gradient(160deg,#22b8d8,#04365c)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #fff' } }, el('span', { style: { fontSize: '56px', color: '#fff' } }, '☾★'));
      const ic = el('div', { style: { position: 'relative', width: '100%', height: '100%', transition: 'transform .45s', transformStyle: 'preserve-3d' } }, arka, on);
      const kart = el('button', { style: { height: dar() ? '105px' : (cift === 4 ? '200px' : '160px'), border: 0, background: 'transparent', perspective: '800px', padding: 0 } }, ic);
      c.ic = ic; c.kart = kart;
      kart.addEventListener('click', () => {
        if (kilit || c.acik || c.bulundu) return; sfx('flip'); c.acik = true; ic.style.transform = 'rotateY(180deg)'; acik.push(c);
        if (acik.length === 2) {
          hamle++; sk.textContent = 'Hamle: ' + hamle; kilit = true;
          const [a, b] = acik;
          if (a.id === b.id) { setTimeout(() => { sfx('dogru'); a.bulundu = b.bulundu = true; a.kart.style.opacity = b.kart.style.opacity = .55; say(P[a.id].ad); acik = []; kilit = false; bulunan++; if (bulunan === cift) bitti(alan, `Tebrikler! ${hamle} hamlede bitirdin! 🧠`, yeni); }, 500); }
          else setTimeout(() => { sfx('flip'); a.acik = b.acik = false; a.ic.style.transform = b.ic.style.transform = ''; acik = []; kilit = false; }, 1000);
        }
      });
      grid.append(kart);
    });
    alan.append(grid);
  }
  yeni();
}

// ---------- 3. Yapboz ----------
function yapboz(wrap, secili) {
  const alan = basla(wrap, 'Yapboz');
  if (!secili) {
    alan.append(el('div', { class: 'yonerge' }, 'Bir ürün seç, yapbozunu tamamla!'));
    const g = el('div', { class: 'kartlar' });
    IMG.forEach(id => g.append(el('button', { class: 'kart', onclick: () => { sfx('tik'); yapboz(wrap, id); } }, el('div', { class: 'gorsel' }, pimg(id)), el('div', { class: 'metin' }, el('b', {}, P[id].ad)))));
    alan.append(g); return;
  }
  const k = state.kademe; const [C, R] = k === 'oo' ? [3, 2] : k === 'ilk' ? [3, 3] : [4, 3];
  const W = dar() ? innerWidth - 48 : Math.min(900, innerWidth * 0.5), H = W * 0.62;
  // ürün görselini arka planla birleştir
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 744; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 744); gr.addColorStop(0, '#0a86b8'); gr.addColorStop(1, '#bff0f8'); g.fillStyle = gr; g.fillRect(0, 0, 1200, 744);
  g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(Math.random() * 1200, Math.random() * 400, 30 + Math.random() * 60, 0, 7); g.fill(); }
  const im = new Image(); im.src = imgSrc(secili);
  im.onload = () => {
    const s = Math.min(1100 / im.width, 640 / im.height); g.drawImage(im, 600 - im.width * s / 2, 372 - im.height * s / 2, im.width * s, im.height * s);
    g.fillStyle = '#e30a17'; g.font = 'bold 54px "Baloo 2", sans-serif'; g.fillText(P[secili].ad, 30, 70);
    const url = cv.toDataURL('image/jpeg', .9);
    const pw = W / C, ph = H / R;
    const kutu = el('div', { style: { display: 'flex', gap: '30px', justifyContent: 'center', alignItems: 'flex-start', flexWrap: 'wrap' } });
    const tahta = el('div', { style: { position: 'relative', width: W + 'px', height: H + 'px', background: 'rgba(255,255,255,.25)', borderRadius: '12px', border: '4px solid #fff', display: 'grid', gridTemplateColumns: `repeat(${C},1fr)` } });
    const ipucu = el('img', { src: url, style: { position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: k === 'oo' ? .35 : .18, borderRadius: '8px' } }); tahta.append(ipucu);
    const yuvalar = [];
    for (let i = 0; i < C * R; i++) { const y = el('div', { 'data-i': i, class: 'yuva', style: { border: '1px dashed rgba(255,255,255,.7)', position: 'relative' } }); tahta.append(y); yuvalar.push(y); }
    const tepsi = el('div', { style: { width: (dar() ? innerWidth - 48 : Math.min(560, innerWidth * 0.4)) + 'px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignContent: 'flex-start' } });
    let kalan = C * R;
    shuffle([...Array(C * R).keys()]).forEach(i => {
      const x = i % C, y = Math.floor(i / C);
      const p = el('div', { style: { width: pw * 0.8 + 'px', height: ph * 0.8 + 'px', backgroundImage: `url(${url})`, backgroundSize: `${W * 0.8}px ${H * 0.8}px`, backgroundPosition: `-${x * pw * 0.8}px -${y * ph * 0.8}px`, borderRadius: '8px', boxShadow: '0 6px 14px rgba(0,0,0,.3)', border: '2px solid #fff', cursor: 'grab', zIndex: 3, position: 'relative' } });
      draggable(p, {
        onEnd: e => {
          p.style.visibility = 'hidden'; const t = document.elementFromPoint(e.clientX, e.clientY); p.style.visibility = '';
          const yv = t && t.closest('.yuva');
          if (yv && +yv.dataset.i === i) { sfx('pop'); yv.style.backgroundImage = `url(${url})`; yv.style.backgroundSize = `${W}px ${H}px`; yv.style.backgroundPosition = `-${x * pw}px -${y * ph}px`; yv.style.border = 'none'; p.remove(); kalan--; if (kalan === 0) { ipucu.style.opacity = 1; bitti(alan, `${P[secili].ad} tamamlandı! 🧩`, () => yapboz(wrap)); } return true; }
          if (yv) sfx('yanlis'); return false;
        }
      });
      tepsi.append(p);
    });
    kutu.append(tahta, tepsi); alan.append(el('div', { class: 'yonerge' }, 'Parçaları doğru yerlere sürükle!'), kutu);
  };
}

// ---------- 4. Bir Ürünün Yolculuğu ----------
function yolculuk(wrap) {
  const alan = basla(wrap, 'Bir Ürünün Yolculuğu');
  alan.append(el('div', { class: 'yonerge' }, 'Bir ürün fikirden kullanıma nasıl ulaşır? Adımlara sırayla dokun!'));
  const slots = el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '10px', margin: '10px 0 26px' } });
  const sl = YOLCULUK.map((s, i) => { const d = el('div', { style: { minHeight: dar() ? '96px' : '150px', borderRadius: '18px', border: '3px dashed rgba(255,255,255,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#fff', fontSize: '40px', fontWeight: 800 } }, String(i + 1)); slots.append(d); return d; });
  const havuz = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center' } });
  let sira = 0, hata = 0;
  shuffle(YOLCULUK).forEach(s => {
    const b = el('button', { class: 'btn', style: { flexDirection: 'column', padding: '14px 18px', minWidth: dar() ? '140px' : '200px', minHeight: dar() ? '110px' : '130px' } }, el('span', { style: { fontSize: '44px' } }, s.ikon), el('span', {}, s.ad), el('small', { style: { fontSize: '16px', fontWeight: 600, color: '#3d5a70' } }, s.ac));
    b.onclick = () => {
      if (YOLCULUK[sira].id === s.id) { sfx('dogru'); const d = sl[sira]; d.innerHTML = ''; d.style.background = '#fff'; d.style.border = '3px solid #22c55e'; d.style.color = '#062a45'; d.append(el('span', { style: { fontSize: '40px' } }, s.ikon), el('span', { style: { fontSize: '22px' } }, s.ad)); b.remove(); sira++; if (sira === YOLCULUK.length) bitti(alan, hata === 0 ? 'Kusursuz! Bir mühendis gibi düşündün! 🏭' : `Tamamlandı! (${hata} hata)`, () => yolculuk(wrap)); }
      else { hata++; sfx('yanlis'); b.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 300 }); toast('Bu adım daha sonra gelir.'); }
    };
    havuz.append(b);
  });
  alan.append(slots, havuz);
}

// ---------- 5. Zaman Tüneli ----------
function zaman(wrap) {
  const n = state.kademe === 'lise' ? 10 : 8;
  const ids = shuffle(Object.keys(TARIH)).slice(0, n).sort((a, b) => TARIH[a] < TARIH[b] ? -1 : 1);
  const alan = basla(wrap, 'Zaman Tüneli');
  alan.append(el('div', { class: 'yonerge' }, 'Ürünleri ilk uçuş, hizmete giriş ya da üretim tarihlerine göre sırala: En eskiden başla!'));
  const hat = el('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${n},minmax(104px,1fr))`, gap: '8px', position: 'relative', margin: '10px 0 24px', overflowX: 'auto', paddingBottom: '6px' } });
  hat.append(el('div', { style: { position: 'absolute', left: 0, right: 0, top: '50%', height: '6px', background: '#fff', borderRadius: '3px', zIndex: 0 } }));
  const sl = ids.map(() => { const d = el('div', { style: { minHeight: '170px', borderRadius: '16px', background: 'rgba(4,40,70,.4)', border: '3px dashed rgba(255,255,255,.6)', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6px', textAlign: 'center' } }); hat.append(d); return d; });
  const havuz = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' } });
  let sira = 0, hata = 0;
  shuffle(ids).forEach(id => {
    const b = el('button', { class: 'urun', style: { width: dar() ? '150px' : '200px' } }, el('div', { class: 'gorsel', style: { height: '110px' } }, P[id].img ? pimg(id) : el('span', { style: { fontSize: '60px' } }, '✈️')), el('div', { class: 'metin', style: { padding: '8px 10px' } }, el('b', { style: { fontSize: '20px' } }, P[id].ad)));
    b.onclick = () => {
      if (ids[sira] === id) {
        sfx('dogru'); const d = sl[sira]; d.innerHTML = ''; d.style.background = '#fff'; d.style.border = '3px solid #22c55e';
        d.append(el('div', { style: { height: '70px', display: 'flex', alignItems: 'center' } }, P[id].img ? pimg(id) : '✈️'), el('b', { style: { fontSize: '17px' } }, P[id].ad), el('span', { style: { fontSize: '15px', color: '#e30a17', fontWeight: 800 } }, trTarih(id)));
        toast(P[id].olay, 2600); b.remove(); sira++; if (sira === n) bitti(alan, hata === 0 ? 'Tarih uzmanı! ⏳ Hiç hata yapmadın.' : `Zaman tüneli tamam! (${hata} hata)`, () => zaman(wrap));
      } else { hata++; sfx('yanlis'); toast('Bu ürünün tarihi daha sonra.'); }
    };
    havuz.append(b);
  });
  alan.append(hat, havuz);
}

// ---------- 6. Teknoloji Haritası ----------
function harita(wrap) {
  const alan = basla(wrap, 'Teknoloji Haritası');
  alan.append(el('div', { class: 'yonerge' }, 'Ürünü, üretildiği ilin üzerine sürükle!'));
  const kutu = el('div', { style: { display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: dar() ? 'wrap' : 'nowrap' } }); alan.append(kutu);
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 120 1060 490'); svg.style.cssText = 'flex:1; width:100%; max-height:68vh; filter: drop-shadow(0 10px 20px rgba(0,0,0,.25));';
  const vurgulu = Object.fromEntries(HARITA.map(h => [h.il, h]));
  const etiket = document.createElementNS(svgNS, 'g');
  fetch('assets/turkiye.json').then(r => r.json()).then(list => {
    list.forEach(c => {
      const p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', c.d); p.dataset.il = c.id;
      p.setAttribute('fill', vurgulu[c.id] ? '#ffe08a' : '#e9f7fb'); p.setAttribute('stroke', '#0a86b8'); p.setAttribute('stroke-width', '1'); p.classList.add('il'); svg.append(p);
      if (vurgulu[c.id]) {
        const bb = p.getBBox ? null : null; // etiket sonra
      }
    });
    svg.append(etiket);
    requestAnimationFrame(() => HARITA.forEach(h => { const p = svg.querySelector(`[data-il="${h.il}"]`); const b = p.getBBox(); const t = document.createElementNS(svgNS, 'text'); t.setAttribute('x', b.x + b.width / 2); t.setAttribute('y', b.y + b.height / 2 + 8); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '26'); t.setAttribute('font-weight', '800'); t.setAttribute('fill', '#062a45'); t.setAttribute('pointer-events', 'none'); t.textContent = h.baslik; etiket.append(t); }));
  });
  const tepsi = el('div', { style: { width: dar() ? '100%' : '380px', display: 'grid', gridTemplateColumns: dar() ? 'repeat(3,1fr)' : '1fr 1fr', gap: '10px' } });
  const ids = shuffle(HARITA.flatMap(h => h.urunler)).slice(0, state.kademe === 'ilk' ? 8 : 13);
  let kalan = ids.length;
  const ilOf = id => HARITA.find(h => h.urunler.includes(id)).il;
  ids.forEach(id => {
    const k = el('div', { style: { background: '#fff', borderRadius: '14px', padding: '6px', boxShadow: '0 6px 14px rgba(0,0,0,.25)', textAlign: 'center', cursor: 'grab', position: 'relative', zIndex: 3 } }, el('div', { style: { height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, P[id].img ? pimg(id) : el('span', { style: { fontSize: '40px' } }, '✈️')), el('b', { style: { fontSize: '16px' } }, P[id].ad));
    draggable(k, {
      onEnd: e => {
        k.style.visibility = 'hidden'; const t = document.elementFromPoint(e.clientX, e.clientY); k.style.visibility = '';
        const il = t && t.dataset && t.dataset.il;
        if (il && il === ilOf(id)) { sfx('dogru'); const h = vurgulu[il]; toast(`${P[id].ad} → ${h.baslik}<br><span style="font-size:22px">${P[id].uretici} · ${P[id].yer}</span>`, 2600); t.setAttribute('fill', '#7ee0c9'); setTimeout(() => t.setAttribute('fill', '#ffe08a'), 600); k.remove(); kalan--; if (kalan === 0) bitti(alan, 'Harita tamam! Türkiye\'nin dört bir yanında üretim var! 🗺️', () => harita(wrap)); return true; }
        if (il) { sfx('yanlis'); toast('Bu ürün başka bir ilde üretiliyor.'); }
        return false;
      }
    });
    tepsi.append(k);
  });
  kutu.append(svg, tepsi);
}

// ---------- 7. Bilgi Yarışması ----------
function yarisma(wrap) {
  const k = state.kademe; const sorular = shuffle(SORULAR[k]).slice(0, 10);
  const takim = [{ ad: 'Kırmızı Takım', renk: '#e30a17', puan: 0 }, { ad: 'Mavi Takım', renk: '#0a86b8', puan: 0 }];
  let sira = 0, qi = 0, carpan = 1, dondu = false, sonDilim = 0;
  const DILIM = [10, 20, 10, 30, 20, 50, 10, 40];
  const alan = basla(wrap, 'Bilgi Yarışması');
  const skor = el('div', { style: { display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '14px' } });
  const sahne = el('div', { style: { display: 'flex', gap: '30px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' } });
  alan.append(skor, sahne);
  function skorCiz() { skor.innerHTML = ''; takim.forEach((t, i) => skor.append(el('div', { style: { background: t.renk, color: '#fff', padding: dar() ? '6px 14px' : '10px 28px', borderRadius: '20px', fontSize: dar() ? '18px' : '30px', fontWeight: 800, outline: i === sira ? '6px solid #ffc23a' : 'none', boxShadow: '0 8px 20px rgba(0,0,0,.25)' } }, `${t.ad}: ${t.puan}`))); }
  // çark
  const cv = el('canvas', { width: 520, height: 520, style: { width: dar() ? '220px' : '340px', height: dar() ? '220px' : '340px' } }); const g = cv.getContext('2d'); let aci = 0;
  function cark() {
    g.clearRect(0, 0, 520, 520); g.save(); g.translate(260, 260); g.rotate(aci);
    DILIM.forEach((d, i) => { const a0 = i / DILIM.length * Math.PI * 2, a1 = (i + 1) / DILIM.length * Math.PI * 2; g.fillStyle = i % 2 ? '#e30a17' : '#ffffff'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 240, a0, a1); g.fill(); g.save(); g.rotate((a0 + a1) / 2); g.fillStyle = i % 2 ? '#fff' : '#e30a17'; g.font = 'bold 40px "Baloo 2", sans-serif'; g.textAlign = 'right'; g.fillText(d, 220, 14); g.restore(); });
    g.lineWidth = 8; g.strokeStyle = '#0a86b8'; g.beginPath(); g.arc(0, 0, 242, 0, 7); g.stroke(); g.fillStyle = '#04365c'; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('☾★', 0, 12); g.restore();
    g.fillStyle = '#ffc23a'; g.beginPath(); g.moveTo(500, 260); g.lineTo(450, 236); g.lineTo(450, 284); g.fill();
  }
  cark();
  const soruKutu = el('div', { style: { flex: 1, minWidth: dar() ? '0' : '520px', maxWidth: '980px', width: dar() ? '100%' : 'auto' } });
  const cevir = el('button', { class: 'btn kirmizi', style: { fontSize: '30px' } }, '🎡 Çarkı Çevir');
  sahne.append(el('div', { style: { textAlign: 'center' } }, cv, el('div', {}, cevir)), soruKutu);
  function soruGoster() {
    const s = sorular[qi]; soruKutu.innerHTML = '';
    soruKutu.append(el('div', { style: { background: '#fff', borderRadius: '24px', padding: '22px 26px', boxShadow: '0 14px 30px rgba(0,0,0,.25)' } },
      el('div', { style: { fontSize: '20px', color: takim[sira].renk, fontWeight: 800 } }, `${takim[sira].ad} · Soru ${qi + 1}/${sorular.length} · ${carpan} puan`),
      el('div', { style: { fontSize: dar() ? '22px' : '34px', fontWeight: 800, margin: '6px 0 14px', lineHeight: 1.2 } }, s.s),
      el('div', { style: { display: 'grid', gridTemplateColumns: s.gorsel ? 'repeat(3,1fr)' : '1fr', gap: '12px' } }, s.g.map((c, i) => {
        const b = el('button', { class: 'btn', style: { justifyContent: s.gorsel ? 'center' : 'flex-start', minHeight: s.gorsel ? (dar() ? '100px' : '170px') : '60px', background: '#e6f8fc', fontSize: dar() ? '18px' : '26px', textAlign: 'left' } }, s.gorsel ? pimg(c, { maxHeight: '140px' }) : `${'ABC'[i]}) ${c}`);
        b.onclick = () => cevap(i, b); return b;
      }))));
    sfx('parilti'); if (k === 'oo') say(s.s);
  }
  function cevap(i, b) {
    const s = sorular[qi]; const btns = soruKutu.querySelectorAll('.btn'); btns.forEach(x => x.disabled = true);
    if (i === s.d) { sfx('dogru'); b.style.background = '#bbf7d0'; takim[sira].puan += carpan; toast(`Doğru! +${carpan} 🎉`); }
    else { sfx('yanlis'); b.style.background = '#fecaca'; btns[s.d].style.background = '#bbf7d0'; toast('Doğru cevap işaretlendi.'); }
    setTimeout(() => { qi++; sira = 1 - sira; dondu = false; skorCiz(); cevir.disabled = false; if (qi >= sorular.length) { const kz = takim[0].puan === takim[1].puan ? 'Berabere! İki takım da harika! 🤝' : (takim[0].puan > takim[1].puan ? takim[0].ad : takim[1].ad) + ' kazandı! 🏆'; soruKutu.innerHTML = ''; bitti(soruKutu, kz, () => yarisma(wrap)); } else soruKutu.innerHTML = '<div class="yonerge">Sıradaki takım çarkı çevirsin! 🎡</div>'; }, 1800);
  }
  cevir.onclick = () => {
    if (dondu || qi >= sorular.length) return; dondu = true; cevir.disabled = true; sfx('tik');
    const hedef = aci + Math.PI * 2 * (4 + Math.random() * 2); const bas = aci, t0 = performance.now(), sure = 2600;
    (function an(now) { const u = Math.min(1, (now - t0) / sure); const e = 1 - Math.pow(1 - u, 3); aci = bas + (hedef - bas) * e; const dl = Math.floor(aci / (Math.PI * 2 / DILIM.length)); if (dl !== sonDilim) { sonDilim = dl; sfx('cark'); } cark(); if (u < 1) requestAnimationFrame(an); else { const n = DILIM.length; const a = ((-aci % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); carpan = DILIM[Math.floor(a / (Math.PI * 2) * n) % n]; sfx('pop'); soruGoster(); } })(t0);
  };
  skorCiz(); soruKutu.append(el('div', { class: 'yonerge' }, `${takim[0].ad} başlıyor! Çarkı çevir 🎡`));
}
