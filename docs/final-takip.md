# AI Compass’ı nasıl test ettik?

Kullanıcının katalogda bir araç aramasıyla başladık. Ardından favori kaydının korunmasını, seçilen araçların tabloya gelmesini ve mobil görünümde dil değişimini kontrol ettik. İşlemleri Playwright ile Chromium’da tekrarladık.

## Yedi tarayıcı senaryosu

İlk çalışmayı 22 Aralık 2026’da Windows üzerinde Playwright 1.62.1 ve Chromium 151.0.7922.34 ile yaptık. Tablodaki bağlantılar bu çalışmadan aldığımız ekran görüntülerini açar.

| İşlem | Beklediğimiz sonuç | Gözlemimiz | Görsel |
| --- | --- | --- | --- |
| “Chat GPT” aradık. | Tek bir ChatGPT kartı gelmeli. | Yalnızca ChatGPT listelendi. | [T1](../AI_Compass/rapor/T1.png) |
| “zzzz987654xyz” aradık. | Liste boş kalmalı ve filtreler temizlenebilmeli. | Kart görünmedi. Filtreleri temizleme düğmesi ekrandaydı. | [T2](../AI_Compass/rapor/T2.png) |
| ChatGPT’yi favorilere ekleyip sayfayı yeniledik. | Seçim korunmalı. | ChatGPT favorilerde kaldı. | [T3](../AI_Compass/rapor/T3.png) |
| Beşinci aracı seçtik. | Uyarı çıkmalı ve ilk dört seçim korunmalı. | Uyarı çıktı. Seçili araç sayısı dörtte kaldı. | [T4](../AI_Compass/rapor/T4.png) |
| Karşılaştırma tablosunu açtık. | Seçtiğimiz dört araç görünmeli. | Dört ad da eşleşti. | [T5](../AI_Compass/rapor/T5.png) |
| Mobil görünümde İngilizceye geçtik. | Arama kutusunun dili değişmeli. | Dil kodu “en” oldu ve kutuda “Search” göründü. | [T6](../AI_Compass/rapor/T6.png) |
| Aynı görünümde “Claude” aradık. | İlk sonuç Claude olmalı. | Claude ilk sırada göründü. | [T7](../AI_Compass/rapor/T7.png) |

## Yayından sonra neyi kontrol ettik?

[b39167c sürümünde](https://github.com/KeremKilicgedik/Proje-Marmara/tree/b39167c) canlı siteyi ve yerel sunucuyu 1366 ve 390 piksel genişlikte açtık. Her iki ortamda 237 araç yüklendi. ChatGPT aramasını ve iki araçla karşılaştırmayı tamamladık.

Pixel 5 benzetiminde bir Türkçe ve bir İngilizce yorumu çevirdik. İki örnekte de özgün metne geri dönebildik. Bu deneme, çevirinin farklı metinlerde ne kadar doğru olduğunu ölçmek için yeterli değil.

## 24 Aralık 2026’da tekrarladığımız kontroller

Giriş sayfası ve veri tutarlılığı için üç JavaScript testi, yedi tarayıcı senaryosu ve [sekiz ek test dosyası](../AI_Compass/rapor/checks.txt) geçti. Arşivdeki prototip için de 21 JavaScript ve üç istatistik testi geçti. Bu grupları ayrı tutuyoruz çünkü her dosyada birden fazla kontrol bulunabiliyor.

## 25 Aralık 2026'da tamamlanan Colab çalışmaları

- Kullanım alışkanlıkları analizinin 7 kod hücresi başarıyla çalıştırıldı.
- Araç kataloğu analizinin 16 kod hücresi başarıyla çalıştırıldı.
- Grafikler, tablolar ve analiz sonuçları GitHub'a kaydedildi.
- Her iki Colab bağlantısının görüntüleme erişimi doğrulandı.

## 25 Aralık 2026 – Klavyeyle karşılaştırma

Katalogda ChatGPT ve Claude’u seçip “Yan yana karşılaştır” düğmesine Enter ile bastığımızda tablo açılıyor, ancak klavye odağı sayfa gövdesinde kalıyordu. Odağı karşılaştırma başlığına taşıdık. Artık Tab tuşuna bir kez bastığımızda “Araç ekle” düğmesine ulaşıyoruz.

Bu kontrolü [T5 senaryosuna](../AI_Compass/tests/browser.cjs) ekledik. Windows ve Chromium’da hem menüden hem katalogdan karşılaştırmaya geçişi denedik. İki yolda da odak beklediğimiz sırayı izledi. Çevrimdışı önizlemede yedi tarayıcı senaryosu, üç giriş ve veri testi ile sekiz ek test dosyasındaki kontroller geçti. Yukarıdaki ekran görüntüleri ilk çalışmaya ait.

## Henüz tamamlamadığımız işler

- Fiziksel Android ve iPhone cihazlarda yorumları iki yönde çevirmek ve sonuçları kaydetmek.
- Gerçek telefonda araç arayıp iki aracı karşılaştırmak. Cihaz, tarayıcı, tarih ve sonucu kaydetmek.
- 174 görselin ve beş giriş efektinin izin belgelerini ekiple kontrol etmek.

[Kontrolleri tekrarlama adımları](final-tasarim.md) · [Test kodları](../AI_Compass/tests/)
