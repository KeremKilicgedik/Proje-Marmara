# Bir değişiklikten sonra neleri kontrol ediyoruz?

Örneğin bir kartın açıklamasını düzelttiğimizde, aynı bilgiyi hem canlı sitede hem de internet olmadan açılan dosyada görmek istiyoruz. Bu yüzden değişikliği [AI_Compass](../AI_Compass/) klasöründe yapıyor ve önizlemeyi buradaki dosyalardan yeniden oluşturuyoruz.

## 1. Önizlemeyi yenileme

Ana proje klasöründe aşağıdaki komutu çalıştırıyoruz.

```sh
python -X utf8 scripts/build_standalone.py
```

Bu komut yalnızca `AI_Compass/ONIZLEME.html` dosyasını yeniler. [Eski prototipleri](../arsiv/KAPSAM.md) ayrı tutuyoruz.

## 2. Test sonuçlarını karşılaştırma

[Kurulum adımlarından](../README.md) sonra aynı klasörde iki komut çalıştırıyoruz.

```sh
npm test
npm run test:additional
```

İlk komut giriş sayfasını, katalog tutarlılığını, arşivdeki prototipi ve tarayıcı senaryolarını sınar. İkincisi sekiz ek test dosyasını çalıştırır.

Tarayıcı senaryoları PNG ve JSON dosyalarını yeniler. Bu nedenle eski sonuçları koruyacaksak ayrı bir kopya kullanıyoruz. HTML raporunu ve [test tablosunu](final-takip.md) ayrıca gözden geçiriyoruz.

## 3. Yayından sonra

Canlı sitede bir araç arıyor, iki kartı karşılaştırıyor ve arayüz dilini değiştiriyoruz. Yorumları da test edeceksek önce hangi sürümü açtığımızı kontrol ediyoruz. Yerel veritabanını ve kişisel kayıtları depoya eklemiyoruz.
