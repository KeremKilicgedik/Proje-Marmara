# Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi

Marmara Üniversitesi — Yazılım Mühendisliği Temelleri dersi kapsamında geliştirilen; hazır anket/kullanım veri seti analizine dayalı, kullanıcıdan hiçbir kişisel veri toplamadan ve sunucuda veri depolamadan çalışan etkileşimli yapay zekâ araç kataloğu, öneri ve karşılaştırma platformudur.

## Proje durumu

- **Depodaki prototip:** Kullanım Atlası, kısa bir anketten sonra ziyaretçinin yanıtlarını Mendeley verisindeki aynı kullanım sıklığı grubuyla karşılaştırır. Anket yanıtları kaydedilmez. [Prototip gereksinimleri](docs/anket-prototipi-gereksinimleri.md)

Aşağıdaki özellikler ve görev dağılımı final uygulamasının hedeflerini anlatır. [Final gereksinimleri](docs/gereksinim-analizi.md)

## Temel Özellikler
- **Doğrulanmış Veri Seti Kataloğu:** Yapay zekâ araçlarını logoları, kullanım amaçları ve temel açıklamalarıyla tek ekranda listeler.
- **Kapsam İçi Arama Motoru:** Yalnızca doğrulanmış veri seti içindeki araçlar arasında arama yapar.
- **Amaca ve Mevcut Araca Göre Öneri:** Kullanıcının seçtiği kullanım amacına ve hâlihazırda kullandığı araca göre en uygun alternatifleri öne çıkarır.
- **Maliyet ve Kota Şeffaflığı:** Her araç için *Tamamen Ücretsiz*, *Belirli Kota/Token Sonrası Ücretli* ve *Ücretli* belirteçlerini açıkça gösterir.
- **Ücretsiz Alternatif Önerisi:** Ücretli veya kota sınırlı araçlar için ücretsiz alternatifleri ve bu alternatiflerin dezavantajlarını yan yana sunar.
- **Çoklu Araç Karşılaştırma:** Seçilen 2 ila 4 yapay zekâ aracını kullanım alanları, maliyet/kota detayları, avantaj/dezavantajları ve ücretsiz alternatifleri açısından karşılaştırır.
- **Kullanım Rehberi ve Resmi Yönlendirme:** Araç kartına tıklandığında açılan pencerede aracın ne işe yaradığını, adım adım *"Nasıl Kullanılır?"* rehberini ve resmi site bağlantısını verir.
- **Gizlilik Odaklı Etkileşim (`localStorage`):** Sunucuda hiçbir kişisel veri veya kullanıcı yanıtı depolanmaz; favoriler ve çok kriterli değerlendirme puanları (*Anlaşılır Arayüz, Doğru/Kaliteli Çıktı, Hız ve Verimlilik, Ücretsiz/Kota Dengesi*) yalnızca kullanıcının kendi tarayıcısında (`localStorage`) saklanır.
- **Erişilebilirlik ve Uyumluluk:** Açılışta seçilebilen karanlık/aydınlık mod, Türkçe/İngilizce (TR/EN) dil desteği ve mobil/masaüstü uyumlu arayüz sunar.

## Ekip Üyeleri ve Görev Dağılımı

