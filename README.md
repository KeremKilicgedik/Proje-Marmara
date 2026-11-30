# Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi

Marmara Üniversitesi Yazılım Mühendisliği Temelleri dersi için, yapay zekâ araçları arasında seçim yapmayı kolaylaştıran bir web uygulaması geliştiriyoruz. Kullanıcının iki soruya yanıt bulmasını istiyoruz. Bir araç yapmak istediğim işe uygun mu? Ücretsiz planı bu iş için yeterli mi?

## Projenin şu anki durumu

Depoda açıp deneyebileceğiniz sürüm, ilk çalışmamız olan **Kullanım Atlası**. Kısa bir anket doldurduğunuzda yanıtlarınızı Mendeley anketinde sizinle aynı sıklıkta yapay zekâ kullanan kişilerin yanıtlarıyla karşılaştırıyor. Yeni yanıtları kaydetmiyoruz. [Anket prototipinin gereksinimleri](docs/anket-prototipi-gereksinimleri.md)

## Final sürümünde neler planlıyoruz?

- **Araç kataloğu.** Her araç için logosunu, ne işe yaradığını ve hangi işlerde kullanılabildiğini aynı ekranda göstermek istiyoruz.
- **Katalogda arama.** Arama kutusu, kataloğa ekleyip bilgilerini doğruladığımız araçlar içinde arama yapacak.
- **Amaca göre öneri.** Kullanıcı ne yapmak istediğini, ücret tercihini ve varsa kullandığı aracı seçebilecek. Her önerinin yanında aracın bu tercihlerle nasıl eşleştiği yazacak.
- **Ücretler ve kotalar.** Aracın tamamen ücretsiz mi, belirli bir kota veya token sınırından sonra mı ücretli, yoksa baştan mı ücretli olduğu görülebilecek.
- **Ücretsiz alternatifler.** Ücretli veya kotası sınırlı bir araç seçildiğinde aynı iş için kullanılabilecek ücretsiz seçenekler ve bunların bilinen eksileri gösterilecek.
- **Yan yana karşılaştırma.** Kullanıcı 2–4 araç seçip kullanım alanlarını, ücret ve kota koşullarını, artılarını, eksilerini ve ücretsiz alternatiflerini aynı tabloda inceleyebilecek.
- **Kullanım rehberi.** Araç kartı açıldığında kısa bir tanıtım, adım adım kullanım rehberi ve aracın resmî sitesine bağlantı bulunacak.
- **Favoriler ve kişisel puanlar.** Kullanıcı arayüzün anlaşılırlığına, çıktının doğruluğu ve kalitesine, hız ve verimliliğe, ücretsiz kullanım ile kota dengesine ayrı ayrı puan verebilecek. Favoriler ve puanlar kendi tarayıcısında (`localStorage`) tutulacak. Sunucuda kişisel veri veya kullanıcı yanıtı saklanmayacak.
- **Dil, tema ve ekran boyutu.** Arayüzü telefon ve bilgisayar için hazırlıyoruz. Açılışta açık veya koyu tema seçilebilecek. Arayüz Türkçe ve İngilizce kullanılabilecek.

Özellikleri nasıl sınayacağımızı gereksinim belgesinde, aralarındaki ilişkileri de UML diyagramlarında gösterdik. [Final gereksinimleri](docs/gereksinim-analizi.md) · [Final tasarımı](docs/final-tasarim.md)

## Ekipte kim ne yapıyor?

