# AI Compass | Yapay zekâ araçlarını keşfet ve karşılaştır

Marmara Üniversitesi Yazılım Mühendisliği Temelleri projesi. 237 araç içinde ad, kategori veya kullanım amacıyla arama yapabilir, erişim ve anket filtrelerini kullanabilir, iki ile dört aracı karşılaştırabilirsiniz. 118 kartta eşleşen anketler bulunur. Kalan 119 kart için araç bazında anket sonucu sunulmaz.

## Nasıl çalıştırılır?

Depoyu ZIP olarak indirip çıkarın. [AI_Compass](AI_Compass) klasörüne girin.

- Çevrimdışı kullanım için ONIZLEME.html dosyasını tarayıcıda açın. Yorum ve puanlar bu tarayıcıda kalır.
- Ortak yorumlar için Python 3.10 veya üzeriyle Windows’ta BASLAT.bat dosyasını açın. Diğer sistemlerde aynı klasörde python server.py çalıştırın ve [yerel sayfayı](http://localhost:8000) açın.
- Kök dizindeki index.html kataloğa yönlendirir. demo.html önceki çalışmaya aittir. Güncel testler AI_Compass klasörünü esas alır.

## Testler ve örnekler

[Kurulum, kütüphaneler ve test komutları](AI_Compass/README.md) · [Test kodları](AI_Compass/tests) · [Sonuçlar](docs/final-takip.md) · [Ekran görüntüleri](AI_Compass/rapor) · [Kaynak ve lisans kayıtları](AI_Compass/DATA_SOURCES.md)

![Dört aracın karşılaştırılması](AI_Compass/rapor/T5.png)

## Belgeler ve ekip

[Proje belgeleri](docs/README.md) · [Kanban](https://github.com/users/KeremKilicgedik/projects/1)

[Önceki sürümdeki ayrıntılı proje tanımı ve görev dağılımı](https://github.com/KeremKilicgedik/Proje-Marmara/tree/79d06a2c6d812289e7e50ed56e4aefe92b1573d5/README.md) tarihsel kayıt olarak korunmuştur. Final paylaşımında GitHub deposu ve yazılım testleri Kerem Kılıçgedik'e verilmiştir.

## Google Colab

[Araç verileri](https://colab.research.google.com/github/KeremKilicgedik/Proje-Marmara/blob/main/Yapay_Zeka_Araclari_Veri_Analizi.ipynb) · [Kullanım alışkanlıkları](https://colab.research.google.com/github/KeremKilicgedik/Proje-Marmara/blob/main/Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb)

Defterlerdeki kayıtlı çıktılar önceki analizlere aittir. Güncel katalog sayıları için AI_Compass/data.json ile AI_Compass/statistics.json dosyalarını kullanın.
