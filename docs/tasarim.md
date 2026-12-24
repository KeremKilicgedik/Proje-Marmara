# AI Compass nasıl çalışıyor?

Kullanıcı kataloğu açtığında [uygulama kodu](../AI_Compass/app.js) araçları ve anket sonuçlarını okur. Bu iki kaydı araç kimliği üzerinden eşleştiriyoruz. Böylece anket verisi olmayan bir araç da arama sonuçlarında yer alabiliyor ve diğer araçlarla karşılaştırılabiliyor.

Arayüzü HTML ve CSS ile hazırladık. Arama, filtreleme ve karşılaştırma işlemlerini JavaScript ile tarayıcıda yürütüyoruz. Puan ve yorumların nerede tutulacağı ise uygulamanın nasıl açıldığına bağlı.

| Çalışma biçimi | Katalog nereden okunur? | Değerlendirmeler nerede saklanır? |
| --- | --- | --- |
| GitHub Pages | Sitedeki JSON dosyalarından | Kullanılan tarayıcıda |
| Çevrimdışı önizleme | ONIZLEME.html içine eklediğimiz verilerden | Kullanılan tarayıcıda |
| Python sunucusu | Yerel proje dosyalarından | Sunucunun SQLite veritabanında |

Yorum çevirisini de tarayıcıda gerçekleştiriyoruz. Kullanıcı **Çevir** düğmesine bastığında ilgili dil modeli yükleniyor. İlk çevirinin biraz uzun sürmesinin nedeni bu. [Dil seçimi ve model yükleme](../AI_Compass/deploy/TRANSLATION.md) bölümünde ayrıntıları anlattık.

## Üç diyagramda karşılaştırma işlemi

### [Kullanım senaryosu](uml/kullanim-senaryosu.pdf)

Kullanıcı kartı inceleyebilir, aracı favorilerine ekleyebilir veya karşılaştırmaya alabilir. Bu işlemleri birbirinden bağımsız tasarladık. Örneğin bir aracı karşılaştırmak için önce favorilere eklemek gerekmiyor.

### [Sınıf diyagramı](uml/sinif.pdf)

Modelin merkezinde araç kaydı bulunuyor. Her araçla birden fazla anket veya değerlendirme ilişkilendirilebiliyor. Karşılaştırma tablosunda ise kullanıcının seçtiği iki ile dört araç yer alıyor.

### [Etkinlik diyagramı](uml/aktivite.pdf)

İlk seçimden sonra kullanıcı ikinci bir araç ekliyor. Ardından tabloyu açabiliyor veya iki araç daha seçebiliyor. Dört seçimden sonra yeni bir araç eklemek isterse önce mevcut seçimlerden birini çıkarması gerekiyor.

[Diyagramların düzenlenebilir hâli](../AI_Compass/docs/UML.md) · [Veri ve yöntem](veri-ve-yontem.md)
