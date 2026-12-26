# Oyun ufku ve ölçütü

**Bugün: 20 / 100** (2026-12-26, canlı sitede ölçüldü). On alan, kırk madde, her biri 2,5 puan. Bir madde ya geçer ya kalır.

Bu puan `BENCHMARK.md`'deki 100 puandan ayrıdır. Oradaki kampüs modelinin gerçeğe benzerliğini, buradaki oyunu ölçer.

| Alan | Bugün | İş |
|---|---|---|
| A. Sürüş hissi | 2 / 4 | orta |
| B. Yarış ve rakipler | 1 / 4 | orta |
| C. Çarpışma ve trafik | 0 / 4 | büyük |
| D. İlerleme ve ödül | 1 / 4 | orta |
| E. Gerçek şehir görevleri | 0 / 4 | orta |
| F. Tekrar oynama ve paylaşma | 0 / 4 | orta |
| G. Yaşayan şehir | 1 / 4 | büyük |
| H. Ses ve müzik | 1 / 4 | orta |
| I. İlk dakika ve erişim | 1 / 4 | küçük |
| J. Akıcılık ve sağlamlık | 1 / 4 | küçük |

## Sıra
| Aşama | Amaç | Maddeler | Bitince puan |
|---|---|---|---|
| Bugün | | A1, A2, B2, D1, G2, H1, I1, J1 | 20 |
| 1. Adil ve sağlam | Kazanılabilen yarış, birbirine girmeyen araçlar, oyun kolu, kaybolmayan kayıt | B1, C2, A3, D2, E4, I3, J2, J3 | 40 |
| 2. Bir daha oynatan | Yeni araçlar, yarış türleri, ödüller, hayalet ve meydan okuma bağlantısı, müzik | A4, B3, B4, C4, D3, D4, F1, F2, H2, H4, I2 | 67.5 |
| 3. Yaşayan İstanbul | Gerçek duraklarla görevler, ışıkta duran trafik, yağmur, otobüs, yayalar | C1, C3, E1, E2, E3, F3, F4, G1, G3, G4, H3 | 95 |
| 4. Gerçek insan, gerçek telefon | Beş oyuncu denemesi, iPhone ve Android ölçümü | I4, J4 | 100 |

Aşama puanı, o aşamanın bütün maddeleri geçerse ulaşılacak değerdir; söz değil hedeftir.

## Bilinen kusurlar
- Ihlamur Bulvarı'nın kampüs yanındaki bir birleşiminde araç birkaç metre boyunca yola yaklaşık 1 m gömülüyor. Kampüs Turu ve Büyük Tur buradan geçer. VakıfBank yanındaki ikinci bir noktada da üst üste iki yol yüzeyi var, orada gömülme görülmedi. Aşama 1'de düzeltilmeli.
- Her yarışta başlangıç takının dokuları bellekte kalıyor (J3).

