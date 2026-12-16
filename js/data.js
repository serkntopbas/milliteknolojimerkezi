// Milli Teknoloji Keşif Merkezi — içerik verisi
// Bilgiler; TÜBİTAK, Baykar, TUSAŞ, Türksat, TÜRASAŞ ve resmî açıklamalara dayanan haberlerden derlenmiştir (Aralık 2026).

export const LEVELS = [
  { id: 'oo', ad: 'Okul Öncesi', kisa: 'Okul Öncesi', renk: '#FFB703', ikon: '🧸' },
  { id: 'ilk', ad: 'İlkokul', kisa: 'İlkokul', renk: '#2EC4B6', ikon: '✏️' },
  { id: 'orta', ad: 'Ortaokul', kisa: 'Ortaokul', renk: '#3A86FF', ikon: '🔬' },
  { id: 'lise', ad: 'Lise', kisa: 'Lise', renk: '#E63946', ikon: '🚀' }
];

export const CATS = {
  ulasim: { ad: 'Ulaşım', renk: '#2EC4B6' },
  hava: { ad: 'Hava', renk: '#3A86FF' },
  kara: { ad: 'Kara', renk: '#8D6E63' },
  deniz: { ad: 'Deniz', renk: '#0077B6' },
  uzay: { ad: 'Uzay', renk: '#7B2CBF' }
};

