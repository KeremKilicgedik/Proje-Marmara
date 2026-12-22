# AI Compass | Yapay zekâ araçlarını karşılaştırma sistemi

**[AI Compass’ı tarayıcıda açın](https://keremkilicgedik.github.io/Proje-Marmara/)**

GitHub Pages sürümünde favoriler, puanlar ve yorumlar kullandığınız tarayıcıda saklanır. Ortak yorumlar için aşağıdaki Python sunucusunu çalıştırın.

**Marmara Üniversitesi · Yazılım Mühendisliği Temelleri**

AI Compass, aynı iş için kullanılabilecek araçları bulmayı ve aralarındaki farkları incelemeyi sağlar. Örneğin kod yazmaya yardımcı bir araç arayan kullanıcı, kataloğu kullanım amacına ve erişim türüne göre daraltabilir. Ardından iki ile dört aracı seçerek özelliklerini aynı tabloda karşılaştırabilir.

[Uygulama dosyaları](AI_Compass/) · [Test sonuçları ve ekran görüntüleri](docs/final-takip.md) · [UML diyagramları](AI_Compass/docs/UML.md) · [Veri kaynakları](AI_Compass/DATA_SOURCES.md)

## Uygulamayı çalıştırma

**Sınıfta gösterim için** [deponun ZIP dosyasını indirin](https://github.com/KeremKilicgedik/Proje-Marmara/archive/refs/heads/main.zip), arşivi çıkarın ve `AI_Compass/ONIZLEME.html` dosyasını masaüstü tarayıcısında açın. Bu yöntem kurulum gerektirmez. Puan ve yorumlar kullanılan tarayıcıda saklanır.

**Ortak değerlendirmeler için** Python 3.10 veya üzeri gerekir. Windows’ta `AI_Compass/BASLAT.bat` dosyasını çalıştırın. Terminal kullanıyorsanız depo kökünde aşağıdaki komutları çalıştırın.

```sh
cd AI_Compass
python server.py
```

[http://localhost:8000](http://localhost:8000) adresini açın. Sunucu varsayılan olarak yalnızca aynı bilgisayardan erişim kabul eder. Durdurmak için terminalde Ctrl+C tuşlarına basın.

> Güncel uygulama `AI_Compass/` klasöründedir. Kök dizindeki `demo.html` önceki anket prototipidir.

## Örnek kullanım

1. Araç kataloğunda `Chat GPT` araması yapın. Tek bir ChatGPT kartı görünür.
2. Kartı favorilere ekleyin. Sayfayı yenileyip aynı aramayı yaptığınızda seçim korunur.
3. Aramayı temizleyin, iki veya daha fazla araç seçin ve **Karşılaştırma** ekranını açın. Beşinci bir araç seçmeye çalıştığınızda uygulama mevcut dört seçimi korur ve uyarı gösterir.

![Dört aracın özelliklerinin yan yana gösterildiği karşılaştırma ekranı](AI_Compass/rapor/T5.png)

## Katalog ve anket verileri

Katalogda **237 araç** bulunur. Bunların 118’i için en az bir anket kaydı eşleştirilmiştir. Diğer 119 kartta ürüne özgü anket sonucu gösterilmez. Anketlerdeki kullanım oranları katılımcıların yanıtlarını yansıtır. Bu oranlardan ürünler için başarı puanı hesaplanmaz.

| Dosya | İçerik |
|---|---|
| [data.json](AI_Compass/data.json) | Araç adları, açıklamalar, kategoriler ve özellikler |
| [statistics.json](AI_Compass/statistics.json) | Araç kimliğine bağlı anket soruları, yanıt sayıları ve yüzdeler |
| [KAYNAK_SATIRLARI.json](AI_Compass/KAYNAK_SATIRLARI.json) | Katalog bilgilerinin dayandığı veri kayıtları |
| [LOGO_KAYNAKLARI.json](AI_Compass/LOGO_KAYNAKLARI.json) | Görsellerin kaynak ve lisans bilgileri |

## Yazılım testleri

Playwright, tarayıcıda arama, tıklama ve sayfa yenileme işlemlerini tekrarlamak, görünen sonuçları kontrol etmek ve ekran görüntüsü almak için kullanıldı. Kara kutu testlerinde geçerli ve sonuçsuz aramalar ile dört araç sınırı incelendi. Birim ve entegrasyon testlerinde yorumların saklanması, çeviri bileşenleri ve sunucu ile veritabanının birlikte çalışması değerlendirildi.

| Test grubu | Sonuç | Kayıt |
|---|---|---|
| Masaüstü ve mobil görünümde kullanıcı işlemleri | 7 senaryo geçti | [Beklenen ve gerçekleşen sonuçlar](docs/final-takip.md) |
| Katalog, yorum, moderasyon ve çeviri kontrolleri | 8 test dosyası geçti | [Çalıştırma çıktıları](AI_Compass/rapor/checks.txt) |

Mobil kontroller Chromium’da 390 × 844 pikselde yapıldı. Dil değiştirme ve arama denendi. Fiziksel cihaz uyumluluğu ile yorum çevirilerinin anlam doğruluğu ayrıca değerlendirilmelidir.

### Testleri tekrarlama

Node.js ve npm kurulu bir bilgisayarda depo kökünden çalıştırın.

```sh
npm ci
npx playwright install chromium
npm test
```

`npm test` önce kök dizindeki JavaScript testlerini, ardından yedi Playwright senaryosunu çalıştırır. Tarayıcı testi `AI_Compass/rapor/` içindeki PNG ve JSON kayıtlarını yeniler. İlk kayıtları saklamak için ayrı bir kopyada çalışın.

[Ek sekiz testin komutları](AI_Compass/README.md#testleri-çalıştırma) · [Test kodları](AI_Compass/tests/) · [Ayrıntılı rapor](AI_Compass/rapor/index.html)

Ayrıntılı raporu görüntülemek için ZIP içindeki `AI_Compass/rapor/index.html` dosyasını tarayıcıda açın.

## Teknolojiler ve bağımlılıklar

| Bileşen | Kullanılan teknolojiler |
|---|---|
| Arayüz | HTML, CSS, JavaScript ve tarayıcıda yerel depolama |
| Ortak değerlendirmeler | Python standart kütüphanesi ve SQLite |
| Türkçe ve İngilizce yorum çevirisi | [Bergamot, TinyLD, Pako ve yerel dil modelleri](AI_Compass/assets/translation/README.md) |
| Test ortamı | Windows, Python 3.12.14, Node.js 24.22.1, Playwright 1.62.1 ve Chromium 151.0.7922.34 |

## Google Colab çalışmaları

| Çalışma | Kayıtlı çıktılar | Çalışma ortamı |
|---|---|---|
| Araç kayıtlarını birleştirme ve anket eşleştirme | [Defteri incele](Yapay_Zeka_Araclari_Veri_Analizi.ipynb) | [Colab’da aç](https://colab.research.google.com/github/KeremKilicgedik/Proje-Marmara/blob/main/Yapay_Zeka_Araclari_Veri_Analizi.ipynb) |
| Kullanım amaçları, sıklığı ve kullanıcıların çekinceleri | [Defteri incele](Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb) | [Colab’da aç](https://colab.research.google.com/github/KeremKilicgedik/Proje-Marmara/blob/main/Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb) |

Defterler projenin ara analizlerini ve kayıtlı çıktılarını içerir. Son sürümdeki kart sayılarını kontrol etmek için katalog ve anket dosyalarını kullanın.

## Proje ekibi ve lisanslar

Seyfettin Ökmen, Suhayb Alalwohs, Umut Yaş ve Kerem Kılıçgedik. Final aşamasında GitHub deposu ve yazılım testlerinden Kerem Kılıçgedik sorumludur.

[Proje belgeleri](docs/README.md) · [Ekip Kanban panosu](https://github.com/users/KeremKilicgedik/projects/1) (erişim izni gerekir)

[MIT lisansı](LICENSE) proje kodunu kapsar. Veri kümeleri, dil modelleri ve görseller kendi kullanım koşullarına tabidir. [Kaynak ve lisans kayıtlarında](AI_Compass/DATA_SOURCES.md) 174 görselin açık lisans belgesinin ve beş giriş efektinin izin kaydının eksik olduğu belirtilmiştir.
