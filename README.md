# Ultimate Tetris Mayham (prototip)

3-12 kişilik asimetrik parti oyunu. Bir ya da iki kişi Tetris GOD olur, diğerleri minyon. Kurulum, derleme ya da kendi sunucunuz gerekmez.

## GitHub'da yayınlama

1. Yeni bir repo açın ve bu klasörün **içindekileri** (index.html en üstte kalacak şekilde) yükleyin.
2. Repoda **Settings > Pages** bölümünde kaynak olarak **Deploy from a branch**, dal olarak **main** ve **/ (root)** seçin.
3. Bir iki dakika sonra oyun `https://KULLANICI.github.io/REPO/` adresinde açılır.

## Online oynama

1. Bir kişi **Oda kur**'a basar, çıkan 4 harfli kodu ya da bağlantıyı paylaşır.
2. Diğerleri kodu yazıp **Katıl** der. Boş koltukları botlar doldurur.
3. Odayı kuran lobide oyuncu sayısını, GOD sayısını, kimlerin GOD olacağını, harita genişliğini, yüksekliğini ve eşya çıkış hızını ayarlayabilir; lobi 10 genişlik, 20 yükseklik ve dakikada 23 eşyayla açılır.
4. Oyunu odayı kuran başlatır. Oyun onun tarayıcısında çalışır; o çıkarsa oda kapanır.

Bağlantı WebRTC ile doğrudan oyuncular arasındadır. Tarafları tanıştırmak için PeerJS'in ücretsiz sunucusu kullanılır. İnterneti en iyi olan kişinin odayı kurması önerilir (12 kişide yaklaşık 1-1,5 Mbit/sn yükleme).

- `?gecikme=100` adrese eklenirse yapay gecikme oluşur, kötü interneti denemek içindir.
- `?sunucu=adres:port` kendi PeerJS sunucunuzu kullanır.

## Güncelleme yaparken

Bir dosyayı değiştirince `index.html` içindeki `?v=14` sayılarını artırın (`?v=15` gibi). Yoksa tarayıcılar 10 dakikaya kadar eski dosyayı kullanabilir ve oyuncular farklı sürümlerle oynar. Menüde açık duran sayfalar yeni numarayı görünce kendiliğinden yenilenir; kullanılan sürüm menüde yazar.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `kapak.jpg` | Bağlantı Discord, WhatsApp gibi yerlerde paylaşılınca çıkan görsel. Site adresi değişirse `index.html` başındaki `og:` satırlarını da değiştirin |
| `js/config.js` | **Bütün denge ayarları.** Hız, zıplama, süreler, puanlar, tuzak olasılıkları |
| `js/sim.js` | Oyun kuralları (ekran ve ağ bilmez) |
| `js/bots.js` | GOD, minyon ve hayalet botları |
| `js/cizgi.js` | Çizgi roman çizimleri: 12 minyon ve pozları, kalem GOD, tuzak simgeleri |
| `js/render.js` | Sahne: sayfa, taşlar, efektler, başlık kartları |
| `js/net.js` | Oda kurma ve katılma |
| `js/main.js` | Menü, lobi, klavye, oyun döngüsü |
| `tools/kural-testi.js` | Kuralları denetler: `node tools/kural-testi.js` |
| `tools/bot-maclari.js` | Botlarla denge ölçer: `node tools/bot-maclari.js 100` |

## Dökümanda olmayıp bizim seçtiklerimiz

- Hiç minyon kalmayınca, dirilme hakkı (kill, 3 asist ya da kalp) olan hayaletlere 5 saniye tanınır (`SON_SANS`). Hakkı olan yoksa ama kenarda kalp varsa yine 5 saniye vardır; ikisi de yoksa oyun hemen biter.
- GOD Space'e basınca taş kilitlenir: 0,6 saniye havada durur (`CAKMA_BEKLEME`), sonra hızlanarak çakılır (`CAKMA_IVME`, `CAKMA_TAVAN`). O taş artık kaydırılamaz, çevrilemez; ineceği yer herkese kırmızı görünür.
- Hayaletler tuzağı duran bloklara da GOD'un o an indirdiği taşa da takabilir. Taştaki tuzak taşla iner, taş dönünce yönü de döner, inerken çalışır ve taş oturunca bloğun üstünde kalır. Temporal mayın beklemez: konduğu an çevresinde zaman 5 saniye yavaşlar (`MAYIN_SURE`), inen taştaysa alan taşla birlikte iner. Taşların kendisi yavaşlamaz; hayalet kendi mayınından etkilenmez.
- Kalp tuzaklarla aynı yerde, daha seyrek çıkar; aynı anda en çok 1 tane durur (`EN_COK_KALP`).
- Kapalı oda 4 kareden büyükse boğulma olmaz (`BOGULMA_ALAN`).
- Minyon Space'i 2 saniye basılı tutunca (`BLOK_SURE`) bulunduğu kareye 1 karelik blok koyup üstüne çıkar. Kıpırdarsa iptal olur. Blok normal taş gibi satır doldurur, üstüne tuzak konabilir.
- Karakterler tektir: odada alınmış bir karakter seçilemez.
- GOD taşı yere değdiği an oturur, kaydırma payı yoktur.
- Buz ve Sıcak Zemin bloğun dört yanını da etkiler. Arbalet, Puncholine ve Bombacı tek yöne bakar. Mayın bloğun üstüne konur.
- İntihar sonrası kimse kill ya da asist almaz.
- Asistler yalnızca hayaletken birikir ve ölünce sıfırlanır.
- Kendi tuzağınız sizi de öldürür, puan vermez.
- Hayalet harita dışında ya da blok içinde dirilemez.
- Oyundan çıkanın yerine bot geçer. Oyun sürerken gelen, sıradaki elde oynar.

PeerJS (MIT), Bangers ve Barlow Condensed yazı tipleri (SIL OFL) kullanılmıştır.
