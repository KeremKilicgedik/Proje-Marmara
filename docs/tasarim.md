> Önceki sürümün arşiv belgesi. [Güncel 237 araçlık sürüm](README.md)

# Kullanım Atlası anketinin tasarımı

Bu belge ilk anket prototipinin nasıl çalıştığını anlatır. Araç kataloğunun diyagramları [final tasarımında](final-tasarim.md) yer alıyor.

## Kullanım senaryoları

Her satır, ziyaretçinin ankette ne yapmak istediğini gösterir. Son sütundaki kodlar [anket gereksinimlerine](anket-prototipi-gereksinimleri.md) karşılık gelir.

| UC | Aktör | Eylem | İlgili gereksinim |
|---|---|---|---|
| UC-01 | Ziyaretçi | Kaynak ve gizlilik bilgisini okur | NF1, NF4 |
| UC-02 | Ziyaretçi | Anketi doldurur, yanıtlarını kontrol eder | F1 |
| UC-03 | Ziyaretçi | Kullanım özeti, karşılaştırma ve öneriyi görür | F2–F5 |
| UC-04 | Ziyaretçi | Yeni ankete başlar | F6 |
| UC-05 | Ziyaretçi | Araştırma sonuçlarını inceler | F7 |


![Kullanım Atlası için kullanım senaryosu diyagramı](use-case.svg)

Diyagramda beş ziyaretçi işlemi var. Referans paketi hazırlamayı ayrı gösteriyoruz çünkü bunu uygulamayı geliştirirken ekip yapıyor. Ekip, canlı kullanıcı yanıtlarına erişmiyor.

### Her senaryoda ne olur?

| İşlem | Normal akış | Alternatif durum |
|---|---|---|
| UC-01 Kaynak ve gizlilik | Ziyaretçi kaynak ve gizlilik açıklamasını okur. | Kaynak bağlantısını açabilir. Bağlantıya geçiş önceki yanıt/sonucu temizler. |
| UC-02 Anket | Seçenekleri işaretler. Anket sırasında önceki soruya dönüp seçimini değiştirebilir. | Boş veya uyumsuz yanıt varsa uyarı görür. Hiç kullanmayanlara güncel araç/amaç soruları zorlanmaz. |
| UC-03 Sonuç | Kullanım özeti, aynı sıklık grubunun dağılımı ve ayrı genel öneri görünür. | Geçerli grup 30 kişiden küçükse yüzde gösterilmez. |
| UC-04 Yeni anket | Ankete döner ve boş başlangıç görür. | Önceki sonuçtaki seçimler geri yüklenmez. |
| UC-05 Araştırma | Üç araştırma sorusunu, sonucu ve sınırlılıkları okur. | Bu ekrana geçiş önceki yanıt/sonucu temizler. |

Ekip, veri hazırlarken kaynak CSV'yi kontrol eder, `scripts/prepare_data.py` ile toplu referansı üretir ve sayımları inceler. Bu geliştirme işidir. Yeni ziyaretçilerin yanıtları bu dosyaya eklenmez.

UC-04’te ziyaretçinin amacı yeni bir ankete başlamaktır. Önceki yanıtları bellekten, formdan ve sonuç ekranından temizleme işini uygulama üstlenir.

## Aktivite diyagramı

Bu diyagram anketin doldurulmasından sonuca kadar olan sırayı gösteriyor. Boş yanıt uyarısı ve yeni ankete dönüş de akışın parçası.

```mermaid
flowchart TD
    A([Başlangıç]) --> B[Kaynak ve gizlilik bilgisini göster]
    B --> C[Anketi doldur]
    C --> D{Geçerli yanıt mı?}
    D -->|Hayır| E[Uyarıyı göster]
    E --> C
    D -->|Evet| F[Kullanım özetini oluştur]
    F --> G[Aynı sıklık grubunu seç]
    G --> H{Geçerli n en az 30 mu?}
    H -->|Evet| I[Sayı ve yüzdeleri göster]
    H -->|Hayır| J[Yetersiz veri açıklaması]
    I --> K[Genel öneri ve sınırlılıkları göster]
    J --> K
    K --> O[Ham yanıtları bellek ve formdan sil]
    O --> L{Kullanıcı seçimi}
    L -->|Ankete dön veya sıfırla| M[Yanıt ve sonuç ekranını temizle]
    M --> C
    L -->|Ekran veya sekme değişimi| P[Yanıt ve sonucu temizle]
    P --> N([Bitiş])
```

## Sınıf diyagramı

`Answers` seçimleri, `ReferenceData` toplu referansı, `ComparisonResult` hesaplanan sonucu, `Distribution` ise bir sorunun sayı ve oran dağılımını temsil ediyor.

```mermaid
classDiagram
    class Answers {
        frequency
        purpose
        tool
        concern
    }
    class ReferenceData {
        version
        source
        options
        groups
    }
    class ComparisonResult {
        profile
        n
        distributions
        guidance
    }
    class Distribution {
        field
        n
        sufficient
        rows
    }
    ReferenceData --> Answers : seçenekleri tanımlar
    Answers --> ComparisonResult : compare ile hesaplanır
    ReferenceData --> ComparisonResult : sayımları sağlar
    ComparisonResult "1" *-- "1..3" Distribution
```

Diyagram, JavaScript nesnelerinin hangi bilgileri taşıdığını ve birbirleriyle nasıl ilişkilendiğini gösterir. Hesaplamayı `src/engine.js` içindeki `validate` ve `compare` fonksiyonları yapar. Form ve ekran geçişleri `src/app.js` içindedir.

## Prototip nasıl çalışıyor?

Arayüzü HTML, CSS ve JavaScript ile hazırladık. Seyfettin’in ekranları ve hesaplamayı ayrı geliştirebilmesi için kodu modüllere ayırdık. Karşılaştırma ziyaretçinin tarayıcısında yapılır. Python, kaynak CSV’den toplu veriyi ve araştırma sonuçlarını üretir. Araştırma testleri veri hazırlığı sırasında çalışır.

Yerel HTTP sunucusu yalnızca sayfayı, kodu ve toplu veri dosyasını tarayıcıya iletir. Anketi kullanmak için hesap açmak gerekmez. Prototip yeni yanıtları saklayan bir arka uç ya da dış yapay zekâ servisi kullanmaz.
