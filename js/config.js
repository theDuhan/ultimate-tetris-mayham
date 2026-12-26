/* ULTIMATE TETRIS MAYHAM: bütün denge ayarları burada.
   Bir değeri değiştirip sayfayı yenilemek yeterli. Online oyunda odayı kuranın ayarları geçerlidir
   (herkesin aynı sürümü açması gerekir). Uzunluk birimi "kare", süre birimi saniyedir. */
var UTM = globalThis.UTM || (globalThis.UTM = {});

UTM.CFG = {
  // ---- Oyuncular ve harita ----
  EN_AZ_OYUNCU: 3,
  EN_COK_OYUNCU: 12,
  genislik: n => 10 + (n - 3) * 2,        // 3 kişi 10, 12 kişi 28 kare
  godSayisi: n => (n >= 8 ? 2 : 1),       // 8 kişiden itibaren 2 GOD
  SATIR: 22,                              // üstteki 2 satır taşın doğduğu yer, 20'si oyun alanı
  KENAR: 4,                               // sağ ve soldaki tuzak alanının genişliği

  // ---- Tetris GOD ----
  TAS_SANIYE: 0.8,                        // başlangıçta 1 kare inme süresi
  HIZLANMA_ARALIK: 30,                    // kaç saniyede bir hızlanır
  HIZLANMA_ORAN: 0.9,                     // her seferinde süre bu sayıyla çarpılır
  ASAGI_KAT: 3,                           // aşağı tuşu kaç kat hızlandırır
  ASAGI_TAVAN: 14,                        // aşağı tuşuyla en yüksek hız (kare/sn)
  GENISLIK_DENGE: 0.35,                   // geniş haritada taş biraz daha hızlı iner (0 = kapalı)
  YENI_TAS_BEKLEME: 0.25,
  SATIR_SILME: 0.35,                      // satır parlama süresi
  COKME_HIZI: 12,                         // satır silinince üsttekilerin inme hızı

  // ---- Minyon ----
  GEN: 0.7, BOY: 0.86,
  KOSMA: 7, YER_IVME: 90, HAVA_IVME: 42, YERCEKIMI: 40, DUSME_TAVAN: 18,
  ZIPLAMA: 3.25,                          // çıkılan yükseklik: 3 kareyi aşar, 4'ü aşamaz
  DUVAR_ZIPLAMA: 2.0,                     // walljump yüksekliği
  DUVAR_ITME: 7.5, DUVAR_KILIT: 0.24,     // walljump sonrası yatay hız ve kontrol kilidi
  DUVAR_KAYMA: 4.5,
  BOGULMA: 5, NEFES_DOLMA: 2.5,           // kapalı odada dayanma süresi, açılınca dolma katı
  BOGULMA_ALAN: 4,                        // kapalı oda bundan büyükse boğulma olmaz (kare sayısı)
  INTIHAR: 1.5,

  // ---- Hayalet ----
  HAYALET_HIZ: 9,
  ALMA_MENZIL: 1.4, KOYMA_MENZIL: 2.7,
  DIRILME_ASIST: 3,                       // kaç asist 1 diriliş eder
  DIRILME_STUN: 0.4,
  SON_SANS: 3,                            // son minyonu bir oyuncu öldürürse dirilmek için tanınan süre (0 = kapalı)

  // ---- Tuzaklar ----
  baslangicTuzak: n => Math.floor(n / 6), // 6 kişide 1, 12 kişide 2
  tuzakAralik: n => 36 / n,               // 6 kişide 6 sn'de bir yeni tuzak
  KURULMA: 1,
  ARBALET_ARALIK: 2.5, OK_HIZ: 13,
  YUMRUK_MENZIL: 1.4, YUMRUK_ARALIK: 2.5, YUMRUK_YATAY: 17, YUMRUK_DIKEY: 22, YUMRUK_STUN: 0.2,
  SICAK_UYARI: 1, SICAK_SURE: 4,
  MAYIN_YARICAP: 3.5, MAYIN_SURE: 5, MAYIN_HIZ: 0.4,
  ASIST_PENCERE: 3,                       // etkiden sonra kaç saniye içindeki ölüm asist sayılır
  TUZAK_SANS: { arbalet: 25, buz: 15, yumruk: 25, sicak: 20, mayin: 15 },

  // ---- Puan ----
  PUAN_SANIYE: 1, PUAN_KILL: 30, PUAN_REVENGE: 60, PUAN_ASIST: 10,

  GERI_SAYIM: 4
};

UTM.TUZAK = {
  arbalet: { ad: "Arbalet", yonlu: true, bilgi: "Baktığı yöne düz ok atar" },
  buz:     { ad: "Buz Zemin", yonlu: false, bilgi: "Kaydırır, walljump'ı engeller" },
  yumruk:  { ad: "Puncholine", yonlu: true, bilgi: "Önüne geleni yumruklar" },
  sicak:   { ad: "Dikkat Sıcak Zemin!", yonlu: false, bilgi: "1 sn uyarır, 4 sn yakar" },
  mayin:   { ad: "Temporal Kayma Mayını", yonlu: false, bilgi: "Üstüne taş gelince zamanı yavaşlatır" }
};
UTM.TUR = Object.keys(UTM.TUZAK);
