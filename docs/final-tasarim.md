# Araç kataloğu ve öneri sisteminin tasarımı

Üç diyagramda, kullanıcının yapabileceği işlemleri, bir önerinin ekrana nasıl geleceğini ve araç bilgilerinin birbiriyle ilişkisini gösteriyoruz. Aktivite ve sınıf diyagramlarını final kodu depoya geldiğinde yeniden gözden geçireceğiz. [Final gereksinimleri](gereksinim-analizi.md)

## Kullanım senaryosu diyagramı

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

Kullanıcı aracın adını biliyorsa katalogda doğrudan arayabilir. Aklında belirli bir araç yoksa kullanım amacına ve ücret tercihine göre öneri alabilir ya da kullandığı aracın ücretsiz alternatiflerine bakabilir. Karar verirken 2–4 aracı karşılaştırabilir, rehberleri açabilir ve kendi tarayıcısında favori veya puan kaydedebilir.

## Aktivite diyagramı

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

Kullanıcı tercihlerini seçtiğinde uygulama bu koşullara uyan araçları arar. Eşleşme varsa gerekçesini gösterir, yoksa seçimleri ekranda tutar ve kullanıcının yeniden denemesine izin verir. Karşılaştırma iki araçla açılır ve beşinci araç eklenmek istendiğinde ilk dört seçim korunur.

## Sınıf diyagramı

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

Bir aracın kullanım alanı, ücreti, kotası ve rehberi katalog kaydında bir araya gelir. Öneri motoru bu bilgileri kullanıcının tercihleriyle eşleştirir, karşılaştırma tablosu da seçili araçların aynı özelliklerini yan yana getirir. Araç kimliği sayesinde tarayıcıya kaydedilen bir favorinin veya puanın hangi araca ait olduğu bilinir.