| Ekip üyesi | Alanı | Üstlendiği işler |
|---|---|---|
| Seyfettin Ökmen | Arayüz ve final sunumu | `index.html`, stil dosyası ve tek dosyalık demo üzerinde çalışmakla görevli. Tema, TR/EN, araç ayrıntıları ve puanlama ekranlarını tasarlamak, finalde uygulamayı canlı göstermek ve sunumu hazırlamak onun sorumluluğunda. |
| Suhayb Alalwohs | Colab analizi ve araç verileri | Verileri Google Colab’da temizlemek ve istatistiksel grafikleri hazırlamakla görevli. Kullanım adımlarını, ücret ve token sınırlarını, ücretsiz alternatifleri iki dilli `data.json` dosyasında toplamak da bu görevin parçası. |
| Umut Yaş | Arama, öneri ve karşılaştırma | `app.js` tarafında katalog aramasından, amaç, mevcut araç ve ücret tercihini kullanan kurallardan ve karşılaştırma tablosundan sorumlu. Favorilerle kriter puanlarının tarayıcıya kaydedilmesi de bu göreve dahil. |
| Kerem Kılıçgedik | UML, GitHub, yayın ve rapor | Kullanım senaryosu, sınıf ve aktivite diyagramlarını hazırlıyor. Depoyu ve sürümleri takip etmek, GitHub Pages veya Vercel üzerindeki yayını test etmek ve final raporunu derlemek onun sorumluluğunda. |

## Finalde dosyaları nasıl kullanacağız?

| Dosya | Planlanan içerik |
|---|---|
| `index.html` | Açılışta tema seçimi, arama ve filtreler, logolu araç kartları, karşılaştırma tablosu, araç ayrıntıları ve puanlama pencereleri |
| `style.css` | Açık ve koyu tema, ücret ve kota etiketleri, yıldızla puanlama, telefon ve bilgisayar ekranlarına uygun sayfa düzeni |
| `data.json` | Türkçe ve İngilizce araç bilgileri, kullanım adımları, ücret ve token sınırları, ücretsiz alternatifler |
| `app.js` | Arama, amaç ve ücret filtreleri, karşılaştırma, favorileri ve kişisel puanları tarayıcıda saklama |

## Anket prototipini nasıl açarım?

En kısa yol `demo.html` dosyasına çift tıklamak. Kaynak dosyalarla çalışmak için VS Code’da proje kökündeki `index.html` dosyasını Live Server ile açabilirsiniz. Python 3 kullanıyorsanız proje klasöründe aşağıdaki komutu çalıştırıp tarayıcıdan `http://127.0.0.1:8000` adresine gidin.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Anket prototipinin testlerini çalıştırmak için Node.js kullanıyoruz.

```bash
node --test tests/engine.test.js tests/privacy.test.js tests/reset.test.js
```

## Bugün depoda hangi dosyalar var?

| Yol | İçerik |
|---|---|
| `index.html`, `assets/style.css` | Anket prototipinin sayfa yapısı ve görünümü |
| `src/app.js`, `src/engine.js` | Anket akışı, yanıt doğrulama ve kullanım sıklığına göre karşılaştırma |
| `data/reference.js` | Anketin toplu referans verisi |
| `demo.html` | Tek dosyalık anket prototipi |
| `scripts/prepare_data.py`, `scripts/build_standalone.py` | Referans verisini ve tek dosyalık demoyu üretme betikleri |
| `package.json`, `tests/` | Prototipin test komutu ve test dosyaları |
| `Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb` | Yapay zekâ kullanım alışkanlıkları için Colab analiz defteri |
| `docs/` | Final gereksinimleri, UML, görev listesi, rapor taslağı ve anket prototipinin belgeleri |
| `.github/` | Görev ve değişiklik şablonları |

İşleri Kanban üzerinden takip ediyoruz. İlk prototipin kodunu ve belgelerini hazırlarken Codex kullandık. [Final için kalan işler](docs/final-takip.md)

## İlk prototipte kullandığımız kaynaklar

- [Tasarım ve UML](docs/tasarim.md)
- [Veri ve yöntem](docs/veri-ve-yontem.md)
- [Sunum rehberi](docs/sunum-rehberi.md)

Anket için Abhijeet Kumar’ın Mendeley Data’da yayımladığı veri setinin ilk sürümünü kullandık (DOI `10.17632/wphjf9t7bv.1`, CC BY 4.0). Kaynak dosyada 1.481 kayıt ve yanıt içeren sekiz soru alanı var. Yaş ve cinsiyet bilgisi bulunmuyor. Prototipte gösterdiğimiz sayılar bu ankete yanıt veren kişileri kapsıyor. [AI Tools and Technology Trends](https://data.mendeley.com/datasets/wphjf9t7bv/1)
