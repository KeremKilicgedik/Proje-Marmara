# Paketlenmiş yerel çeviri motoru

AI Compass, Türkçe ve İngilizce yorumları bu klasördeki gerçek sinir ağı modelleriyle tarayıcı içinde çevirir. Yorum metni çeviri için haricî bir sağlayıcıya gönderilmez. HTTP kullanımında gerekli varlıklar aynı siteden okunur; bağımsız `ONIZLEME.html` sürümünde aynı varlıklar HTML içine gömülür. Hesap, API anahtarı, LibreTranslate kurulumu veya tarayıcının deneysel yerleşik çeviri API'si gerekmez.

Çeviri ve dil tespiti ayrı bir worker içinde çalışır. İstemci yalnızca gerektiğinde motoru/modeli yükler; mevcut entegrasyon iş kalmadıktan 120 saniye sonra veya sayfa kapatılırken worker'ı sonlandırır. Türkçe kaynak İngilizceye, İngilizce kaynak Türkçeye çevrilir. Kaynak dil belirsizse kullanıcıdan dil seçmesi istenir. Sitenin arayüz dili kaynak dil kabul edilmez.

## Kaynaklar, sürümler ve lisanslar

| Bileşen | Sürüm / kaynak | Lisans |
| --- | --- | --- |
| Bergamot WASM ve JavaScript | `@browsermt/bergamot-translator` **0.4.9**, kaynak commit `8cc5d0495479c9ec56eafafd6bcd7fb5b929ca98` | MPL 2.0 |
| İngilizce → Türkçe modeli | Mozilla Firefox Translations, `tiny`, Release; Remote Settings **1.0** | MPL 2.0 |
| Türkçe → İngilizce modeli | Mozilla Firefox Translations, `tiny`, Release; Remote Settings **1.0** | MPL 2.0 |
| Dil belirleyici | TinyLD **1.3.4**, `dist/tinyld.normal.browser.js` | MIT |

Bergamot paketi: <https://registry.npmjs.org/@browsermt%2fbergamot-translator/0.4.9>. Kaynak sürüm: <https://github.com/browsermt/bergamot-translator/tree/8cc5d0495479c9ec56eafafd6bcd7fb5b929ca98>.

Mozilla, model lisansını resmî README'sinde açıklar: <https://github.com/mozilla/translations/blob/main/README.md>. Model kayıt listesi: <https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/db/models.json>. Kullanılan kayıt, **22 Aralık 2026** tarihinde indirilmiştir.

TinyLD kaynağı: <https://github.com/komodojp/tinyld>; sürüm kaydı: <https://registry.npmjs.org/tinyld/1.3.4>.

Bergamot ve model kaynaklarının MPL 2.0 lisans metinleri aynıdır; tekrar etmeyen tam kopya [LICENSE-MPL-2.0.txt](LICENSE-MPL-2.0.txt) dosyasındadır. TinyLD'nin telif bildirimi ve MIT metni [LICENSE-TINYLD.txt](LICENSE-TINYLD.txt) dosyasındadır. Bu dosyaları ve kaynak bağlantılarını dağıtımda koruyun. Değiştirilmiş vendor dosyalarının kaynakları da bu klasörde bulunur.

## Model dosyalarının tam kökeni

Bütün model dosyalarının kaynak kökü:

`https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/`

**İngilizce → Türkçe:** `models/en-tr/spring-2024_LiFGeNrEQpKdNlziG2qP_A/exported/`

- `model.entr.intgemm.alphas.bin.gz`
- `lex.50.50.entr.s2t.bin.gz`
- `vocab.entr.spm.gz`

**Türkçe → İngilizce:** `models/tr-en/statmt_xxxxxxxxRxSxxxxxxxxxxA/exported/`

- `model.tren.intgemm.alphas.bin.gz`
- `lex.50.50.tren.s2t.bin.gz`
- `vocab.tren.spm.gz`

Altı dosyanın gzip boyutu toplam **30.343.696 bayt**, açılmış boyutu **43.815.825 bayt**. Paketlenmiş WASM **5.174.294 bayt** açılır. Bütün ayrıntılar, proje içi yollar, indirme URL'leri, gzip/açılmış SHA-256 değerleri ve sürüm bilgileri [MODEL_MANIFEST.json](MODEL_MANIFEST.json) içindedir.

