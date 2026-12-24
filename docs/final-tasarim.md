# Sürüm ve bakım

Güncel mimari [tasarım belgesinde](tasarim.md), kullanıcı işlemleri [gereksinimlerde](gereksinim-analizi.md) açıklanır.

1. Katalog veya arayüz değişikliklerini AI_Compass içinde yapın. Kök dizinde ikinci bir katalog üretmeyin.
2. Depo kökünde `python -X utf8 scripts/build_standalone.py` çalıştırın. Bu işlem yalnızca uygulamanın çevrimdışı önizlemesini yeniler.
3. Node.js bağımlılıkları ve Chromium kurulduktan sonra `npm test` ve `npm run test:additional` çalıştırın. Tarayıcı testi ekran görüntülerini ve JSON sonuçlarını yeniler.
4. Yeni kanıtların tarihini ve kullanılan ortamı [test kaydına](final-takip.md) ekleyin. Statik HTML raporunun tarihini ayrı kontrol edin.
5. Canlı sürümde katalog, arama, karşılaştırma ve dil değişimini kontrol edin. Sunucudaki kişisel veritabanını depoya eklemeyin.
