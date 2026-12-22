# Ortak değerlendirmeler: HTTPS, moderasyon ve yedekleme

Bu dosyalar bir kurulum örneğidir; proje otomatik olarak internette yayımlanmaz.
Yerel kullanım için `python server.py` yeterlidir. Sunucu varsayılan olarak yalnızca
`127.0.0.1:8000` adresini dinler. Çevrimdışı önizleme kendi tarayıcı verisini kullanır.
Python 3.9 veya üzeri gerekir. Bu standart kütüphane sunucusu yerel/pilot kullanım
içindir; Python belgeleri `http.server` modülünü üretim için önermez. Caddy örneği
HTTPS ve ters vekil kurulumunu gösterir; uygulamayı tek başına üretime hazır bir
barındırma hizmetine dönüştürmez. Kaynak:
[Python http.server](https://docs.python.org/3/library/http.server.html).

## Otomatik yorum kontrolü

`comment_policy.json`, açık Türkçe/İngilizce küfür ve hakaretler için ortak listedir.
Tarayıcı ve sunucu aynı normalleştirme ve tam sözcük kurallarını uygular. Bu
kontrol varsayılan olarak etkindir; aşağıdaki ön onay ayarına bağlı değildir.
İçerik reddedilirse API `422` ve `code: "comment_blocked"` döndürür. Yeni satır
eklenmez ve önceki kayıt değiştirilmez. Arayüz taslağı korur.

Eski uygunsuz kayıtlar silinmez veya SQLite içinde sessizce değiştirilmez. API
onları kamuya kapatır; yazara düzenleyebilmesi için `comment_blocked: true`
işaretiyle döndürür. İçerik düzeltildiğinde mevcut ön onay ayarı geçerlidir.
Sözcük listesi bütün bağlamsal hakaretleri tanımaz; yönetici incelemesi ayrıca
kullanılabilir. Kurallar değişince önizlemeyi `python onizleme_olustur.py` ile
yeniden üretin ve sunucuyu yeniden başlatın.

## İsteğe bağlı ön onay

Windows PowerShell, proje klasöründe:

```powershell
$env:AI_COMPASS_MODERATION="1"
python server.py
```

Linux/macOS:

```bash
AI_COMPASS_MODERATION=1 python server.py
```

Bu modda yeni değerlendirmeler ve düzenlemeler `pending` olarak kaydedilir.
Yalnızca onaylı değerlendirmeler kamuya açıktır. Yazar, aynı tarayıcı anahtarıyla
kendi bekleyen veya reddedilen kaydını ve varsa moderatör notunu görebilir.
Eski veritabanındaki değerlendirmeler şema geçişinde `approved` olarak korunur;
moderatör bunları da listeleyebilir. Yönetici ön onayı varsayılan olarak kapalıdır; otomatik küfür/hakaret kontrolü açıktır.
Modu sonradan kapatmak bekleyen kayıtları kendiliğinden onaylamaz.

Yönetim yalnızca sunucu bilgisayarındaki komut satırından yapılır:

```bash
python scripts/moderate_reviews.py list
python scripts/moderate_reviews.py list --status all
python scripts/moderate_reviews.py approve LISTEDEKI_KAYIT_KIMLIGI
python scripts/moderate_reviews.py reject LISTEDEKI_KAYIT_KIMLIGI --note "Lütfen ürün deneyiminizi anlatın."
```

Komutlar sahiplik anahtarını, sahibin özetini veya IP adresini göstermez.
Notlar yalnızca kaydın sahibine iletilir. Genel erişime açık yönetici sayfası yoktur.
Farklı veritabanı için komutun başında `--db /tam/yol/community.sqlite3` kullanın.

## Yorum çevirisi

Tarayıcılardan bağımsız satır içi TR/EN çeviri için sunucuya isteğe bağlı
LibreTranslate servisi bağlanabilir. Kurulum, anahtar yönetimi, ağ ve kota
sınırları [TRANSLATION.md](TRANSLATION.md) içindedir. Servis ayarlanmadıkça
sunucu yorum metnini bir dış sağlayıcıya göndermez.

## Varsayılan sınırlar

| Ayar | Varsayılan | Kapsam |
|---|---:|---|
| `AI_COMPASS_WRITE_IP_LIMIT` | 30 | IP başına yazma isteği / pencere |
| `AI_COMPASS_WRITE_OWNER_LIMIT` | 12 | Tarayıcı sahipliği başına yazma isteği / pencere |
| `AI_COMPASS_READ_IP_LIMIT` | 120 | IP başına API okuma isteği / pencere |
| `AI_COMPASS_RATE_WINDOW` | 60 | Pencere, saniye |
| `AI_COMPASS_RATE_BUCKETS` | 4096 | Bellekte tutulabilecek en fazla sayaç |
| `AI_COMPASS_SOCKET_TIMEOUT` | 10 | Ağ okuma/yazma hareketsizlik süresi, saniye |

İstek gövdesi en fazla 16 KiB, yorum en fazla 500 Unicode karakteridir. Hız sınırı
aşımında API `429` ve `Retry-After` döndürür; büyük gövdeler `413` ile reddedilir.
Hatalı yazma girişimleri de kotaya sayılır.
Canlı sayaçlar kapasite aşımında silinmez; yeni kimlikler kısa süreliğine bekletilir.
Sayaçlar süreç belleğindedir ve sunucu yeniden başladığında sıfırlanır.
Birden fazla Python süreci kullanılırsa sayaçlar ortak değildir.

Sistem hesap doğrulaması yapmaz. Yeni tarayıcı anahtarları, dağıtık istemciler veya
aynı ağı paylaşan kişiler sınırlamaların etkisini değiştirir. Bu önlemler DDoS
koruması veya tam bot engelleme iddiası değildir. Yoğun genel trafik için ayrıca
barındırma katmanında koruma ve gözetim gerekir.

## HTTPS örneği

Alan adının DNS kaydını sunucuya yönlendirin, Caddy kurun ve sertifika doğrulaması
için gerekli ağ erişimini sağlayın. Resmî kaynaklar:
[Automatic HTTPS](https://caddyserver.com/docs/automatic-https),
[reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy).

Örnek alan adını kendi alan adınızla değiştirin. Python sürecinde:

```bash
AI_COMPASS_HOST=127.0.0.1 AI_COMPASS_MODERATION=1 AI_COMPASS_TRUST_PROXY=1 AI_COMPASS_PUBLIC_ORIGIN=https://compass.example.com python server.py
```

Ayrı terminalde, proje klasöründe:

```bash
AI_COMPASS_DOMAIN=compass.example.com caddy run --config deploy/Caddyfile
```

`AI_COMPASS_PUBLIC_ORIGIN` ve `AI_COMPASS_DOMAIN` aynı gerçek alan adını kullanmalıdır.
`AI_COMPASS_TRUST_PROXY=1` yalnızca güvenilir yerel ters vekille kullanılır. Sunucu,
iletildiği söylenen istemci adresini yalnızca loopback bağlantısından kabul eder;
Caddy örneği bu başlığı gerçek uzak adresle değiştirir. Python portunu doğrudan
internete açmayın. Varsayılan yerel kurulum ile HTTP örneğinde proxy ayarı gerekmez.

API, `Origin` ve `Sec-Fetch-Site` başlıklarıyla farklı kaynaktan tarayıcı çağrılarını
reddeder. Başlıksız yerel komut satırı istemcileri desteklenir; bu kontrol kullanıcı
kimlik doğrulaması yerine geçmez. Tarayıcıdaki anonim anahtarını kaybeden kullanıcı
eski yorumunu düzenleyemez.

## Tutarlı yedek

Veritabanı proje dışında tutulabilir: `AI_COMPASS_DB=/tam/yol/community.sqlite3`.
Sunucu çalışırken SQLite Online Backup API ile tutarlı bir kopya oluşturun:

```bash
python scripts/backup_reviews.py ../yedekler/yorumlar-2026-12-07.sqlite3
python scripts/backup_reviews.py ../yedekler/diger.sqlite3 --db /tam/yol/community.sqlite3
```

Hedef dosya yeni olmalıdır; var olan yedek sessizce ezilmez. Komut `quick_check`
sonucunu ve kayıt sayısını döndürür. Kaynak:
[Python sqlite3 backup](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.backup).
Yedeği ve canlı veritabanını `assets` klasörüne veya genel dosya paylaşımına koymayın.
Sunucu ve yedekleme komutu, projenin `assets` klasörünü veritabanı hedefi olarak reddeder.

Geri yüklemek için Python sunucusunu durdurun, mevcut veritabanını ayrı bir adla
saklayın, doğrulanmış yedeği `AI_COMPASS_DB` yoluna kopyalayın ve sunucuyu başlatın.
Kayıtları ve görünürlük durumlarını kontrol edin. Düzenli yedeklemeyi işletim
sisteminizin zamanlayıcısıyla kurun; bu paket kendiliğinden zamanlanmış görev yaratmaz.
