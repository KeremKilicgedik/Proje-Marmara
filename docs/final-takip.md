# Test sonuçları ve teslim takibi

22 Aralık 2026 · Windows · Playwright 1.62.1 · Chromium 151.0.7922.34 · Yerel önizleme

| Senaryo | Beklenen | Gerçekleşen | Kanıt |
|---|---|---|---|
| Chat GPT araması | ChatGPT | ChatGPT | [Geçti](../AI_Compass/rapor/T1.png) |
| Geçersiz arama | 0 kart ve temizleme | 0 kart ve temizleme | [Geçti](../AI_Compass/rapor/T2.png) |
| Yenileme sonrası ChatGPT | Favoride | Favoride | [Geçti](../AI_Compass/rapor/T3.png) |
| Beşinci aracı ekleme | 4 seçim ve uyarı | 4 seçim ve uyarı | [Geçti](../AI_Compass/rapor/T4.png) |
| Karşılaştırma tablosu | 4 ad eşleşti | 4 ad eşleşti | [Geçti](../AI_Compass/rapor/T5.png) |
| Mobil dil değişimi | en ve Search | en ve Search | [Geçti](../AI_Compass/rapor/T6.png) |
| Mobil Claude araması | Claude | Claude | [Geçti](../AI_Compass/rapor/T7.png) |

[Ek testlerin sekizi de geçti](../AI_Compass/rapor/checks.txt). Mobil testler 390 × 844 pikselde yapıldı. Dil düğmesi ve arama kontrol edildi. Yorum çevirisinin anlam doğruluğu ve gerçek mobil cihaz davranışı ayrıca incelenmeli.

## Yayın ve ek kontroller

[GitHub Pages](https://keremkilicgedik.github.io/Proje-Marmara/) ve yerel sunucu b39167c sürümünde Chromium ile 1366 ve 390 piksel genişlikte kontrol edildi. İki ortamda da 237 araç yüklendi, ChatGPT araması ve iki araç karşılaştırması geçti.

Canlı sürümde Pixel 5 benzetimiyle Türkçe ve İngilizce arasında iki yönde birer örnek yorum çevrildi ve özgün metne geri dönüldü. Bu iki örnek çeviri kalitesini ölçmez. Klavye provasında tablo açıldığında odak sayfa gövdesinde kaldı.

Kök dizindeki giriş testi ve arşivdeki prototip testleri tarayıcı senaryolarından ayrı değerlendirilir. [Tekrar çalıştırma adımları](final-tasarim.md).

## Açık işler

- Gerçek Android ve iPhone cihazlarda yorum çevirisini sınamak.
- 174 görselin ve giriş efektlerinin izin belgelerini kontrol etmek.
- Colab defterlerini giriş dosyalarıyla temiz oturumda yeniden çalıştırmak.

119 kartta anket eşleşmesi bulunmaması veri kapsamı sınırlamasıdır. Bu kartlara başka ürünlerin sonuçları atanmadı.

## 24 Aralık 2026 depo kontrolü

Giriş yönlendirmesi, katalog özetleri ve çevrimdışı veri eşitliği için üç kontrol geçti. Arşive taşınan prototipin 21 JavaScript ve 3 istatistik testi de geçti. Bunlar yukarıdaki yedi tarayıcı senaryosundan ayrı tutulur. Yedi senaryo ve sekiz ek uygulama testi temiz kopyada tekrar çalıştırıldı. Tablodaki ekran görüntüleri ilk çalıştırmanın kayıtlarıdır.
