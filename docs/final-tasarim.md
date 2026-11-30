# Final uygulamasının tasarımı

Tasarım, [final gereksinimlerine](gereksinim-analizi.md) dayanır. Aktivite akışı ve sınıflar, ekip kodu depoya geldiğinde uygulamayla karşılaştırılacak tasarım taslaklarıdır.

## 1. Kullanım senaryosu diyagramı

```mermaid
flowchart LR
    V["👤 Ziyaretçi"]
    subgraph S["Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi"]
        direction TB
        F1([Amaç, mevcut araç ve ücret tercihini seç])
        F2([Katalogda ara ve filtrele])
        F3([Gerekçeli önerileri görüntüle])
        F4([Ücretsiz alternatifleri görüntüle])
        F5([2–4 aracı karşılaştır])
        F6([Rehberi oku ve resmî bağlantıyı aç])
        F7([Favorileri yönet])
        F8([Kişisel kriter puanlarını yönet])
        F9([Dili ve temayı değiştir])
    end
    V --- F1 & F2 & F3 & F4 & F5 & F6 & F7 & F8 & F9
```

Ziyaretçi, araçları katalogdan arayabilir veya kullanım amacı ve ücret tercihine göre gerekçeli öneriler alabilir. Mevcut bir araç seçtiğinde ücretsiz alternatifleri inceleyebilir, seçtiği 2–4 aracı karşılaştırabilir ve her aracın rehberine ulaşabilir. Favoriler ve kişisel kriter puanları tarayıcıda saklanır.

## 2. Aktivite diyagramı

```mermaid
flowchart TD
    A((Başla)) --> B[Amaç ve ücret tercihini seç]
    B --> C[İsteğe bağlı mevcut aracı seç]
    C --> D[Katalogda amaç ve ücret ölçütlerini uygula]
    D --> E{Eşleşme var mı?}
    E -->|Hayır| F[Boş sonuç mesajını ve mevcut seçimleri göster]
    F --> B
    E -->|Evet| G[Önerileri ve eşleşme nedenlerini göster]
    G --> H{Ziyaretçinin seçimi}
    H -->|Araç ayrıntısı| I[Rehber ve resmî bağlantıyı göster]
    H -->|Karşılaştır| J{Kaç farklı araç seçili?}
    J -->|2–4| K[Karşılaştırma tablosunu göster]
    J -->|0–1| L[En az iki araç seçilmesi gerektiğini göster]
    J -->|Beşinci araç eklenmek istendiğinde| N[Üst sınırı göster ve dört seçimi koru]
    N --> J
    L --> G
    I --> M((Bitir))
    K --> M
```

Öneri akışında katalog amaç ve ücret tercihine göre süzülür. Uygun araç bulunursa eşleşme nedenleri gösterilir, bulunamazsa ziyaretçi seçimlerini değiştirerek yeniden deneyebilir. Karşılaştırma için iki araç gerekir ve seçim sırasında beşinci araç engellenir.

## 3. Sınıf diyagramı

```mermaid
classDiagram
    class Arac {
        +String kimlik
        +String ad
        +List amaclar
        +String ucretDurumu
        +String kotaBilgisi
        +String resmiBaglanti
        +String kullanimRehberi
    }
    class Katalog {
        +ara(ad)
        +filtrele(amac, ucret)
    }
    class Tercihler {
        +String amac
        +String ucret
        +String mevcutAracKimligi
    }
    class OneriMotoru {
        +oner(tercihler)
        +ucretsizAlternatifleriBul(tercihler)
    }
    class Karsilastirma {
        +aracEkle(kimlik)
        +aracCikar(kimlik)
        +tabloOlustur()
    }
    class YerelKayitlar {
        +favoriEkle(kimlik)
        +favoriSil(kimlik)
        +puanKaydet(kimlik, kriter, deger)
        +puanSil(kimlik, kriter)
    }
    Katalog "1" o-- "0..*" Arac
    OneriMotoru ..> Katalog
    OneriMotoru ..> Tercihler
    Karsilastirma ..> Katalog
    YerelKayitlar ..> Arac : araç kimliği
```

Katalog, araç bilgilerini ve arama ile filtreleme işlemlerini temsil eder. Öneri motoru ziyaretçinin tercihlerini katalogla eşleştirir, karşılaştırma ise seçili araçların ortak ölçütlerini gösterir. Yerel kayıtlar, favorileri ve kişisel puanları araç kimliğiyle ilişkilendirir.
