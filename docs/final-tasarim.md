> Önceki sürümün arşiv belgesi. [Güncel 237 araçlık sürüm](README.md)

# AI Compass’ın UML diyagramları

[Final gereksinimleri](gereksinim-analizi.md) · [Uygulama kodu](../AI_Compass/app.js) · [Şekilleri içeren rapor](final-rapor-taslagi.pdf)

## Şekil 1. Kullanım senaryoları

![Kullanım senaryoları](final-use-case.svg)

Kullanım senaryosu diyagramında kullanıcı F1–F9 ile gösterilen dokuz işlemi başlatabilir. Kullanıcı bir aracın ücretsiz alternatifini inceleyebilir veya seçtiği iki ya da daha fazla aracı aynı ölçütlerle karşılaştırabilir.

[Baskı için vektörel PDF](uml/kullanim-senaryosu.pdf)

## Şekil 2. Öneri isteğinin işlenmesi

![Öneri isteğinin işlenmesi](uml/aktivite.svg)

Aktivite diyagramı tek bir öneri isteğini izler. Uygulama mevcut aracı, geçmiş kayıtları ve etkin olmayan araçları eler, ardından kullanım alanı ve ücret koşulunu uygular. Eşleşme yoksa kullanıcı tercihlerini değiştirebilir.

[Baskı için vektörel PDF](uml/aktivite.pdf)

## Şekil 3. Katalog ve kişisel kayıtların kavramsal sınıf modeli

![Katalog ve kişisel kayıtların kavramsal sınıf modeli](uml/sinif.svg)

Sınıf diyagramında katalog araç kayıtlarını içerir, öneri motoru ise kataloğu ve kullanıcı tercihlerini okur. Karşılaştırma seçilen araçların kimliklerini kullanır. Favoriler, puanlar ve notlar aynı kimliklerle tarayıcıda saklanır.

[Baskı için vektörel PDF](uml/sinif.pdf)
