# Final teslimine kadar kalan işler

Final sürümü 233 araç içeriyor. Aşağıdaki tablo ekipteki iş dağılımını gösteriyor. Çalıştırılan testlerin sonuçları sayfanın sonunda yer alıyor. [Final gereksinimleri](gereksinim-analizi.md)

| Sorumlu | İş | Tamamlandığını nasıl anlayacağız? |
|---|---|---|
| Suhayb Alalwohs | Araç kataloğunu depoya eklemek | Bir kayıttan aracın kimliğine, kullanım amacına, ücretine, kotasına, rehberine ve resmî sitesine ulaşabiliyoruz. Kataloğun kaynağı, sürümü, erişim tarihi ve lisansı belgede yazıyor. |
| Seyfettin Ökmen | Arayüzü ve sunum demosunu hazırlamak | Katalogdan bir araç kartını açabiliyoruz. Türkçe ve İngilizce arasında geçiş yapabiliyor, açık veya koyu temayı seçebiliyoruz. Arama ve karşılaştırmayı telefonda ve yalnızca klavye kullanarak tamamlayabiliyoruz. |
| Umut Yaş | Katalogdaki araçlarla arama, öneri ve karşılaştırmayı çalıştırmak | Öneriler amaç ve ücret tercihlerine uyuyor. Eşleşme yoksa ekranda uygun araç bulunamadığı yazıyor. Karşılaştırma en az iki araçla çalışıyor. Favoriler ve kişisel puanlar sayfayı yenileyince son hâliyle geliyor. |
| Kerem Kılıçgedik | Üç UML diyagramını uygulamayla karşılaştırmak | Diyagramlardaki işlemler, veri yapıları ve her şeklin altındaki açıklama final sürümüyle uyuşuyor. |
| Kerem Kılıçgedik | README’yi ve yayın bağlantısını kontrol etmek | README’deki adımları izleyerek uygulamayı açabiliyoruz. Yayın bağlantısı hem telefonda hem bilgisayarda çalışıyor. |
| Ekip | Final sürümünü denemek | Test kaydında tarih, sürüm, ortam, beklenen sonuç ve ekranda görülen sonuç yer alıyor. Hangi testlerin geçtiği ve hangilerinde sorun çıktığı kayıttan anlaşılabiliyor. |
| Kerem Kılıçgedik | Raporu ve teslim dosyalarını hazırlamak | IEEE Conference A4 PDF, LaTeX kaynakları, görseller ve Overleaf görüntüleme bağlantısı hazır. Kaynak ve lisans bilgileri kullanılan dosyalarla, katkı ve yapay zekâ beyanları yapılan işle örtüşüyor. |

[Tasarım ve UML](final-tasarim.md) · [LaTeX rapor taslağı](final-rapor-taslagi.tex)

## Final sürümünde deneyeceklerimiz

Son sütunda her denemenin beklenen sonucu var. Denemeyi yaptığımızda sürümü, tarihi, ortamı ve ekranda gerçekten gördüğümüz sonucu test kaydına yazacağız.

| Gereksinim | Deneme | Beklenen sonuç |
|---|---|---|
| F2–F3 | Birlikte seçildiğinde hiçbir araçla eşleşmeyen bir amaç ve ücret tercihi kullan. | Ekranda uygun araç bulunamadığı yazıyor. İki tercih de seçili kalıyor. |
| F4 | Ücretli bir aracın ücretsiz alternatiflerini aç. | Listede aynı işe uygun başka araçlar var. Hangisinin ücretsiz plan, hangisinin süreli deneme sunduğu anlaşılıyor. |
| F5 | Bir araçla başla. Araçları tek tek ekleyip beşinciyi de eklemeyi dene. | Bir seçimde ikinci araç isteniyor. İki, üç ve dört seçimde tablo açılıyor. Beşinci araç da tabloda görünüyor. |
| F7–F8 | Bir aracı favorilere ekle ve puan ver. Sayfayı yenile, ardından favoriyi ve puanı silip tekrar yenile. | İlk yenilemede ikisi de görünüyor. İkinci yenilemede silinen kayıtlar geri gelmiyor. |
| F9 ve NF1 | Telefonda dili ve temayı değiştir. Ardından aynı kontrolleri klavyeyle kullan. | Kontroller dar ekranda kullanılabiliyor. Klavye odağı görünür kalıyor ve arayüz seçilen dilde açılıyor. |
| NF2–NF3 | Aynı tercihlerle iki kez öneri al. Bir favori veya puanı kaydederken, değiştirirken ve silerken ağ isteklerini incele. | Öneriler aynı sırada geliyor. Kişisel kayıtların değerleri ağ üzerinden gönderilmiyor. |

## 5 Aralık 2026 test kaydı

233 araç içeren teslim sürümü Windows üzerinde Chromium ile denendi.

| Ortam | Deneme | Gözlenen sonuç |
|---|---|---|
| Yerel web sunucusu ve çevrimdışı önizleme | Öneride ücretsiz planı veya denemeyi seçme, kullanılan aracı ve dört geçmiş kaydı arama | Ücret koşulu eşleşti. Kullanılan araç ve geçmiş kayıtlar önerilerde görünmedi. |
| Her iki açılış biçimi | Altı araç seçip karşılaştırma tablosunu açma | Tabloda altı araç sütunu açıldı. |
| Her iki açılış biçimi | Genel puan, hız puanı ve not kaydetme, sayfayı yenileme, değerlendirmeyi silme | Değerler yenilemeden sonra korundu. Silme işleminden sonra form temizlendi. Değerlendirme istekleri sunucuya gitmedi. |
| Çevrimdışı önizleme | 233 kartı iki dilde açma, logoları ve dar ekranı deneme | 466 ayrıntı görünümü açıldı. 233 logo yüklendi, dönüş animasyonu çalıştı. 390 piksel genişliğinde katalog yatay taşmadı. |
| Node.js | Depo kökündeki test grubunu çalıştırma | 22 test geçti. |
