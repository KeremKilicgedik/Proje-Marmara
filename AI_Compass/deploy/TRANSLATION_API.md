# İsteğe bağlı LibreTranslate API bağlantısı

> Bu belge önceki isteğe bağlı sunucu bağlantısını açıklar. Güncel varsayılan arayüz paketlenmiş yerel Bergamot motorunu kullanır; bu API'yi çağırmaz. Varsayılan kullanım için [TRANSLATION.md](TRANSLATION.md) belgesini okuyun. Aşağıdaki ayarlar çeviri düğmesinin çalışması için gerekli değildir.

AI Compass, sunucuya kaydedilmiş yorumları isteğe bağlı bir LibreTranslate servisiyle çevirebilir. Servis adresi ayarlanmadığında sunucudan hiçbir çeviri sağlayıcısına istek gönderilmez; `/api/reviews` yanıtındaki `config.translation_enabled` değeri `false` olur. Tarayıcının yerel çeviri desteği ve kullanıcının açtığı haricî çeviri bağlantısı ayrı arayüz seçenekleridir.

## Aynı bilgisayarda servis kurma

LibreTranslate'i proje ortamından ayrı bir Python sanal ortamına kurabilirsiniz. Aşağıdaki komutlar yerel geliştirme içindir:

```sh
python -m venv .venv-translate
. .venv-translate/bin/activate
python -m pip install libretranslate
libretranslate --host 127.0.0.1 --port 5000 --load-only en,tr
```

