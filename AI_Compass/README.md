# AI Compass

**[AI Compass’ı tarayıcıda açın](https://keremkilicgedik.github.io/Proje-Marmara/)**

GitHub Pages sürümünde favoriler, puanlar ve yorumlar kullandığınız tarayıcıda saklanır. Ortak yorumlar için aşağıdaki Python sunucusunu çalıştırın.

ZIP’i tamamen çıkarıp ONIZLEME.html dosyasını güncel bir tarayıcıda açın. Önizlemede puanlar ve yorumlar bu tarayıcıda saklanır. Telefonda dosya yöneticisinin önizleme ekranı JavaScript çalıştırmayabilir. Mobil erişim için siteyi sunucu üzerinden açın.

Ortak değerlendirmeler için Python 3.10 veya üstüyle BASLAT.bat ya da python server.py kullanın. Aynı cihazdan http://localhost:8000 adresine girin. Varsayılan sunucu yerel bilgisayara açıktır. Yayın ayarları deploy klasöründedir.

## İçerik

237 araç, 118 anketli kart, 182 anket kaydı. 119 kartta eşleşen açık anket verisi bulunamadı. Grafik varlığı temel ve ayrıntılı kart ayrımını belirler. Her iki dilde de açıklamalar ve özellikler mevcuttur. Karşılaştırma aynı anda iki ila dört aracı destekler.

Yorum çevirisi cihazda çalışır. Mobilde yön değişince önceki model bellekten çıkarılır. Sunucu model dosyalarını parça parça sunabilir. Pako 1.0.11, yerleşik gzip açma desteği bulunmadığında devreye girer. Dosyalar ve izin metinleri assets/translation içindedir.

## Düzenleme

index.html, style.css ve app.js uygulamayı oluşturur. data.json kartları, statistics.json anketleri, KAYNAK_SATIRLARI.json katalog kayıtlarını ve LOGO_KAYNAKLARI.json simge kökenlerini içerir. Değişikliklerden sonra python onizleme_olustur.py komutuyla önizlemeyi yeniden üretin. python tests/catalog.py ile kartları ve oranları kontrol edin.

Kaynaklar DATA_SOURCES.md içinde, proje takibi ve üç UML diyagramı docs klasöründedir.

## Testleri çalıştırma

Komutları AI_Compass klasöründe çalıştırın. Sunucu Python standart kütüphanesi ve SQLite kullanır. Arayüz HTML, CSS ve JavaScript ile çalışır. Yerel çeviri bileşenleri Bergamot, TinyLD ve Pako ile model dosyalarını içerir. Ayrıntılar [çeviri belgelerinde](assets/translation/README.md) yer alır.

Deneme ortamı Windows, Python 3.12.14, Node.js 24.22.1, Playwright 1.62.1 ve Chromium 151.0.7922.34. Node.js ve npm kurulu olmalıdır. İlk iki komut tarayıcı testinin bağımlılıklarını indirir.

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
