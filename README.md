# Kullanım Atlası — Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi

Marmara Üniversitesi — Yazılım Mühendisliği Temelleri dersi kapsamında geliştirilen; hazır anket ve kullanım veri seti analizine dayalı, kullanıcıdan hiçbir kişisel veri toplamadan çalışan etkileşimli yapay zekâ araç öneri ve karşılaştırma platformudur.

**Güncel AI Compass kataloğu** · [233 araçlık uygulama](AI_Compass/index.html) · [Çevrimdışı önizleme](AI_Compass/ONIZLEME.html) · [Veri kaynakları ve lisansları](AI_Compass/DATA_SOURCES.md) · [Kapsam raporu](AI_Compass/KAPSAM_RAPORU.txt). Çevrimdışı önizlemeyi indirip tarayıcıda açabilirsiniz.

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
1. **Doğrulanmış Araç Kataloğu:** Veri setindeki yapay zekâ araçlarını logoları, kullanım amaçları ve özet bilgileriyle listeleme.
2. **Kapsam İçi Arama ve Filtreleme:** Yalnızca doğrulanmış veri seti içinde arama yapma; kullanım amacı, mevcut kullanılan araç ve ücret/kota durumuna göre filtreleme.
3. **Maliyet ve Kota Şeffaflığı:** *Tamamen Ücretsiz*, *Belirli Kota/Token Sonrası Ücretli* ve *Ücretli* belirteçleriyle kullanım sınırlarını gösterme.
4. **Ücretsiz Alternatif Önerisi:** Ücretli veya kota sınırlı araçlar için ücretsiz alternatifleri ve bu alternatiflerin bilinen dezavantajlarını sunma.
5. **Çoklu Araç Karşılaştırma:** Seçilen 2 ila 4 aracı kullanım alanları, maliyet/kota koşulları, avantaj/dezavantajları ve ücretsiz alternatifleriyle yan yana kıyaslama.
6. **Kullanım Rehberi ve Yerel Etkileşim:** Araç kartı açıldığında adım adım kullanım rehberi, resmî site bağlantısı ve yalnızca kullanıcının kendi tarayıcısında (`localStorage`) tutulan favori/puanlama sistemi.

### Fonksiyonel Olmayan Gereksinimler
* **Gizlilik:** Uygulama sunucu tarafında hiçbir kişisel veri, IP adresi veya kullanıcı yanıtı toplamaz ve saklamaz; tüm tercihler yalnızca kullanıcının tarayıcısında (`localStorage`) tutulur.
* **Erişilebilirlik ve Uyumluluk:** Açılışta seçilebilen açık/koyu tema, Türkçe/İngilizce (TR/EN) dil desteği ve mobil/masaüstü uyumlu (responsive) arayüz sunar.

### Kapsam Dışı
* Kullanıcı hesabı oluşturma, giriş yapma (login) veya sunucu tabanlı veritabanı kullanımı.
* Gerçek zamanlı API üzerinden yapay zekâ modellerini doğrudan site içinde çalıştırma.
* Doğrulanmamış veya veri seti dışındaki araçlar için canlı web taraması yapma.

### Varsayımlar
* Kullanıcıların tarayıcılarında JavaScript ve yerel depolama (`localStorage`) özellikleri aktiftir.
* Araçların ücret ve kota bilgileri, veri setinin güncellendiği tarihteki resmî kaynaklara dayanmaktadır.

---

## Literatür Özeti ve Yöntem Gerekçesi
* **Literatür Özeti:** Mevcut yapay zekâ dizinleri (ör. *There's An AI For That*, *Futurepedia*) araçları genellikle yalnızca statik kategoriler altında listelemekte; ücretsiz/kota sınırlarını ve ücretsiz alternatiflerin dezavantajlarını karşılaştırmalı olarak sunmamaktadır.
* **Yöntem Gerekçesi:** Ders kuralları gereği yeni kullanıcı verisi toplanamadığından, hazır ve doğrulanmış anket verilerine (Mendeley Data) dayalı **kural tabanlı öneri ve filtreleme** yöntemi seçilmiştir. Bu sayede sonuçlar şeffaf, açıklanabilir ve tamamen gizlilik odaklıdır.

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
| `index.html`, `assets/style.css` | Uygulamanın sayfa yapısı, açık/koyu tema ve mobil uyumlu görünümü. |
| `src/app.js`, `src/engine.js` | Arama, filtreleme, karşılaştırma, doğrulama ve `localStorage` yönetim mantığı. |
| `data/reference.js` | Hazır veri setinden üretilen toplu istatistikler ve araç verileri (yeni yanıtlar eklenmez). |
| `demo.html` | İnternet veya sunucu gerektirmeden çift tıklanarak açılabilen tek dosyalık sürüm. |
| `scripts/` | Veri hazırlama (`prepare_data.py`) ve tek dosyalık demo üretme (`build_standalone.py`) betikleri. |
| `tests/` | Hesaplama, filtreleme ve yerel veri temizleme davranışlarını doğrulayan Node.js testleri. |
| `docs/` | Gereksinim analizi, UML diyagramları, veri/yöntem raporu ve sunum rehberi. |
| `.github/` | Görev ve değişiklik şablonları. |

---

## Kurulum, Çalıştırma ve Test

### 1. Tek Dosyalık Demo (Sunum İçin)
Depodaki `demo.html` dosyasını indirip doğrudan tarayıcıda açabilirsiniz.

### 2. Yerel Sunucu ile Geliştirme
Proje klasöründe aşağıdaki komutu çalıştırıp tarayıcıdan `http://127.0.0.1:8000` adresine gidin:
```bash
python -m http.server 8000 --bind 127.0.0.1
