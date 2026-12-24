# Geçme ölçütleri (işten önce yazıldı, 24 Ara 2026)
Referans: https://omertekin2002.github.io/ifm (lisans yok: kod, model ve ayar kopyalanmaz)

| Ölçüt | Referans | Hedef |
|---|---|---|
| İlk yükleme (ağ) | ~13,0 MB | ≤ 3 MB |
| Cam | yansımasız, düz | gökyüzünü yansıtan, içi görünen |
| Gün/gece | yok | kesintisiz saat, geceleri yanan pencereler |
| Ortam gölgesi | yok | var |
| Hareket | yok | trafik ve bulut |
| Dil | İngilizce | Türkçe + İngilizce |
| Bina bilgisi | yalnız ad | tıkla: yükseklik, kat, kaynak |
| Kampüs geometrisi | çok ayrıntılı | ilk sürümde geçilmez; TCMB kulesi yakın ayrıntı |
| Akıcılık (M4) | ölçülecek | ≥ 50 fps, 1440x900 |
| Konsol hatası | 0 | 0 |

## İkinci tur: bina ayrıntısı (24 Ara 2026; ilk geometri kurulduktan sonra, hız ve tıklama ölçümünden önce yazıldı)
| Ölçüt | Hedef |
|---|---|
| Ziraat | iki fıçı kaide bronz çıtalı, eğik metal çerçeve, cam bağlantıda ad tam okunur, kulelerde panjurlu omurga |
| VakıfBank | dışa yükselen kaburgalı saçak, üstünde cam kat ve ad; kulede kıvrım çizgileri, testere dişi yansıma yok |
| Cami | kemerli dört yüz, kafes alınlık, kare minare |
| TCMB | pavyonlarda yüksek kapı açıklıkları, girişte saçak, cam külahlar |
| Ofisler | en az dört farklı cephe tipi, zemin kat vitrini |
| Hız | 8 görünümün hepsi ≥ 50 fps (M4, 1440x900), toplam ≤ 3 MB, 0 konsol hatası, 14/14 tıklama testi |

## Üçüncü tur: gerçek veri (24 Ara 2026; veri dosyası kurulduktan sonra, son test ve hız ölçümünden önce yazıldı)
| Ölçüt | Hedef |
|---|---|
| Yükseklik | modeldeki boy veri dosyasıyla ≤ 1 m fark (`tools/dogrula.mjs`) |
| Kaynak | 21 binanın hepsinde tür, pay ve bağlantı |
| Uydurma öğe | cam kubbeler, hayalî bahçeler, tenteler, altın kapılar, bank ve lambalar yok |
| Tıklama | önceki 14 test + 21 bina kendi verisini gösterir |
| Hız | 8 görünüm ≥ 50 fps, toplam ≤ 3 MB, 0 konsol hatası |

## Dördüncü tur: görünüşü fotoğrafa yaklaştırma (24 Ara 2026; değişiklikten önce yazıldı)
| Ölçüt | Hedef |
|---|---|
| VakıfBank | düz üçgen camlar, sağa yatık parlak ve dike yakın koyu çizgiler, belden ince (r06 fotoğrafı) |
| Ofisler | D/E/F koyu cam ve vizon taş kaide; Borsa'nın güneybatısı beyaz, gerisi vizon; C'de turkuaz cam ve köşe balkonu |
| Ziraat | gümüş kat çizgileri, vizon kaide çıtaları |
| Meydan | tek ağaç sırası, uydudaki kıvrımlı yataklar, duvarları ahşap pavyonlar |
| Zemin | kampüs içi yeşil uydudan, çevre ESA WorldCover'dan, ağaçlar ağaç boyu verisinden |
| Karşılaştırma | en az üç gerçek fotoğrafla yakın açıdan yan yana |
| Koruma | 15/15 test, boylar ≤ 1 m, ≥ 50 fps, ≤ 3 MB, 0 konsol hatası |
| Ağaç (sayımdan önce yazıldı) | önceden bakılmamış uydu kesitlerinde her kaynağın işaretlerinin ≥ %80'i ağaç tacı; geçmeyen kaynak modelden çıkar |
| Kamera | karşılaştırma açısı kule tepelerinden hesaplanır, göz kararı değil |

