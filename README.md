# Kullanım Atlası

Marmara Üniversitesi — Yazılım Mühendisliği Temelleri

Kullanıcı kısa bir anket dolduruyor. Uygulama, onunla aynı sıklıkta yapay zekâ kullanan kişilerin amaç, araç ve endişe dağılımlarını gösteriyor. Karşılaştırmayı hazır Mendeley verisiyle yapıyoruz. Yeni kullanıcı yanıtlarını kaydetmiyoruz.

## Projeyi çalıştırma

Sunum için **demo.html** dosyasını indirip çift tıklayın. Kod ve toplu referans verisi bu dosyanın içinde.

Kaynak dosyalarla geliştirme yapmak için Python 3 ile proje klasöründe:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Tarayıcıda http://127.0.0.1:8000 adresini açın. `index.html` bu yöntemle çalışır. Sunucuyu Ctrl+C ile kapatın. Bu sunucu yalnız dosyaları sunar, anket yanıtlarını alan bir uygulama servisi yoktur.

## Nasıl çalışıyoruz?

**Çevik yaklaşımı esas alarak artımlı geliştirme yapıyoruz. Görevleri Kanban ile takip ediyoruz.** Önce veri ve kuralları, sonra anket ve sonuç ekranlarını hazırladık. Testlerde gördüğümüz sorunlara göre düzenleme yaptık. Ayrıntılar [sunum rehberinde](docs/sunum-rehberi.md).

## Ekip

| Kişi | Görevi |
|---|---|
| Kerem (`KeremKilicgedik`) | Koordinasyon, veri analizi ve GitHub takibi |
| Seyfettin (`seyfettinokmen53-oss`) | Uygulama geliştirme ve sunum |
| Suhayb (`aloushsoheb-commits`) | Slayt hazırlama, veri seti bulma |
| Umut (`Umtutu`) | Slayt hazırlama |

Başlangıç kodunu ve belgeleri Codex desteğiyle hazırladık. Ekip olarak kodu inceleme ve geliştirme çalışmasına devam ediyoruz.

## Hangi dosya ne işe yarıyor?

| Dosya / klasör | Kısa açıklama |
|---|---|
| `src/app.js` | Soruları ve ekranları yönetir, gerektiğinde yanıt ve sonucu temizler. |
| `src/engine.js` | Yanıtları doğrular ve aynı sıklık grubuyla karşılaştırmayı hesaplar. |
| `data/reference.js` | Hazır veri setinden ürettiğimiz toplu sayımları ve analiz sonuçlarını içerir. Yeni yanıtlar buraya eklenmez. |
| `index.html`, `assets/style.css` | Sayfa yapısı ve görünüm. |
| `demo.html` | Sunumda açtığımız tek dosyalık uygulama. |
| `scripts/prepare_data.py` | Kaynak CSV'den toplu sayımları ve araştırma analizini üretir. |
| `scripts/build_standalone.py` | Kaynak dosyalardan demo.html oluşturur. |
| `tests/` | Hesaplama ve temizleme davranışlarını kontrol eder. |
| `.github/` | Görev ve değişiklik açıklamaları için kısa şablonlar. |

## Belgeler

- [Gereksinimler](docs/gereksinim-analizi.md): Uygulama ne yapmalı, nasıl kontrol ediyoruz?
- [Tasarım ve UML](docs/tasarim.md): Kullanıcı, işlem akışı ve veri yapıları.
- [Veri ve yöntem](docs/veri-ve-yontem.md): Veri kaynağı, üç hipotez ve sonuçlarının açıklaması.
- [Sunum rehberi](docs/sunum-rehberi.md): GitHub'da açacağımız yerler, Git gösterimi ve soru-cevap.

## Veri kaynağı ve sınırlar

