# Varsayılan yerel yorum çevirisi

AI Compass'ın çeviri düğmesi, projeye eklenmiş **Bergamot WASM motorunu ve gerçek Mozilla Türkçe/İngilizce modellerini** kullanır. Ek çeviri servisi kurulumu, hesap, API anahtarı veya tarayıcının deneysel çeviri özelliği gerekmez. `AI_COMPASS_TRANSLATE_URL` ayarlamak varsayılan arayüz için gerekli değildir.

Yorum çeviri için başka bir sağlayıcıya gönderilmez. Çeviri işlemi kullanıcının tarayıcısında, ayrı bir worker içinde yapılır. Web sitesi kullanımında motor/model dosyaları aynı sitedeki `assets/translation/` klasöründen okunur. İlk çeviride ilgili model açılıp yüklenir; sonraki işlemler aynı worker'dan yararlanır. İş kalmadığında worker 120 saniye sonra kapatılır.

## Yön ve kullanım

“Çevir” düğmesi yorumun kaynak dilini yerel olarak belirler:

- Türkçe yorum **İngilizceye** çevrilir.
- İngilizce yorum **Türkçeye** çevrilir.
- Kısa veya belirsiz bir metnin dili belirlenemezse kullanıcı kaynak dili seçer.

Arayüz dilinin Türkçe veya İngilizce olması bu yönü değiştirmez. Çeviri tamamlanana kadar özgün metin korunur; kullanıcı “Orijinali göster” ile geri dönebilir. Çeviri yorumun kayıtlı metnini, puanını veya tarihini değiştirmez. Genel yorum ve kullanım alanı yorumları aynı çeviri davranışını kullanır.

## Dosyadan önizleme

Dağıtımda üretilen **`ONIZLEME.html`**, motor ve modelleri kendi içine alır. Bu dosyayı güncel bir tarayıcıda açmak için ayrıca LibreTranslate veya Python çeviri paketi kurmak gerekmez. Yerel motor Web Worker, WebAssembly ve gzip için DecompressionStream desteği kullanır.

Önizleme dosyasını yeniden üretirken proje içindeki önizleme üreticisini kullanın; `assets/translation/` dosyalarını veya gömülü model bloklarını ayıklamayın. Tek HTML dosyasının büyümesinin nedeni çeviri modellerinin de dosyada bulunmasıdır.

## Site olarak çalıştırma

Projenin mevcut başlatma yöntemi kullanılabilir:

```sh
python server.py
```

Windows paketindeki mevcut `BASLAT.bat` aynı proje sunucusunu başlatır. Bu Python sunucusuna bir model veya yapay zekâ paketi yüklemek gerekmez; yorumların kaydedilmesi için mevcut API çalışır, varsayılan çeviriyi ise tarayıcı yapar.

Yayınlarken HTML/JS/CSS ve veri dosyalarıyla birlikte **`assets/translation/` klasörünün tamamını** yükleyin. Klasördeki iki dilin model, sözlük ve vocabulary dosyaları; eşleşen WASM/glue; worker, istemci ve dil belirleyici birlikte bulunmalıdır. Dizini yeniden adlandırmak veya dosyaları tek tek farklı konumlara taşımak yüklemeyi bozar.

Mevcut `server.py` bu varlıkları zaten sunar. JavaScript dosyaları JavaScript MIME türüyle, `.gz` dosyaları gzip dosyası olarak verilmelidir. Worker `.gz` içeriğini kendisi açar; özel bir sunucu/CDN yapılandırmasının bu dosyaların bayt biçimini istemciden habersiz değiştirmediğini doğrulayın. Özel CSP kuralları kullanıyorsanız worker/Blob ve WebAssembly yüklemesini de yayın akışında kontrol edin.

## Boyut, kaynak ve lisans

Altı model dosyası **30.343.696 bayt gzip / 43.815.825 bayt açılmış veri** içerir. WASM pakete sıkıştırılmış olarak eklenmiştir. Tam kaynak sürümleri ve dosya hash'leri [MODEL_MANIFEST.json](../assets/translation/MODEL_MANIFEST.json) içinde; değiştirilen vendor dosyaları ve kaynak bağlantıları [motor README'sinde](../assets/translation/README.md) açıklanır.

Bergamot ve Mozilla modelleri **MPL 2.0**, TinyLD **MIT** lisanslıdır. `assets/translation/` içindeki lisans ve atıf dosyalarını dağıtım paketinde koruyun.

## Doğrulama ve kalite

Gerçek modeller, kısa yorumlar, ürün adları/sayılar, çok satırlı yorumlar ve 500 karakter sınırına yakın metinlerle iki yönde çalıştırıldı. **20 gerçek model sonucu** [local_engine_results.json](../tests/evidence/local_engine_results.json) içindedir. Bu kanıt gerçek Node/WASM çıkarımına aittir; tarayıcı entegrasyonunun uçtan uca doğrulaması ayrıdır.

Otomatik çeviri anlam veya kelime seçimi hatası yapabilir. Orijinal metin saklanır ve yeniden gösterilebilir. İlk model yükleme süresi ve bellek kullanımı cihaza göre değişir; bütün cihazlarda aynı süre garanti edilmez.

## İsteğe bağlı eski sunucu API'si

Projede bulunan `/api/translate` LibreTranslate bağlantısı korunur, ancak **güncel varsayılan istemci bu bağlantıyı kullanmaz**. O API'yi ayrı bir entegrasyonda kullanmak isteyenler için önceki ortam değişkenleri ve sözleşme [TRANSLATION_API.md](TRANSLATION_API.md) dosyasındadır. Bu ayarlar varsayılan çeviri düğmesinin çalışmasının ön koşulu değildir.


Bu kayıt önceki paketten korunan Linux ve Node denemesidir. Kayıttaki sıkıştırılmış model dosyalarının SHA-256 değerleri depodaki dosyalarla karşılaştırıldı. Sonuçlar fiziksel telefon ölçümü olarak kullanılmamalıdır.
