# Final görev takibi

Bu liste, [final gereksinimlerine](gereksinim-analizi.md) göre teslim için kalan işleri ve tamamlanma ölçütlerini gösterir. Ekipte hazır dosyalar varsa önce onların güncel sürümleri depoya alınır.

| Sorumlu | Görev | Tamamlanma ölçütü |
|---|---|---|
| Suhayb Alalwohs | Araç kataloğunu ve veri kaynağı kaydını yükle | Araç kimliği, amaç, ücret, kota, rehber ve resmî bağlantı alanları görülebiliyor. Veri kaynağı, sürüm, erişim tarihi ve lisans belgelenmiş. |
| Seyfettin Ökmen | Final arayüzünü ve sunum demosunu hazırla | Katalog ve araç ayrıntıları açılıyor. TR/EN ile açık ve koyu tema değiştirilebiliyor. Telefon ve klavyeyle temel akış tamamlanabiliyor. |
| Umut Yaş | Arama, öneri, karşılaştırma ve kişisel kayıtları bağla | Amaç ve ücret birlikte filtreleniyor. Boş sonuç ve 2–4 araç sınırı doğru çalışıyor. Favori ve kişisel puan değişiklikleri sayfa yenilenince korunuyor. |
| Kerem Kılıçgedik | UML’yi kodla eşleştir | Üç diyagramdaki işlemler ve veri yapıları final sürümle karşılaştırılmış. Her diyagramın altında açıklama yer alıyor. |
| Kerem Kılıçgedik | GitHub belgelerini ve yayın bağlantısını güncelle | README gerçek çalıştırma adımlarını gösteriyor. Canlı bağlantı telefon ve bilgisayarda açılıyor. |
| Ekip | Final sürümünü test et | Her senaryo için tarih, sürüm, ortam, beklenen sonuç, gerçekleşen sonuç ve durum kayıtlı. |
| Kerem Kılıçgedik | Final raporunu tamamla | IEEE Conference A4 PDF, LaTeX kaynakları, görseller ve Overleaf görüntüleme bağlantısı teslim paketinde. Kaynak, lisans, katkı ve yapay zekâ kullanım kayıtları doğrulanmış. |

[Tasarım ve UML](final-tasarim.md) · [IEEE LaTeX rapor taslağı](final-rapor-taslagi.tex)

## İlk test senaryoları

Bu senaryolar final uygulaması yayımlandığında çalıştırılmak üzere hazırlandı.

| Gereksinim | Senaryo | Beklenen sonuç |
|---|---|---|
| F2–F3 | Uyuşmayan amaç ve ücret filtreleri seç | Boş sonuç mesajı görünür, seçimler korunur. |
| F4 | Ücretli bir araç için ücretsiz alternatifleri aç | Amaçla uyumlu diğer araçlar listelenir. Ücretsiz plan ve deneme bilgisi ayrı görünür. |
| F5 | Sırasıyla 1, 2, 3, 4 ve 5 farklı araçla karşılaştırmayı dene | 2, 3 ve 4 seçimle tablo açılır. 1 seçimde alt sınır gösterilir, beşinci seçim engellenir. |
| F7–F8 | Favori ve kriter puanı ekle, yenile, sil ve yeniden yenile | Kayıt ve silme işlemleri tarayıcıda korunur. |
| F9 ve NF1 | Telefonda ve klavyeyle dili ve temayı değiştir | Temel kontroller kullanılabilir, odak görünür ve arayüz seçilen dilde açılır. |
| NF2–NF3 | Aynı girdilerle iki kez öneri al ve kişisel kayıt işlemlerini izle | Öneri sırası tutarlıdır. Favori ve puan işlemleri sırasında bu değerler ağ üzerinden gönderilmez. |
