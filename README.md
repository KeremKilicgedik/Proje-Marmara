# Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi

Marmara Üniversitesi — Yazılım Mühendisliği Temelleri

Final projesi, ziyaretçilerin kullanım amacına, mevcut araçlarına ve ücret tercihine göre yapay zekâ araçlarını bulmasına ve karşılaştırmasına yardımcı olan bir HTML, CSS ve JavaScript web uygulamasıdır. Python ve Colab veri analizi için kullanılır.

## Proje durumu

- **Depodaki prototip:** Kullanım Atlası, kısa bir anketten sonra ziyaretçinin yanıtlarını Mendeley verisindeki aynı kullanım sıklığı grubuyla karşılaştırır. Anket yanıtları kaydedilmez. [Prototip gereksinimleri](docs/anket-prototipi-gereksinimleri.md)
- **Final için planlanan özellikler:** Katalogda arama ve filtreleme, araç önerileri, 2–4 araç karşılaştırma, ücretsiz alternatifler, kullanım rehberleri ve resmî bağlantılar. Araç kartlarında logo, açıklama ve kullanım alanı, karşılaştırmada ise ücret ve kota bilgisi ile avantaj ve dezavantajlar planlanıyor. Mobil kullanım, TR/EN, açık/koyu tema, yerel favoriler ve kişisel kriter puanları da final kapsamındadır. [Final gereksinimleri](docs/gereksinim-analizi.md)

## Anket prototipini çalıştırma

Tek dosyalık prototipi açmak için `demo.html` dosyasına çift tıklayın. Kaynak dosyalarla çalışmak için proje klasöründe Python 3 ile şu komutu çalıştırın ve tarayıcıda `http://127.0.0.1:8000` adresini açın.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Prototipin JavaScript testlerini Node.js ile çalıştırabilirsiniz.

```bash
node --test tests/engine.test.js tests/privacy.test.js tests/reset.test.js
```

## Depodaki dosyalar

| Yol | İçerik |
|---|---|
| `index.html`, `assets/style.css` | Anket prototipinin sayfa yapısı ve görünümü |
| `src/app.js`, `src/engine.js` | Anket akışı, yanıt doğrulama ve kullanım sıklığına göre karşılaştırma |
| `data/reference.js` | Anketin toplu referans verisi |
| `demo.html` | Tek dosyalık anket prototipi |
| `scripts/prepare_data.py`, `scripts/build_standalone.py` | Referans verisini ve tek dosyalık demoyu üretme betikleri |
| `package.json`, `tests/` | Prototipin test komutu ve test dosyaları |
| `Yapay_Zeka_Kullanim_Aliskanliklari_Analizi.ipynb` | Yapay zekâ kullanım alışkanlıkları için Colab analiz defteri |
| `docs/` | Final gereksinimleri ve önceki prototip belgeleri |
| `.github/` | Görev ve değişiklik şablonları |

## Final görev dağılımı

| Ekip üyesi | Sorumluluk |
|---|---|
| Seyfettin Ökmen | Arayüz, kullanıcı deneyimi ve final sunumu |
| Suhayb Alalwohs | Colab analizi ve araç veri dosyası |
| Umut Yaş | Arama, öneri ve karşılaştırma mantığı |
| Kerem Kılıçgedik | UML, GitHub, yayın ve final raporu |

Görevleri Kanban ile takip ediyoruz. Başlangıç prototipinin kodu ve belgeleri Codex desteğiyle hazırlandı.

## Anket prototipine ait belgeler ve veri

- [Tasarım ve UML](docs/tasarim.md)
- [Veri ve yöntem](docs/veri-ve-yontem.md)
- [Sunum rehberi](docs/sunum-rehberi.md)

Prototipin veri kaynağı Abhijeet Kumar’ın Mendeley Data v1 veri setidir. DOI `10.17632/wphjf9t7bv.1`, lisans CC BY 4.0. Kaynak dosyada 1.481 kayıt ve 8 dolu soru alanı bulunur. Yaş ve cinsiyet alanları yoktur. Prototip toplu sayımları kullanır ve sonuçlar kaynak örneklemle sınırlıdır. [AI Tools and Technology Trends](https://data.mendeley.com/datasets/wphjf9t7bv/1)
