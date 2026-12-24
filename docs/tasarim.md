# Uygulama mimarisi

Kök giriş sayfası [AI Compass](../AI_Compass/index.html) uygulamasını açar. Arayüzü HTML ve CSS, ekranlar arasındaki geçişleri ve katalog işlemlerini [app.js](../AI_Compass/app.js) yönetir.

| Ortam | Veri okuma | Değerlendirme |
|---|---|---|
| GitHub Pages | Aynı sitedeki JSON dosyaları | Tarayıcı depolaması |
| ONIZLEME.html | HTML içine gömülü veri ve modeller | Tarayıcı depolaması |
| Python sunucusu | Yerel dosyalar ve servis istekleri | SQLite ve yorum denetimi |

Tarayıcı, kullanıcı çeviri istediğinde dil algılama ve çeviri bileşenlerini yükler. [Çeviri belgeleri](../AI_Compass/deploy/TRANSLATION.md) model yükleme ve kaynak kayıtlarını açıklar.

## UML

- [Kullanım senaryoları](uml/kullanim-senaryosu.pdf) ziyaretçinin başlatabildiği işlemleri gösterir. Kart inceleme ve favori ekleme ayrı işlemlerdir.
- [Sınıf modeli](uml/sinif.pdf) araç, anket, değerlendirme ve karşılaştırma ilişkilerini gösterir. Anketi olmayan bir araç da karşılaştırmaya katılabilir.
- [Etkinlik akışı](uml/aktivite.pdf) seçimlerin sayısına göre karşılaştırmanın nasıl ilerlediğini gösterir. Beşinci araç için mevcut seçimlerden biri çıkarılmalıdır.

[Düzenlenebilir diyagramlar](../AI_Compass/docs/UML.md) · [Veri yöntemi](veri-ve-yontem.md)
