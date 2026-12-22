> Önceki sürümün arşiv belgesi. [Güncel 237 araçlık sürüm](README.md)

# Final uygulamasının gereksinimleri

Final sürümünde kullanıcı, yapmak istediği işi ve ücret tercihini seçerek katalogdaki araçları inceleyebilecek. F1–F9 kullanıcının yapabileceği işlemleri, NF1–NF3 ise kullanım ve gizlilik koşullarını tanımlar. F1–F9’u [kullanım senaryosu diyagramında](final-tasarim.md), ilgili gereksinim kodlarını da [test senaryolarında](final-takip.md) görebilirsiniz.

## Kullanıcı hangi işlemleri yapabilecek?

| Kod | İşlem | Nasıl kontrol edeceğiz? |
|---|---|---|
| F1 | Tercihleri seçme | Kullanıcı amacını ve ücret tercihini seçebilir. Kullandığı bir araç varsa onu da seçebilir veya bu alanı boş bırakabilir. |
| F2 | Arama ve filtreleme | Katalogdaki bir aracın adını yazdığımızda o aracı bulabilmeliyiz. Amaç ve ücret filtrelerini birlikte seçtiğimizde listedeki her araç iki koşula da uymalı. |
| F3 | Önerileri inceleme | Her önerinin yanında, aracın seçilen amaca ve ücret tercihine neden uyduğu yazmalı. Uygun araç yoksa ekranda bunu belirten bir mesaj görünmeli ve seçimler korunmalı. |
| F4 | Ücretsiz alternatif bulma | Kullanıcının seçtiği araç için aynı amaca uygun, ücretsiz erişimi doğrulanmış başka araçlar listelenmeli. Ücretsiz plan, kota aşımından sonra ücretlendirme ve süreli deneme ayrı gösterilmeli. Karşılaştırmada doğrulanmış artılar, eksiler ve kotalar yer almalı. |
| F5 | Araçları karşılaştırma | Tablo 2, 3 ve 4 farklı araçla açılmalı. Tek araç seçilirse ikinci bir araç gerektiği açıklanmalı. Beşinci ve sonraki araçlar da aynı tabloya eklenmeli. Tabloda aynı satır, her araç için aynı özelliği göstermeli. |
| F6 | Rehberi ve resmî siteyi açma | Araç kartından kullanım adımlarına ulaşılabilmeli. Bağlantı aracın resmî sitesini açmalı. Katalogda karşılığı bulunmayan bilgiler “Bilinmiyor” olarak gösterilmeli. |
| F7 | Favori ekleme ve çıkarma | Bir aracı favorilere ekleyip sayfayı yenilediğimizde araç listede kalmalı. Favorilerden çıkardığımız araç, sayfayı tekrar açtığımızda listede görünmemeli. |
| F8 | Kişisel puan verme | Her araç için arayüzün anlaşılırlığı, çıktının doğruluğu ve kalitesi, hız ve verimlilik, ücretsiz kullanım ve kota dengesi puanlanabilmeli. Kullanıcı kendi puanını değiştirebilmeli ve silebilmeli. Son işlem sayfa yenilendiğinde korunmalı ve kaydedilen puan “Kişisel puan” olarak görünmeli. |
| F9 | Dili ve temayı değiştirme | TR ve EN arasında geçiş yaptığımızda etiketler, düğmeler ve mesajlar seçilen dilde görünmeli. Hem açık hem koyu tema seçilebilmeli. |

## Kullanım ve gizlilik

| Kod | Konu | Nasıl kontrol edeceğiz? |
|---|---|---|
| NF1 | Telefon ve klavye | Dar ekranda arama, filtreleme ve karşılaştırma kullanılabilmeli. Klavyede Tab ile ilerlerken hangi öğenin seçili olduğu görülmeli ve bu işlemler fare kullanmadan tamamlanabilmeli. |
| NF2 | Önerilerin sırası | Aynı katalog ve kurallarla aynı tercihleri iki kez denediğimizde aynı araçlar aynı sırada görünmeli. |
| NF3 | Yerel kayıtlar | Favoriler ve kişisel puanlar tarayıcının `localStorage` alanında tutulmalı. Bir kayıt eklerken, değiştirirken veya silerken ağ isteklerini inceleyip bu değerlerin sunucuya gönderilmediğini kontrol edeceğiz. |

İlk anket çalışmasının kapsamı kendi belgesinde duruyor. [Anket prototipinin gereksinimleri](anket-prototipi-gereksinimleri.md)
