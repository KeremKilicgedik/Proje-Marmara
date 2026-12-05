# Araç kataloğu ve öneri sisteminin tasarımı

Üç diyagramda, kullanıcının yapabileceği işlemleri, bir önerinin ekrana nasıl geleceğini ve araç bilgilerinin birbiriyle ilişkisini gösteriyoruz. Öneri kuralları ve karşılaştırma tablosu [uygulama kodunda](../AI_Compass/app.js) bulunur. Sınıf diyagramı uygulamanın kavramsal modelidir. [Final gereksinimleri](gereksinim-analizi.md)

## Kullanım senaryosu diyagramı

![Final uygulamasında kullanıcının başlatabileceği dokuz işlem](final-use-case.svg)

Şekildeki F1–F9 kodları, gereksinim belgesindeki işlemlerle aynı sırada.

Kullanıcı aracın adını biliyorsa katalogda doğrudan arayabilir. Aklında belirli bir araç yoksa kullanım amacına ve ücret tercihine göre öneri alabilir ya da kullandığı aracın ücretsiz alternatiflerine bakabilir. Karar verirken en az iki aracı karşılaştırabilir, rehberleri açabilir ve kendi tarayıcısında favori veya puan kaydedebilir.

## Aktivite diyagramı

```mermaid
flowchart TD
    A((Başlangıç)) --> B[Amacı ve ücret tercihini seç]
    B --> C[Varsa kullandığın aracı belirt]
    C --> D{Katalogda bu tercihlere uyan araç var mı?}
    D -->|Hayır| E[Uygun araç bulunamadığını bildir ve seçimleri koru]
    E --> B
    D -->|Evet| F[Uygun araçları öneri nedenleriyle listele]
    F --> G{Kullanıcı ne yapmak istiyor?}
    G -->|Bir aracı incelemek| H[Rehberi ve resmî site bağlantısını göster]
    G -->|Araçları karşılaştırmak| I[Karşılaştırılacak araçları seç]
    I --> L{En az iki farklı araç seçildi mi?}
    L -->|Hayır| M[İkinci bir araç seçilmesini iste]
    M --> I
    L -->|Evet| N[Seçilen araçları aynı tabloda göster]
    H --> O((Bitiş))
    N --> O
```

Kullanıcı tercihlerini seçtiğinde uygulama bu koşullara uyan araçları arar. Güncel önerilerden geçmiş hizmet kayıtlarını, etkin olmayan hizmetleri ve kullanıcının seçtiği mevcut aracı çıkarır. Ana kategori ve ek kullanım alanları üzerinden eşleşme arar. Eşleşme varsa gerekçesini gösterir, yoksa seçimleri ekranda tutar ve kullanıcının yeniden denemesine izin verir. Karşılaştırma iki araçla açılır ve sabit bir üst sınır uygulanmaz.

## Sınıf diyagramı

```mermaid
classDiagram
    class Arac["Araç"] {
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
    class Tercihler["Kullanıcının tercihleri"] {
        +String amac
        +String ucret
        +String mevcutAracKimligi
    }
    class OneriMotoru["Öneri motoru"] {
        +oner(tercihler)
        +ucretsizAlternatifleriBul(tercihler)
    }
    class Karsilastirma["Araç karşılaştırması"] {
        +aracEkle(kimlik)
        +aracCikar(kimlik)
        +tabloOlustur()
    }
    class YerelKayitlar["Favoriler ve kişisel puanlar"] {
        +favoriEkle(kimlik)
        +favoriSil(kimlik)
        +puanKaydet(kimlik, kriter, deger)
        +puanSil(kimlik, kriter)
    }
    Katalog "1" o-- "0..*" Arac
    OneriMotoru ..> Katalog : uygun araçları arar
    OneriMotoru ..> Tercihler : seçimleri kullanır
    Karsilastirma ..> Katalog : araç bilgilerini okur
    YerelKayitlar ..> Arac : araç kimliğiyle kaydeder
```

Sınıflar burada önerilen veri modelini gösterir. Bir aracın kullanım alanı, ücreti, kotası ve rehberi katalog kaydında bir araya gelir. Öneri motoru bu bilgileri kullanıcının tercihleriyle eşleştirir, karşılaştırma tablosu da seçili araçların aynı özelliklerini yan yana getirir. Araç kimliği sayesinde tarayıcıya kaydedilen bir favorinin veya puanın hangi araca ait olduğu bilinir.