// img: assets/img/<id>.webp — KAAN görseli şimdilik 3B modelden üretilmiştir (render: true).
export const PRODUCTS = [
  {
    id: 'togg', ad: 'TOGG T10X', kat: 'ulasim', yil: 2022, img: true,
    uretici: 'TOGG (Türkiye\'nin Otomobili Girişim Grubu)', yer: 'Gemlik, Bursa', il: 'bursa',
    tur: 'Tamamen elektrikli akıllı otomobil',
    cocuk: 'Bursa\'da üretilen, elektrikle çalışan akıllı otomobilimiz.',
    bilgi: [
      'Gemlik Kampüsü 29 Ekim 2022\'de açıldı; ilk araç aynı gün banttan indi.',
      'T10X, Mart 2023\'te satışa sunuldu ve yollara çıktı.',
      'Benzin değil elektrik kullanır; enerjisini bataryasından alır.',
      'İMECE uydusunun paylaşılan ilk görüntüsü TOGG Teknoloji Kampüsü\'nü gösteriyordu.'
    ],
    olay: '29 Ekim 2022 — Gemlik Kampüsü açıldı, ilk TOGG banttan indi.'
  },
  {
    id: 'tren', ad: 'Milli Elektrikli Tren', kat: 'ulasim', yil: 2023, img: true,
    uretici: 'TÜRASAŞ', yer: 'Adapazarı, Sakarya', il: 'sakarya',
    tur: 'Elektrikli yolcu treni seti',
    cocuk: 'Elektrikle çalışan, yolcuları şehirden şehre taşıyan trenimiz.',
    bilgi: [
      'Saatte 160 kilometre işletme hızına sahiptir.',
      '5 araçlık bir set 324 yolcu taşıyabilir.',
      'İlk yolculu seferini 27 Mayıs 2023\'te Adapazarı–Gebze hattında yaptı.',
      'Tasarımından üretimine yerli imkânlarla geliştirildi.'
    ],
    olay: '27 Mayıs 2023 — Milli Elektrikli Tren ilk yolculu seferine çıktı.'
  },
  {
    id: 'tb2', ad: 'Bayraktar TB2', kat: 'hava', yil: 2014, img: true,
    uretici: 'Baykar', yer: 'İstanbul', il: 'istanbul',
    tur: 'İnsansız hava aracı (İHA)',
    cocuk: 'Pilotu yerde oturan, uzaktan yönetilen uçağımız.',
    bilgi: [
      'İlk uçuşunu 2014 yılında gerçekleştirdi.',
      '2019\'da 27 saat 3 dakika kesintisiz uçarak rekor kırdı.',
      '31 Mayıs 2024\'te otonom fıçı tonosu manevrasını yapan ilk İHA oldu.',
      'Yazılımı ve kritik bileşenleri Baykar mühendislerince geliştirildi.'
    ],
    olay: '2014 — Bayraktar TB2 ilk uçuşunu yaptı.'
  },
  {
    id: 'akinci', ad: 'Bayraktar AKINCI', kat: 'hava', yil: 2019, img: true,
    uretici: 'Baykar', yer: 'İstanbul', il: 'istanbul',
    tur: 'Yüksek irtifa insansız hava aracı',
    cocuk: 'Çok yükseklerde, çok uzun süre uçabilen büyük İHA\'mız.',
    bilgi: [
      'İlk uçuşunu 6 Aralık 2019\'da gerçekleştirdi.',
      '45.118 fit yüksekliğe çıkarak Türk havacılık irtifa rekorunu kırdı.',
      'İki motorludur; kanat açıklığı yaklaşık 20 metredir.',
      'Birçok ülkeye ihraç edilmiştir.'
    ],
    olay: '6 Aralık 2019 — Bayraktar AKINCI ilk kez havalandı.'
  },
  {
    id: 'kizilelma', ad: 'Bayraktar KIZILELMA', kat: 'hava', yil: 2022, img: true,
    uretici: 'Baykar', yer: 'İstanbul', il: 'istanbul',
    tur: 'İnsansız savaş uçağı',
    cocuk: 'Pilotsuz uçabilen, jet motorlu hızlı uçağımız.',
    bilgi: [
      'İlk uçuşunu 14 Aralık 2022\'de gerçekleştirdi.',
      'Düşük radar görünürlüğü için özel bir gövde biçimi vardır.',
      'Jet motorludur; Bayraktar AKINCI ile kol uçuşu gerçekleştirdi.',
      'Baykar\'ın kendi kaynaklarıyla geliştirildi.'
    ],
    olay: '14 Aralık 2022 — Bayraktar KIZILELMA gökyüzüyle buluştu.'
  },
  {
    id: 'anka3', ad: 'ANKA-3', kat: 'hava', yil: 2023, img: true,
    uretici: 'TUSAŞ', yer: 'Kahramankazan, Ankara', il: 'ankara',
    tur: 'Uçan kanat insansız savaş uçağı',
    cocuk: 'Kuyruğu olmayan, kocaman bir kanada benzeyen uçağımız.',
    bilgi: [
      'İlk uçuşunu 28 Aralık 2023\'te gerçekleştirdi.',
      '"Uçan kanat" tasarımı sayesinde radarda zor görülür.',
      'Azami kalkış ağırlığı yaklaşık 7 tondur.',
      'TUSAŞ\'ın İHA ailesinin üçüncü üyesidir.'
    ],
    olay: '28 Aralık 2023 — ANKA-3 ilk uçuşunu gerçekleştirdi.'
  },
  {
    id: 'kaan', ad: 'KAAN', kat: 'hava', yil: 2024, img: true, render: true,
    uretici: 'TUSAŞ', yer: 'Kahramankazan, Ankara', il: 'ankara',
    tur: 'Milli Muharip Uçak (5. nesil)',
    cocuk: 'Türkiye\'nin kendi tasarladığı, çok hızlı ve gelişmiş uçağı.',
    bilgi: [
      'İlk uçuşunu 21 Şubat 2024\'te gerçekleştirdi; 13 dakika havada kaldı.',
      'İlk uçuşta 8.000 fit irtifaya çıktı ve 230 knot hıza ulaştı.',
      'Uzunluğu 21 m, kanat açıklığı 14 m, yüksekliği 6 m\'dir.',
      'Bu uçakla Türkiye, 5. nesil uçak geliştiren az sayıdaki ülke arasına girdi.'
    ],
    olay: '21 Şubat 2024 — KAAN ilk uçuşunu başarıyla tamamladı.'
  },
  {
    id: 'hurjet', ad: 'HÜRJET', kat: 'hava', yil: 2023, img: true,
    uretici: 'TUSAŞ', yer: 'Kahramankazan, Ankara', il: 'ankara',
    tur: 'Jet eğitim ve hafif taarruz uçağı',
    cocuk: 'Pilotların uçmayı öğrendiği jet uçağımız.',
    bilgi: [
      'İlk uçuşunu 25 Nisan 2023\'te gerçekleştirdi.',
      'Ses hızının 1,4 katına ulaşabilecek şekilde tasarlandı.',
      'Geleceğin pilotlarını yetiştirmek için geliştirildi.',
      'Türk Yıldızları ile gökyüzünde buluştu.'
    ],
    olay: '25 Nisan 2023 — HÜRJET ilk kez uçtu.'
  },
  {
    id: 'atak', ad: 'T129 ATAK', kat: 'hava', yil: 2009, img: true,
    uretici: 'TUSAŞ', yer: 'Kahramankazan, Ankara', il: 'ankara',
    tur: 'Taarruz ve taktik keşif helikopteri',
    cocuk: 'Pervanesi dönerek havada durabilen helikopterimiz.',
    bilgi: [
      'İlk prototip 28 Eylül 2009\'da uçtu; 2014\'te hizmete girdi.',
      'TUSAŞ tarafından AgustaWestland iş birliğiyle geliştirildi.',
      'Ön ve arka koltukta oturan iki pilotla uçar.',
      'Gece ve gündüz, her türlü hava koşulunda görev yapabilir.'
    ],
    olay: '28 Eylül 2009 — T129 ATAK ilk prototipi uçtu.'
  },
  {
    id: 'altay', ad: 'ALTAY Tankı', kat: 'kara', yil: 2025, img: true,
    uretici: 'BMC', yer: 'Kahramankazan, Ankara', il: 'ankara',
    tur: 'Ana muharebe tankı',
    cocuk: 'Paletleriyle her yerde ilerleyebilen güçlü kara aracımız.',
    bilgi: [
      'İlk seri üretim tanklar 28 Ekim 2025\'te teslim edildi.',
      'Ankara Kahramankazan\'daki tesiste ayda 8 tank üretilebilir.',
      'Paletli yapısı sayesinde engebeli arazide ilerleyebilir.',
      'Gelişmiş zırh ve koruma sistemleriyle donatıldı.'
    ],
    olay: '28 Ekim 2025 — İlk seri üretim ALTAY tankları teslim edildi.'
  },
  {
    id: 'anadolu', ad: 'TCG Anadolu', kat: 'deniz', yil: 2023, img: true,
    uretici: 'Sedef Tersanesi', yer: 'Tuzla, İstanbul', il: 'istanbul',
    tur: 'Çok maksatlı amfibi gemi',
    cocuk: 'Üstünde helikopterlerin ve İHA\'ların inip kalktığı dev gemimiz.',
    bilgi: [
      '10 Nisan 2023\'te hizmete girdi.',
      'Yaklaşık 231 metre uzunluğunda ve 32 metre genişliğindedir.',
      'Kısa pistinin ucunda 12 derece eğimli bir rampa bulunur.',
      'Bayraktar TB3, 19 Kasım 2024\'te bu gemiden kalkarak kısa pistli gemiden kalkan ilk İHA oldu.'
    ],
    olay: '10 Nisan 2023 — TCG Anadolu hizmete girdi.'
  },
  {
    id: 'turksat6a', ad: 'TÜRKSAT 6A', kat: 'uzay', yil: 2024, img: true,
    uretici: 'TUSAŞ, ASELSAN, TÜBİTAK UZAY ve CTech iş birliği', yer: 'Ankara', il: 'ankara',
    tur: 'Haberleşme uydusu',
    cocuk: 'Uzaydan televizyon ve iletişim yayınlarını taşıyan uydumuz.',
    bilgi: [
      'Türkiye\'nin ilk yerli ve milli haberleşme uydusudur.',
      '9 Temmuz 2024\'te Falcon 9 roketiyle uzaya fırlatıldı.',
      'Dünya\'dan 35.786 km uzaklıkta, 42° Doğu boylamında görev yapar.',
      '28 Aralık 2024\'te nihai görev yörüngesine ulaştı.'
    ],
    olay: '9 Temmuz 2024 — TÜRKSAT 6A uzaya fırlatıldı.'
  },
  {
    id: 'imece', ad: 'İMECE', kat: 'uzay', yil: 2023, img: true,
    uretici: 'TÜBİTAK UZAY', yer: 'Ankara', il: 'ankara',
    tur: 'Yer gözlem uydusu',
    cocuk: 'Uzaydan Dünya\'nın fotoğrafını çeken uydumuz.',
    bilgi: [
      '15 Nisan 2023\'te Falcon 9 roketiyle uzaya fırlatıldı.',
      'Metre altı çözünürlükte görüntü çekebilen ilk yerli uydumuzdur.',
      'Yaklaşık 680 km yükseklikte, güneşe eş zamanlı yörüngede döner.',
      'Afet, tarım ve harita çalışmalarında kullanılır.'
    ],
    olay: '15 Nisan 2023 — İMECE uzaya fırlatıldı.'
  }
];