Altı açılmış dosyanın boyut ve SHA-256 değerleri, aşağıdaki resmî Remote Settings koleksiyonunun filtrelenmemiş `version: 1.0` kayıtlarıyla eşleşti:

<https://firefox.settings.services.mozilla.com/v1/buckets/main/collections/translations-models/records>

Ağırlık dosyaları ayrıca Mozilla model kayıt listesindeki boyut/hash ile karşılaştırıldı. Model/WASM içeriği değiştirilmedi. Gzip, bu verinin paketlenme biçimidir.

## Vendor JavaScript değişiklikleri

1. **`bergamot-wrapper.js`:** upstream `worker/translator-worker.js` yeniden adlandırıldı. Varsayılan genel RPC dinleyicisi kaldırıldı ve sınıf `self.AICBergamotWorker` adıyla yerel yükleyiciye açıldı. Çeviri/model sınıfının hesaplama yöntemi değiştirilmedi. Dosyanın başında değişiklik bildirimi bulunur.
2. **`language-detector.js`:** TinyLD'nin ESM dışa aktarımı klasik worker kapsamındaki `self.AICLanguageDetector = { detectAll }` dışa aktarımına çevrildi. Dil profilleri değiştirilmedi. Dosyanın başında değişiklik bildirimi bulunur.

**`bergamot-glue.js`** yalnızca yeniden adlandırılmıştır; içeriği upstream `worker/bergamot-translator-worker.js` ile aynıdır. WASM, bu glue sürümüyle eşleşir. Farklı bir sürümün WASM/glue dosyasını tek başına değiştirmeyin.

`client.js` ve `worker.js`, AI Compass entegrasyonudur. Kaynak dil için TinyLD ve kısa yorum ipuçları kullanılır; çeviri çıktısı örnek cümle listelerinden veya sözcük değiştirme tablosundan üretilmez. Gerçek Bergamot modeli çalıştırılır. Çok satırlı yorumlarda boş satırlar ve kenar boşlukları entegrasyon tarafından korunur.

## Gerçek model doğrulaması

[tests/evidence/local_engine_results.json](../../tests/evidence/local_engine_results.json), değiştirilmemiş upstream worker/WASM ile Node içinde yapılan **20 gerçek model çevirisinin** girdi, çıktı, süre ve kaynak hash bilgilerini içerir. Girdiler sentetiktir. Çeviri sırasında ağ veya sağlayıcı çağrısı yapılmamıştır. Tarayıcı entegrasyonunun uçtan uca kontrolleri ayrı doğrulamadır; bu dosya Windows/tarayıcı testinin yapıldığı iddiasını taşımaz.

Örnek çıktılar: `Harika → Great`, `Great → Harika`, `cok guzel → very nice`. Çok satırlı örnekler ile **499 karakter Türkçe / 491 karakter İngilizce** metinler çevrildi. Bu örneklerde satır sonları, `ChatGPT`, `Canva`, `3`, `12` ve `4/5` korundu.

Bu test makinesinde WASM başlatma **188,54 ms**; ilk model yüklemeleri **182,22 / 34,69 ms**; ilk TR→EN/EN→TR çıkarımları **591,34 / 267,72 ms** idi. Sonraki kısa örnekler yaklaşık **3–32 ms**, uzun örnekler **140,91 / 105,18 ms** sürdü. İki model yüklüyken tüm Node işleminin RSS ölçümü **507.629.568 bayt** oldu. Bu değerler başka cihazların süre veya bellek garantisi değildir.

Çeviri kalitesi bağlama bağlıdır. Gerçek örneklerde araç için bazen İngilizce “He” zamiri seçildi; bir yazılım yorumundaki “export” Türkçede “İhracat” oldu. Çıktıları düzeltmeden kanıt dosyasına yazdık. Arayüzdeki otomatik çeviri etiketi ve orijinali gösterme seçeneği korunmalıdır.

## Sunma biçimi

`assets/translation/` klasörünü bütünüyle koruyun. `.gz` dosyaları istemciye gzip baytları olarak ulaşır ve worker içinde açılır. Mevcut Python sunucusu bunları `application/gzip`, JavaScript'i `text/javascript` olarak sunar; modeller için ayrıca API gerekmez. Özel CSP uygulanıyorsa aynı kaynak ve Blob worker/script yükleme biçimleri ile WebAssembly çalıştırma gereksinimleri mevcut dağıtımla birlikte doğrulanmalıdır.
