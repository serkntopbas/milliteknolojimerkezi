# Milli Teknoloji Keşif Merkezi

**Yerli Malı Haftası** için hazırlanmış, akıllı tahta uyumlu, çevrimiçi eğitim uygulaması.
Bursa İl Milli Eğitim Müdürlüğü · Yenilik ve Eğitim Teknolojileri Hizmetleri Şubesi (YEĞİTEK)

Okul öncesinden liseye kadar tüm kademeler için Türkiye'nin Milli Teknoloji Hamlesi ürünlerini tanıtır.

## İçerik

| Bölüm | Açıklama |
|---|---|
| Açılış gösterisi | Logo animasyonu → yerli ve milli ürünler → Türk Yıldızları gösteri uçuşu → ay yıldız |
| Ürün Galerisi | 13 ürün için kademeye göre bilgi kartları ve sesli okuma |
| 3B İnceleme | 13 ürünün 3B modeli; döndürme, yakınlaştırma, numaralı bilgi noktaları |
| Uzay Görevi | TÜRKSAT 6A yörünge transferi ve 42° Doğu'ya yerleşme, İMECE ile Türkiye üzerinde fotoğraf görevi |
| Mavi Vatan Görevi | TCG Anadolu ile seyir, gemiyi rüzgâra çevirme, güverteden İHA kalkışı |
| Bursa Semalarında ATAK | Ulu Cami, Koza Han, Yeşil Türbe, Saat Kulesi, Uludağ ve TOGG Gemlik Kampüsü üzerinde keşif uçuşu |
| KAAN ve KIZILELMA Uçuş Testi | Kol uçuşu testi |
| Etkinlikler | Gölge eşleştirme, hafıza kartları, yapboz, bir ürünün yolculuğu, zaman tüneli, teknoloji haritası, iki takımlı bilgi yarışması |
| İndir | Boyama sayfaları (okul öncesi ve ilkokul), araştırma görevleri (ortaokul, lise) — PDF |

Oyunlarda atış, saldırı veya silah unsuru yoktur.

## Yayınlama (GitHub Pages)

1. Bu klasörün içeriğini bir GitHub deposunun köküne yükleyin.
2. **Settings → Pages → Branch: main / (root)** seçin.
3. Birkaç dakika içinde uygulama `https://<kullanıcı>.github.io/<depo>/` adresinde yayına girer.

Uygulama tamamen statiktir; sunucu tarafı kod gerektirmez. Herhangi bir web sunucusunun alt klasörüne kopyalanarak da çalışır.

## Kurum sitesine entegrasyon

- Klasörü sitenin bir alt dizinine kopyalayın (ör. `/yerli-mali/`).
- Bir sayfaya gömmek için:
  ```html
  <iframe src="/yerli-mali/index.html" style="width:100%;aspect-ratio:16/9;border:0" allow="fullscreen; autoplay" allowfullscreen></iframe>
  ```
- Açılış gösterisini atlamak için adrese `?acilissiz=1` ekleyin.
- Doğrudan bir bölüme bağlantı verilebilir: `index.html#/gorev/uzay`, `#/gorev/deniz`, `#/gorev/atak`, `#/gorev/test`, `#/3b/togg`, `#/etk/yarisma`, `#/indir`.

## Akıllı tahta notları

- Tüm kontroller dokunmatik içindir (büyük düğmeler, sanal joystick, sürgüler); fare ve klavye de desteklenir.
- Sağ üstteki ⛶ düğmesi tam ekrana geçirir. Kademe seçimi (Okul Öncesi, İlkokul, Ortaokul, Lise) etkinliklerin zorluğunu ve metin miktarını değiştirir.
- 3B bölümler için WebGL destekli güncel bir tarayıcı (Chrome, Edge) önerilir.

## Klasör yapısı

```
index.html          giriş sayfası
css/style.css       arayüz
js/                 uygulama kodu (app, intro, ui, data, models, viewer3d, activities, indir, sims/)
lib/                three.js (yerel kopya, çevrimdışı önbellek için)
assets/img/         ürün görselleri ve logo
assets/tex/         Dünya dokuları
assets/turkiye.json il sınırları
assets/indir/       PDF dosyaları
```

## Kaynaklar ve lisanslar

- 3B motor: [three.js](https://threejs.org) (MIT).
- İl sınırları: [turkey-map-react](https://www.npmjs.com/package/turkey-map-react) verisi (MIT).
- Dünya dokuları: three.js örnek dokuları (NASA görüntülerine dayanır).
- Yazı tipleri: Baloo 2 ve Nunito (SIL Open Font License).
- Ürün bilgileri; TÜBİTAK, TUSAŞ, Baykar, Türksat, TÜRASAŞ ve resmî açıklamalara dayanan haberlerden derlenmiştir (Aralık 2026).
- 3B modeller ve şehir sahneleri eğitim amaçlı temsilî canlandırmalardır. KAAN görseli 3B modelden üretilmiştir.
- Ürün fotoğrafları kurum tarafından sağlanmıştır; yeniden kullanımda ilgili kuruluşların görsel kullanım koşulları dikkate alınmalıdır.
