// İndirilebilir dosyalar
import { el, cubuk, state } from './ui.js';

const DOSYALAR = [
  { k: ['oo', 'ilk'], ad: 'Boyama Sayfaları', ac: 'Okul öncesi ve ilkokul için 12 ürünlük boyama kitapçığı (13 sayfa).', dosya: 'assets/indir/Boyama_Sayfalari.pdf', emoji: '🖍️', renk: '#FFB703' },
  { k: ['orta'], ad: 'Araştırma Görevleri — Ortaokul', ac: 'Ürün kimlik kartı, Yerli Malı Haftası tarihi, tasarım süreci, uydular, harita ve afiş görevleri.', dosya: 'assets/indir/Arastirma_Gorevleri_Ortaokul.pdf', emoji: '🔎', renk: '#3A86FF' },
  { k: ['lise'], ad: 'Araştırma Görevleri — Lise', ac: 'Yerlilik oranı, yörünge hesabı, bağıl rüzgâr, elektrikli araç enerjisi, meslekler ve kaynak değerlendirme.', dosya: 'assets/indir/Arastirma_Gorevleri_Lise.pdf', emoji: '🧮', renk: '#E63946' }
];

export function mount(root) {
  const wrap = el('div', { class: 'ekran' }); wrap.append(cubuk('İndirilebilir Dosyalar'));
  const g = el('div', { class: 'kartlar', style: { padding: '24px 28px', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' } });
  DOSYALAR.forEach(d => {
    const uygun = d.k.includes(state.kademe);
    g.append(el('div', { class: 'kart' + (uygun ? ' oneri' : '') },
      el('div', { class: 'gorsel', style: { background: `linear-gradient(160deg, ${d.renk}, #04365c)` } }, el('div', { class: 'emoji' }, d.emoji)),
      el('div', { class: 'metin' }, el('b', {}, d.ad), el('span', {}, d.ac),
        el('div', { style: { display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' } },
          el('a', { class: 'btn turk kucuk', href: d.dosya, download: '', style: { textDecoration: 'none' } }, '⬇ İndir (PDF)'),
          el('a', { class: 'btn kucuk', href: d.dosya, target: '_blank', rel: 'noopener', style: { textDecoration: 'none' } }, '👁 Aç')))));
  });
  wrap.append(g);
  wrap.append(el('p', { style: { color: '#fff', fontSize: '20px', padding: '0 28px', fontWeight: 600 } }, 'Dosyalar A4 boyutunda, yazdırmaya uygundur. Boyama sayfaları siyah-beyaz yazdırılabilir.'));
  root.append(wrap);
  return () => { };
}
