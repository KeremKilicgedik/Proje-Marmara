# Final uygulaması için gereksinim analizi

Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi, bir kullanım amacı olan veya mevcut aracına alternatif arayan ziyaretçilerin katalogdaki seçenekleri bulup karşılaştırmasını sağlar. Aşağıdaki kabul ölçütleri, final web uygulaması hazırlandığında uygulanacak kontrolleri tanımlar.

## İşlevsel gereksinimler

| Kod | Gereksinim | Kabul ölçütü |
|---|---|---|
| F1 | Kullanım amacı, mevcut araç ve ücret tercihi seçme | Ziyaretçi amacını ve ücret tercihini seçebilir. Mevcut bir araç seçebilir veya bu alanı boş bırakabilir. |
| F2 | Katalogda arama ve filtreleme | Katalogda bulunan bir araç adıyla arama eşleşen aracı gösterir. Amaç ve ücret filtreleri birlikte uygulandığında görünen her araç iki ölçütü de karşılar. |
| F3 | Ölçütlere göre araç önerme | Öneriler seçilen amaç ve ücret tercihiyle uyumludur. Her öneride eşleşme nedeni gösterilir. Eşleşme yoksa boş sonuç mesajı görüntülenir ve seçili ölçütler korunur. |
| F4 | Ücretsiz alternatifleri bulma | Mevcut araç seçiliyken ücretsiz alternatifler listesi, katalogda ücretsiz erişimi doğrulanmış ve seçilen amaca uyan diğer araçları gösterir. Ücretsiz plan, kota sonrası ücret ve deneme sürümü ayrı belirtilir. Katalogda doğrulanmış avantajlar, dezavantajlar ve kota bilgileri karşılaştırmada görünür. |
| F5 | Araçları yan yana karşılaştırma | Karşılaştırma ekranı 2, 3 ve 4 farklı araçla açılır. Bir araç seçildiğinde alt sınır açıklanır. Dört araç seçiliyken beşinci araç eklenemez ve üst sınır gösterilir. Aynı ölçütler her araç için aynı satırda gösterilir. |
| F6 | Kullanım rehberi ve resmî bağlantı gösterme | Araç ayrıntısında rehber ve resmî bağlantı bulunur. Bağlantı kontrolünde aracın resmî sayfasına ulaşıldığı doğrulanır. Katalogda eksik bilgi “Bilinmiyor” olarak görünür. |
| F7 | Favorileri yönetme | Araç favorilere eklenir ve sayfa yenilendiğinde listede kalır. Favoriden çıkarılan araç yenilemeden sonra da listeden kaldırılmış olur. |
| F8 | Kişisel kriter puanlarını yönetme | Ziyaretçi bir araç için kriter puanını kaydedebilir, düzenleyebilir ve silebilir. Sayfa yenilendiğinde son işlem korunur. Kriterler arayüzün anlaşılabilirliği, çıktı kalitesi, hız ve verimlilik, ücretsiz kullanım ve kota dengesidir. Puan “Kişisel puan” olarak etiketlenir. |
| F9 | Arayüz dilini ve temayı değiştirme | TR ve EN seçildiğinde arayüz etiketleri, düğmeler ve geri bildirim mesajları seçilen dilde görüntülenir. Açık ve koyu temalar arasında geçiş yapılabilir. |

## Kalite gereksinimleri

| Kod | Gereksinim | Kabul ölçütü |
|---|---|---|
| NF1 | Mobilde ve klavyeyle kullanım | Telefon genişliğinde arama, filtre ve karşılaştırma kontrolleri kullanılabilir. Tab ile odak görünür ve temel akış fare olmadan tamamlanabilir. |
| NF2 | Tekrarlanabilir öneriler | Aynı katalog, kurallar ve seçimlerle öneriler aynı araçları aynı sırada gösterir. |
| NF3 | Kişisel verileri tarayıcıda saklama | Favoriler ve kişisel kriter puanları `localStorage` içinde saklanır. Ekleme, düzenleme ve silme sırasında bu değerlerin ağ üzerinden gönderilmediği tarayıcıda kontrol edilir. |

Anket prototipinin önceki kapsamı arşivde yer alır. [Prototip gereksinimleri](anket-prototipi-gereksinimleri.md)
