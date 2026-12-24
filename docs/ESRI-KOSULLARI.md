# Esri World Imagery koşulları (24 Ara 2026'da okundu)
Hukuki görüş değildir.

| Kaynak | Ne diyor |
|---|---|
| [İzin verilen kullanımlar](https://www.arcgis.com/home/item.html?id=8e90a00a0a6845a49262e0b756f57a10) (PDF, 22 Oca 2024) | Görüntü üzerinde çizim yapılabilir, çıkan vektör veri açık veri sitesinde herkese açık paylaşılabilir. Metin ArcGIS uygulamalarını kullananlara göre yazılmış. |
| [Özet belge](https://goto.arcgis.com/termsofuse/viewsummary) (21 Nis 2025) | Esri yazılımı ya da aboneliği ile kullanılmalı; karolar toplanamaz, yeniden dağıtılamaz; ticari kullanım ayrı lisans ister. |
| [Ana sözleşme](https://www.esri.com/content/dam/esrisites/en-us/media/legal/ma-full/ma-full.pdf) madde 3.2 | Veri yalnız sağlandığı ürünle kullanılır; istisnalar dışında indirilip saklanamaz. |
| [Yapay zekâ ile çıkarım yazısı](https://www.esri.com/arcgis-blog/products/arcgis-living-atlas/imagery/learn-to-use-ai-to-extract-information-from-world-imagery) | Arama özetine göre: otomatik çıkarımın sonucu yalnız ArcGIS içinde ve ticari olmayan kullanım için. Sayfanın kendisi okunamadı. |

## Modeldeki karşılığı
- Elle okunan: bina köşeleri, kaideler, meydan, cami, kampüs içi yeşil, yol yüzeyi, ağaçlar, çatı tonları.
- Otomatik çıkarılan: 0. Beşinci turda (24 Ara 2026) 87 yeşil alan, 25 bahçe, 12 kuru alan, 15 yol yüzeyi, 82 genç ağaç ve pikselden hesaplanan çatı renkleri kaldırıldı; çatılar artık dört malzeme tonu. Yeniden yazılan 64 fidan da eski otomatik işaretlerle örtüştüğü için atıldı.
- Otomatik veriyi içeren eski sürümler `arsiv/` altındadır; yayınlanmamalı.
- Uydu kareleri yalnız yerelde (`data/kaynak`), depoya girmez.