| Ekip Üyesi | Rol | Sorumluluk Alanları |
| :--- | :--- | :--- |
| **1. Seyfettin Ökmen** | Arayüz Tasarımı (UI/UX) ve Final Sunumu | `index.html`, `style.css` ve tek dosyalık demo arayüzü, karanlık/aydınlık mod ve TR/EN dil desteği, detay/puanlama ekranları, canlı uygulama demosu ve final sunumu. |
| **2. Suhayb Alalwohs** | Veri Analizi (Colab) ve Veri Tabanı (`data.json`) | Google Colab üzerinde veri temizleme ve istatistiksel grafikler, araçların kullanım kılavuzları, ücret/token sınırları ve ücretsiz alternatiflerin TR/EN `data.json` yapısına aktarılması. |
| **3. Umut Yaş** | Öneri, Arama ve Karşılaştırma Mantığı (`app.js`) | Veri seti içi arama algoritması, amaca/mevcut araca/ücrete göre filtreleme kuralları, çoklu araç karşılaştırma tablosu ve `localStorage` tabanlı favori/kriter puanlama fonksiyonları. |
| **4. Kerem Kılıçgedik** | Sistem Tasarımı (UML), GitHub ve Canlı Yayın | Use Case, Class ve Activity diyagramları, GitHub depo ve sürüm kontrolü yönetimi, canlı yayın (GitHub Pages/Vercel) testleri ve final proje raporunun derlenmesi. |

## Final için planlanan dosya yapısı
- `index.html` — Açılış tema seçim ekranı, veri seti içi arama/filtreler, logolu araç kataloğu, karşılaştırma tablosu ve detay/puanlama modalleri
- `style.css` — Karanlık/aydınlık tema değişkenleri, maliyet/kota rozetleri, yıldız puanlama bileşenleri ve mobil/masaüstü (responsive) düzen
- `data.json` — İki dilli (TR/EN) yapay zekâ araç veri seti, kullanım adımları, ücret/token bilgileri ve ücretsiz alternatif eşleştirmeleri
- `app.js` — Arama, amaç/ücret filtreleme, çoklu karşılaştırma tablosu ve tarayıcı içi yerel depolama (`localStorage`) mantığı

## Anket prototipini çalıştırma

Tek dosyalık prototipi açmak için `demo.html` dosyasına çift tıklayın. VS Code üzerinde Live Server ile proje kökündeki `index.html` dosyasını açabilirsiniz. Python ile çalıştırmak için proje klasöründe Python 3 ile şu komutu çalıştırın ve tarayıcıda `http://127.0.0.1:8000` adresini açın.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Prototipin JavaScript testlerini Node.js ile çalıştırabilirsiniz.

```bash
node --test tests/engine.test.js tests/privacy.test.js tests/reset.test.js
```

## Depodaki dosyalar

| Yol | İçerik |
|---|---|
| `index.html`, `assets/style.css` | Anket prototipinin sayfa yapısı ve görünümü |
| `src/app.js`, `src/engine.js` | Anket akışı, yanıt doğrulama ve kullanım sıklığına göre karşılaştırma |
| `data/reference.js` | Anketin toplu referans verisi |
| `demo.html` | Tek dosyalık anket prototipi |
| `scripts/prepare_data.py`, `scripts/build_standalone.py` | Referans verisini ve tek dosyalık demoyu üretme betikleri |
| `package.json`, `tests/` | Prototipin test komutu ve test dosyaları |
| `Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb` | Yapay zekâ kullanım alışkanlıkları için Colab analiz defteri |
| `docs/` | Final gereksinimleri ve önceki prototip belgeleri |
| `.github/` | Görev ve değişiklik şablonları |

Görevleri Kanban ile takip ediyoruz. Başlangıç prototipinin kodu ve belgeleri Codex desteğiyle hazırlandı.

## Anket prototipine ait belgeler ve veri

- [Tasarım ve UML](docs/tasarim.md)
- [Veri ve yöntem](docs/veri-ve-yontem.md)
- [Sunum rehberi](docs/sunum-rehberi.md)

Prototipin veri kaynağı Abhijeet Kumar’ın Mendeley Data v1 veri setidir. DOI `10.17632/wphjf9t7bv.1`, lisans CC BY 4.0. Kaynak dosyada 1.481 kayıt ve 8 dolu soru alanı bulunur. Yaş ve cinsiyet alanları yoktur. Prototip toplu sayımları kullanır ve sonuçlar kaynak örneklemle sınırlıdır. [AI Tools and Technology Trends](https://data.mendeley.com/datasets/wphjf9t7bv/1)
