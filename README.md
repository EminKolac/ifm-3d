# İstanbul Finans Merkezi 3B

**Canlı site:** https://eminkolac.github.io/ifm-3d/

İFM kampüsünün tarayıcıda gezilen, resmî olmayan modeli. Kampüsle, sahipleriyle ya da bankalarla ilgisi yoktur.

- Günün her saati: gerçek enleme göre güneş, gece yanan pencereler, trafik
- Yürüyüş (telefonda dokunmatik kol), gerçek yol ağında sürüş (drift, boost, makas puanı, üç rakipli yarış), mini harita, otomatik tur, bina bilgisi, Türkçe ve İngilizce
- Hazır 3B model dosyası yok: yapılar harita sınırlarından tarayıcıda üretilir

## Çalıştırma
```sh
npm install
npm run dev
```
Ölçüm ve test (Google Chrome gerekir): `npx vite build && node tools/test.mjs && node tools/olc.mjs`

## Yapı
| Dosya | İş |
|---|---|
| `tools/hazirla.py`, `tools/uzak.py` | Harita ve yükselti verisini `src/veri.json` ve `public/uzak.bin` dosyalarına çevirir |
| `tools/ortu.py` | Arazi örtüsü ve ağaçları açık veriden (WorldCover, Meta/WRI ağaç boyu) çıkarır |
| `tools/izler.py` | Meydan ve sokak seviyesinin uydu üzerinde elle okunan noktaları |
| `src/kampus.js` | Kampüs binaları |
| `src/cephe.js` | Cam, pencere, iç mekân ve gece ışığı |
| `src/isik.js` | Güneş, gökyüzü, yansıma, ortam gölgesi |
| `src/surus.js`, `src/govde.js`, `src/togg.glsl.js` | Sürüş, aracın gövdesi ve yüzey ayrıntıları |
| `src/oyun.js`, `src/yaris.js`, `src/rota.js`, `src/efekt.js` | Puan, boost, kamera, yarış, parkur hesabı, duman ve iz |
| `src/yol.js`, `src/sokak.js`, `src/yol.json` | Yollar, kaldırımlar, OSM'den durak, ışık, pano, tabela (`tools/yol_kenari.py`) |
| `src/sehir.js`, `src/cevre.js`, `src/trafik.js`, `src/arabalar.js` | Ağaçlar, uzak şehir, trafik |

## Doğruluk
Kampüs binalarının yeri, boyu ve kaynağı tek dosyadadır: `src/binalar.json`. Dosyayı `tools/binalar.py` üretir, model yalnız onu okur.

