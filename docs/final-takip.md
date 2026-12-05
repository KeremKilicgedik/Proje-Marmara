# Final teslimine kadar kalan işler

Final sürümü 233 araç içeriyor. Aşağıdaki tablo ekipteki iş dağılımını gösteriyor. Çalıştırılan testlerin sonuçları sayfanın sonunda yer alıyor. [Final gereksinimleri](gereksinim-analizi.md)

[GitHub Kanban panosu](https://github.com/users/KeremKilicgedik/projects/1)

5 Aralık tarihli pano kontrolünde beş eski görev kapalıydı. Final için yedi kart eklendi. Katalog teslimi ve temel tarayıcı testleri tamamlandı. Üç UML şekli raporda. Kaynakça ve ekip beyanlarının kontrolü sürüyor. Sıradaki iş yayın adresini doğrulamak. Telefon ve klavye provası, eksik veri alanlarının takibi ve son teslim paketi panoda ayrı kartlarda izleniyor.

| İş | 5 Aralık itibarıyla durum | Kontrol veya sonraki adım |
|---|---|---|
| Kataloğu siteye bağlama | Tamamlandı | 233 araç iki dilde açıldı. [Kaynağı eksik alanlar](../AI_Compass/KAPSAM_RAPORU.txt) ayrıca izleniyor. |
| Öneri, karşılaştırma ve kişisel puanlar | Temel akışlar test edildi | Aşağıdaki kayıt ücret tercihlerini, altılı karşılaştırmayı ve kişisel puanları kapsıyor. |
| Arayüz ve final demosu | Dar ekran kontrolü tamamlandı | Gerçek telefonda ve yalnızca klavyeyle arama, seçim ve karşılaştırma provası kaydedilecek. |
| UML ve rapor | Üç UML şekli numaraları, açıklamaları ve kaynaklarıyla [rapor PDF’inde](final-rapor-taslagi.pdf) | Kaynakça, ekip katkıları ve yapay zekâ beyanı son teslimden önce ekiple kontrol edilecek. |
| Yayın | Depoda çevrimdışı demo var | Standart GitHub Pages adresi kontrolde 404 döndürdü. Ekip teslim adresini belirleyip telefon ve bilgisayardan açılışı doğrulayacak. |
| Teslim | LaTeX taslağı hazır | IEEE Conference A4 PDF, kaynak dosyaları, görseller ve Overleaf görüntüleme bağlantısı bir araya getirilecek. |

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