### Dördüncü tur sonucu
- Otomatik ağaç bulucu iki kez sınandı: %67, sonra %78. Ölçüt %80 olduğu için çıkarıldı; gözle geçen üç kesit kaldı. Ağaç boyu verisi yaklaşık %92 ile geçti.
- Fotoğraf 25: altı kule tepesi 2-14 px (800 px genişlik). Fotoğraf r06: açı yaklaşık. Fotoğraf 18: yakın açı. Fotoğraf 30: kamera çözülemedi, karşılaştırma yapılmadı.
- Cami alt katı: fotoğraf kanıtı bulunamadı, eklenmedi.

## Beşinci tur: meydan ve sokak seviyesi (24 Ara 2026; değişiklikten önce yazıldı)
| Ölçüt | Hedef |
|---|---|
| Dayanak | her öğe gerçek fotoğrafta ya da uyduda görünür; resmî tasarım çizimi yalnız biçim için; referans site kaynak değildir |
| Esri | otomatik çıkarılan yeşil, kuru alan, yol yüzeyi, ağaç ve çatı rengi 0 adet; yalnız elle okunan noktalar |
| Meydan | çökük avlular, duvarları, ağaç sırası, çitler, oturma alanları ve taşıt yolu yüzeyi uyduyla üst üste oturur |
| Yürüyüş | avluya düşülmez, bitkiden başka engelin içinden geçilmez |
| Koruma | 15/15 test, 21/21 boy, ≥ 50 fps, ≤ 3 MB, 0 konsol hatası |

### Beşinci tur sonucu
| Ölçüt | Sonuç |
|---|---|
| Dayanak | Avlular, pavyonlar, ağaç sırası, çim, koyu yüzeyler ve alçak yapıların yeri uyduda elle okundu. Pavyon biçimi, avlu duvarı ve çit Turner/CTBUH fotoğrafında, güneydeki büyük avlu İFM çiziminde de görünüyor. Üretilenler ayrı: çalı dizileri, avlu kenarı çitleri, 20 şemsiyenin tek tek yeri, alçak yapıların duvarı. |
| Esri | Otomatik sınıflandırma 0. 64 fidan eski otomatik işaretlerle örtüştüğü için atıldı; çatılar dört malzeme tonuna indirildi. |
| Meydan | Çizgiler uydu karesinin üstüne bindirildi. İlk denemede 12 piksel (4 m) kayan ağaç sırası ve dört yüzey, 4-8 m kayan iki pavyon bulundu ve düzeltildi. Kalan sapma gözle küçük, metre olarak ölçülmedi. |
| Yürüyüş | 64 noktalık test eklendi: avlu, pavyon ve masaya girilemiyor. |
| Koruma | 16/16 test, 21/21 boy, 60,7–61,3 fps, dist 1,5 MB, 0 hata |

Eksik: avlu derinliği ve alçak yapı boyları ölçülmedi. Kuzey meydanı ana meydanla aynı kotta sayıldı; bu yüzden batı kenarında yaklaşık 6,5 m duvar oluştu, gerçeği doğrulanmadı. Turkuaz yüzeyin cam mı su mu olduğu bilinmiyor. 30 no'lu fotoğrafın açısı tutturulamadı, önünü kule kapatıyor.

## Altıncı tur: referansı geçmek (24 Ara 2026; değişiklikten önce yazıldı)
| Ölçüt | Hedef |
|---|---|
| Kör karşılaştırma | 7 aynı konulu görünüm, sırası rastgele A/B, kime ait olduğu söylenmez. Üç ayrı hakemin her biri genelde bizimkini seçer ve görünüm bazında toplam 21 oyun en az 14'ü bizde olur |
| Zayıf görünüm | hiçbir görünüm üç hakemin üçünde birden kaybedilmez |
| Veri | yeni öğe açık veriden ya da elle okunan görüntüden gelir; canlılık için eklenen insan ve araçlar ayrıca belirtilir |
| Koruma | 16/16 test, 21/21 boy, ≥ 50 fps, ≤ 3 MB, 0 konsol hatası |
Yayın (GitHub) bu ölçütün dışında, kullanıcı onayı bekler.

### Sonuç: GEÇMEDİ
Hakemler yapay zekâ modelidir (ikisi Opus, biri Sonnet), her turda yeni açıldı; gerçek kullanıcı değildir. Oy, bizi seçen görünüm sayısıdır.

| Tur | Oy | Genelde bizi seçen hakem | Not |
|---|---|---|---|
| Başlangıç | 14 oyda 3 | 0/2 | iki hakem |
| 1 | 12/21 | 1/3 | |
| 2 | 8/21 | 0/3 | |
| 3 | 7/21 | 0/3 | beş görünümün kamerası da değişti |

