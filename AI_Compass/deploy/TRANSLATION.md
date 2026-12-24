# Yorumları nasıl çeviriyoruz?

Bir yorumun altındaki **Çevir** düğmesine bastığınızda tarayıcı Bergamot WASM motorunu ve Mozilla’nın Türkçe ve İngilizce modellerini kullanır. Bu işlem için hesabınızın, API anahtarınızın veya ayrı bir çeviri servisinizin olması gerekmez. `AI_COMPASS_TRANSLATE_URL` ayarını boş bırakabilirsiniz.

Çeviri sırasında yorum metnini başka bir sağlayıcıya göndermiyoruz. Tarayıcı motoru ve modeli ilk kullanımda aynı sitedeki `assets/translation/` klasöründen yükler. Çeviri ayrı bir işlemde yürür. Bu işlem 120 saniye boyunca yeni bir istek gelmezse kapanır.

## Çeviri yönü nasıl seçiliyor?

Önce yorumun hangi dilde yazıldığını belirliyoruz.

- Türkçe yorum **İngilizceye** çevrilir.
- İngilizce yorum **Türkçeye** çevrilir.
- Kısa veya belirsiz bir metnin dili belirlenemezse kullanıcı kaynak dili seçer.

Arayüzün dili çevirinin yönünü belirlemez. **Orijinali göster** düğmesiyle ilk metne dönebilirsiniz. Yorumun kayıtlı metni, puanı ve tarihi değişmez. Aynı kural kullanım alanına göre yazılan yorumlar için de geçerlidir.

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

Kısa cümleler, ürün adları, sayılar, birden fazla satıra yayılan yorumlar ve 500 karaktere yaklaşan metinlerle iki yönü de denedik. [20 örnek çevirinin kaydı](../tests/evidence/local_engine_results.json) Node ve WASM ortamındaki çalışmayı gösteriyor. Tarayıcıdaki işlemleri ayrıca kontrol ettik.

Model bağlama göre yanlış bir sözcük seçebilir. Bu yüzden özgün metni de saklıyoruz. İlk yükleme süresi ve bellek kullanımı cihazdan cihaza değişebilir.

## İsteğe bağlı eski sunucu API'si

Projede bulunan `/api/translate` LibreTranslate bağlantısı korunur, ancak **güncel varsayılan istemci bu bağlantıyı kullanmaz**. O API'yi ayrı bir entegrasyonda kullanmak isteyenler için önceki ortam değişkenleri ve sözleşme [TRANSLATION_API.md](TRANSLATION_API.md) dosyasındadır. Bu ayarlar varsayılan çeviri düğmesinin çalışmasının ön koşulu değildir.


Bu kayıt önceki paketten korunan Linux ve Node denemesidir. Kayıttaki sıkıştırılmış model dosyalarının SHA-256 değerleri depodaki dosyalarla karşılaştırıldı. Sonuçlar fiziksel telefon ölçümü olarak kullanılmamalıdır.
