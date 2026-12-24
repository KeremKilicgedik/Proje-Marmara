# Kullanıcılar AI Compass ile neler yapabilir?

Bir sunum hazırlamak isteyen kişi, kullanacağı aracın adını henüz bilmiyor olabilir. Bu yüzden katalogda hem araç adına hem de yapılacak işe göre arama yapılabilmesini istedik. Kullanıcı seçenekleri daralttıktan sonra ilgisini çeken araçları karşılaştırabilir ve daha sonra incelemek istediklerini kaydedebilir.

Her işlev için gözlemleyebileceğimiz bir sonuç belirledik. Aşağıdaki tablo, uygulamadan ne beklediğimizi gösteriyor. Hangi adımları gerçekten sınadığımızı [test kayıtlarında](final-takip.md) ayrıca belirttik.

| Kod | Kullanıcının yapmak istediği işlem | Beklediğimiz sonuç |
| --- | --- | --- |
| F1 | Adını bildiği bir aracı bulmak | “Chat GPT” yazıldığında ChatGPT kartı gelir. Eşleşme yoksa filtreleri temizleme seçeneği görünür. |
| F2 | Listeyi daraltmak | Kategori, erişim türü ve anket seçenekleri birlikte uygulanır. |
| F3 | Bir aracı tanımak | Kartta açıklama ve özellikler seçilen dilde görünür. Yalnızca araçla eşleşen anketler gösterilir. |
| F4 | Araçları karşılaştırmak | İki ile dört araç aynı tabloda görünür. Beşinci seçimde uygulama uyarı verir ve önceki seçimleri korur. |
| F5 | Bir araca sonra dönmek | Kullanıcı favori ekleyip kaldırabilir. Tarayıcı kayda izin veriyorsa sayfa yenilendiğinde tercihi korunur. |
| F6 | Deneyimini paylaşmak | Kullanıcı puan ve yorumunu kaydedebilir, düzenleyebilir veya silebilir. |
| F7 | Dili değiştirmek | Arayüz Türkçe ve İngilizce arasında geçiş yapar. Çevrilen yorumun özgün metnine dönülebilir. |
| F8 | Bir anketi incelemek | Kullanıcı sonucun hangi kaynaktan ve sorudan geldiğini, hangi katılımcıları kapsadığını görebilir. |
| F9 | Görünümü ayarlamak | Açık ve koyu tema seçenekleri hem dar hem geniş ekranlarda kullanılabilir. |

## Bir yorum kimlere görünür?

Canlı sitede ve çevrimdışı sürümde yorumlar kullanılan tarayıcıda kalır. Ortak değerlendirmeler için Python sunucusunu kullanıyoruz. Bu ayrım, iki farklı cihazda aynı yorumu ararken önem taşır.