Son tur, görünüm başına üç oyda: TCMB 3, siluet 2, meydan 1, VakıfBank 1, Ziraat 0, cami 0, kuş bakışı 0.

- Zayıf görünüm ölçütü de geçmedi: Ziraat, cami ve kuş bakışı üç turda da hiç oy almadı.
- Oy turlar ilerledikçe düştü. Hakemler her turda yenilendiği için farkın ne kadarı değişiklikten, ne kadarı hakemden geliyor ayrılamıyor. En iyi turu sonuç saymıyoruz.
- Üç hakem de son turda aynı ayrımı yaptı: bizimki daha iyi görüntü, diğeri yerin daha iyi modeli.
- Kaybettiren: sokak ve kaide düzeyi (giriş, merdiven, teras, tabela), birbirine benzeyen ikincil binalar, sade cami, lekeli arazi, gölgede kararan cepheler.
- Koruma ölçütü geçti: 16/16 test, 21/21 boy, ~61 fps (bu Mac), 1,6 MB, 0 konsol hatası.
- Boy düzeltmesi: önceki 21/21 sonucu yanlıştı. Kontrol dairesi kulenin tamamını görmüyordu; Ziraat'in tacı kayıttan 8,8 m, VakıfBank uçları yaklaşık 2 m yüksekti. Kontrol genişletildi, model düzeltildi.
- Kaybettiren ayrıntılar uydudan görünmüyor: kaide yüzleri, girişler, caminin duvarları, ikincil binaların farkları. Gerçek veri kuralıyla bunlar yerden ya da eğik açıdan çekilmiş fotoğraf ister. Hakemler diğer modeli logolarından ötürü de beğendi; bu projede banka logosu kullanılmıyor.
- Kuş bakışında yeni kamera, işlenmemiş güney arazisini öne, yeni kuzey bahçelerini uzağa aldı. Başka bir tur olursa kameralar sabit kalmalı.

## Yedinci tur: fotoğraftan ayrıntı (24 Ara 2026; model değiştikten sonra, hakemlerden önce yazıldı)
Altıncı tur üç hakkını kullanıp geçemedi. Bu tur yeni bir kaynakla açıldı: mimarın ve peyzajcının yer seviyesi fotoğrafları (`FOTO_KAYNAKLAR.md`). Eşikler altıncı turla aynı, kameralar sabit, hakem brifi aynı, hak tek: sonuç ne çıkarsa yazılır, aynı modelle yeniden oylanmaz.

| Ölçüt | Hedef |
|---|---|
| Kör karşılaştırma | 3 hakemin 3'ü genelde bizi seçer, 21 oyun en az 14'ü bizde |
| Zayıf görünüm | hiçbir görünüm 0/3 kalmaz |
| Koruma | 16/16 test, 21/21 boy, ≥ 50 fps, ≤ 3 MB, 0 konsol hatası |

### Yedinci tur sonucu: GEÇTİ
Hakemler yapay zekâ modelidir (iki Opus, bir Sonnet), gerçek kullanıcı değildir.

| Ölçüt | Sonuç |
|---|---|
| Kör karşılaştırma | 15/21 oy, genelde 3/3 hakem bizi seçti |
| Görünüm başına (üç oyda) | siluet 3, TCMB 3, VakıfBank 3, meydan 2, cami 2, Ziraat 1, kuş bakışı 1 |
| Koruma | 16/16 test, 21/21 boy, ~61 fps (bu Mac), 1,6 MB, 0 konsol hatası |

- Fark dar: eşik 14'tü, iki hakem genel tercihine 5 üzerinden 3 güven verdi, üçüncüsü güven belirtmedi. Aynı iki hakem, yere özgü ayrıntı görüntü kalitesinden önemli sayılırsa diğer modeli seçeceğini yazdı.
- Artışın hepsi değişiklikten gelmiyor olabilir. VakıfBank bu açıdan neredeyse aynı kaldığı hâlde 1'den 3'e çıktı; hakemler arası oynama bu kadar olabiliyor. Aynı modelle yeniden oylanmadı.
- Diğer modelin üstün bulunduğu yerler: Ziraat kaidesi ve girişleri, kuş bakışında bahçe ve çatı yoğunluğu, tabela ve logolar.
- Bizde kalan eksikler: geniş boş döşeme, birbirine benzeyen ikincil binalar, lekeli arazi, tekrarlı çevre duvarı.

