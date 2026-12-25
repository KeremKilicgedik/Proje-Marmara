# AI Compass

**Marmara Üniversitesi · Yazılım Mühendisliği Temelleri**

[Uygulamayı aç](https://keremkilicgedik.github.io/Proje-Marmara/AI_Compass/) · [Projeyi indir](https://github.com/KeremKilicgedik/Proje-Marmara/archive/refs/heads/main.zip) · [Test sonuçlarını incele](docs/final-takip.md)

Bir sunum hazırlarken, kod yazarken ya da uzun bir metni özetlerken hangi yapay zekâ aracını kullanacağımıza nasıl karar veriyoruz? Benzer işler yapan araçların özelliklerini tek tek araştırmak zaman alıyor. AI Compass’ı, bu araçları aynı ekranda inceleyip aralarındaki farkları daha kolay görebilmek için geliştirdik.

## İki aracı nasıl karşılaştırabilirsiniz?

Diyelim ki kod yazarken yardım alabileceğiniz bir araç arıyorsunuz. **Araç Kataloğu**’nda yazılım kategorisini seçin. Ücretsiz erişim sizin için önemliyse erişim filtresiyle listeyi daraltın. Merak ettiğiniz araçların kartlarında **Karşılaştır** düğmesine basın ve **Karşılaştırma** sekmesini açın.

İki, üç veya dört aracı yan yana inceleyebilirsiniz. Daha sonra yeniden bakmak istediğiniz araçları kalp simgesine dokunarak favorilerinize ekleyebilirsiniz.

![AI Compass’ta dört aracın özelliklerini yan yana gösteren karşılaştırma ekranı](AI_Compass/rapor/T5.png)

## Anket sonuçlarını nasıl okumalı?

Katalogdaki **237 aracın 118’i** için en az bir anket sonucu bulduk. Bazı araçlar birden fazla araştırmada yer aldığı için bu kartlarda toplam 182 anket kaydı var. Diğer 119 araç için doğrudan eşleşen bir sonuca ulaşamadık. Bu araçları da katalogda inceleyebilir ve karşılaştırabilirsiniz.

Anketlerde sorunun nasıl sorulduğu önemli. Örneğin bir katılımcı en sık ChatGPT kullandığını ve genel olarak yapay zekâdan ders çalışırken yararlandığını söyleyebilir. Bu iki yanıttan, kişinin ders çalışırken mutlaka ChatGPT kullandığı sonucunu çıkaramayız. Bu yüzden anket sonuçlarını sorularıyla birlikte gösteriyor ve kullanım oranlarını araçlara puan vermek için kullanmıyoruz.

[Katalog verileri](AI_Compass/data.json) · [Anket sonuçları](AI_Compass/statistics.json) · [Kaynak kayıtları](AI_Compass/KAYNAK_SATIRLARI.json) · [Veri toplama yöntemi](docs/veri-ve-yontem.md)

## Projeyi çalıştırma

**Tarayıcıdan kullanmak için** [canlı siteyi](https://keremkilicgedik.github.io/Proje-Marmara/AI_Compass/) açmanız yeterli. Arayüzü Türkçe veya İngilizce kullanabilir, yorumları iki dil arasında çevirebilirsiniz. İlk çeviride dil modelinin yüklenmesi biraz zaman alabilir.

**İnternet olmadan kullanmak için** [ZIP dosyasını indirin](https://github.com/KeremKilicgedik/Proje-Marmara/archive/refs/heads/main.zip) ve içeriğini bir klasöre çıkarın. `AI_Compass/ONIZLEME.html` dosyasını bilgisayarınızdaki tarayıcıda açın. Bu sürüm için ek kurulum gerekmez.

**Ortak yorumları denemek için** Python 3.10 veya daha yeni bir sürüm kullanın. Windows’ta `AI_Compass/BASLAT.bat` dosyasına çift tıklayabilirsiniz. Terminal kullanıyorsanız ana proje klasöründe şu iki komutu çalıştırın.

```sh
cd AI_Compass
python server.py
```

Ardından [localhost:8000](http://localhost:8000) adresini açın. Varsayılan ayarlarda sunucuya yalnızca çalıştığı bilgisayardan erişilebilir. Sunucuyu durdurmak için terminalde Ctrl+C tuşlarına basın.

> **Yorumlar nerede saklanıyor?** Canlı sitede ve çevrimdışı sürümde puanlarınız ve yorumlarınız kullandığınız tarayıcıda kalır. Python sunucusuyla çalıştığınızda aynı sunucuya bağlanan kullanıcıların değerlendirmeleri SQLite veritabanında tutulur.

## Neleri test ettik?

Bir kullanıcının sitede izleyebileceği adımları Playwright ile Chromium’da tekrarladık. Örneğin dört araç seçtikten sonra beşinciyi eklemeyi denedik. Uygulama ilk dört seçimi korudu ve ekranda bir uyarı gösterdi. [Bu adımın ekran görüntüsünü inceleyebilirsiniz.](AI_Compass/rapor/T4.png)

| Kontrol | Sonuç | İlgili dosyalar |
| --- | --- | --- |
| Arama, favoriler, karşılaştırma ve mobil görünüm | 7 senaryo geçti | [Beklenen ve gerçekleşen sonuçlar](docs/final-takip.md) |
| Ana sayfa yönlendirmesi, katalog sayıları ve çevrimdışı veriler | 3 test geçti | [Test kodları](tests/) |
| Katalog, yorumlar, içerik denetimi ve çeviri | 8 test dosyası başarıyla çalıştı | [Test çıktıları](AI_Compass/rapor/checks.txt) |

Mobil görünümde dil değiştirmeyi ve aramayı 390 × 844 pikselde denedik. Ayrıca telefon benzetiminde iki örnek yorumu Türkçeden İngilizceye ve İngilizceden Türkçeye çevirdik. 25 Aralık 2026’da OPPO A6 Pro üzerinde Chrome ile arama, karşılaştırma, favoriler, dil ve tema değişimi, yorum düzenleme, iki yönde yorum çevirisi ve özgün metne dönüşü denedik. [Telefon denemesinin sonuçlarını](docs/final-takip.md) ayrı kaydettik. Noktalı büyük İ ile başlayan kısa yorum İngilizce kaldı. İlk harfin dil algılamasına etkisini yerel Chromium denemesinde ayrıca kontrol ettik.

**Gelecek çalışmalar.** iPhone’da Safari ile iki yönde yorum çevirisini ve özgün metne dönüşü sınamayı planlıyoruz. Bu cihazda henüz test yapmadık.

<details>
<summary><strong>Testleri kendi bilgisayarınızda çalıştırın</strong></summary>

Node.js, npm ve Python kurulu bir bilgisayarda ana proje klasörünü açın.

```sh
npm ci
npx playwright install chromium
npm test
npm run test:additional
```

`npm test` giriş ve veri kontrollerini, önceki anket prototipinin 21 testini ve yedi tarayıcı senaryosunu çalıştırır. `npm run test:additional` uygulamanın sekiz ek test dosyasını çalıştırır.

Tarayıcı testleri [rapor klasöründeki](AI_Compass/rapor/) ekran görüntülerini ve JSON sonuçlarını yeniler. İlk kayıtları saklamak istiyorsanız testleri projenin bir kopyasında çalıştırın. İndirdiğiniz klasördeki `AI_Compass/rapor/index.html` dosyasını açarak ilk test raporunu okuyabilirsiniz.

Test ortamında Windows, Python 3.12.14, Node.js 24.22.1, Playwright 1.62.1 ve Chromium 151.0.7922.34 kullandık.

</details>

## Google Colab çalışmaları

Her iki veri analizi çalışması Google Colab ortamında yeniden çalıştırılmış, tablolar, grafikler ve analiz sonuçları kaydedilmiştir.

| Çalışma | GitHub | Google Colab |
| --- | --- | --- |
| Yapay zekâ kullanım alışkanlıkları analizi | [Defteri incele](Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb) | [Colab'da görüntüle](https://colab.research.google.com/drive/1uQm7sM9Fuft8RYByWR30XgXi0PcIWp6q?usp=sharing) |
| Yapay zekâ araçları veri analizi | [Defteri incele](Yapay_Zeka_Araclari_Veri_Analizi_son.ipynb) | [Colab'da görüntüle](https://colab.research.google.com/drive/1T39WoNigl5IxJAE1xIczvzGzoLTkRrUb?usp=sharing) |

### Analiz sonuçları

- Kullanım alışkanlıkları analizinde 1.481 anket yanıtı incelenmiş ve 7 kod hücresi başarıyla çalıştırılmıştır.
- Araç kataloğu analizinde 16 kod hücresi başarıyla çalıştırılmış ve 26 grafik oluşturulmuştur.
- İkinci analiz, geliştirme sürecindeki 200 araçlık ara kataloğa aittir. Güncel uygulama 237 araç içermektedir.
- Önceki katalog analizi defteri geliştirme geçmişini korumak amacıyla depoda tutulmaktadır.
- Her iki Google Colab bağlantısının görüntüleme erişimi doğrulanmıştır.

### Analizleri yeniden çalıştırma

İlk çalışma için AI TOOLS AND TECHNOLOGY TRENDS anket CSV dosyası gereklidir.

İkinci çalışma için anket CSV dosyasına ek olarak ai-tools.csv, tools.csv, survey_results_public.txt ve survey_results_schema.txt dosyaları Colab oturumuna yüklenmelidir.

Veri kaynakları ve ayrıntılı açıklamalar [DATA_SOURCES.md](DATA_SOURCES.md) dosyasında bulunmaktadır.

## Kod ve belgeler

Arayüzü HTML, CSS ve JavaScript ile geliştirdik. Ortak yorumlar için Python'un standart kütüphanesini ve SQLite'ı kullandık. Türkçe ve İngilizce arasındaki çeviriler tarayıcıda çalışmaktadır. Çeviri bileşenleri arasında Bergamot, TinyLD ve Pako bulunmaktadır.

- [AI Compass](AI_Compass/) — Güncel uygulama, veri dosyaları ve testler
- [Gereksinimler](docs/gereksinim-analizi.md)
- [Uygulama mimarisi ve UML diyagramları](docs/tasarim.md)
- [Veri toplama yöntemi](docs/veri-ve-yontem.md)
- [Arşiv](arsiv/KAPSAM.md)

## Proje ekibi

Seyfettin Ökmen, Suhayb Alalwohs, Umut Yaş ve Kerem Kılıçgedik

Final aşamasında GitHub deposunu ve yazılım testlerini Kerem Kılıçgedik üstlendi. Çalışmaları [ekip panosunda](https://github.com/users/KeremKilicgedik/projects/1) takip ettik. Panoyu görüntülemek için ekip erişimi gerekiyor.

## Lisans ve kaynaklar

Proje kodu [MIT lisansıyla](LICENSE) yayımlandı. Veri kümeleri, çeviri modelleri ve görseller için ilgili kaynakların kullanım koşulları geçerlidir. [Kaynak ve lisans kayıtlarında](AI_Compass/DATA_SOURCES.md) 174 görselin açık lisans belgesi ile beş giriş efektinin izin kaydı henüz eksik. Görsel bazında ayrıntılar [logo kaynakları dosyasında](AI_Compass/LOGO_KAYNAKLARI.json) yer alıyor.