| Tür | Binalar | Kaynak | Pay |
|---|---|---|---|
| `yayin` | TCMB, Halkbank, VakıfBank, Ziraat kuleleri | [Skyscraper Center](https://www.skyscrapercenter.com/) | kayıttaki değer |
| `olcum` | Borsa, I, J, E, L, M, B | uydu görüntüsü | ±4 m okuma payı |
| `kat` | D, F, K, N, C, Kuveyt Türk | [resmî kat sayısı](https://ifm.gov.tr/office-block) × ölçülen kat yüksekliği | yaklaşık ±%10 |
| `zayif` | G | gölge boyu | ±15 m |

- Bina yerleri 9 Haziran 2025 tarihli uydu görüntüsünde elle okundu. Görüntünün konum doğruluğu 8,5 m'dir. OpenStreetMap'teki bina çizimleri bu görüntüye göre 40 m'ye kadar kaydığı için yalnız biçim olarak kullanıldı.
- Cephe ayrıntıları, renkler, kaide boyları ve meydandaki alçak yapıların boyları ölçüm değildir; görüntü ve fotoğrafa bakılarak çizildi.
- Yerden çekilmiş bir fotoğrafla sınamada Borsa, I, J ve D blokları 5–15 m daha yüksek çıktı. Bu yöntemin kendi hatası da aynı büyüklükte olduğu için veri değiştirilmedi; fark açık duruyor.
- Ağaçlar: çevre için Meta/WRI ağaç boyu verisi (rastgele üç kesitte 60 işaretin yaklaşık 55'i ağaç); kampüs içinde uyduda tek tek okunan noktalar.
- Sürülen araç Togg T10F 4More Kehribar görünümündedir. Dış ölçüleri yayımlanmış değerlerdir, biçimi fotoğraflara bakılarak kodla çizildi; üretici modeli değildir. Togg ile bağlantımız yok, ad ve amblem sahibine aittir. Plaka (34 IFM 34) kurgudur.
- OpenStreetMap kaydından gelenler: sokak adları, duraklar, 64 yaya geçidi, trafik ışıklarının yeri, reklam panoları, korkuluk ve çitler, 39 aydınlatma direği, dükkânların türü (adları yazılmaz).
- Temsilî olanlar: yürüyen insanlar, trafikteki araçlar, banklar, kalan direkler, kampüs çevresindeki kayıtsız yaya geçitleri ve kaldırım etiketi olmayan sokakların kaldırımı ve bordürü. Kayıtlı eşyanın da biçimi temsilîdir.
- Yarış, rakipler, puan ve boost oyundur. Parkurlar gerçek sokaklardan ve tek yönlere uyularak hesaplanır; hız ve hızlanma oyun için ayarlandı, aracın gerçek verisi değildir.
- 10.406 çevre ağacının 9.047'sinin yeri üretilmiştir: ağaçlık, fidanlık ve bahçe sınırları uyduda okundu, içi düzenli aralıkla dolduruldu. Kalanı ağaç boyu verisinden gelir.
- Kampüsün kuzeyindeki bahçe ve yolların bir bölümü dikeyde sıkışık gelen bir uydu karesinden okunup 1,325 katsayısıyla düzeltildi. Sonuç doğru izdüşümlü karenin üstüne konup gözle kontrol edildi; ölçülmüş bir hata payı yok.
- Çatı donanımının yeri uydudan okundu, yüksekliği tahmindir.
- Meydan: çökük avlular, köprüler, ağaç sırası, çim, koyu taş yüzeyler ve alçak yapılar uyduda elle okundu. Avlu derinliği (5,2 m), alçak yapı boyları ve kuzey meydanının kotu ölçülmedi. Kahverengi ~2 m kareler şemsiye, kuzeydeki turkuaz alan düz yüzey olarak yorumlandı; ne oldukları yerden doğrulanmadı.
- Görünüş iki gerçek fotoğrafla aynı açıdan karşılaştırıldı. Birinde kamera altı kulenin tepesinden hesaplandı ve altısı da 800 piksel genişlikte 14 piksel içinde oturdu. VakıfBank fotoğrafında açı yaklaşıktır.
- Borsa'nın beyaz yüzü ve kulelerin bel ölçüsü fotoğraftan okundu, ölçüm değildir.
- Caminin üstten biçimi ve yeri uydudan ölçüldü. Yan cephesi, kafesleri, altındaki iki katlı yapı ve minare gövdesi mimarın ve peyzajcının fotoğraflarına bakılarak çizildi; ölçüleri tahmindir.
- E/F ve D kaideleri, taş çerçeveli giriş, üçgen yüzeyli duvar, N bloğunun süslemesi ve kademeleri, dama döşeme ve ağaç saksıları aynı fotoğraflardan işlendi. Biçim fotoğraftan, boyutlar ve bazı yerler (girişin tam yeri, dama alanının sınırı, saksıların her ağaçta olması) tahmindir.
- Çevre şehirde yüksekliği kayıtlı olmayan binaların boyu tahmindir.

Sınama: `node tools/dogrula.mjs` model boylarını veri dosyasıyla karşılaştırır. `tools/foto_dogrula.py` yerleşimi gerçek bir fotoğrafla sınar.

## Sürüş
| | Klavye | Oyun kolu |
|---|---|---|
| Gaz, fren, direksiyon | WASD ya da oklar | sağ tetik, sol tetik, sol çubuk |
| Drift, boost | Boşluk, Shift | B ya da sağ omuz, A |
| Yarış, kamera, yola dön | Y, C, R | menü, Y, X |

Site bir kez açıldıktan sonra dosyaları tarayıcıda saklar ve internetsiz de açılır (`public/sw.js`).

## Oyun ufku
Nelerin eklenebileceği ve her birinin sınanabilir ölçütü: `docs/UFUK.md`. Ölçüm: `node tools/oyun_olc.mjs`.

## Karşılaştırma
Model, aynı kampüsün başka bir modeliyle ([ifm](https://omertekin2002.github.io/ifm)) yedi görünümde yapay zekâ hakemlerine kör olarak karşılaştırtıldı. İlk turlarda geride kaldı. Fotoğraflardan ayrıntı işlendikten sonraki iki turda 15/21 ve 13/21 oy aldı; genel tercihte 3/3 ve 2/3. Bu ikinci tur baştan konan eşiği (14/21 ve 3/3) geçemedi. Sonraki altı sürüm altışar hakemle 37/42, 40/42, 38/42, 38/42, 39/42 ve 40/42 oy aldı, altısında da genel tercih 6/6. Hakemler yalnız sabit kareleri gördü; ilkinde bir dizilişte sıra karışmamıştı. Sınanabilir 100 puanlık ölçüt: `docs/BENCHMARK.md`. İki sürüm de (Gerçek ve Ayrışık) 24 Aralık'ta 98 aldı; sonraki yol ve oyun değişikliklerinden sonra kör oylama yinelenmedi. Hakemler ışık, cam ve şehir derinliğinde bunu, yere özgü ayrıntıda çoğunlukla diğerini önde buldu. Ayrıntı: `docs/OLCUTLER.md`.

## Kaynaklar
- Yollar ve binalar: © OpenStreetMap contributors, ODbL. `public/uzak.bin` ile `src/veri.json` içindeki yol ve şehir binaları bu veriden türetilmiştir ve ODbL altındadır. `src/veri.json` ayrıca aşağıdaki WorldCover ve ağaç boyu verisini (CC BY 4.0) ve Esri görüntüsü üzerinde elle okunmuş yeşil alan, yol yüzeyi ve bina çizimlerini içerir; bu çizimler ODbL kapsamında sunulmaz ve Esri kullanım koşulları ayrıca incelenmelidir.
- Bina yerleri: Esri World Imagery (Esri, Maxar, Earthstar Geographics) üzerinde ölçüm; görüntü depoda yer almaz
- Kat ve yükseklik: Skyscraper Center (CTBUH), ifm.gov.tr
- Arazi örtüsü: ESA WorldCover 2021, © ESA WorldCover project, Copernicus Sentinel verisi içerir (CC BY 4.0)
- Ağaç boyu: Meta ve World Resources Institute, High Resolution Canopy Height Maps (CC BY 4.0)
- Kampüs içi yeşil, yol yüzeyi ve çatı renkleri: aynı görüntüye bakılarak elle; otomatik görüntü sınıflandırması kullanılmaz
- Yükselti: Terrain Tiles, AWS Open Data
- Biçim için bakılan fotoğraflar (depoda yer almaz): Wikimedia Commons, liste `data/referans/kaynaklar.json`; ayrıca CTBUH/Turner ve ArchDaily'de yayımlanan fotoğraflar
- three.js (MIT), Instrument Sans (OFL)

## Bina ayrıntısının kaynağı
Ziraat, VakıfBank, Halkbank ve TCMB cepheleri Wikimedia Commons'taki açık lisanslı fotoğraflara bakılarak kuruldu. Caminin yan cephesinde ilk sürümde [ifm](https://omertekin2002.github.io/ifm) sitesindeki görünüme bakıldı; kodu ya da modeli kullanılmadı.
