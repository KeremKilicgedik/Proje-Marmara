# Veri ve yöntem

[Katalog](../AI_Compass/data.json) araç kimliğini, adı, bağlantıyı, dil alanlarını ve erişim bilgisini içerir. Aynı kimlik [anket dosyasındaki](../AI_Compass/statistics.json) kayıtları bağlar. Birden çok ankette yer alan bir araç katalogda bir kez sayılır.

## Sayılar nasıl okunur?

237 aracın 118’inde toplam 182 anket kaydı vardır. Kalan 119 araçta doğrudan eşleşme bulunmadığı için araç bazında oran gösterilmez. Bir anket seçeneğinin yüzdesi, ilgili seçeneğin sayısının soruya ait toplam yanıt sayısına bölünüp 100 ile çarpılmasıyla bulunur. Çoklu seçimlerde yüzdelerin toplamı 100’ü aşabilir.

Bir aracı tercih eden kişilerin genel kullanım amacı, o ürünün içinde ölçülen davranıştan farklıdır. Kişisel puanlar ile anket oranları ayrı tutulur. Araçların sıralamasında anket popülerliğinden başarı puanı üretilmez.

## Denetim

[Katalog testi](../AI_Compass/tests/catalog.py) kimlikleri, logo özetlerini, dil alanlarını, eşleşmeleri ve oranları kontrol eder. Kaynakta bulunmayan değerleri tahminle doldurmayın. [Atıf ve lisans kayıtlarını](../DATA_SOURCES.md) veriyle birlikte güncelleyin.

[İlk analiz](../Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb) ve [ara katalog](../Yapay_Zeka_Araclari_Veri_Analizi.ipynb) geliştirme aşamalarını belgeler.
