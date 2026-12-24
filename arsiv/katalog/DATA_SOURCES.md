# Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi
Bu belge kökteki 1 Aralık tarihli 200 araçlık veri teslimini açıklar. Sitede kullanılan 233 araçlık katalog için [AI Compass veri kaynaklarına](AI_Compass/DATA_SOURCES.md) bakın.

## Veri kaynakları, lisanslar ve yöntem / Data sources, licences and methodology

**İnceleme tarihi / Review date:** 1 Aralık 2026 / 1 December 2026  
**Kapsam / Scope:** 200 araç; 41 ayrıntılı profil, 159 destekleyici kayıt.  
**Teslim / Deliverables:** `data.json`, `statistics.json`, `AI_Tools.xlsx`, `DATA_SOURCES.md`.

## 1. Özgün veri kaynakları / Original data sources

| Kaynak | Özgün dosya | Kapsam | Lisans |
|---|---|---:|---|
| [TiorAI AI Tools Dataset](https://github.com/tioraicom/ai-tools-dataset) | `ai-tools.csv` | 748 araç kaydı | CC BY 4.0 |
| [AGIpicks](https://agipicks.com/data/) | `tools.csv` | 3.917 plan kaydı; 1.160 farklı slug | CC BY 4.0 |
| [Abhijeet Kumar, AI Tools and Technology Trends, V1](https://data.mendeley.com/datasets/wphjf9t7bv/1), DOI: 10.17632/wphjf9t7bv.1 | `AI TOOLS AND TECHNOLOGY TRENDS (Responses) - Form responses 1 (1).csv` | 1.481 anket kaydı | Önceki proje kaynak kaydında CC BY 4.0; bu oturumda doğrudan tekrar teyit edilemedi. Yayımlamadan önce kontrol edin. |
| [Stack Overflow Developer Survey 2026](https://github.com/StackExchange/Survey/tree/main/packages/archive/2026) | `survey_results_public.txt`, `survey_results_schema.txt` | 30.903 anket kaydı; soru şeması | ODbL 1.0 / DbCL 1.0; [resmî lisans açıklaması](https://github.com/StackExchange/Survey) |

Lisans metinleri: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), [DbCL 1.0](https://opendatacommons.org/licenses/dbcl/1-0/). Kaynakları, lisansları ve yapılan değişiklikleri yayımlanan çalışmada belirtin. Stack Overflow verisinden türetilen veri tabanının dağıtımı için ODbL yükümlülüklerini ayrıca değerlendirin. Özgün lisanslar bu dosya ile değiştirilmez. Ham kişi kayıtları ve logo dosyaları bu teslim paketine dahil edilmemiştir.

Source data are attributed above. Transformations include cleaning, aggregation, field selection, catalogue matching and editorial enrichment. No raw individual survey records are redistributed in this package. The prior Mendeley licence record could not be independently reconfirmed during this review.

## 2. Katalog ve araç profilleri / Catalogue and profiles

- Önceden seçilmiş 200 araç ile sabit araç kimlikleri korunmuştur. 159 destekleyici araç için bağımsız ürün/fiyat doğrulaması yapılmamıştır; mevcut kaynak bilgileri `dataset_snapshot` ve `dataset_plans` alanlarında saklanır. Destek kayıtları katalog grafiklerinde kullanılır, araç bazlı anket yüzdesi veya doğrulanmış öneri olarak sunulmaz.
- 41 ayrıntılı araç için resmî ürün, dokümantasyon ve/veya fiyat sayfaları incelenmiştir. TR/EN açıklamalar kaynak temelli özet, üç adımlı kullanım rehberi, avantajlar, dezavantajlar ve alternatifler editoryal değerlendirmedir; bağımsız karşılaştırmalı performans testi yapılmamıştır.
- Alternatifler işlevsel yakınlığa göre aynı ayrıntılı katalogdan seçilmiş adaylardır. Alternatiflerin daha ucuz veya daha iyi olduğu iddia edilmez. `alternatives` sabit araç kimlikleri içerir.
- DALL-E, Flowise, Sourcegraph Cody ve Windsurf tarihsel anket kayıtlarıyla korunur ancak yeni önerilerden çıkarılır. DALL-E için durum API emekliliğini ifade eder; Cody için duyurulan kapanış tarihidir, tamamlanmış kapanış değildir. Flowise için resmî geliştirme sonu, Windsurf için yönlendirme kaydedilir. Gemini Code Assist bireysel ve işletme ürün kapsamı ayrımıyla tutulur.
- Fiyatlar, kaynağın gösterdiği para birimiyle tutulur; bölgesel vergi, kampanya, kur ve ödeme ekranı doğrulanmamıştır. `monthly` aylık ödeme, `annual_per_month` yıllık taahhüdün aylık karşılığıdır. `null` bilinmeyen demektir, ücretsiz demek değildir. 21 araç için en az bir pozitif sayısal fiyat kaydı bulunmuştur; tüm planlar ve tüm kullanım kotaları doğrulanmış değildir. Bazı tutarlar resmî sayfanın önbellekli görünümünden veya tarihli duyurusundan gelir. Fiyatın tarihsel/çelişkili/kısmi olduğu `pricing_verification` ve `notes_en` alanlarından anlaşılır. Sadece ücretsiz yazılım lisansı, ücretli model çalıştırmanın ücretsiz olduğu anlamına gelmez. `free_access_type` alanı deneme, yazılım lisansı ve ücretsiz kullanım ayrımını korur.
- `last_verified` resmî kaynak inceleme tarihidir; araçların tamamının canlı ve uygulamalı olarak test edildiğini ifade etmez. `needs_review` gerçek fiyat/erişim değişiklikleri nedeniyle korunur.

The 41 detailed profiles are bilingual. Prices are partial official-source observations, not guaranteed checkout prices. Unknown values remain null. Editorial guides, trade-offs and alternative suggestions are not benchmarks. Historical survey identities are not silently renamed.

## 3. Anket ve grafik yöntemi / Survey and chart methodology

- TiorAI 748 katalog kaydı; AGIpicks analizlerinde plan satırları yerine benzersiz slug (1.160) sayılır. Kategori, fiyat modeli ve ücretsiz plan alanlarında aynı slug içindeki dolu değerlerin çelişki sayısı sıfırdır.
- Mendeley verisinde tamamen boş sütun atıldı. Aynı görünen bir yanıt kaydı farklı kişilere ait olabileceği için korundu. Orijinal 1.481 kayıt temel alınır.
- Mendeley çapraz tablosunda en sık kullanılan araç/araç grubu seçimi ile genel AI kullanım amacı eşleştirilir. Örneğin ChatGPT seçenlerin amaç yüzdeleri, ChatGPT'nin kendi telemetrisinden elde edilmiş kullanım oranları değildir. Grup seçenekleri (Cursor/GitHub Copilot, Notion AI/Grammarly, Midjourney/DALL-E) tek araçlara bölünemez.
- Stack Overflow soru şemasındaki özgün etiketler korunur. Yüzde = seçeneği işaretleyen geçerli yanıtlayıcı / ilgili soruda geçerli yanıt sayısı × 100. Çoklu seçimlerde bir kişi bir seçenek için bir kez sayılır. Yüzdelerin toplamı 100'ü aşabilir. AISelect sütununda noktalı virgülle ayrılmış seçenekler olduğundan önceki tek seçim analizi düzeltilmiştir.
- LLM sağlayıcısı seçimi bir ürünün kullanım oranı sayılmaz. Replit Agent ve Replit farklı soru/etiketlerdir; birleştirilmez.
- Özgün 44 araç bazlı kayıt ham veriden tekrar hesaplanarak sayı, payda ve yüzdelerle eşleştirilmiştir. 26 önceki genel grafik yeniden oluşturulmuş, 4 katalog grafiği eklenmiştir. Örneklemler birleştirilmez. 159 destekleyici araca kullanım yüzdesi atanmamıştır. Bazı grafik etiketlerinin Türkçe çevirisi tamamlanmadığı için özgün İngilizce etiketleri korunur (`translation_status`).
- Yüzdeler örneklem içi betimsel istatistiklerdir; genel pazar payı, kalite sıralaması veya nedensel etki değildir.

## 4. Site entegrasyonu / Integration

`data.json` UTF-8 biçiminde alfabetik sıralanmış bir JSON dizisidir. `id` benzersiz ve sabittir. Ayrıntılı kartlar için `detail_level === "detailed"`; yeni öneriler için ayrıca `recommendation_eligible === true` filtresini kullanın. `description_tr/en`, `how_to_use_tr/en`, `advantages_tr/en`, `disadvantages_tr/en` ve `usage_limits.tr/en` dil seçimine göre okunabilir. `alternatives` değerleri araç kimliği üzerinden çözümlenir.

`plans` ve `verified_plans` kısmi resmî kaynak planlarını içerir; fiyat notları ve durum alanıyla birlikte gösterilmelidir. `dataset_plans` geçmiş kaynak verisidir, güncel doğrulanmış fiyat olarak gösterilmemelidir. Bilinmeyen tutarı 0'a dönüştürmeyin. `verified_plans` ismi sayısal tutarın resmî kaynakta gözlendiğini belirtir; güncel ödeme ekranı teyidi değildir.

`statistics.json` yapısı:
- `general[grafik_id]`: başlıklar, kaynak, geçerli payda, çoklu seçim göstergesi ve `results` (label, count, percentage).
- `tool_statistics[arac_id].surveys`: araç bazlı ölçümler. Mendeley'de sonuç dizisi; Stack Overflow'da count, percentage ve total_responses.
- `sources`, `methodology`, `summary`: kaynak ve yorumlama bilgileri.

Grup verisi iki ayrı araç kartında gösterilse de toplama yapılırken `group_id` ile tekilleştirilmelidir. Grafik etiketlerinde TR/EN alanları, çevirisi eksik olanlarda özgün etiket kullanılabilir. Excel aynı veri yapısının filtrelenebilir görünümüdür; 200 araçlık katalog, ayrıntılı profiller, fiyatlar, araç anketleri, genel grafikler ve kaynak notları sayfaları vardır.

Site kodu bu teslim kapsamında değiştirilmemiş ve entegrasyon canlı sitede test edilmemiştir. Yeni veri şeması `app.js` tarafından bu alan adlarıyla okunmalıdır.

## 5. Araç bazında resmî kaynaklar / Official sources by tool

Aşağıdaki sayfalar ürün bilgisi ve/veya fiyat araştırmasında kullanılmıştır. Her fiyat planının kendi kaynak URL'si `data.json` ve Excel fiyat tablosunda ayrıca bulunur. Ürün sayfalarının içerikleri aynen kopyalanmamış, özetlenmiştir.

| ID | Araç | Ürün durumu | Fiyat doğrulama durumu | Resmî URL'ler |
|---|---|---|---|---|
| AI-001 | Activepieces | official_product_page_found | official_amounts_partial_conflicting_quota | <https://www.activepieces.com/>; <https://www.activepieces.com/pricing>; <https://www.activepieces.com/blog/activepieces-cloud-pricing-plans-2026-price-guide> |
| AI-007 | Aider | official_product_page_found | amounts_unconfirmed | <https://aider.chat/docs/>; <https://aider.chat/docs/install.html>; <https://aider.chat/docs/llms>; <https://aider.chat/docs/usage> |
| AI-012 | Amazon Q Developer | official_product_page_found | official_amounts_partial | <https://aws.amazon.com/q/developer/pricing/>; <https://aws.amazon.com/q/developer/faqs/> |
| AI-015 | Augment Code | official_product_page_found | official_amounts_partial | <https://www.augmentcode.com/pricing> |
| AI-018 | Base44 | official_product_page_found | official_amounts_partial | <https://base44.com/pricing>; <https://base44.com/guides/is-base44-free> |
| AI-021 | Blackbox AI | official_product_page_found | conflicting_or_stale_sources | <https://www.blackbox.ai/pricing?source=main-popup>; <https://www.blackbox.ai/models> |
| AI-022 | Bolt.new | official_product_page_found | official_amounts_partial | <https://bolt.new/pricing?library=true> |
| AI-024 | Botpress | official_product_page_found | official_amounts_partial_conflicting_older_snapshot | <https://botpress.com/pricing>; <https://botpress.com/docs/get-started/pricing>; <https://botpress.com/blog/pricing-update-may-2026> |
| AI-029 | ChatGPT | official_product_page_found | official_amounts_partial | <https://openai.com/index/introducing-chatgpt-go/>; <https://help.openai.com/tr-tr/articles/6950777-chatgpt-plus-nedir>; <https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers> |
| AI-032 | Claude | official_product_page_found | official_amounts_partial | <https://claude.com/pricing>; <https://support.claude.com/en/articles/8325606-what-is-the-pro-plan> |
| AI-033 | Claude Code | official_product_page_found | official_amounts_partial | <https://code.claude.com/docs/en/overview>; <https://claude.com/pricing> |
| AI-034 | Cline | official_product_page_found | official_amounts_partial | <https://cline.bot/pricing> |
| AI-037 | Codex | official_product_page_found | official_amounts_partial | <https://openai.com/codex/> |
| AI-040 | Continue | official_product_page_found | amounts_unconfirmed | <https://docs.continue.dev/>; <https://docs.continue.dev/ide-extensions/agent/quick-start>; <https://docs.continue.dev/customize/model-providers/overview> |
| AI-044 | Cursor | official_product_page_found | official_amounts_partial | <https://cursor.com/pricing> |
| AI-045 | DALL-E | api_retired | not_applicable | <https://openai.com/index/dall-e-3/>; <https://developers.openai.com/api/docs/models/dall-e-3>; <https://developers.openai.com/api/docs/deprecations> |
| AI-053 | Devin | official_product_page_found | official_amounts_partial | <https://devin.ai/pricing>; <https://devin.ai/desktop> |
| AI-064 | Flowise | official_eol | not_applicable | <https://docs.flowiseai.com/>; <https://flowiseai.com/sunset>; <https://docs.flowiseai.com/getting-started> |
| AI-071 | Gemini | official_product_page_found | official_amounts_partial | <https://one.google.com/about/google-ai-plans/>; <https://support.google.com/gemini/answer/16275805?gl=US&hl=en> |
| AI-072 | Gemini Code Assist | business_active_individual_migrated | amounts_unconfirmed | <https://codeassist.google/products/business> |
| AI-074 | GitHub Copilot | official_product_page_found | official_amounts_partial | <https://github.com/features/copilot/plans> |
| AI-076 | Grammarly | official_product_page_found | official_amounts_partial | <https://www.grammarly.com/plans> |
| AI-078 | Gumloop | official_product_page_found | official_amounts_partial | <https://www.gumloop.com/pricing> |
| AI-091 | JetBrains AI Assistant | official_product_page_found | official_amounts_partial | <https://www.jetbrains.com/help/ai-assistant/licensing-and-subscriptions.html>; <https://www.jetbrains.com/help/ai-assistant/installation-guide-ai-assistant.html> |
| AI-102 | Langflow | official_product_page_found | official_amounts_partial | <https://www.langflow.org/> |
| AI-110 | Lovable | official_product_page_found | official_amounts_partial | <https://lovable.dev/pricing> |
| AI-115 | Make | official_product_page_found | official_amounts_partial | <https://www.make.com/pricing>; <https://help.make.com/introducing-credits-new-billing-unit-live-in-make?w=12>; <https://www.make.com/en/pricing?pc=xyz123> |
| AI-122 | Midjourney | official_product_page_found | official_amounts_partial | <https://docs.midjourney.com/hc/en-us/articles/27870484040333-Comparing-Midjourney-Plans> |
| AI-125 | n8n | official_product_page_found | official_amounts_partial | <https://n8n.io/pricing/> |
| AI-129 | Notion AI | official_product_page_found | official_amounts_partial | <https://www.notion.com/pricing> |
| AI-135 | Perplexity | official_product_page_found | official_amounts_partial | <https://www.perplexity.ai/hub>; <https://www.perplexity.ai/help-center/en/articles/10352901-what-is-perplexity-pro> |
| AI-151 | Qodo | official_product_page_found | amounts_unconfirmed | <https://www.qodo.ai/pricing/> |
| AI-157 | Relevance AI | official_product_page_found | amounts_unconfirmed | <https://relevanceai.com/pricing> |
| AI-159 | Replit | official_product_page_found | official_amounts_partial_cached_snapshot | <https://replit.com/pricing>; <https://replit.com/pricing?library=true>; <https://replit.com/blog/pro-plan> |
| AI-175 | Sourcegraph Cody | sunset_announced | not_applicable | <https://sourcegraph.com/docs/cody/faq>; <https://sourcegraph.com/blog/sunsetting-cody-future-of-code-intelligence> |
| AI-185 | Tabnine | official_product_page_found | amounts_unconfirmed | <https://www.tabnine.com/pricing/> |
| AI-188 | Trae | official_product_page_found | amounts_unconfirmed | <https://www.trae.ai/> |
| AI-191 | v0 | official_product_page_found | official_amounts_partial | <https://v0.app/pricing> |
| AI-193 | Voiceflow | official_product_page_found | amounts_unconfirmed | <https://www.voiceflow.com/pricing> |
| AI-194 | Windsurf | redirected | not_applicable | <https://windsurf.com/>; <https://devin.ai/desktop>; <https://devin.ai/pricing> |
| AI-200 | Zapier | official_product_page_found | official_amounts_partial | <https://zapier.com/pricing>; <https://zapier.com/blog/zapier-pricing/?trk=article-ssr-frontend-pulse_little-text-block>; <https://zapier.com/pricing/rates> |