PowerShell'de etkinleştirme komutu `.venv-translate\Scripts\Activate.ps1` şeklindedir. İlk kurulumda dil modellerinin indirilmesi ve yüklenmesi gerekir. Kurulum seçenekleri [LibreTranslate'in resmî kurulum belgesinde](https://docs.libretranslate.com/guides/installation/) açıklanır. İngilizce–Türkçe ve Türkçe–İngilizce modelleri [resmî dil listesinde](https://docs.libretranslate.com/guides/supported_languages/) yer alır; kurduğunuz servisin modellerini ve `/languages` çıktısını ayrıca kontrol edin.

AI Compass proje klasöründeki başka bir terminalde:

```sh
export AI_COMPASS_TRANSLATE_URL="http://127.0.0.1:5000/translate"
python server.py
```

PowerShell karşılığı:

```powershell
$env:AI_COMPASS_TRANSLATE_URL = "http://127.0.0.1:5000/translate"
python server.py
```

Bu yapılandırmada LibreTranslate yalnızca aynı bilgisayardan erişilir. İnternete yayın için AI Compass'ın mevcut HTTPS ters vekil ayarını kullanın. LibreTranslate üretim çalıştırma seçenekleri için resmî kurulum belgesindeki Gunicorn/Docker bölümlerini izleyin; yukarıdaki geliştirme komutunun her işletim sistemi veya sunucu için doğrulandığı varsayılmamalıdır.

## Var olan bir LibreTranslate servisi

`AI_COMPASS_TRANSLATE_URL`, tam `/translate` uç noktasını göstermelidir. Uzak servisler HTTPS kullanmalıdır; HTTP yalnızca loopback adreslerinde kabul edilir. Servis anahtar istiyorsa anahtarı yalnızca AI Compass sunucu ortamına `AI_COMPASS_TRANSLATE_KEY` adıyla verin. Anahtarı HTML, JavaScript, ZIP içeriği veya kaynak kontrolüne eklemeyin.

[Resmî API kullanım belgesi](https://docs.libretranslate.com/guides/api_usage/), JSON isteklerini, otomatik dil algılamayı ve sunucu yapılandırmasına bağlı API anahtarı kullanımını açıklar. AI Compass, `source: "auto"` ve `format: "text"` gönderir. Hedef yalnızca `tr` veya `en` olabilir. [Resmî çeviri uç noktası](https://docs.libretranslate.com/api/operations/translate/) yanıt biçimini tanımlar.

`translation_enabled: true`, adresin yapılandırıldığını gösterir; servisin o anda erişilebilir olduğunu garanti etmez. Ağ hatası veya sağlayıcı hatasında yorumun aslı değişmez. Kullanıcının seçtiği yorum metni yapılandırdığınız servise gönderilir; sağlayıcı seçimi ve veriyi nasıl sakladığı yayın ortamının sorumluluğundadır.

## Bu projenin API davranışı

`POST /api/translate` gövdesi `{ "review_id": "...", "text": "...", "target": "tr" }` biçimindedir. İstek aynı kaynaktan gelmeli ve geçerli anonim değerlendirme belirtecini `X-Review-Token` başlığında taşımalıdır. Yorum yayımlanmış olmalı veya isteği yapan tarayıcıya ait olmalıdır. Metin, o yorumun tamamı ya da içinde bulunan görünür bölüm olmalıdır. CRLF ve CR satır sonları karşılaştırmadan önce LF biçimine çevrilir. Başka metinleri çeviren genel bir vekil uç noktası değildir.

Otomatik karşı dile çeviri için gövdeye `"direction": "opposite"` eklenir. Bu kipte `target` ilk deneme için bir ipucudur; sitenin arayüz dili kaynak dil olarak kullanılmaz. Sağlayıcı Türkçe algılarsa sonuç İngilizceye, İngilizce algılarsa Türkçeye yönlendirilir. İlk denemenin hedefi algılanan kaynakla aynıysa sunucu diğer hedefe yalnızca bir kez daha istek yapar; ara sonucu döndürmez. Son yanıttaki `targetLanguage` gerçekten kullanılan hedeftir. Bir API isteği en fazla iki sağlayıcı çağrısı yapar; önbellek isabetleri yeni çağrı gerektirmez.

Kaynak `tr`/`en` olarak belirlenemezse, ikinci algılama hedefle çelişirse veya son metin satır sonları/kenar boşlukları dışında özgün metinle aynıysa `409` ve `code: "translation_needs_language"` döner; bu yanıtta `translatedText` bulunmaz. Arayüz kullanıcıdan kaynak dili seçmesini isteyebilir. Kullanıcının açık dil seçimi için `direction` alanı gönderilmez; mevcut sabit hedef davranışı korunur. `direction` gönderiliyorsa kabul edilen tek değer `opposite` olur.

Başarılı yanıt şu alanları içerir: `translatedText`, `targetLanguage`, `sourceLanguage`, `provider: "LibreTranslate"`, `cached`. Çeviri, yorumun aslına, puanına, tarihine veya değerlendirme kimliğine yazılmaz. Servis adresi ve anahtarı istemciye dönmez.

| Kontrol | Davranış |
| --- | --- |
| Gönderilen metin | Boş olmayan, en fazla 500 karakter; kayıtla eşleşmeli |
| İçerik filtresi | Engellenen metin sağlayıcıya gönderilmez; engellenen çeviri çıktısı da gösterilmez |
| Sağlayıcı yanıtı | JSON; en fazla 32 KiB; çeviri alanı boş olmayan en fazla 4.000 karakter |
| Ağ | 8 saniyelik soket zaman aşımı; yönlendirmeler izlenmez |
| Eşzamanlı sağlayıcı çağrısı | En fazla 4 |
| Çeviri önbelleği | Bellekte en fazla 256 başarılı sonuç; 15 dakika; her istekte kayıt erişimi yeniden kontrol edilir |
| İstek sınırı | Varsayılan 60 saniyede IP başına 20, anonim belirteç başına 10 |

Son satırdaki sınırlar `AI_COMPASS_TRANSLATE_IP_LIMIT` ve `AI_COMPASS_TRANSLATE_OWNER_LIMIT` ile değiştirilebilir; zaman aralığı mevcut `AI_COMPASS_RATE_WINDOW` ayarıdır. Çeviri kotası değerlendirme kaydetme kotasından ayrıdır.

Hatalarda özgün yorum korunur. Geçersiz girdi `400`, erişilemeyen yorum `404`, kaynak dili seçimi gereken otomatik yön `409`, engellenen içerik `422`, istek sınırı `429`, geçersiz sağlayıcı çıktısı `502`, yapılandırılmamış/erişilemeyen/meşgul servis `503` döndürür. Çeviriye özel JSON `code` değerleri arayüzün uygun mesajı göstermesi içindir; sağlayıcının hata gövdesi ve anahtarı iletilmez.

## Doğrulama kapsamı

Bu isteğe bağlı API için önceki otomatik kontroller, izole değerlendirme veritabanı ve yerel bir LibreTranslate yanıt taklidiyle sözleşmeyi denetledi. Bu API kontrollerinde gerçek LibreTranslate modeli veya ücretli sağlayıcı kullanılmadı; çeviri kalitesi ölçülmedi. Güncel paketlenmiş Bergamot motorunun 20 gerçek örnekle yapılan ayrı doğrulaması `tests/evidence/local_engine_results.json` dosyasındadır. Yayın ortamında seçtiğiniz servisi kurduktan sonra iki yönde örnek yorumlarla bağlantı, model kullanılabilirliği ve çeviri kalitesini kontrol edin.

Resmî belgeler 22 Aralık 2026 tarihinde kontrol edildi.
