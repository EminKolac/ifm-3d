# 100 puanlık benchmark (24 Ara 2026; model değişmeden önce yazıldı)
Önceki 72 puan takdirle verilmişti ve bununla kıyaslanamaz. Maddeler sonradan gevşetilmez; değişirse eski hâli ve nedeni yazılır. Bir madde ya tam puan alır ya 0.

## A. Kör oylama: 40 puan
Altı yapay zekâ hakemi (3 Claude, 3 Hydrogen), yedi görünüm. Puan = 40 × oy / 42. A/B sırası her dizilişte en az 3, en çok 4 karede üstte olacak. Bir sürüm yalnız bir kez oylanır. Aynı kareler sonuç beğenilmediği için yeniden oylanmaz.

## B. Model: 40 puan (20 madde × 2)
| No | Madde | Nasıl sınanır |
|---|---|---|
| B1 | TCMB'de kapı, saçak ve giriş ayrıntısı | yakın kare |
| B2 | Ziraat'te giriş | yakın kare |
| B3 | Halkbank'ın iki kulesinde giriş | yakın kare |
| B4 | VakıfBank'ın iki kulesinde giriş | yakın kare |
| B5 | G, Borsa, I, J ve Kuveyt Türk'te giriş | betik + kare |
| B6 | B, C, K, L, M, N'de giriş | betik + kare |
| B7 | D, E, F'de giriş | betik + kare |
| B8 | En az 8 yapıda düz yazı ad tabelası (logo yok) | betik |
| B9 | İkincil 13 yapının hiçbiri aynı cephe türü ve rengini paylaşmaz | betik |
| B10 | Güvertede eşyasız en büyük boş dairenin yarıçapı en çok 14 m | betik |
| B11 | Kuş bakışındaki düz gri blok ayrıntılı | kare |
| B12 | 1.500 m² üstü bütün şehir çatılarında donanım | betik |
| B13 | Kampüse 400 m içindeki yeşil eteklerde hektara en az 40 ağaç ya da çalı | betik |
| B14 | Çimde kahverengi lekeler görünümü bozmuyor | kare |
| B15 | Kamera karelerinde 30 m'den uzun derzsiz istinat duvarı yok | betik + kare |
| B16 | VakıfBank önündeki çiçekli eğimli çim | fotoğrafla kare |
| B17 | Kampüs çevresindeki kavşaklarda yaya geçidi | kare |
| B18 | Zemin katlarda oturma ya da kafe düzeni, en az 6 yerde | betik |
| B19 | Bütün bina adları kaynakla doğrulanmış | kaynak linki |
| B20 | Blok eşlemesi fotoğraf kamerasıyla sınanmış | betik |

## C. Site: 20 puan (10 madde × 2)
| No | Madde |
|---|---|
| C1 | Dokuz ölçüm noktasının hepsinde en az 58 kare/sn |
| C2 | Canlı sitede ilk kare 3 sn içinde |
| C3 | İndirilen veri en çok 2 MB |
| C4 | İşlev testleri 16/16 |
| C5 | Boy sınaması 21/21 |
| C6 | Konsol hatası ve eksik dosya 0 |
| C7 | Telefonda yatay taşma yok, düğmeler en az 40 px |
| C8 | Bütün denetimler klavyeyle kullanılabilir |
| C9 | Hareketi azalt ayarına uyuluyor |
| C10 | Türkçe ve İngilizce eksiksiz |

## Birinci ölçüm (24 Ara 2026)
Betik: `tools/benchmark.mjs`. Kapı yerleri, güvertedeki 209 saksı ve oturma adası ile yamaçtaki 776 bitki temsilîdir; gerçek yerleri okunamadı.

- **Geçen:** B1–B8, B10–B13, B15, B17, B18, C1, C3–C10. En büyük boş daire 35,6 m'den 12,0 m'ye indi (betik).
- **B19:** 21 yapı ve caminin adı kaynak linki taşıyor. Kuveyt Türk Kulesi'nin eski adı İş Kulesi projesi ([ifm.gov.tr](https://ifm.gov.tr/office-block)); fotoğraftaki İş GYO tabelası bundan. "Borsa Kulesi" ve harfli blok adları için ada özel kaynak yok: 0 puan.
- **B9, 0 puan:** D, E, F aynı cepheyi, M ve N aynı cepheyi paylaşıyor. Mimarın fotoğrafında D ve E gerçekte de aynı. Puan için yapay fark yaratılmadı.
- **B14, 0 puan:** kuzey yamaç kuş bakışında lekeli.
- **B16, 0 puan:** çiçekli çimin yeri eldeki fotoğraflarda bulunamadı.
- **B20, 0 puan:** yapılmadı.
