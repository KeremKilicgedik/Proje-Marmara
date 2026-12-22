> Önceki sürümün arşiv belgesi. [Güncel 237 araçlık sürüm](README.md)

# Kullanım Atlası’nda kullandığımız veri ve yöntem

Bu çalışma, anket prototipindeki karşılaştırmaların dayanağıdır. Final uygulamasındaki araç önerilerinin tasarımı [ayrı belgede](final-tasarim.md) yer alıyor.

## Anket verisi nereden geliyor?

Abhijeet Kumar’ın Mendeley Data’da yayımladığı veri setinin ilk sürümünü kullandık (DOI `10.17632/wphjf9t7bv.1`, CC BY 4.0). Türkçe etiketleri, toplu veri dosyasını ve analizleri proje için hazırladık. [AI Tools and Technology Trends](https://data.mendeley.com/datasets/wphjf9t7bv/1)

Yüklenen CSV'de 1.481 kayıt, sekiz dolu soru alanı ve tamamen boş `.` sütunu vardır. Sekiz soru alanında boş yanıt yoktur. İncelenen araç, amaç, sıklık ve endişe alanlarında her kayıt bir tek seçimli kategori içerir; metin içindeki virgüller çoklu seçim ayıracı sayılmamıştır. Yaş/cinsiyet değişkeni yoktur.

Analizi CSV üzerinde yaptık. XLSX dosyasındaki dokuz sütunu ve başlıkla birlikte 1.482 satırı da karşılaştırdık. Baş ve sondaki boşlukları temizleyince iki dosyanın içeriği eşleşti. Depoda ham yanıtlar yerine toplu sayımlar ve kaynak CSV’nin SHA-256 özeti yer alıyor.

## Anketi analize nasıl hazırladık?

Başlık ve değerlerdeki dış boşluklar temizlendi. Tamamen boş sütun analize alınmadı. İngilizce kaynak kategorileri korunarak ayrı Türkçe etiketler eklendi. Kayıtlar yalnız aynı yanıt kombinasyonunu taşıdığı için silinmedi; katılımcı kimliği olmadığından birebir aynı yanıtlar gerçek tekrar kayıt olarak kanıtlanamaz.

Araç sorusunda 86 kişi **araç kullanmadığını** belirtti. Sıklık sorusunda ise 51 kişi **hiç kullanmadığını**, 37 kişi **kullanmayı bıraktığını** söyledi. İkinci sorunun toplamı 88. Ana analizde 1.481 kaydın tamamını tuttuk. Sonucun güncel kullanıcılarda değişip değişmediğini görmek için ayrıca bu 88 kişiyi çıkarıp kalan 1.393 kayıtla hesaplamayı tekrarladık.

## Üç araştırma hipotezi

Bu bölümde hazır veri setindeki üç ilişkiyi araştırıyoruz. Yeni ziyaretçilerin yanıtları bu analizlere eklenmiyor.

### H1 — Kullanım sıklığı ve kullanım amacı

**Araştırma sorusu:** Sık kullananlarla daha az kullananların kullanım amaçları farklı dağılıyor mu?

- **H₀:** Kullanım sıklığı ile kullanım amacı arasında ilişki yoktur.
- **Alternatif hipotez:** Kullanım sıklığı ile kullanım amacı arasında ilişki vardır.

Örneğin her gün kullananların amaç dağılımını nadiren kullananlarınkiyle karşılaştırıyoruz. Bu örnek, belirli bir grubun daha çok kodlama yaptığı sonucunu tek başına vermez.

**Sonuç:** 1.481 kaydın tamamında ilişki bulduk. Hiç kullanmayanları ve kullanmayı bırakanları çıkarınca, kalan 1.393 kişide sonuç anlamlılık eşiğine ulaşmadı. Bu yüzden H1'i kesin bir sonuç gibi sunmuyoruz.

### H2 — Kullanılan araç ve kullanım amacı

**Araştırma sorusu:** Farklı amaçlarla kullananların araç tercihleri farklı dağılıyor mu?

- **H₀:** Kullanılan araç ile kullanım amacı arasında ilişki yoktur.
- **Alternatif hipotez:** Kullanılan araç ile kullanım amacı arasında ilişki vardır.

Örneğin kodlama ve ders çalışma amaçlarını bildirenlerin araç dağılımlarını karşılaştırıyoruz.

**Sonuç:** Bu veri setinde ilişki bulduk. Bu sonuç bir aracın diğerinden daha iyi olduğunu veya amacın araç seçimine neden olduğunu göstermez.

### H3 — Kullanım sıklığı ve endişe

**Araştırma sorusu:** Sık kullananlarla daha az kullananların belirttiği endişeler farklı dağılıyor mu?

- **H₀:** Kullanım sıklığı ile belirtilen endişe arasında ilişki yoktur.
- **Alternatif hipotez:** Kullanım sıklığı ile belirtilen endişe arasında ilişki vardır.

**Sonuç:** Anlamlı ilişki gösterecek yeterli kanıt bulamadık. “Hiç ilişki yok” demiyoruz. Anket endişenin şiddetini değil, seçilen endişe kategorisini ölçüyor.

### Sonuç tablosu nasıl okunur?

- **H₀:** Her testte değerlendirdiğimiz “ilişki yoktur” varsayımı.
- **p değeri:** H₀ varsayımı altında, en az gözlediğimiz kadar uç bir sonucun ne ölçüde beklenebileceğini gösterir. Karar eşiğimiz 0,05. H₀'ın doğru olma olasılığı değildir.
- **Holm düzeltmesi:** Üç test yaptığımız için yanlışlıkla ilişki bulma riskini birlikte kontrol etmekte kullandığımız düzeltme.
- **Cramér’s V:** İlişkinin büyüklüğünü özetleyen değer. Küçük p değeri tek başına büyük ilişki anlamına gelmez.
- **Duyarlılık analizi:** Kapsamı değiştirince sonucun değişip değişmediğini kontrol etme. H1'de bu kontrol sonucu değiştirdi.

<details>
<summary>Hesaplama ayrıntıları ve tam sonuç tablosu</summary>

Her çift için H₀ ilişki olmadığı, H₁ ilişki olduğu yönündedir.

| Hipotez | Karşılaştırma | Ana yöntem | Sonuç (Holm p) | Cramér’s V |
|---|---|---|---|---|
| H1 | Kullanım sıklığı × kullanım amacı | Pearson istatistiğiyle permütasyon | 0,0002; H₀ reddedildi | 0,110 |
| H2 | Kullanılan araç × kullanım amacı | Pearson ki-kare | <0,0001; H₀ reddedildi | 0,313 |
| H3 | Kullanım sıklığı × endişe | Pearson ki-kare | 0,3245; H₀ reddedilemedi | 0,071 |

Keşfedici testler, katılımcı kayıtlarının bağımsız olduğu varsayımıyla yapılır. Anketin toplumu temsil ettiği kabul edilmez; nedensellik kurulmaz. Kaynak örneklem tasarımının sınırlılıkları testle ortadan kalkmaz.

Beklenen hücrelerin en az birinin 1'in altında olması veya %20'den fazlasının 5'in altında kalması halinde asimptotik ki-kare yerine sabit tohumlu 9.999 permütasyon kullanıldı. H1 bu koşulu karşılar. Monte Carlo p=(aşan+1)/(B+1); minimum çözünürlük 0,0001'dir; bu sınır gerçek p'nin tam değeri gibi yorumlanmaz. H2/H3 standart Pearson yaklaşımının bu kontrolünü geçti. Üç ana teste Holm düzeltmesi, alpha=0,05 uygulandı.

**H1 özellikle temkinli okunmalı:** 1.393 güncel kullanıcıyla yapılan ek analizde ham p=0,0915'tir; ana örneklemdeki ilişki bu kapsamda anlamlılık eşiğine ulaşmaz. H2 ek analizde ham p=0,0001 (permütasyon çözünürlüğü), H3'te ham p=0,2006'dır. Ek analizler keşfedicidir; ana üç testin Holm ailesine dahil değildir. V değerleri raporlanır; evrensel “güçlü/zayıf” etiketleri verilmez.

H₀'ın reddedilememesi ilişkisizliğin kanıtı değildir. Test sonuçları bir kullanıcının profilini bilimsel olarak doğrulamaz.

</details>

## Ziyaretçiyi hangi grupla karşılaştırıyoruz?

Referans grubu yalnız **aynı kullanım sıklığı** ile seçilir. Böylece amaçla grup seçip o amacın oranını şaşırtıcı bir bulgu gibi sunmayız. Bir sorunun paydası gruptaki geçerli kişi sayısı, payı ilgili seçeneği bildiren kişi sayısıdır. Bu dosyadaki alanlar tek seçimlidir. Her soru için n ve seçeneğin kişi sayısı gösterilir.

n<30 için yüzde gösterilmez. Bu pratik bir gösterim kuralıdır; n≥30 olması temsiliyet/güvenilirlik garantisi değildir. Mevcut sıklık grupları bu eşiği geçer; küçük/boş gruplar testlerde ayrıca denenmiştir. Kullanıcı hiç kullanmıyorsa veya bıraktıysa güncel amaç/araç soruları zorlanmaz; endişe karşılaştırması gösterilir.

Profil, kişinin sıklık ve amaç yanıtının özetidir; gizli skor veya eğitilmiş model yoktur. Genel öneriler elle yazılmıştır ve bilimsel bulgudan ayrı etiketlenir. Veri setinde olmayan demografik özellikler veya örneklem dışı genellemeler üretilmez.

## Anket yanıtları nerede işleniyor?

Yanıtlar yalnız JavaScript belleğinde tutulur. Yanıtları sunucuya gönderme, URL/konsola yazma, çerez/localStorage/sessionStorage/IndexedDB kullanma yoktur. Harici analitik veya AI servisi yoktur. Sonuç hesaplanıp çizildikten sonra ham seçimler ve form alanları temizlenir. Ankete dönüş, diğer uygulama ekranları, sekmenin gizlenmesi, bağlantı açma, hata, yenileme ve geri/ileri önbelleği dönüşünde sonuçlar da temizlenir. `connect-src 'none'` ve `form-action 'none'` ek koruma sağlar; modül dosyaları aynı kökenden yüklenir.

Barındırma sağlayıcısı IP/erişim kayıtları tutabilir; “hiçbir veri işlenmez” denmez. Kerem, Opera GX üzerinde denediği anket–sonuç senaryosunda Network listesinin ve Local Storage, Session Storage, IndexedDB, Cookies alanlarının boş olduğunu bildirdi. Bu kullanıcı gözlemi, 22 otomatik testten ayrı kaydedilir; bütün tarayıcılar için eksiksiz doğrulama veya hukuki güvence sayılmaz.

## Toplu sayımları yeniden hesaplama

Python 3 ve NumPy kurulu olduğunda proje klasöründe şu komutu çalıştırabilirsiniz.

```bash
python scripts/prepare_data.py "kaynak-dosya.csv"
```

Bu komut `data/reference.js` dosyasını yeniden üretir. İçinde kaynak hash'i, kategori sözlüğü, grup sayımları, çapraz tablolar ve test parametreleri bulunur. Değişen veriyle testler de yeniden çalıştırılmalıdır.

## İncelenen kaynaklar ve benzer çalışma

31 Ekim 2026 tarihinde aşağıdaki iki birincil kaynak incelendi. Bu bölüm kısa bir araştırma notudur; kapsamlı akademik literatür taraması değildir.

| Kaynak | İncelenen nokta | Projemizdeki karşılığı ve sınırı |
|---|---|---|
| [Kumar, AI Tools and Technology Trends, v1, 2026](https://data.mendeley.com/datasets/wphjf9t7bv/1) | Yayımlayan kişinin öğrenci kullanımına yönelik olarak tanıttığı çevrim içi anket. Veriler CC BY 4.0 lisanslı. | Analizin kaynağı bu dosya. Kayıtlarda yaş, cinsiyet veya öğrenci statüsünü doğrulayabileceğimiz bir alan yok. Sonuçlar anketi yanıtlayan kişilerle sınırlı. |
| [Stack Overflow Developer Survey 2025 — AI](https://survey.stackoverflow.co/2025/ai) | AI kullanımının yanında çıktıya güven ve kullanım güçlüklerini ayrı sorularla inceliyor | Kullanım ve endişenin ayrı boyutlar olarak ele alınmasına örnek. Geliştirici kitlesi ve soruları farklı olduğundan sayımları Mendeley verisiyle birleştirmiyoruz. |

Stack Overflow raporunda doğruluğa güvenmeyenlerin oranı %46, güvenenlerin oranı %33 olarak veriliyor. Bu sayı bizim örneklemimizin sonucu değildir; kullanım yaygınlığı ile güvenin aynı kavram olmadığını tartışmak için dış araştırma bağlamıdır. Kaynak: yukarıdaki AI sayfasının “Accuracy of AI tools” bölümü.

Prototip, ziyaretçinin seçtiği kullanım sıklığına göre referans grubunu bulur. Sonuç ekranında her oranla birlikte kaynağı ve o soruyu yanıtlayan kişi sayısını gösterir. Ziyaretçinin gördüğü profil, kendi verdiği yanıtların özetidir.
