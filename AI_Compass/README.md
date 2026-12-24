# AI Compass’ı bilgisayarınızda çalıştırın

Uygulamaya göz atmak için [canlı siteyi](https://keremkilicgedik.github.io/Proje-Marmara/AI_Compass/) açabilirsiniz. Bu klasörde de aynı kataloğu internet olmadan kullanmak veya ortak yorumları denemek için gereken dosyalar bulunuyor.

## Hangi sürümü açmalıyım?

**Sunum yapacaksanız** ZIP dosyasını tamamen çıkarın ve `ONIZLEME.html` dosyasını bilgisayarınızdaki tarayıcıda açın. Canlı sitede olduğu gibi bu sürümde de puanlarınız ve yorumlarınız kullandığınız tarayıcıda kalır. Telefonun dosya önizlemesi JavaScript çalıştırmayabilir. Telefonda canlı siteyi kullanmanızı öneriyoruz.

**Ortak yorumları inceleyecekseniz** Python 3.10 veya üzerini kullanın. Windows’ta `BASLAT.bat` dosyasını açın ya da bu klasörde `python server.py` komutunu çalıştırın. Aynı bilgisayarda [localhost:8000](http://localhost:8000) adresine gidin. Sunucu varsayılan olarak yalnızca bu bilgisayardan bağlantı kabul eder. [Sunucu ayarları ve yedekleme](deploy/README.md) bölümünde diğer seçenekleri anlattık.

## Katalogda ne var?

237 araçtan 118’i için toplam 182 anket kaydını eşleştirdik. Diğer 119 aracı da karşılaştırabilirsiniz. Kartın ayrıntılı veya temel olarak sınıflandırılmasında anket grafiğinin bulunmasını esas aldık. Bu ayrım aracın kalitesini ölçmez.

Açıklamaları ve özellikleri Türkçe ve İngilizce hazırladık. Karşılaştırma ekranında iki ile dört aracı yan yana görebilirsiniz. Yorumları tarayıcıda çeviriyoruz. Mobilde çeviri yönü değiştiğinde önceki modeli bellekten çıkarıyoruz. Tarayıcı gzip dosyalarını doğrudan açamıyorsa Pako 1.0.11 devreye giriyor.

## Dosyalar arasında yolunuzu bulmak için

- Arayüzü `index.html`, `style.css` ve `app.js` dosyalarında geliştirdik.
- Kartları [data.json](data.json), anketleri [statistics.json](statistics.json) içinde tutuyoruz. [Kaynak satırları](KAYNAK_SATIRLARI.json) ile [görsel kayıtları](LOGO_KAYNAKLARI.json) bilgilerin nereden geldiğini gösteriyor.
- Uygulamayı veya verileri değiştirdikten sonra `python -X utf8 onizleme_olustur.py` komutuyla önizlemeyi yenileyin.

[Veri kaynakları](DATA_SOURCES.md) · [UML diyagramları](docs/UML.md) · [Görev takibi](docs/kanban.md)

## Testleri çalıştırma

Aşağıdaki komutları `AI_Compass` klasöründe çalıştırın. Sunucuda Python’un standart kütüphanesini ve SQLite’ı kullandık. Tarayıcı testi için Node.js ve npm de gerekiyor. [Çeviri belgelerinde](assets/translation/README.md) Bergamot, TinyLD, Pako ve dil modelleri hakkında bilgi bulabilirsiniz.

Testlerde Windows, Python 3.12.14, Node.js 24.22.1, Playwright 1.62.1 ve Chromium 151.0.7922.34 kullandık. İlk iki komut gerekli paketleri ve tarayıcıyı indirir.

~~~sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/browser.cjs
python -X utf8 tests/catalog.py
python -X utf8 tests/comment_policy_api.py
python -X utf8 tests/comment_policy_parity.py
python -X utf8 tests/reviews_api.py
python -X utf8 tests/translation_api.py
python -X utf8 tests/translation_direction_api.py
node tests/review_persistence.cjs
node tests/translation_runtime_regression.cjs
~~~

Tarayıcı testi rapor klasöründeki PNG ve JSON kayıtlarını yeniler. Önceki kanıtları saklamak için kopya üzerinde çalışın. HTML kaydı 22 Aralık çalışmasına aittir. [Test raporu](rapor/index.html) ve [ek testlerin çıktıları](rapor/checks.txt) çevrimdışı açılabilir.

### Örnek çıktı

Chat GPT araması tek bir ChatGPT kartı getirir. Karşılaştırma ekranında aynı anda dört araç gösterilebilir.

![Karşılaştırma örneği](rapor/T5.png)
~~~

Tarayıcı testi `rapor` klasöründeki ekran görüntülerini ve JSON sonuçlarını yeniler. Önceki sonuçları korumak için ayrı bir kopya kullanın. [HTML raporu](rapor/index.html) 22 Aralık çalışmasını gösteriyor. [Ek kontrollerin çıktıları](rapor/checks.txt) da aynı klasörde.

## Örnek karşılaştırma

Dört aracı seçtiğimizde her araç için ayrı bir sütun açılıyor. Böylece bir özelliği incelemek için kartlar arasında gidip gelmemiz gerekmiyor.

![Dört aracın yan yana karşılaştırılması](rapor/T5.png)
