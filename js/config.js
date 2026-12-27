/* ULTIMATE TETRIS MAYHEM: bütün denge ayarları burada.
   Bir değeri değiştirip sayfayı yenilemek yeterli. Online oyunda odayı kuranın ayarları geçerlidir
   (herkesin aynı sürümü açması gerekir). Uzunluk birimi "kare", süre birimi saniyedir. */
var UTM = globalThis.UTM || (globalThis.UTM = {});

UTM.CFG = {
  // ---- Oyuncular ve harita ----
  EN_AZ_OYUNCU: 3,
  EN_COK_OYUNCU: 12,
  // Lobinin açılıştaki ayarları:
  genislik: n => 10,                      // lobi 10 kare genişlikle açılır
  godSayisi: n => (n >= 8 ? 2 : 1),       // 8 kişiden itibaren 2 GOD
  // Lobideki sınırlar:
  EN_AZ_GENISLIK: 8, EN_COK_GENISLIK: 40,
  EN_AZ_YUKSEKLIK: 12, EN_COK_YUKSEKLIK: 32,
  EN_AZ_ESYA: 2, EN_COK_ESYA: 60,         // dakikada çıkan eşya (tuzak ve kalp)
  EN_COK_GOD: 4, GOD_SERIT: 5,            // her GOD için haritada en az bu kadar genişlik gerekir
  YUKSEKLIK: 20,                          // açılıştaki oyun alanı yüksekliği (taşın doğduğu 2 satır buna eklenir)
  KENAR: 4,                               // sağ ve soldaki tuzak alanının genişliği

  // ---- Tetris GOD ----
  TAS_SANIYE: 0.8,                        // başlangıçta 1 kare inme süresi
  HIZLANMA_ARALIK: 30,                    // kaç saniyede bir hızlanır
  HIZLANMA_ORAN: 0.9,                     // her seferinde süre bu sayıyla çarpılır
  ASAGI_KAT: 3,                           // aşağı tuşu kaç kat hızlandırır
  ASAGI_TAVAN: 14,                        // aşağı tuşuyla en yüksek hız (kare/sn)
  CAKMA_BEKLEME: 0.6,                     // Space'e basınca taş kilitlenir ve bu kadar süre havada durur
  CAKMA_IVME: 90, CAKMA_TAVAN: 30,        // sonra bu ivmeyle hızlanıp en çok bu hızla iner (kare/sn)
  YAN_ILK: 1.5,                           // sağa/sola basınca taş 1 kare kayar ve bu hızla başlar (kare/sn)
  YAN_IVME: 5, YAN_TAVAN: 5,              // basılı tutunca hızlanma ve en yüksek yatay hız
  YAN_FREN: 14,                           // bırakınca ya da ters yöne basınca yavaşlama; küçülürse taş daha çok kayar
  YAN_ARALIK: 0.28,                       // tuşa art arda basınca iki kayma arasındaki en kısa süre
  GENISLIK_DENGE: 0.35,                   // geniş haritada taş biraz daha hızlı iner (0 = kapalı)
  YENI_TAS_BEKLEME: 0.25,
  SATIR_SILME: 0.35,                      // satır parlama süresi
  COKME_HIZI: 12,                         // satır silinince üsttekilerin inme hızı

  // ---- Minyon ----
  GEN: 0.7, BOY: 0.86,
  KOSMA: 7, YER_IVME: 90, HAVA_IVME: 42, YERCEKIMI: 40, DUSME_TAVAN: 18,
  ZIPLAMA: 4.25,                          // çıkılan yükseklik: 4 kareyi aşar, 5'i aşamaz
  DUVAR_ZIPLAMA: 2.0,                     // walljump yüksekliği
  DUVAR_ITME: 7.5, DUVAR_KILIT: 0.24,     // walljump sonrası yatay hız ve kontrol kilidi
  DUVAR_KAYMA: 4.5,
  BOGULMA: 5, NEFES_DOLMA: 2.5,           // kapalı odada dayanma süresi, açılınca dolma katı
  BOGULMA_ALAN: 4,                        // kapalı oda bundan büyükse boğulma olmaz (kare sayısı)
  INTIHAR: 1.5,
  BLOK_SURE: 2,                           // Space'i bu kadar basılı tutunca minyon altına 1 karelik blok koyar
  BLOK_BEKLEME: 0,                        // iki blok arasında bekleme süresi (0 = yok)
  BLOK_TAVAN: 0,                          // oyun alanının en üstteki bu kadar satırına blok konamaz (0 = sınır yok)

  // ---- Hayalet ----
  HAYALET_HIZ: 9,
  ALMA_MENZIL: 1.4, KOYMA_MENZIL: 2.7,
  DIRILME_ASIST: 3,                       // kaç asist 1 diriliş eder
  DIRILME_STUN: 0.4,
  SON_SANS: 5,                            // hiç minyon kalmayınca, hakkı olan hayaletlere dirilmek için tanınan süre (0 = kapalı)

  // ---- Tuzaklar ----
  baslangicTuzak: n => Math.floor(n / 6), // 6 kişide 1, 12 kişide 2
  esyaDakika: n => 23,                    // lobi dakikada 23 eşyayla açılır
  KURULMA: 1,
  ARBALET_ARALIK: 2.5, OK_HIZ: 13,
  YUMRUK_MENZIL: 1.4, YUMRUK_ARALIK: 2.5, YUMRUK_YATAY: 17, YUMRUK_DIKEY: 22, YUMRUK_STUN: 0.2,
  SICAK_UYARI: 1, SICAK_SURE: 4,
  MAYIN_YARICAP: 3.5, MAYIN_SURE: 5, MAYIN_HIZ: 0.4,
  BOMBA_ARALIK: 4, BOMBA_FITIL: 2.2,      // kaç saniyede bir bomba atar, bomba kaç saniyede patlar
  BOMBA_ALAN: 1.7,                        // patlama yarıçapı
  BOMBA_YERCEKIMI: 16, BOMBA_HIZ: 5,
  ASIST_PENCERE: 3,                       // etkiden sonra kaç saniye içindeki ölüm asist sayılır
  TUZAK_SANS: { arbalet: 25, buz: 15, yumruk: 25, sicak: 20, mayin: 15, bomba: 20, kalp: 10 },   // çıkma ağırlıkları
  EN_COK_KALP: 1,                         // aynı anda haritada en çok kaç kalp durabilir

  // ---- Puan ----
  PUAN_SANIYE: 1, PUAN_KILL: 30, PUAN_REVENGE: 60, PUAN_ASIST: 10,

  GERI_SAYIM: 4
};

UTM.TUZAK = {
  arbalet: { ad: "Arbalet", yonlu: true, bilgi: "Baktığı yöne düz ok atar" },
  buz:     { ad: "Buz Zemin", yonlu: false, bilgi: "Kaydırır, walljump'ı engeller" },
  yumruk:  { ad: "Puncholine", yonlu: true, bilgi: "Önüne geleni yumruklar" },
  sicak:   { ad: "Dikkat Sıcak Zemin!", yonlu: false, bilgi: "1 sn uyarır, 4 sn yakar" },
  mayin:   { ad: "Temporal Kayma Mayını", yonlu: false, bilgi: "Konduğu an çevresinde zamanı yavaşlatır" },
  bomba:   { ad: "Bombacı", yonlu: true, bilgi: "Yavaşça bomba atar, fitili bitince çevresi patlar" },
  kalp:    { ad: "Kalp", yonlu: false, bilgi: "Alan hayalet Space ile dirilir" }   // tuzak değil, bloğa konmaz
};
UTM.TUR = Object.keys(UTM.TUZAK);
