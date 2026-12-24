# AI Compass tasarımı

[PDF şekilleri ve açıklamalar](../../docs/tasarim.md)

## Kullanım senaryoları

Ziyaretçi araç arayabilir, filtreleyebilir ve bir kartı inceleyebilir. Katalogdan en fazla dört araç seçebilir. Ortak değerlendirmelerde kendi yorumunu düzenleyebilir.

```plantuml
@startuml
left to right direction
actor Ziyaretçi as U
rectangle "AI Compass" {
 U --> (Araç ara ve filtrele)
 U --> (Anketi incele)
 U --> (2–4 araç karşılaştır)
 U --> (Favorileri yönet)
 U --> (Yorum ve puan yönet)
 U --> (Yorumu çevir)
}
@enduml
```

## Sınıflar

Araç kimliği, anket kayıtları ve değerlendirmeleri birbirine bağlar. Karşılaştırma tablosu seçilen araçların özelliklerini yan yana gösterir.

```mermaid
classDiagram
  class Arac {
    String id
    String ad
    String kategori
    String erisim
    Boolean anketVar
  }
  class Anket {
    String kaynak
    int katilimci
    String soru
  }
  class Degerlendirme {
    int puan
    String yorum
  }
  class Karsilastirma {
    ekle()
    cikar()
  }
  Arac "1" --> "0..*" Anket
  Arac "1" --> "0..*" Degerlendirme
  Karsilastirma ..> Arac
```

## Karşılaştırma etkinliği

Kullanıcı katalogda en fazla dört araç seçer. En az iki araç seçildiğinde özellikleri yan yana inceleyebilir.

```mermaid
flowchart TD
 A([Başla]) --> B[Kataloğu filtrele]
 B --> C[Araç seç]
 C --> D{Seçim sayısı}
 D -->|1| C
 D -->|2–3| E[Karşılaştırmayı aç]
 D -->|2–3 ve seçim sürüyor| C
 D -->|4| E
 D -->|Beşinci seçim| H[Uyarı göster ve dört seçimi koru]
 H --> E
 E --> F[Özellikleri incele]
 F --> G([Bitir])
```
