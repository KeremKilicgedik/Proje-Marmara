# Proje belgeleri

Final projesi, kullanıcıların yapay zekâ araçlarını arayıp karşılaştırabileceği bir web uygulaması. İlk çalışmamız olan **Kullanım Atlası** ise anket yanıtlarını aynı kullanım sıklığındaki katılımcıların yanıtlarıyla karşılaştırıyor.

## Final uygulaması

| Belge | İçinde ne var? |
|---|---|
| [Gereksinimler](gereksinim-analizi.md) | Arama, öneri, karşılaştırma ve kişisel kayıtlar için beklediğimiz davranışlar ve kabul ölçütleri |
| [Tasarım ve UML](final-tasarim.md) | Kullanım senaryosu, aktivite ve sınıf diyagramları. [Kullanım senaryosunun görseli](final-use-case.svg) |
| [Görevler ve test senaryoları](final-takip.md) | Kimin hangi işi üstlendiği, işi nasıl kontrol edeceğimiz ve final sürümünde deneyeceğimiz örnekler |
| [Rapor taslağı](final-rapor-taslagi.tex) | IEEE Conference biçimindeki LaTeX kaynağı. Bulgular bölümünde 5 Aralık testleri ve katalogdaki eksikler yer alıyor. |

## Final kataloğunun veri kaynağı

Uygulama 233 aracı [katalog dosyasından](../AI_Compass/data.json) okur. Bir kartın fiyatını veya bir özelliğini kontrol etmek için önce [kart ve kaynak eşleştirmesinde](../AI_Compass/KART_KAYNAK_ESLESMESI.csv) araç kimliğini bulun, ardından [kaynak satırlarında](../AI_Compass/KAYNAK_SATIRLARI.json) aynı kimliğe bakın. Kaynak dosyaları, lisanslar ve yapılan çeviriler [veri kaynakları belgesinde](../AI_Compass/DATA_SOURCES.md) açıklanır. [Kapsam raporu](../AI_Compass/KAPSAM_RAPORU.txt) hangi araçlarda hangi bilginin eksik olduğunu gösterir.

Kökteki veri dosyaları ve çalışma kitabı 1 Aralık'taki 200 araçlık sürüme aittir. Anket sonuçları ayrı istatistik bölümünde gösterilir.

## İlk prototip ve ara değerlendirme

- [Anketin gereksinimleri](anket-prototipi-gereksinimleri.md) — sorular, sonuç ekranı ve yanıtların temizlenmesi
- [Anketin tasarımı](tasarim.md) — ilk prototipin üç diyagramı ve [kullanım senaryosu görseli](use-case.svg)
- [Veri ve yöntem](veri-ve-yontem.md) — Mendeley verisi, örneklem, hipotezler, hesaplamalar ve sınırlar
- [Ara değerlendirme sunumu](sunum-rehberi.md) — o dönemki görevler, demo akışı ve test kayıtları