[AI Tools and Technology Trends](https://data.mendeley.com/datasets/wphjf9t7bv/1), Abhijeet Kumar, Mendeley Data v1. DOI: 10.17632/wphjf9t7bv.1. Lisans: CC BY 4.0.

Dosyada 1.481 kayıt, 8 dolu soru alanı ve 1 tamamen boş sütun var. Dolu alanlarda eksik yanıt yok. Yaş ve cinsiyet alanı bulunmuyor. Ham katılımcı satırları yerine toplu veriyi kullanıyoruz.

Sonuçlar bu örneklemle sınırlı. Kişilik veya başarı puanı üretmiyoruz. Genel önerileri araştırma bulgularından ayrı gösteriyoruz. Üç hipotez kullanıcıya verdiğimiz profilin bilimsel doğrulaması değildir.

## Şu anki durum

Vize aşamasında, hazır bir anket veri seti Google Colab ortamında Python kullanılarak incelenmiştir. Veri setindeki yanıtların frekans ve yüzde dağılımları hesaplanmış, elde edilen bulgular grafiklerle görselleştirilmiş ve analiz sürecini açıklayan UML diyagramları hazırlanmıştır. Gerçekleştirilen veri analizi çalışmaları Google Colab çalışma defteri aracılığıyla GitHub deposuna yüklenmiştir.

Final aşamasında, kullanıcının belirttiği ihtiyaç ve kullanım amacına uygun yapay zekâ araçlarını belirleyerek öneren bir program geliştirilmesi hedeflenmektedir. Bu aşamada kullanıcı tercihleri, araç özellikleri ve belirlenen değerlendirme ölçütleri dikkate alınacaktır. Projenin temel hedefi web sitesi geliştirmek değil, kullanıcı ihtiyaçlarına göre öneri üreten bir yazılım oluşturmaktır.




















# Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi

Bu proje, Yazılım Mühendisliği Temelleri dersi kapsamında geliştirilen; hazır anket/kullanım veri seti analizine dayalı, kullanıcıdan hiçbir kişisel veri toplamadan çalışan etkileşimli bir yapay zekâ araç öneri ve karşılaştırma platformudur.

## Temel Özellikler
- **Veri Seti Tabanlı Katalog:** Logolu görünüm, kullanım amacı etiketleri ve yalnızca doğrulanmış veri seti içinde çalışan arama motoru.
- **Maliyet ve Kota Şeffaflığı:** *Tamamen Ücretsiz*, *Belirli Kota/Token Sonrası Ücretli* ve *Ücretli* belirteçleri.
- **Ücretsiz Alternatif Önerisi:** Ücretli araçlar için ücretsiz alternatifler ve kullanım dezavantajları.
- **Çoklu Karşılaştırma Tablosu:** Seçilen 2 veya daha fazla aracı özellik, avantaj/dezavantaj ve maliyet açısından yan yana kıyaslama.
- **Gizlilik Odaklı Etkileşim (`localStorage`):** Sunucuda kişisel veri depolamadan kullanıcının kendi tarayıcısında saklanan favori listesi ve çok kriterli puanlama.
- **Erişilebilirlik:** Açılışta karanlık/aydınlık tema seçimi, Türkçe/İngilizce dil desteği ve mobil/masaüstü uyumlu arayüz.

## Ekip Üyeleri ve Görev Dağılımı

| Ekip Üyesi | Rol | Sorumluluk Alanları |
| :--- | :--- | :--- |
| **1. Seyfettin Ökmen** | Arayüz Tasarımı (UI/UX) ve Final Sunumu | `index.html` ve `style.css` iskeleti, karanlık/aydınlık mod ve TR/EN dil arayüzü, kart/modal/puanlama ekranları, canlı uygulama demosu ve final sunumu. |
| **2. Suhayb Alalwohs** | Veri Analizi (Colab) ve Veri Tabanı (`data.json`) | Google Colab üzerinde veri temizleme ve istatistiksel grafikler, araçların kullanım kılavuzları, ücret/token bilgileri ve ücretsiz alternatiflerin TR/EN `data.json` yapısına aktarılması. |
| **3. Umut Yaş** | Öneri, Arama ve Karşılaştırma Mantığı (`app.js`) | Veri seti içi arama algoritması, amaca/ücrete göre filtreleme kuralları, çoklu araç karşılaştırma tablosu ve `localStorage` tabanlı favori/kriter puanlama fonksiyonları. |
| **4. Kerem Kılıçgedik** | Sistem Tasarımı (UML), GitHub ve Canlı Yayın | Use Case, Class ve Activity diyagramları, GitHub depo ve sürüm kontrolü yönetimi, GitHub Pages/Vercel canlı yayın (deploy) testleri ve final proje raporunun derlenmesi. |

## Proje Dosya Yapısı
- `index.html` — Sayfa iskeleti, tema seçim ekranı, filtreler, katalog ve detay/puanlama modalleri
- `style.css` — Karanlık/aydınlık tema değişkenleri, maliyet rozetleri ve mobil/masaüstü (responsive) düzen
- `data.json` — İki dilli (TR/EN) yapay zekâ araç veri seti, kullanım adımları ve alternatif eşleştirmeleri
- `app.js` — Arama, filtreleme, karşılaştırma tablosu ve tarayıcı içi yerel depolama (`localStorage`) mantığı
