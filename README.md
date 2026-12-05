# AI Compass — Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi

Marmara Üniversitesi Yazılım Mühendisliği Temelleri dersi için geliştirdiğimiz AI Compass, 233 yapay zekâ aracını kullanım amacına ve ücret tercihine göre incelemeyi sağlar. Araç kartları açık lisanslı kataloglardan hazırlanır. Anket sonuçları ayrı istatistik bölümünde yer alır. Favoriler, puanlar ve notlar kullanıcının tarayıcısında saklanır.

**Güncel AI Compass kataloğu** · [233 araçlık uygulama](AI_Compass/index.html) · [Çevrimdışı önizleme](AI_Compass/ONIZLEME.html) · [Veri kaynakları ve lisansları](AI_Compass/DATA_SOURCES.md) · [Kapsam raporu](AI_Compass/KAPSAM_RAPORU.txt). Çevrimdışı önizlemeyi indirip tarayıcıda açabilirsiniz.

[Proje belgeleri](docs/README.md) · [Final işleri ve test sonuçları](docs/final-takip.md) · [Kanban panosu](https://github.com/users/KeremKilicgedik/projects/1)

* **GitHub Deposu:** https://github.com/KeremKilicgedik/Proje-Marmara
* **Hızlı Sunum (Demo):** Depodaki `demo.html` dosyasını indirip çift tıklayarak sunucu veya internet bağlantısı olmadan çalıştırabilirsiniz.

---

## Problem Tanımı
Yapay zekâ araçlarının sayısının hızla artmasıyla birlikte kullanıcılar; hangi aracın kendi kullanım amacına uygun olduğunu, ücretsiz planların veya kota/token sınırlarının yeterli olup olmadığını ve ücretli araçlara kıyasla hangi ücretsiz alternatiflerin bulunduğunu tek bir yerden net biçimde görememektedir.

## Hedef Kullanıcı
* Hangi yapay zekâ aracını kullanacağı konusunda kararsızlık yaşayanlar,
* Yapay zekâ araçlarının ne işe yaradığı, nasıl kullanıldığı ve ücret/kota sınırları hakkında hızlı bilgi almak isteyen öğrenciler, yazılım geliştiriciler, içerik üreticileri ve genel kullanıcılar.

---

## Kapsam ve Gereksinimler

### Kapsam İçi Özellikler
1. **Araç kataloğu:** 233 aracı logoları, kullanım alanları, kaynakları ve kayıtlarda bulunan özellikleriyle listeleme.
2. **Arama ve filtreleme:** Katalogda ad, kategori ve erişim durumuyla arama. Öneri ekranında amaç ve ücret tercihini seçme, hâlihazırda kullanılan aracı sonuçlardan çıkarma.
3. **Ücret ve kota bilgileri:** Önerilerde kalıcı ücretsiz plan veya deneme erişimi seçilebilir. Kartlar kaynaktaki plan ve kullanım sınırlarını gösterir. Kaynakta sınır belirtilmemişse bu alan açıkça işaretlenir.
4. **Ücretsiz Alternatif Önerisi:** Ücretli veya kota sınırlı araçlar için ücretsiz alternatifleri ve bu alternatiflerin bilinen dezavantajlarını sunma.
5. **Çoklu Araç Karşılaştırma:** Seçilen en az iki aracı kullanım alanları, maliyet/kota koşulları, avantaj/dezavantajları ve ücretsiz alternatifleriyle yan yana kıyaslama.
6. **Kullanım Rehberi ve Yerel Etkileşim:** Araç kartı açıldığında kaynaklı özellikler, kullanım koşulları, ürün bağlantısı ve yalnızca kullanıcının kendi tarayıcısında (`localStorage`) tutulan favori/puanlama sistemi.

### Fonksiyonel Olmayan Gereksinimler
* **Kişisel puanlar:** Her cihaz ve tarayıcı kendi puanlarını, ölçütlerini, notlarını ve favorilerini tutar. Kaydetme ve silme işlemleri sunucuya gönderilmez.
* **Erişilebilirlik ve Uyumluluk:** Açılışta seçilebilen açık/koyu tema, Türkçe/İngilizce (TR/EN) dil desteği ve mobil/masaüstü uyumlu (responsive) arayüz sunar.

### Kapsam Dışı
* Kullanıcı hesabı oluşturma, giriş yapma (login) veya sunucu tabanlı veritabanı kullanımı.
* Gerçek zamanlı API üzerinden yapay zekâ modellerini doğrudan site içinde çalıştırma.
* Doğrulanmamış veya veri seti dışındaki araçlar için canlı web taraması yapma.

### Varsayımlar
* Kullanıcıların tarayıcılarında JavaScript ve yerel depolama (`localStorage`) özellikleri aktiftir.
* Ücret ve kota bilgileri, kartta atıf yapılan veri setinin kayıt tarihini yansıtır. Sağlayıcıların hizmet durumu hakkındaki duyuruları ayrıca belirtilir.

---

## Literatür Özeti ve Yöntem Gerekçesi
* **Literatür Özeti:** Mevcut yapay zekâ dizinleri (ör. *There's An AI For That*, *Futurepedia*) araçları genellikle yalnızca statik kategoriler altında listelemekte; ücretsiz/kota sınırlarını ve ücretsiz alternatiflerin dezavantajlarını karşılaştırmalı olarak sunmamaktadır.
* **Yöntem Gerekçesi:** Ders kuralları gereği yeni kullanıcı verisi toplanamadığından, araç kataloğundaki amaç ve ücret alanları **kural tabanlı öneri ve filtreleme** için kullanılır. Mendeley anketi ayrı istatistik bölümünde gösterilir. Bu sayede sonuçlar şeffaf, açıklanabilir ve tamamen gizlilik odaklıdır.

---

## Ekip Üyeleri ve Görev Dağılımı

| Ekip Üyesi | GitHub Kullanıcı Adı | Rol ve Sorumluluk Alanları |
| :--- | :--- | :--- |
| **1. Seyfettin Ökmen** | `@seyfettinokmen53-oss` | **Arayüz (UI/UX) ve Final Sunumu:** Açık/koyu tema, TR/EN dil desteği, araç detay/puanlama ekranları, canlı demo ve final sunumu. |
| **2. Suhayb Alalwohs** | `@aloushsoheb-commits` | **Veri Analizi (Colab) ve Araç Verileri:** Google Colab üzerinde veri temizleme, istatistiksel grafikler, kullanım rehberleri ve ücret/kota/alternatif verilerinin hazırlanması. |
| **3. Umut Yaş** | `@Umtutu` | **Arama, Öneri ve Karşılaştırma Mantığı:** Katalog araması, amaç/ücret filtre kuralları, karşılaştırma tablosu ve `localStorage` favori/puanlama işlemleri. |
| **4. Kerem Kılıçgedik** | `@KeremKilicgedik` | **UML, GitHub, Yayın ve Rapor:** Use Case, Class ve Activity diyagramları, depo/Kanban takibi, GitHub Pages yayını ve final LaTeX raporu. |

---

## Proje Dosya Yapısı

| Dosya / Klasör | Açıklama |
| :--- | :--- |
| `index.html`, `AI_Compass/index.html`, `AI_Compass/style.css` | Katalog giriş sayfası, açık/koyu tema ve mobil görünüm. |
| `AI_Compass/app.js` | Arama, öneri, karşılaştırma, favoriler ve kişisel puanlar. |
| `AI_Compass/data.json`, `AI_Compass/KAYNAK_SATIRLARI.json` | Araç kartları ve bu kartları destekleyen veri seti kayıtları. |
| `kullanim-atlasi-prototip.html`, `src/`, `data/reference.js` | Önceki anket prototipi, hesaplama kodu ve toplu referans sayımları. |
| `demo.html` | İnternet veya sunucu gerektirmeden çift tıklanarak açılabilen tek dosyalık sürüm. |
| `scripts/` | Veri hazırlama (`prepare_data.py`) ve tek dosyalık demo üretme (`build_standalone.py`) betikleri. |
| `tests/`, `AI_Compass/tests/` | Prototipin Node.js testleri ve final kataloğunun tarayıcı testleri. |
| `docs/` | Gereksinim analizi, UML diyagramları, veri/yöntem raporu ve sunum rehberi. |
| `.github/` | Görev ve değişiklik şablonları. |

---

## Kurulum, Çalıştırma ve Test

### 1. Tek Dosyalık Demo (Sunum İçin)
Depodaki `demo.html` dosyasını indirip doğrudan tarayıcıda açabilirsiniz.

**Final uygulamasının testleri:** Depo kökünde `npm ci`, `npx playwright install chromium` ve `npm run test:catalog`. Eski anket motoru testleri ayrıca `npm run test:prototype` ile çalışır.

### 2. Yerel Sunucu ile Geliştirme
Proje klasöründe aşağıdaki komutu çalıştırıp tarayıcıdan `http://127.0.0.1:8000` adresine gidin:
```bash
python -m http.server 8000 --bind 127.0.0.1
```