Bu ölçütü kurarken bulunup düzeltilen hata: trafik zamanla donuyordu (5 dakika sonra 760 aracın 613'ü duruyordu) ve duran araçlar yarış yolunu kapatıyordu. Bir ölçüm koşusunda 30 yarışın 12'si bu yüzden bitmedi. Düzeltmeden sonra 15 dakikanın sonunda takılı araç yok.

## Kullanıcının kararı gerekenler
- **Müzik:** tarayıcıda üretilen ücretsiz müzik ya da lisansı alınmış parçalar (ücretli olabilir).
- **Dünya sıralaması:** herkesin süresini gören bir liste sunucu, bakım ve kişisel veri kararı ister. Ölçüte konmadı; bağlantıyla meydan okuma sunucusuz karşılığıdır.
- **Çok oyunculu yarış:** aynı nedenle ölçüte konmadı.
- **Deneme:** beş oyuncu ve en az bir iPhone ile bir Android gerekir.

## A. Sürüş hissi
Drift, boost, zıplama ve üç kamera var. Tek araç, yalnız klavye ve dokunmatik.

Eklenebilir: Oyun kolu: analog gaz ve direksiyon, titreşim; farklı huylu araçlar (hafif ve kaygan, ağır ve tok); araç ayarı: drift ya da tutuş ağırlıklı; tuşları değiştirme.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| A1 | Direksiyon tuşuna basınca araç en geç 3 karede dönmeye başlar | **geçti** | 7 denemede 3, 3, 3, 3, 3, 3, 3 kare |
| A2 | 0–100 km/s en çok 4,5 sn; drift 15° üstünde en az 1 sn; bırakınca en çok 1,5 sn'de toparlar | **geçti** | 0–100 3.78 sn; drift 2.00 sn, en çok 32°; toparlama 0.62 sn |
| A3 | Oyun koluyla sürülür: yarım basılan gaz, tam gazdan yavaş hızlandırır | kaldı | yarım gaz 0, tam gaz 0 km/s |
| A4 | En az 3 araç; en hızlı ve en yavaşın 0–100 süresi arasında en az 0,5 sn | kaldı | tek araç var |

## B. Yarış ve rakipler
Üç parkur, üç rakip, tek yarış türü, tek zorluk.

Eklenebilir: Zamana karşı, drift puanı ve eleme yarışları; kolay, orta, zor; rakiplere huy: savunan, atak, hata yapan; kestirme yollar.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| B1 | Denge: iyi süren deneme sürücüsü 15 yarışın 5–12'sini kazanır, acemi olan hiçbirini kazanmaz | kaldı | iyi sürücü 1/15 kazandı (sıralar 333324144324432), acemi 0/15 (444444444444444); bitmeyen 0 |
| B2 | Çekişme: yarış başına ortanca en az 4 sıra değişimi, bitişte ilk ile son arasında ortanca en çok 8 sn | **geçti** | ortanca 9 sıra değişimi, ilk-son farkı 1.5 sn |
| B3 | En az 3 yarış türü | kaldı | yalnız tur yarışı var |
| B4 | En az 3 zorluk; aynı sürücünün kazanma oranı zorlukla düşer | kaldı | tek zorluk var |

## C. Çarpışma ve trafik
Trafik önündeki araca göre yavaşlar, çarpınca savrulur, direk devrilir. Işıklar yalnız görüntü.

Eklenebilir: Trafik ışığına ve kavşağa uyan araçlar; zincirleme kaza; ezilen kaporta, kırılan far; polis kovalamacası (kurgu).

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| C1 | Kendi hâlindeki trafikte 60 sn boyunca iç içe geçen araç yok | kaldı | 60 sn'de 760 araçtan 182 farklı çift iç içe geçti |
| C2 | Çarpılıp savrulan araç başka bir aracın içine girmez (20 çarpmada 0) | kaldı | 20 çarpmanın 7 tanesinde |
| C3 | Araçlar kırmızı ışıkta durur | kaldı | trafik ışığa bakmıyor |
| C4 | Sert çarpma araçta görünür iz bırakır | kaldı | hasar görünmüyor |

## D. İlerleme ve ödül
Yalnız en iyi puan ve en iyi süre saklanır.

Eklenebilir: Yarış kazandıkça açılan araç, renk ve jant; parkur başına üç yıldız; başarımlar; günün parkuru.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| D1 | En iyi süre sayfa kapanıp açılınca durur | **geçti** | 3 yarışın 3'ü kaydedildi, son süre (112.85 sn) yeniden açılınca menüde |
| D2 | Keşfedilen yapılar sayfa kapanıp açılınca durur | kaldı | açılıştan sonra 0 yapı kayıtlı |
| D3 | Oynayarak açılan en az 3 araç ya da parça | kaldı | açılan bir şey yok |
| D4 | En az 12 başarım | kaldı | başarım yok |

## E. Gerçek şehir görevleri
Yanından geçince yapının adı ve boyu çıkar. Görev yok.

Eklenebilir: Gerçek duraklar arasında yolcu taşıma; bina bilmece turu: kat ve yükseklikten yapıyı bul; süreli teslimat: sokak adını oku, bul; iFM rehberli turu.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| E1 | En az 10 görev; her birinin yeri OSM kimliğine ya da binalar.json kaydına bağlı | kaldı | görev yok |
| E2 | En az 5 gerçek durağı sırayla dolaşan bir hat görevi | kaldı | görev yok |
| E3 | En az 15 gerçek yapı keşfedilebilir | kaldı | 10 yapı |
| E4 | Keşif kartı bilginin kaynağını da gösterir | kaldı | kartta yazan: Keşfedilen 1 / 10 / Halkbank Genel Müdürlük / 208 m, 46 kat |

## F. Tekrar oynama ve paylaşma
Yok. Yalnız kendi rekorun.

Eklenebilir: Kendi en iyi turunun hayaleti; bağlantıyla meydan okuma (sunucusuz); yarışı baştan izleme; fotoğraf modu.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| F1 | En iyi turun hayaleti yarışta görünür, kayıtlı süreden en çok 0,1 sn sapar | kaldı | hayalet yok |
| F2 | Bağlantı, parkuru ve geçilecek süreyi başka bir tarayıcıda açar | kaldı | meydan okuma bağlantısı yok |
| F3 | Biten yarış baştan izlenir | kaldı | tekrar izleme yok |
| F4 | Fotoğraf modu: zaman durur, kamera serbest, resim kaydedilir | kaldı | fotoğraf modu yok |

## G. Yaşayan şehir
Günün her saati ve gece ışıkları var. Hava hep açık, yayalar aracı görmez.

Eklenebilir: Yağmur: ıslak yansıma, düşen tutuş; sis ve kar; araçtan kaçan yayalar; durağa yanaşan otobüs.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| G1 | Yağmur: yol görünür biçimde ıslanır, tutuş en az %15 düşer | kaldı | hava durumu yok |
| G2 | Gece ve gündüz arasında ışıklar gerçekten değişir | **geçti** | ortalama parlaklık gündüz 178, gece 90 |
| G3 | Yayalar yaklaşan araçtan kaçar, araç içlerinden geçmez | kaldı | yayalar araca tepki vermiyor |
| G4 | En az bir otobüs gerçek duraklarda durur | kaldı | otobüs hattı yok |

## H. Ses ve müzik
Motor, rüzgâr, lastik, boost ve çarpma sesi tarayıcıda üretilir. Müzik yok.

Eklenebilir: Hıza ve seriye göre yükselen müzik; yandan geçen aracın sesi; mekâna göre ses: tünel, köprü altı; ayrı ses ayarları.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| H1 | Motor sesinin perdesi hızla yükselir | **geçti** | 11 km/s'de 158 Hz, 180 km/s'de 321 Hz |
| H2 | En az 3 müzik parçası, kapatılabilir, kullanım hakkı belgeli | kaldı | müzik yok |
| H3 | Geçen araçların sesi geldiği yönden duyulur | kaldı | yön bilgisi taşıyan ses yok |
| H4 | Müzik ve efekt düzeyi ayrı ayarlanır | kaldı | tek ses düğmesi var |

## I. İlk dakika ve erişim
Tek satır ipucu var, öğretici yok.

Eklenebilir: Oynatarak öğreten 60 saniyelik başlangıç; tek parmakla sürüş; renk körlüğüne uygun oklar; ilk yarışta kolay rakip.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| I1 | Siteyi açan kişi en çok 3 tıkla yarışta | **geçti** | 3 tık |
| I2 | Öğretici: drift, boost ve makası yaptırarak öğretir, atlanabilir | kaldı | öğretici yok |
| I3 | "Hareketi azalt" açıkken trafik akar ama ekran sarsılmaz | kaldı | 1,5 sn'de hareket eden trafik aracı: 0 |
| I4 | İlk kez oynayan 5 kişiden 4'ü yardımsız bir yarış bitirir ve kendiliğinden ikincisini başlatır | ölçülmedi | gerçek oyuncu gerekiyor |

## J. Akıcılık ve sağlamlık
Masaüstünde akıcı, internet yokken açılmaz. Gerçek telefonda hiç denenmedi.

Eklenebilir: Çevrimdışı açılma ve ana ekrana ekleme; telefon için ayrı grafik düzeyi; yarışı duraklatma; kaldığı yerden sürdürme.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
| J1 | Yarışta iki koşunun ikisinde de en az 58 fps, karelerin %95'i en çok 20 ms | **geçti** | 60.0 fps, p95 17.8 ms; 60.0 fps, p95 17.8 ms |
| J2 | Bir kez açıldıktan sonra internetsiz açılır | kaldı | internetsiz açılmadı |
| J3 | Arka arkaya 5 yarıştan sonra bellek ve ekran kartı nesneleri en çok %10 artar | kaldı | bellek 325→325 MB, geometri 314→334, doku 67→77 |
| J4 | Gerçek iPhone ve Android'de 10 dk sürüşte en az 45 fps | ölçülmedi | gerçek telefon gerekiyor |

## Nasıl ölçülür
`node tools/oyun_olc.mjs [adres]` bütün maddeleri sınar, `node tools/ufuk_yaz.mjs` bu belgeyi yeniler. Eşikler `tools/ufuk.json` dosyasında, ölçümden önce yazıldı; özelliği geçirmek için değiştirilmez.

- **Yarış dengesi** görüntüsüz ve hızlandırılmış 30 yarışla ölçülür. İyi sürücü yolu ve trafiği görür, boost kullanır, ama drift yapmaz ve insan değildir; gerçek oyuncunun yerini tutmaz.
- **Olmayan özellik** kaldı sayılır. Özellik eklenince betiğe onu gerçekten kullanan bir sınama yazılır; yalnız düğmesinin görünmesi yetmez.
- **İç içe geçme** sınaması aracı üç daireyle temsil eder ve çakışmayı eksik sayar. Trafik her ölçümde farklı yerde olduğundan sayı değişir, ölçüt sıfırdır.
- **Ölçülmedi** yazan iki madde gerçek telefon ve gerçek oyuncu ister; puan verilmez.
- Oynama zevki doğrudan ölçülmez. Ona en yakın madde I4'tür; öteki maddeler dolaylı işarettir.
- Görevler, yarışlar, rakipler, polis ve hava durumu kurgudur. Sokak, durak ve bina yerleri gerçek kayıttan gelmeye devam eder.
