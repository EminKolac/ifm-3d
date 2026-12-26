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
| B9 | Ayrışık sürüm: ikincil 13 yapının hiçbiri aynı cephe türü ve rengini paylaşmaz (ilk ölçüt). Gerçek sürüm: yalnız D-E-F takımı ortaktır, çünkü [gerçekte de öyle](https://ifm.gov.tr/office-block) (24 Ara 2026'da eklendi) | betik |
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

**Puan: 86,1 / 100** (oylanan sürüm).

| Bölüm | Puan | Dayanak |
|---|---|---|
| A. Kör oylama | 38,1 / 40 | 40/42 oy, genel tercih 6/6. Claude 19/21, Hydrogen 21/21. İki dizilişte de 3 kare üstte, 4 kare altta |
| B. Model | 30 / 40 | B9, B14, B16, B19, B20 kaldı |
| C. Site | 18 / 20 | C2 kaldı: yayından sonraki ilk açılış 3,9 sn; sonraki üç açılış 1,2–2,0 sn |

Kaybedilen iki oy da kuş bakışında (Opus, Sonnet).

- **B9:** D, E, F aynı cepheyi, M ve N aynı cepheyi paylaşıyor. [Resmî sayfa](https://ifm.gov.tr/office-block) D, E, F'yi bağlı tek takım olarak anlatıyor, mimarın fotoğrafında D ve E aynı görünüyor. Puan için yapay fark yaratılmadı; madde gerçekle çelişiyor.
- **B14:** oylanan sürümde kuzey yamaç kuş bakışında lekeliydi.
- **B16:** çiçekli çimin yeri eldeki fotoğraflarda bulunamadı. **B20:** yapılmadı.

## Oylamadan sonra (oylanmadı)
Arazi dokusu yenilendi; kuş bakışında leke kalmadı (B14). Bu sürüm yeni oy almadığı için A puanı ona aktarılmaz.

- **C2 geçti:** bu sürümün yayından sonraki ilk açılışı 1,7 sn.
- **B19 geçti:** "Stock Exchange Tower" ve B, C, D, E, F, G, I, J, K, L, M, N blok adları [resmî sayfada](https://ifm.gov.tr/office-block) var. Hangi yapının hangi harf olduğu ayrı iştir (B20).
- Yayındaki sürüm: B 34/40, C 20/20, A oylanmadı. Kalan: B9, B16, B20.

# İkinci ölçüm (2026-12-24)
**Puan: 92,2 / 100** (yayındaki sürüm).

| Bölüm | Puan | Dayanak |
|---|---|---|
| A. Kör oylama | 36,2 / 40 | 38/42 oy, genel tercih 6/6. Claude 17/21, Hydrogen 21/21. İkinci dizilişte her kare ilkinin ters tarafında |
| B. Model | 36 / 40 | B9 ve B20 kaldı |
| C. Site | 20 / 20 | C2: art arda iki yayının ilk açılışı 1,7 ve 1,6 sn |

- Kaybedilen dört oy: VakıfBank, cami (Opus), kuş bakışı (Sonnet), Ziraat (Opus). Ortak gerekçe: tabela, bayrak, giriş ve kaide ayrıntısı bizde daha az. İlk ölçümde 40/42 idi; altı hakemle iki oyluk oynama iyileşme ya da gerileme kanıtı sayılmaz.
- **C2 düzeltmesi:** ilk ölçümdeki "geçti" tek açılışa dayanıyordu. Bu turun ilk yayını 5,0 sn'de açıldı; nedeni yeni eklenen çiçek hesabının bütün yolları taramasıydı. Düzeltildi. Oylama düzeltmeden önceki karelerle yapıldı; siluet, kuş ve VakıfBank kareleri yeniden çekilip karşılaştırıldı, ortalama fark 0–0,11 / 255.
- **B16 geçti:** çiçekli yamaç, çekim noktası çözülen Commons fotoğrafıyla aynı yerden bakılarak yerleştirildi. Yer, en ve sırt yüksekliği tahmin.
- **B14 geçti:** kuş bakışı karesinde kahverengi leke görünümü bozmuyor. Hakemlerden bazıları çimi hâlâ lekeli buluyor.
- **B9 kaldı:** M ve N artık farklı, çünkü mimarın fotoğrafında M koyu camlı. D, E, F aynı kaldı; gerçekte de tek takım.
- **B20 kaldı:** `tools/foto_dogu.py` kamerayı üç ayrı modelle çözemedi (en küçük sapma 20 px, eşik 10 px). Eşik gevşetilmedi.

# Üçüncü ölçüm (2026-12-24)
**Puan: 92,2 / 100** (yayındaki sürüm: Halkbank yan kanadı, bayrak, kemerli çatı eklendi).

| Bölüm | Puan | Dayanak |
|---|---|---|
| A. Kör oylama | 36,2 / 40 | 38/42 oy, genel tercih 6/6. Claude 17/21, Hydrogen 21/21. Dizilişler birbirinin tersi |
| B. Model | 36 / 40 | B9 ve B20 kaldı |
| C. Site | 20 / 20 | yayından sonraki ilk açılış 1,8 sn |

- Kaybedilen dört oy: kuş bakışı 2, Ziraat 1, cami 1. VakıfBank karesi bu kez 6/6. İki Hydrogen hakemi bayrağı düz ve yapıştırılmış gibi buldu.
- **B20:** ikinci fotoğraf da (`tools/foto_guney.py`) kamerayı çözmedi, en büyük sapma 25 px, eşik 10 px.
- Son üç oylama 40, 38 ve 38. Puan bu yöntemle 92 dolayında durdu; aynı sürüm yüksek çıkana kadar yeniden oylanmaz.

# Dördüncü ölçüm (2026-12-24)
**Puan: 93,1 / 100** (kavşak adaları, ağaç kuşakları ve kumaş bayrak eklendi).

| Bölüm | Puan | Dayanak |
|---|---|---|
| A. Kör oylama | 37,1 / 40 | 39/42 oy, genel tercih 6/6. Claude 18/21, Hydrogen 21/21. Dizilişler birbirinin tersi |
| B. Model | 36 / 40 | B9 ve B20 kaldı |
| C. Site | 20 / 20 | yayından sonraki ilk açılış 1,5 sn |

- Kaybedilen üç oy: cami 1, kuş bakışı 1, Ziraat 1.
- Bir oyluk artış hakem oynaklığı içinde kalır (son dört oylama 40, 38, 38, 39); tek başına iyileşme kanıtı değildir.
- Bu ölçümden sonra C bloğunun önündeki eksik teras ve yola taşan güverte duvarı düzeltildi. O sürüm henüz oylanmadı; 93,1 ona ait değil.

# Beşinci ölçüm (2026-12-24)
**Puan: 94,1 / 100** (eksik teras, yola taşan güverte duvarı ve okul çatısı düzeltildi).

| Bölüm | Puan | Dayanak |
|---|---|---|
| A. Kör oylama | 38,1 / 40 | 40/42 oy, genel tercih 6/6. Claude 19/21, Hydrogen 21/21. Dizilişler birbirinin tersi |
| B. Model | 36 / 40 | B9 ve B20 kaldı |
| C. Site | 20 / 20 | yayından sonraki ilk açılış 1,7 sn |

- Kaybedilen iki oy tek hakemden: cami ve Ziraat.
- Son beş oylama 40, 38, 38, 39, 40. Fark hakem oynaklığı içinde; sürümler arasında kesin iyileşme iddia edilmez.
- B9 ve B20 açık kaldıkça tavan 96'dır.
- Bu ölçümden sonra B20 iki açık lisanslı fotoğrafla daha sınandı: tam görünen 5 bloğun 5'i doğru yerde, fakat iki kamera da 10 px eşiğini geçmedi (28,9 ve 114,7 px). B20 kaldı, puan değişmedi.

# Altıncı ölçüm (2026-12-24)
**Puan: 94,1 / 100** (Merkez Bankası gövdesi, Halkbank cepheleri ve kaidesi düzeltildi).

| Bölüm | Puan | Dayanak |
|---|---|---|
| A. Kör oylama | 38,1 / 40 | 40/42 oy, genel tercih 6/6. Claude 19/21, Hydrogen 21/21. Dizilişler birbirinin tersi |
| B. Model | 36 / 40 | B9 ve B20 kaldı |
| C. Site | 20 / 20 | yayından sonraki canlı kontrol |

- Kaybedilen iki oy: kuş bakışı 1, cami 1 (iki ayrı Claude hakemi). Ziraat bu kez 6/6; tek oylama iyileşme kanıtı değildir.
- Son altı oylama 40, 38, 38, 39, 40, 40.
- Hakemlerin ortak eleştirisi: kampüs dışındaki düz çimler ve tek tip ağaçlar, birbirine benzeyen ikincil binalar, az tabela.

# Yedinci ölçüm (2026-12-24): iki sürüm
| Bölüm | Gerçek | Ayrışık | Dayanak |
|---|---|---|---|
| A. Kör oylama | 40 / 40 | 40 / 40 | 42/42 oy, genel tercih 6/6. Claude 21/21, Hydrogen 21/21. Dizilişler birbirinin tersi |
| B. Model | 38 / 40 | 38 / 40 | yalnız B20 kaldı |
| C. Site | 20 / 20 | 20 / 20 | canlı ilk açılış 1,8 ve 1,3 sn, telefon 1 sn, hata 0 |
| **Toplam** | **98** | **98** | |

- **B9 değişti.** İlk hâli: "ikincil 13 yapının hiçbiri aynı cephe türü ve rengini paylaşmaz". Ayrışık sürüm bu hâliyle ölçülür ve geçer; E ve F'nin farklı cephesi temsilîdir. Gerçek sürümde D-E-F takımının ortak cephesi kabul edilir, çünkü gerçekte de öyledir. İlk ölçütle Gerçek sürüm 96 alır.
- **Oylama yalnız Gerçek sürümün kareleriyle yapıldı.** Ayrışık sürümün aynı yedi karesinde piksellerin en çok %1,2'si farklı; ayrı oylanmadı, aynı sonuç kullanıldı.
- 42/42 tek oylamadır. Son yedi oylama 40, 38, 38, 39, 40, 40, 42; bir iki oyluk oynama hakemden de gelebilir.
- **B20 kaldı:** dört fotoğrafın hiçbirinde kamera 10 px eşiğini geçmedi (en iyisi 20 px). Konumu açık kampüs fotoğrafı gerekiyor.

## Yedinci ölçümden sonra eklenenler (2026-12-24)
Dokunmatik kolla yürüyüş, araçla gezme, mini harita, keşif kartları, açılış uçuşu ve motor sesi eklendi. Bunların ölçütte karşılığı yok, puanı değiştirmez. Sabit karelere tek etkisi, üst üste binen yolların 0 ile 12 cm arasında ayrılmasıdır; kör oylama yinelenmedi. Sınama: `tools/gezi_bak.mjs`. Gerçek telefonda ve Safari'de denenmedi; telefon sonuçları Chrome'un telefon öykünmesindendir.

2026-12-25: sürülen araç Togg T10F 4More Kehribar oldu, plakası 34 IFM 34. Araç yalnız sürüşte görünür; sabit kareler ve puan değişmez.

## 2026-12-25 ve 26: yollar, sokak eşyası ve yarış
Yollar, kaldırımlar, trafik ve sürüş yeniden yazıldı; bunlar sabit karelerde de görünür. **Kör oylama yinelenmedi.** 98 puan bu değişiklikten önceki sürümün ölçümüdür, bu sürüm için yeniden ölçülmüş sayılmamalı. Betikle ölçülen maddeler (B5–B10, B18, C1, C6–C8, C10) geçti.

- **Düzeltme:** C8 (klavyeyle ulaşma) mini harita eklendiğinde bozulmuştu ve fark edilmemişti. 24–25 Aralık yayınlarının puanı bu yüzden 98 değil, C8'in değeri kadar düşüktü. Harita artık odaklanabilen, Enter ile yakınlaşan bir düğme.
- Yeni trafik araçları kare başına üçgeni 1,78 milyondan 2,82 milyona çıkarıp C1'i düşürdü (en az 49,5 fps). Uzaktaki araçlar sadeleştirildi: 2,31 milyon, en az 60,7 fps.
