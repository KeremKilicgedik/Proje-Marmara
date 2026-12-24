> Önceki sürümün arşiv belgesi. [Güncel 237 araçlık sürüm](README.md)

# Kullanım Atlası için anket gereksinimleri

Ara değerlendirme için hazırladığımız ilk prototipte ziyaretçi kısa bir anket doldurur. Sonuç ekranında kendi seçimlerini Mendeley anketinde aynı sıklıkta yapay zekâ kullanan kişilerin yanıtlarıyla karşılaştırır. Karşılaştırmanın kapsamı bu örneklemdir. [Final uygulamasının gereksinimleri](gereksinim-analizi.md) ayrı belgede yer alır.

## Ankette ve sonuç ekranında beklenen davranışlar

| Kod | İşlem | Kontrol |
|---|---|---|
| F1 | Soruları yanıtlamak | Ziyaretçi boş yanıtla ilerlemeye çalıştığında uyarı görür. Önceki soruya dönüp seçimini değiştirebilir. |
| F2 | Kullanım özetini okumak | Özet, ziyaretçinin seçtiği sıklığı ve amacı açıklar. Kişilik değerlendirmesi içermez. |
| F3 | Referans grubuyla karşılaştırmak | Sonuçta aynı sıklık grubundaki kişi sayısı, seçeneği işaretleyenlerin sayısı ve oranı görünür. |
| F4 | Küçük grupları göstermek | Bir soruda geçerli kişi sayısı 30’un altına düşerse yüzde yerine kısa bir açıklama görünür. Bu eşik, yüzdelerin ekranda nasıl sunulacağıyla ilgilidir. |
| F5 | Genel öneriyi okumak | Elle yazılan genel öneri, ekranda araştırma bulgusundan ayırt edilebilir. |
| F6 | Yeni ankete başlamak | Sonuç hesaplanınca ham seçimler silinir. Ankete dönüşte, ekran veya sekme değiştiğinde ve hata durumunda önceki yanıtlardan ve sonuçtan kalan bilgiler temizlenir. |
| F7 | Araştırmayı incelemek | Üç hipotezin sorusu, sonucu ve yorum sınırları okunabilir. |

## Gizlilik, tekrarlanabilirlik ve erişim

| Kod | Koşul | Kontrol |
|---|---|---|
| NF1 | Yeni yanıtlar kaydedilmez veya gönderilmez. | Kod, ağ istekleri, tarayıcı depolaması ve URL incelenir. |
| NF2 | Aynı koşullarda aynı sonuç elde edilir. | Aynı yanıtlarla, aynı veri ve kural sürümünde hesaplama tekrarlanır. |
| NF3 | Anket dar ekranda ve klavyeyle kullanılabilir. | Telefon genişliğinde ve yalnızca klavyeyle anket denenir. Ara değerlendirme kaydında bu kontrol açıktı. |
| NF4 | Sayılar yorumlanabilir. | Her sonuçta kaynak, kişi sayısı ve oran hesabı kontrol edilir. |

İlk prototip, hazır veriyi tarayıcıda karşılaştırmak için tasarlandı. Üyelik, yeni yanıt veritabanı, dış yapay zekâ servisi ve model eğitimi bu çalışmanın kapsamı dışındaydı. Ara değerlendirmede hedef, anketten sonuca kadar olan akışı göstermek ve ekibin bu akışı kod ve belgeler üzerinden açıklayabilmesiydi. [Anketin tasarımı](tasarim.md)
