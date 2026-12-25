# Araç bilgilerini ve anketleri nasıl eşleştirdik?

Katalog için iki ayrı soruyla yola çıktık. Bir araçla neler yapılabilir? Ankete katılanlar bu aracı hangi bağlamda anmış? İlk sorunun yanıtını [araç kayıtlarında](../AI_Compass/data.json), ikincisinin yanıtını [anket sonuçlarında](../AI_Compass/statistics.json) tutuyoruz. İki dosyayı araç kimliğiyle eşleştiriyoruz.

## 118 araç için neden 182 anket kaydı var?

Aynı araç birden fazla araştırmada veya soruda geçebiliyor. Örneğin bir araştırma katılımcıların hangi araçları kullandığını, bir diğeri gelecekte hangilerini denemek istediklerini sorabiliyor. Bu yanıtları ayrı tutuyoruz. Böylece katalogdaki 237 aracın 118’iyle toplam 182 anket kaydını eşleştirdik. Diğer 119 araç için doğrudan bir eşleşme bulamadık.

## Bir anket başlığı bize ne söyler?

Stack Overflow 2026 anketinde **Ajan izleme ve gözlemlenebilirlik** başlığı, katılımcılara hangi tür araçların sorulduğunu gösteriyor. Bir ürünün burada geçmesi, o ürünün bütün özelliklerini veya ne kadar başarılı olduğunu tek başına açıklamıyor. Bu nedenle kaynağın yalnızca kategori sunduğu durumlarda yorumumuzu o kategoriyle sınırlıyoruz.

Mendeley’deki **AI Tools and Technology Trends** araştırmasında da benzer bir ayrım yaptık. Katılımcının en sık kullandığı aracı ve genel kullanım amacını biliyoruz. Ancak belirttiği işi hangi araçla yaptığını bu iki yanıttan kesin olarak çıkaramıyoruz.

## Yüzdeler nasıl hesaplanıyor?

Her seçeneğin sayısını o soruda esas aldığımız toplam yanıt sayısına bölüp 100 ile çarpıyoruz. Bir kişi birden fazla seçenek işaretleyebildiğinde yüzdelerin toplamı 100’ü aşabiliyor. Kullanıcıların AI Compass’ta verdiği puanları bu hesaba katmıyoruz.

[Katalog testinde](../AI_Compass/tests/catalog.py) araç kimliklerini, görsel dosyalarını, iki dildeki metinleri ve yüzdeleri kontrol ediyoruz. [İlk anket analizi](../Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb) ile [ara katalog çalışmasının son sürümü](../Yapay_Zeka_Araclari_Veri_Analizi_son.ipynb) sürecin önceki aşamalarını gösteriyor.

[Kaynaklar ve kullanım koşulları](../DATA_SOURCES.md)
