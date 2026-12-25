# Yer seviyesi fotoğraf kaynakları (24 Ara 2026)
Fotoğraflar yalnız bakmak içindir, depoya konmaz. Commons kareleri lisansına göre atıfla kullanılabilir.

## Kör karşılaştırmada kaybettiren eksikler ve bulunan kaynak
SP = [SP Architects, Istanbul Financial Center](https://spdo.com.tr/project/istanbul-financial-center/) · OP = [Onur Peyzaj](https://www.onurpeyzaj.com/projeler/istanbul-finans-merkezi)

| Eksik | Fotoğrafta görülen | Kaynak |
|---|---|---|
| Cami | Kabuk ince yatay derzli beyaz panel; ön yüzde altıgen geometrik kafes, dar üçgen pencereler. Altında iki katlı beyaz yapı, dikmeler, cam merdiven kulesi, teras bahçesi | SP FacadeDetail2, GeneralView2 |
| Kaide yüzleri | E/F tarafı: üst sıra ince dikey kanatlar, zeminde yüksek açıklıklar ve geometrik kafes, taş çerçeveli büyük giriş | SP FacadeDetail, FacadeDetail4, GeneralView4 |
| İkincil bina farkları | M: beyaz ızgara, koyu gri dikey blok, üstünde geometrik desen, geniş saçak. Diğerleri: pembe-gri taş, koyu cam, beyaz ızgara | SP FacadeDetail2, Landscape3, Cover |
| Meydan döşemesi | Koyu gri, orta gri ve kırık beyaz dikdörtgen taşlardan dama düzeni; ahşap oturmalı bank, alçak çalı | SP Landscape3 |
| Çökük avlu | Beyaz eğrisel parapet, cam korkuluk, altta revaklı çarşı, oval bitki adası | SP ShoppingMall, RetailOffices, Landscape2; OP p046 |
| Batı eteği (Ziraat ve E önü) | Zikzak yüzlü beyaz istinat duvarı, rampalar, şerit bahçeler, üstte çim teras | SP Landscape, GeneralView4 |
| Pavyonlar | İnce geniş saçak, ahşap dikmeler, cam ve gri panel | SP Landscape2, Landscape3 |
| Kule kaideleri | Halkbank, VakıfBank ve TCMB'nin alt bölümleri | Commons: [Halk](https://commons.wikimedia.org/wiki/Category:Halk_Towers), [Vakıf](https://commons.wikimedia.org/wiki/Category:Vak%C4%B1f_Towers), [CBRT](https://commons.wikimedia.org/wiki/Category:CBRT_Tower), [Ziraat](https://commons.wikimedia.org/wiki/Category:Ziraat_Towers) |

## Modele işlenenler (`src/ayrinti.js`, `src/cami.js`)
İşlendi: cami cephesi, alt yapısı ve minaresi; E/F ve D kaide yüzleri ile bir taş giriş; E/F önündeki üçgen yüzeyli duvar; koyu desenli yüz ve camlı kademeler; bir alanda dama döşeme; avlularda cam korkuluk; ağaç saksıları; pavyon ahşabının rengi.
Sonradan işlendi (`src/bahce.js`): E/F önündeki teras, rampa duvarları ve kaide çatısı bitkileri; plan çizgileri uydudan okundu, yükseklikler tahmin. Rampanın eğimi yapılmadı, yüzey düz.
Son olarak işlendi: avlu altındaki çarşı ve taş ayaklar, iki kademeli pavyon saçağı, VakıfBank'ın gri-yeşil camı ve koyu kanatlı alt cephesi; derinlikler tahmin.
Yamaç ve bahçe (`src/cicek.js`): VakıfBank önündeki çiçekli eğimli çim [Commons karesinden](https://commons.wikimedia.org/wiki/File:Vak%C4%B1fbank_genel_m%C3%BCd%C3%BCrl%C3%BC%C4%9F%C3%BC.jpg) (CC BY-SA 4.0, 2024-08-11). Çekim noktası kulelerden çözüldü (`tools/foto_cicek.py`, en büyük sapma 18 px). Şeritlerin sırası ve rengi fotoğraftan; yeri, eni ve 3,2 m'lik sırt yüksekliği tahmin. Batı kapısındaki çiçek tarhları SP Cover'dan, yeri tahmin.
M Blok koyu cam, C Blok uzun balkonlu ve ortası kapılı yapıldı (SP GeneralView, GeneralView2); ölçüler tahmin.
Halkbank yan binasının güneydoğu kanadı eklendi: uydu karesinde VakıfBank'ın çatısı örttüğü için kaçmıştı; [OSM way 1312252006](https://www.openstreetmap.org/way/1312252006) (© OpenStreetMap katkıcıları, ODbL) planından alınıp kule konumuna hizalandı, iki fotoğrafta da görünüyor. Bayrak ve önündeki dalgalı beyaz kemerler [Commons karesi](https://commons.wikimedia.org/wiki/File:Istanbul_Finance_Center_skyscraper_area.jpg) ile SP GeneralView'dan; kemerler önce çalı sırası sanılmıştı. Bayrağın boyu ve kemer yüksekliği tahmin.
Kuzey ve doğudaki kavşak adaları ile ağaç kuşakları (`src/kuzey.js`): sınırlar uydu karesinden elle okundu, tek tek ağaçların yeri ve boyu temsilî.
C bloğunun önündeki taş teras (`tools/hazirla.py`): sınırı 9 Haz 2025 uydu karesinden okundu; güverte sınırı çevre yolunun dışında kesildi.
Merkez Bankası'nın kuzeydoğusundaki okul yapısı (OSM way 883278838, 2 kat): çatı bölmeleri ve avluları 9 Haz 2025 uydu karesinden; kot farkları ve cephe temsilî.
İşlenmedi: kule kaidelerinin yakın ayrıntısı.

Koyu desenli yüz, tabloda M yazsa da modelde caminin yanındaki N bloğuna kondu. Blok eşlemesi konuma göre gözle yapıldı. Kamera hesabı denendi (`tools/foto_dogu.py`): düz, silindirik ve kaydırmalı üç modelde de kulelerin en büyük sapması 20 px'in altına inmedi, eşik 10 px'ti. İkinci fotoğraf (SP GeneralView, `tools/foto_guney.py`) da çözülemedi: en büyük sapma 25 px. Eşleme kamerayla doğrulanmış sayılmaz.

**B20, üçüncü ve dördüncü fotoğraf (24 Ara 2026).** İkisi de Wikimedia Commons'tan, CC BY-SA 4.0; yalnız ölçüldü, depoda yok. Kural çözümden önce yazıldı: 1920 px genişlikte kule sapması < 10 px.
- [Finans Merkezi](https://commons.wikimedia.org/wiki/File:Finans_Merkezi.jpg) (2024-10-12, kuzeydoğudan, `tools/foto_kuzey.py`): J, I ve Borsa doğru yere düştü (3/3), fakat en büyük kule sapması 28,9 px. **Kaldı.** En büyük iki sapma Halkbank kulelerinin sol köşelerinde.
- [Finans Merk](https://commons.wikimedia.org/wiki/File:Finans_Merk.jpg) (2024-08-29, güneydoğudan, `tools/foto_guneydogu.py`): K ve N doğru yere düştü (2/2), fakat en büyük kule sapması 114,7 px (VakıfBank 1'in tepesi). **Kaldı.**
- Birinci kareden okunan çatı üstleri modelden yüksek: J 122 (model 105), I 101 (87), Borsa 130 (120), D 136 (116), Kuveyt Türk 85 m (75). Okuma çatı saçağını da içeriyor ve kamera eşiği geçmedi; bu yüzden modele işlenmedi.
- Güncel OpenStreetMap kaydında harfli blok adı yok; kuleler, cami ve istasyon adlı.

**Merkez Bankası kulesi ve Halkbank cepheleri (24 Ara 2026, `src/kampus.js`).**
- Genişlik: uydu karesinde külah saçağı yüzden yüze yaklaşık 47 m, gövde çıkmaları yaklaşık 53 m. Modelde gövde 51–52,5, saçak 46,6 m. OpenStreetMap planı 45 m, yani daha dar. Belirsizlik 3 m.
- **Düzeltme:** aynı gün önce 41 ve 47 m yazılmıştı. Kesilen uydu kareleri dikeyde 1,32 kat basıktı (derece izdüşümü); doğru izdüşümle yeniden ölçüldü. Aynı hata okul çatısındaki bölmeleri ve `src/kuzey.js` ağaç adalarını da kaydırmıştı, ikisi de düzeltildi. Bina çatıları doğru karenin üstüne çizilip sınandı, onlarda kayma yok.
- Kademe kotları (97, 213, 253, 273 m): yukarıdaki Finans Merkezi karesi ile [uzak siluet karesinin](https://commons.wikimedia.org/wiki/File:Istanbul_Financial_Center_and_the_skyline_of_the_Atasehir_district_on_the_Asian_side_of_Istanbul.jpg) ortalaması. İki kare 14 m'ye kadar ayrılıyor; belirsizlik 10 m.
- Finans Merkezi karesi 48 ve 54–55 m veriyor, uyduyla uyumlu. Kamerası eşiği geçmediği için genişlik ondan alınmadı.
- Halkbank: güneydoğu yüzleri ve A kulesinin kuzeydoğu yüzü kuşaklı, B kulesinin kuzeydoğu yüzü düz dikey (fotoğraftan). Kuzeybatı yüzleri ve B'nin güneybatısı hiçbir karede net değil; dikey varsayıldı.
- Halkbank kaidesi: Finans Merkezi karesi ile [bir başka Commons karesinden](https://commons.wikimedia.org/wiki/File:Istanbul_Finance_Center_skyscraper_area.jpg): bej çerçeve, boydan dikey cam, altta geri çekik kat ve kalın kolonlar. Ölçüler gözle.

## Sürülen araç: Togg T10F 4More Kehribar
- Kehribar bir renk değil, seridir. Resmî karelerden ([Togg](https://togg.com.tr/t10f), [Teknoblog haberi](https://www.teknoblog.com/togg-t10f-kehribar-serisi-ni-tanitti/)) alınanlar: gri gövde, siyah tavan, siyah jant; bakır rengi ayna, yan cam çıtası, amblem ve ön alt çıta. Kareler depoya konmadı.
- Biçim: Commons'taki CC BY-SA 4.0 kareler, en çok [2233](https://commons.wikimedia.org/wiki/File:Togg_T10F_IAA_2025_DSC_2233.jpg) ve [2236](https://commons.wikimedia.org/wiki/File:Togg_T10F_IAA_2025_DSC_2236.jpg). Yalnız bakıldı, doku olarak kullanılmadı.
- Ölçü: 4830 × 1881 mm, dingil 2890 mm, lastik 235/50 R19 ([evkx](https://evkx.net/models/togg/t10f/t10f_4more_awd/specifications/), [auto-data](https://www.auto-data.net/en/togg-t10f-88.5-kwh-435hp-awd-55316); arama özetinden, sayfalar açılıp okunmadı). Yükseklik kaynaklarda 1549–1559 mm; 1555 alındı.
- Varsayım: iz genişliği, boya ve bakır tonları, Kehribar'ın arkadan görünüşü (seriye ait arka kare bulunamadı).

## İşe yaramayanlar
- [Panoramax](https://panoramax.xyz/): çevrede 93 kare var (CC BY-SA 4.0, çoğu Nis 2026). Hepsine bakıldı; kamera yola yan bakıyor, kampüs görünmüyor. Yalnız doğu çevresi için kullanılabilir.
- OpenStreetMap: 211 öğe. Giriş, merdiven, cephe malzemesi ve renk etiketi yok. Dört istinat duvarı kayıtlı; kampüse yakın olanı kuzeydoğuda (x 29–46, y 212–365) ve 10 m yüksek ([way 1080250463](https://www.openstreetmap.org/way/1080250463)). Modelle karşılaştırılmadı.
- KartaView (`api.kartaview.org`, 24 Ara 2026): 25 noktada 490 m yarıçapla 142 kare döndü, hepsi 2017–2021 tarihli. Kampüsün bitmiş hâlini göstermezler; karelere tek tek bakılmadı. Mapillary: anahtar istiyor, denenmedi.
- Commons konum araması (3 km, ilk 100 sonuç; en yakın 60'ının adına bakıldı): kampüs içinde görünen iki kare kişisel şantiye fotoğrafı, kullanılmadı.
- Bazı kareler işlenmiş çizimdir (SP Render, GeneralRender); gerçek sayılmaz.

## Google Earth ve Street View: kullanılmıyor
[Google'ın görüntü kuralları](https://about.google/brand-resource-center/products-and-services/geo-guidelines/) Google Earth çıktısından 3B model yapmayı ve Street View görüntüsünden çizim ya da veri çıkarmayı yasaklıyor; ticari olmayan projeler de dahil.