## Sekizinci tur: batı eteği ve kuş bakışı (24 Ara 2026; model değiştikten sonra, hakemlerden önce yazıldı)
Neden: Ziraat ve kuş bakışı 1/3'te kalmıştı. Değişen: E/F önündeki teras, duvar ve rampa, TCMB kuzeyindeki şeritler, kaide çatısı bitkileri, döşeme ve çim rengi. Eşikler, kameralar ve hakem brifi aynı; tek oylama yapılır ve sonuç yedinci turdan kötü çıksa da yazılır.
Ek hedef: Ziraat ve kuş bakışı en az 2/3.

### Sekizinci tur sonucu: GEÇMEDİ
Hakemler yine yapay zekâ modelidir (iki Opus, bir Sonnet).

| Ölçüt | Hedef | Sonuç |
|---|---|---|
| Oy | en az 14/21 | 13/21, geçmedi |
| Genel tercih | 3/3 | 2/3, geçmedi |
| Zayıf görünüm | hiçbiri 0/3 değil | geçti (en düşük 1/3) |
| Ek hedef | Ziraat ve kuş bakışı en az 2/3 | Ziraat 2/3 geçti, kuş bakışı 1/3 geçmedi |
| Koruma | aynı | 16/16 test, 21/21 boy, 57-62 fps, 1,6 MB, 0 hata |

Görünüm başına: siluet 3, TCMB 3, Ziraat 2, cami 2, meydan 1, VakıfBank 1, kuş bakışı 1.

- Model yedinci turdan beri fotoğrafa göre geliştiği hâlde oy 15'ten 13'e indi. VakıfBank karesi çok az değişti ama 3'ten 1'e düştü. Yani üç hakemle ölçümün oynaması, bu iki tur arasındaki farktan büyük; yedinci turun "geçti" sonucu tek başına üstünlük kanıtı değildir.
- İki turun toplamı 28/42 oy ve 5/6 genel tercih. Bu toplam önceden konmuş bir ölçüt değildir, yalnız bilgi verir.
- Aynı modelle yeniden oylanmadı.

## Sekizinci turdan sonra (24 Ara 2026; oylanmadı)
Fotoğrafa göre değişti: avluların altındaki çarşı, pavyon saçakları ve ahşap çıtaları, ağaç sırası yanındaki yol, eksenin sağındaki bloğun taş rengi, VakıfBank camı ve altındaki kanatlı cephe. 16/16 test, 21/21 boy, ~61 fps, 0 konsol hatası. Bu sürüm kör karşılaştırmaya girmedi; yukarıdaki oylar önceki sürüme aittir.

## Dokuzuncu tur: yayındaki sürüm, altı hakem (24 Ara 2026; hakemlerden önce yazıldı)
Üç hakemle ölçüm fazla oynadığı için hakem sayısı ikiye katlandı: üçü önceki düzenle aynı (Opus, Sonnet, Opus), üçü başka model ailesinden (Hydrogen). A/B sırası iki ayrı dizilişle verilir. Kameralar ve brif aynı, tek oylama yapılır.

| Ölçüt | Hedef (oranlar öncekiyle aynı) |
|---|---|
| Oy | en az 28/42 |
| Genel tercih | 6/6 |
| Zayıf görünüm | hiçbir görünüm 0/6 değil |

**Sonuç: GEÇTİ.** Oy 37/42, genel tercih 6/6, en zayıf görünüm kuş bakışı 4/6.

| Görünüm | Siluet | Meydan | TCMB | Ziraat | VakıfBank | Cami | Kuş bakışı |
|---|---|---|---|---|---|---|---|
| Oy (6 üzerinden) | 6 | 6 | 6 | 5 | 5 | 5 | 4 |

- Hakem ailesine göre: Claude 16/21, Hydrogen 21/21.
- Düzen kusuru: birinci dizilişte rastgele sıra bu modeli yedi karenin yedisinde alta koydu; iki hakem bunu yazdı. O diziliş 17/21, karışık diziliş 20/21 verdi.
- Hakemler yapay zekâ modelidir, yalnız sabit kareleri gördü; insan oyu ve gezinme deneyimi ölçülmedi.
- Hakemlerin yazdığı zayıflıklar: geniş boş döşeme, sade girişler ve tabela eksikliği, birbirine benzeyen ikincil binalar, kuş bakışındaki gri blok, lekeli çim.