export const P = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

// Bir Ürünün Yolculuğu — doğru sıra
export const YOLCULUK = [
  { id: 'ihtiyac', ad: 'İhtiyaç', ac: 'Bir sorunu fark ederiz.', ikon: '❓' },
  { id: 'fikir', ad: 'Fikir', ac: 'Çözüm için fikir üretiriz.', ikon: '💡' },
  { id: 'tasarim', ad: 'Tasarım', ac: 'Çizer, hesaplar, modelleriz.', ikon: '📐' },
  { id: 'prototip', ad: 'Prototip', ac: 'İlk örneği üretiriz.', ikon: '🛠️' },
  { id: 'test', ad: 'Test', ac: 'Dener, ölçer, iyileştiririz.', ikon: '🧪' },
  { id: 'uretim', ad: 'Seri Üretim', ac: 'Fabrikada çok sayıda üretiriz.', ikon: '🏭' },
  { id: 'kullanim', ad: 'Kullanım', ac: 'İnsanların hizmetine sunarız.', ikon: '🇹🇷' }
];

// Bilgi Yarışması soruları — seviye: oo, ilk, orta, lise
export const SORULAR = {
  oo: [
    { s: 'Hangisi bir otomobil?', g: ['togg', 'tb2', 'anadolu'], d: 0, gorsel: true },
    { s: 'Hangisi denizde yüzer?', g: ['altay', 'anadolu', 'hurjet'], d: 1, gorsel: true },
    { s: 'Hangisi uzayda döner?', g: ['tren', 'turksat6a', 'togg'], d: 1, gorsel: true },
    { s: 'Hangisinin pervaneleri tepesinde döner?', g: ['atak', 'togg', 'altay'], d: 0, gorsel: true },
    { s: 'Hangisi raylarda gider?', g: ['kizilelma', 'tren', 'imece'], d: 1, gorsel: true },
    { s: 'Hangisi paletleriyle ilerler?', g: ['altay', 'anka3', 'tren'], d: 0, gorsel: true },
    { s: 'Hangisi Dünya\'nın fotoğrafını çeker?', g: ['togg', 'imece', 'atak'], d: 1, gorsel: true },
    { s: 'Hangisi pilotsuz uçar?', g: ['tb2', 'tren', 'altay'], d: 0, gorsel: true }
  ],
  ilk: [
    { s: 'TOGG hangi şehrimizde üretiliyor?', g: ['Bursa', 'İzmir', 'Trabzon'], d: 0 },
    { s: 'İnsansız hava aracının kısaltması nedir?', g: ['İHA', 'UFO', 'TIR'], d: 0 },
    { s: 'TÜRKSAT 6A ne tür bir uydudur?', g: ['Haberleşme', 'Hava durumu', 'Ay keşif'], d: 0 },
    { s: 'TCG Anadolu nedir?', g: ['Gemi', 'Uçak', 'Tren'], d: 0 },
    { s: 'Milli Elektrikli Tren hangi enerjiyle çalışır?', g: ['Kömür', 'Elektrik', 'Rüzgâr'], d: 1 },
    { s: 'Yerli Malı Haftası hangi tarihlerde kutlanır?', g: ['12-18 Aralık', '23-29 Nisan', '1-7 Eylül'], d: 0 },
    { s: 'ATAK nasıl bir hava aracıdır?', g: ['Helikopter', 'Balon', 'Roket'], d: 0 },
    { s: 'İMECE uydusunun görevi nedir?', g: ['Görüntü çekmek', 'Yolcu taşımak', 'Yağmur yağdırmak'], d: 0 },
    { s: 'HÜRJET ne için geliştirildi?', g: ['Pilot eğitimi', 'Yük taşımacılığı', 'Tarım'], d: 0 },
    { s: 'KAAN\'ı hangi kuruluş geliştirdi?', g: ['TUSAŞ', 'TÜRASAŞ', 'TOGG'], d: 0 }
  ],
  orta: [
    { s: 'TÜRKSAT 6A hangi boylamda görev yapar?', g: ['31° Doğu', '42° Doğu', '50° Doğu'], d: 1 },
    { s: 'KAAN ilk uçuşunu hangi tarihte yaptı?', g: ['21 Şubat 2024', '29 Ekim 2023', '14 Aralık 2022'], d: 0 },
    { s: 'İMECE hangi yörünge türünde döner?', g: ['Yer eş zamanlı', 'Güneşe eş zamanlı', 'Ay yörüngesi'], d: 1 },
    { s: 'ANKA-3\'ün en belirgin tasarım özelliği nedir?', g: ['Uçan kanat', 'Çift rotor', 'Paletli gövde'], d: 0 },
    { s: 'TCG Anadolu\'nun pist ucundaki rampanın eğimi kaç derecedir?', g: ['5°', '12°', '30°'], d: 1 },
    { s: 'Milli Elektrikli Tren\'in işletme hızı saatte kaç kilometredir?', g: ['90', '160', '300'], d: 1 },
    { s: 'Bayraktar AKINCI ilk uçuşunu hangi yıl yaptı?', g: ['2014', '2019', '2024'], d: 1 },
    { s: 'TOGG Gemlik Kampüsü hangi gün açıldı?', g: ['29 Ekim 2022', '23 Nisan 2021', '19 Mayıs 2023'], d: 0 },
    { s: 'Yer eş zamanlı (jeosenkron) uydular yaklaşık kaç km yüksekte bulunur?', g: ['680 km', '35.786 km', '384.000 km'], d: 1 },
    { s: 'Bir ürünün seri üretime geçmeden önce denendiği aşamaya ne denir?', g: ['Test', 'Satış', 'Reklam'], d: 0 }
  ],
  lise: [
    { s: 'Yer eş zamanlı yörüngedeki bir uydunun Dünya etrafındaki dolanım süresi yaklaşık ne kadardır?', g: ['90 dakika', '24 saat', '27 gün'], d: 1 },
    { s: 'İMECE\'nin pankromatik çözünürlüğü yaklaşık kaç metredir?', g: ['0,99 m', '10 m', '30 m'], d: 0 },
    { s: 'Uçak gemilerinde kalkış için gemi neden rüzgâra karşı döner?', g: ['Bağıl hava hızını artırmak için', 'Yakıt tasarrufu için', 'Dalgadan kaçmak için'], d: 0 },
    { s: 'KAAN ilk uçuşunda kaç knot hıza ulaştı?', g: ['130', '230', '530'], d: 1 },
    { s: 'Radar kesit alanını azaltmak hangi özellikle ilgilidir?', g: ['Düşük görünürlük', 'Yakıt kapasitesi', 'Kabin konforu'], d: 0 },
    { s: 'TÜRKSAT 6A, nihai yörüngesinden önce hangi boylamda test edildi?', g: ['31° Doğu', '50° Doğu', '0°'], d: 1 },
    { s: 'Helikopterlerde kuyruk rotorunun temel görevi nedir?', g: ['Ana rotorun tork etkisini dengelemek', 'İleri itiş sağlamak', 'İnişte fren yapmak'], d: 0 },
    { s: 'Yerlilik oranı neyi ifade eder?', g: ['Ürün değerinin yurt içinde üretilen payını', 'Ürünün satış fiyatını', 'Çalışan sayısını'], d: 0 },
    { s: 'Milli İktisat ve Tasarruf Cemiyeti hangi yıl kuruldu?', g: ['1923', '1929', '1938'], d: 1 },
    { s: 'Elektrikli araçlarda menzili en çok hangi bileşen belirler?', g: ['Batarya kapasitesi', 'Jant boyutu', 'Korna'], d: 0 }
  ]
};

// Teknoloji haritası noktaları (il id'leri harita verisindeki id'lerle eşleşir)
export const HARITA = [
  { il: 'bursa', baslik: 'Bursa', urunler: ['togg'], not: 'TOGG Gemlik Kampüsü' },
  { il: 'sakarya', baslik: 'Sakarya', urunler: ['tren'], not: 'TÜRASAŞ — Milli Elektrikli Tren' },
  { il: 'istanbul', baslik: 'İstanbul', urunler: ['tb2', 'akinci', 'kizilelma', 'anadolu'], not: 'Baykar ve Sedef Tersanesi' },
  { il: 'ankara', baslik: 'Ankara', urunler: ['kaan', 'hurjet', 'anka3', 'atak', 'altay', 'turksat6a', 'imece'], not: 'TUSAŞ, BMC, TÜBİTAK UZAY, ASELSAN' }
];
