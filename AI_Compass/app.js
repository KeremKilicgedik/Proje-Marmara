'use strict';





const $ = id => document.getElementById(id);





const storage=(()=>{const memory=new Map();let disk;try{disk=window.localStorage;disk.getItem('ai_compass_probe')}catch{}return {getItem(k){try{return disk?disk.getItem(k):memory.get(k)??null}catch{return memory.get(k)??null}},setItem(k,v){memory.set(k,String(v));try{disk?.setItem(k,String(v))}catch{}}}})();





const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));





const url = v => {try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};





function stored(key, fallback){try{return JSON.parse(storage.getItem(key))??fallback}catch{return fallback}}





let language=storage.getItem('language')==='en'?'en':'tr';





const tr=(a,b)=>language==='tr'?a:b;





let tools=[],stats={},page='home', favorites=stored('favorites',[]), selected=[], modalId=null, modalVersion=0, reviewDraft=null;





let filters={query:'',cat:'',price:'',detail:'',sort:'az'}, rec={purpose:'education',current:'',submitted:false}, graph={key:'',type:'bar'}, ranks={cat:'overall',min:'1'};





const palette=['#7055e8','#a78bfa','#40ad99','#f3a85b','#5b91ed','#ec79ac','#a3c95c','#e5bd4d','#68758d','#a17ed8','#ed887a','#65bdce','#8995ef'];





const phrases={explore:['KEŞFET','EXPLORE'],course:['Yazılım Mühendisliği Temelleri','Software Engineering Fundamentals'],project:['2026 · Öğrenci projesi','2026 · Student project'],search:['Yapay zekâ araçlarını ara...','Search AI tools...']};





const navs=[['home','⌂','Ana Sayfa','Home'],['catalog','▦','Araç Kataloğu','Tool catalogue'],['recommend','✦','Akıllı Öneriler','Smart recommendations'],['compare','⇄','Karşılaştırma','Compare'],['stats','▥','İstatistikler','Statistics'],['community','★','Bizim Değerlendirmemiz','Our Reviews'],['favorites','♡','Favorilerim','Favorites'],['sources','ⓘ','Veri Kaynakları','Data sources']];





const unknown=()=>tr('Bilgi bulunmuyor','Not available');





const field=(o,k)=>o?.[`${k}_${language}`]||o?.[`${k}_en`]||o?.[`${k}_tr`]||unknown();





const toolById=id=>tools.find(t=>t.id===id);





const toolByName=name=>tools.find(t=>t.name===name);





const categories=()=>[...new Map(tools.map(t=>[t.category_id,[t.category_tr,t.category_en]])).entries()].sort((a,b)=>a[1][language==='tr'?0:1].localeCompare(b[1][language==='tr'?0:1],language));





const criteria={criterion_interface:['Arayüz ve kullanım kolaylığı','Interface and usability'],criterion_quality:['Çıktı kalitesi','Output quality'],criterion_speed:['Hız ve verimlilik','Speed and efficiency'],criterion_free:['Ücretsiz erişim ve limitler','Free access and limits']};





const catName=id=>{if(criteria[id])return tr(...criteria[id]);const c=categories().find(([k])=>k===id);return c?c[1][language==='tr'?0:1]:id};





const option=(v,label,current)=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(label)}</option>`;





const categoryOptions=current=>categories().map(([id])=>option(id,catName(id),current)).join('');





const ratingText=(avg,count)=>count?`${Number(avg).toFixed(2)} / 5`:'— / 5';





const stars=n=>'★'.repeat(Math.max(0,Math.min(5,Math.round(n||0))))+'☆'.repeat(5-Math.max(0,Math.min(5,Math.round(n||0))));





function notify(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').style.display='none',3500)}





function updateShell(){document.documentElement.lang=language;document.title=tr('AI Compass | Yapay Zekâ Rehberi','AI Compass | AI Tool Guide');document.querySelectorAll('[data-i]').forEach(e=>e.textContent=tr(...phrases[e.dataset.i]));document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=tr(...phrases[e.dataset.ph]));$('lang').textContent=tr('EN','TR');$('theme').textContent=document.body.classList.contains('dark')?'☀':'☾';$('nav').innerHTML=navs.map(([id,icon,a,b])=>`<button class="nav ${page===id?'active':''}" data-page="${id}">${icon}　${tr(a,b)}${id==='compare'&&selected.length?` (${selected.length})`:''}</button>`).join('')}





function go(p){page=p;updateShell();render();window.scrollTo(0,0)}





function heading(a,b,c,d){return `<h1>${tr(a,b)}</h1><p class="muted">${tr(c,d)}</p>`}





const accessLabels={teams_free:["Teams sürümünde ücretsiz plan","Free plan in Teams edition"],self_hosted:["Kendi sunucunda ücretsiz","Free when self-hosted"],gemini_feature:["Gemini içinde sınırlı kullanım","Limited access within Gemini"],business_only:["Kurumsal sürümde ücretsiz plan yok","No free plan in the business edition"],flow_quota:["Kaynakta günlük ücretsiz kredi var","Daily free credits listed"],breeze_feature:["Breeze Assistant için ücretsiz plan var","Free plan listed for Breeze Assistant"],lyro_intro:["Bir defalık 50 ücretsiz Lyro konuşması","50 one-off free Lyro conversations"],ios_download:["iOS: ücretsiz indirme","iOS: free download"],"trial":["Deneme erişimi sunuluyor", "Trial access available"],"intro":["Ücretsiz başlangıç sunuluyor", "Free to start"],"listed":["Ücretli planlar listeleniyor", "Paid plans listed"],"redirect":["Önceki ürün adresi yönlendiriliyor", "Former product address redirects"],"feature":["Bazı özelliklere ücretsiz erişim", "Some features available for free"],"mobile":["Mobil uygulamada ücretsiz erişim", "Free access in the mobile app"],"software": ["Yazılım ücretsiz · model kullanımı ayrı", "Free software · model use separate"], "inactive": ["Güncel plan kapsamı dışında", "Outside active plan coverage"], "conditional": ["Koşullu erişim / deneme", "Conditional access / trial"], "bundled": ["Abonelik kapsamında erişim", "Subscription-based access"], "quote": ["Teklifle fiyatlandırma", "Request a quote"], "model": ["Ücretsiz model · hizmet fiyatı ayrı", "Free model · hosted pricing separate"], "conflict": ["Kataloglar ücretsiz plan konusunda farklı bilgi veriyor", "Sources disagree on free plan"]};




function freeLabel(t){if(t.lifecycle_source)return tr('Geçmiş katalog kaydı','Historical catalog record');if(t.access_status==="catalog_free")return tr("Katalogda ücretsiz","Listed as free");if(t.access_review && t.free_plan===true)return tr("Ücretsiz erişim var","Free access available");const pair=accessLabels[t.access_status];if(pair)return tr(...pair);if(t.detail_level==='basic')return t.free_plan===true?tr('Kaynakta ücretsiz erişim var','Dataset lists free access'):t.free_plan===false?tr('Kaynakta ücretsiz plan yok','Dataset lists no free plan'):tr('Ücretsiz plan bilgisi eksik','Free-plan status unknown');return t.free_plan===true?tr('Ücretsiz erişim var','Free access available'):t.free_plan===false?tr('Ücretsiz plan yok','No free plan'):tr('Ücretsiz plan bilgisi eksik','Free-plan status unknown')}





function logoHTML(t, cls='tool-icon', eager=false) {
  const kind=t.logo_info.status;
  const kindLabel={product:tr('Ürün simgesi','Product mark'),parent:tr('Üst marka simgesi','Parent brand mark'),platform:tr('Demo platformunun simgesi','Demo platform mark'),web:tr('Site simgesi','Website icon'),catalog:tr('Katalog simgesi','Catalogue icon')};
  const remote=t.logo_info.remote;
  return `<div class="${cls}" title="${esc(t.name+' · '+kindLabel[kind])}"><img class="brand-image loaded local-mark" src="${esc(t.logo)}" alt="${esc(t.name)}" loading="${eager?'eager':'lazy'}">${remote?`<img class="brand-image remote-mark" src="${esc(remote)}" alt="" aria-hidden="true" loading="${eager?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer" data-logo-kind="${remote.includes('google.com/s2/')?'favicon_candidate':'site_asset'}">`:''}</div>`;
}

function cardEvidence(t,key) {
  const sources=t.field_sources?.[key]||[];
  return sources.length ? '<small class="muted">'+sources.map(s=>link(t.source_links[t.sources.indexOf(s)],s)).join(' · ')+'</small>' : '';
}

function profileFacts(t,key,trTitle,enTitle,missingTr,missingEn) {
  const items=t[key+'_'+language]||[];
  return section(tr(trTitle,enTitle),items.length ? list(items)+cardEvidence(t,key) : '<p class="muted">'+tr(missingTr,missingEn)+'</p>');
}

function profileDetails(t) {
  const limits=t.usage_limits?.[language];
  const alternatives=t.alternatives.map(toolById).filter(Boolean);
  const buttons=alternatives.map(a=>{
    const why=t.alternative_basis[a.id]==='category_and_task'?tr('Aynı kategori ve ortak işlev','Shared category and task'):tr('Ortak kullanım amacı','Shared task');
    return `<button data-tool="${esc(a.id)}">${esc(a.name)} <small>· ${why}</small></button>`;
  }).join('');
  return profileFacts(t,'advantages','Avantajlar','Advantages','Kaynakta somut bir kullanım avantajı belirtilmemiş.','The data does not specify a concrete advantage.')
    +profileFacts(t,'disadvantages','Dezavantajlar','Disadvantages','Kaynakta belirli bir dezavantaj kaydedilmemiş.','The data does not document a specific drawback.')
    +section(tr('Kullanım limitleri','Usage limits'),limits?'<p>'+esc(limits).replace(/\n/g,'<br>')+'</p>'+cardEvidence(t,'limits'):'<p class="muted">'+tr('Bu aracın kullanım kotası açık veri kayıtlarında belirtilmemiş.','The open records do not specify a usage allowance for this tool.')+'</p>')
    +section(tr('Alternatif araçlar','Alternative tools'),'<div class="actions">'+(buttons||tr('Aynı işlev için eşleşme bulunamadı.','No matching task found.'))+'</div><small class="muted">'+tr('Katalog, kullanım alanlarına göre eşleştirdi.','Matched by the catalogue using task categories.')+'</small>');
}






document.addEventListener('error',e=>{if(e.target.matches?.('.brand-image'))e.target.remove()},true);





document.addEventListener('load',e=>{if(e.target.matches?.('.brand-image')){if(e.target.dataset.logoKind==='favicon_candidate'&&e.target.naturalWidth<24){e.target.remove();return}e.target.classList.add('loaded')}},true);





let orbitGroup=0,orbitPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;





function orbitHTML(){return `<section class="panel orbit-panel"><div class="section-heading orbit-heading"><div><span class="eyebrow">AI COMPASS · ${tools.length} ${tr('ARAÇ','TOOLS')}</span><h2>${tr('Yapay zekâ evrenini keşfet','Explore the AI universe')}</h2><p class="muted">${tr('Logoları döndür, bir araca tıklayıp incele. Tüm katalog gruplar hâlinde gösterilir.','Rotate the logos and open a tool. The whole catalogue is shown in groups.')}</p></div><div class="orbit-controls"><button data-orbit="prev" aria-label="${tr('Önceki','Previous')}">‹</button><button data-orbit="pause" id="orbitPause">${orbitPaused?tr('Oynat','Play'):tr('Duraklat','Pause')}</button><button data-orbit="next" aria-label="${tr('Sonraki','Next')}">›</button></div></div><div id="orbitStage" class="orbit-stage"></div><div id="orbitCaption" class="orbit-caption"></div><p class="muted orbit-note">${tr('Katalogdaki her araç için yerel bir simge bulunur. Bazı marka ikonları internet bağlantısıyla yüklenir.','Every tool has a local icon. Some brand icons load online.')}</p></section>`}





function drawOrbit(){const stage=$('orbitStage');if(!stage)return;const names=['ChatGPT','Claude','Gemini','Perplexity','GitHub Copilot','Cursor','Midjourney','Canva','Figma','Replit','n8n','Zapier'];const ordered=[...names.map(toolByName).filter(Boolean),...tools.filter(t=>!names.includes(t.name))];const count=12,total=Math.ceil(ordered.length/count);orbitGroup=(orbitGroup+total)%total;const batch=ordered.slice(orbitGroup*count,(orbitGroup+1)*count);stage.innerHTML=`<div class="orbit-center"><span>✦</span><strong>AI</strong><small>COMPASS</small></div><div class="orbit-ring ${orbitPaused?'paused':''}" style="--items:${batch.length}">${batch.map((t,i)=>`<div class="orbit-position" style="--angle:${i*360/batch.length}deg"><button class="orbit-tile" data-tool="${esc(t.id)}" title="${esc(t.name)}">${logoHTML(t,'orbit-logo',true)}<span>${esc(t.name)}</span></button></div>`).join('')}</div>`;$('orbitCaption').textContent=`${orbitGroup*count+1}–${Math.min((orbitGroup+1)*count,ordered.length)} / ${ordered.length} · ${tr('Grup','Group')} ${orbitGroup+1}/${total}`;if($('orbitPause'))$('orbitPause').textContent=orbitPaused?tr('Oynat','Play'):tr('Duraklat','Pause')}





function guideHTML(){return `<details class="panel intro-guide"><summary><strong>${tr('İlk kez mi buradasın?','First time here?')}</strong> · ${tr('Kısa kullanım rehberi','Quick start guide')}</summary><div class="guide-grid"><div><strong>01 · ${tr('Keşfet','Discover')}</strong><p>${tr('Katalogda isim, kategori ve ücretsiz erişim durumuyla filtrele.','Browse and filter by name, category and free access.')}</p></div><div><strong>02 · ${tr('Öneri al','Get recommendations')}</strong><p>${tr('Amacını ve varsa mevcut aracını seç.','Choose your purpose and current tool, if any.')}</p></div><div><strong>03 · ${tr('Karşılaştır','Compare')}</strong><p>${tr('En az iki araç ekle ve özelliklerini yan yana incele.','Add at least two tools and compare their features.')}</p></div></div></details>`}





function card(t){return `<article class="tool-card"><div class="tool-top">${logoHTML(t)}<button data-favorite="${esc(t.id)}" aria-label="${tr('Favori','Favorite')}">${favorites.includes(t.id)?'♥':'♡'}</button></div><h3>${esc(t.name)}</h3><span class="muted">${esc(catName(t.category_id))}</span><div class="tags"><span class="tag ${t.free_plan===true?'free':''}">${freeLabel(t)}</span><span class="tag ${t.detail_level==='basic'?'warn':''}">${t.detail_level==='detailed'?tr('Ayrıntılı','Detailed'):tr('Temel kart','Basic profile')}</span>${t.detail_level==='detailed'&&!t.recommendation_eligible?`<span class="tag warn">${tr('Güncel öneri dışında','Excluded from current recommendations')}</span>`:''}</div><p>${esc(field(t,'description'))}</p>${t.relation_tr?'<p>'+esc(field(t,'relation'))+'</p>':''}<div class="actions"><button data-tool="${esc(t.id)}">${tr('İncele','Details')}</button><button data-compare="${esc(t.id)}">${selected.includes(t.id)?'✓':'+'} ${tr('Karşılaştır','Compare')}</button></div></article>`}





function cards(list){return list.length?`<div class="tool-grid">${list.map(card).join('')}</div>`:`<p class="muted">${tr('Eşleşen araç bulunamadı.','No matching tools.')}</p>`}





function bars(rows,max=100,suffix='%'){return rows.map(r=>`<div class="bar-row" title="${esc(r.label)}: ${esc(r.value)}${suffix}${r.count!=null?` · n=${r.count}`:''}"><span>${esc(r.label)}</span><div class="track"><span style="width:${Math.max(0,Math.min(100,r.value/max*100))}%"></span></div><strong>${esc(r.value)}${suffix}</strong></div>`).join('')}





function donut(rows,ring=true){const sum=rows.reduce((s,r)=>s+r.value,0);if(!sum)return `<p>${unknown()}</p>`;let end=0;const stops=rows.map((r,i)=>{let start=end;end+=r.value/sum*100;return `${palette[i%palette.length]} ${start}% ${end}%`});return `<div class="donut ${ring?'ring':''}" style="background:conic-gradient(${stops.join(',')})" role="img" aria-label="${tr('Dağılım grafiği','Distribution chart')}"></div><div class="legend">${rows.map((r,i)=>`<span title="${esc(r.label)}: ${r.value}"><i class="swatch" style="background:${palette[i%palette.length]}"></i>${esc(r.label)} · ${r.value}</span>`).join('')}</div>`}





function home(){let groups=categories().map(([id])=>({id,label:catName(id),value:tools.filter(t=>t.category_id===id).length})).sort((a,b)=>b.value-a.value);return `<div class="hero"><div class="hero-text"><span class="hero-label">✦ ${tr('YAPAY ZEKÂ REHBERİN','YOUR AI GUIDE')}</span><h1>${tr('İhtiyacına uygun<br>yapay zekâyı keşfet.','Discover AI tools<br>that fit your needs.')}</h1><p>${tr('Yüzlerce aracı keşfet, karşılaştır ve deneyimlerini paylaş.','Discover, compare and review hundreds of AI tools.')}</p><button class="primary white" data-page="recommend">${tr('Bana araç öner','Find tools for me')} →</button></div><div class="hero-art">✦</div></div>${orbitHTML()}${guideHTML()}<div class="summary-grid">${[['▦',tools.length,tr('Toplam araç','Total tools')],['✦',tools.filter(t=>t.detail_level==='detailed').length,tr('Ayrıntılı araç','Detailed tools')],['◈',groups.length,tr('Kategori','Categories')],['▥',Object.keys(stats.general).length,tr('Grafik veri serisi','Chart series')]].map(([i,n,l])=>`<div class="summary-card"><span class="summary-icon">${i}</span><strong>${n}</strong><span class="muted">${l}</span></div>`).join('')}</div><div class="dashboard-grid"><div class="panel"><h2>${tr('Kategori dağılımı','Category distribution')}</h2>${donut(groups)}</div><div class="panel"><h2>${tr('Kategorileri keşfet','Explore categories')}</h2>${groups.map(g=>`<button class="nav" data-cat="${esc(g.id)}">${esc(g.label)} <strong style="float:right">${g.value}</strong></button>`).join('')}</div></div><div class="section-heading"><h2>${tr('Öne çıkan araçlar','Featured tools')}</h2><button data-page="catalog">${tr('Tümünü gör','View all')} →</button></div>${cards(['ChatGPT','Claude','Gemini','Perplexity','Cursor','GitHub Copilot'].map(toolByName).filter(Boolean))}`}





function filteredTools(){const q=filters.query.toLocaleLowerCase(language);return tools.filter(t=>[t.name,t.category_tr,t.category_en,t.description_tr,t.description_en].join(' ').toLocaleLowerCase(language).includes(q)&&(!filters.cat||t.category_id===filters.cat)&&(!filters.detail||t.detail_level===filters.detail)&&(!filters.price||(filters.price==='free'?t.free_plan===true:filters.price==='paid'?t.free_plan===false:filters.price==='special'?!!accessLabels[t.access_status]:t.free_plan==null&&!accessLabels[t.access_status]))).sort((a,b)=>filters.sort==='za'?b.name.localeCompare(a.name,language):filters.sort==='detail'?Number(b.detail_level==='detailed')-Number(a.detail_level==='detailed')||a.name.localeCompare(b.name,language):a.name.localeCompare(b.name,language))}





function renderCatalogResults(){const a=filteredTools();$('results').innerHTML=`<p class="muted">${a.length} ${tr('araç bulundu','tools found')}</p>${cards(a)}`}





function catalog(){return heading('Araç Kataloğu','Tool catalogue','Tüm yapay zekâ araçlarını keşfet.','Explore all AI tools.')+`<div class="filters"><select id="catFilter">${option('',tr('Tüm kategoriler','All categories'),filters.cat)}${categoryOptions(filters.cat)}</select><select id="priceFilter">${[['',tr('Tüm fiyat seçenekleri','All pricing options')],['free',tr('Ücretsiz erişim','Free access')],['paid',tr('Ücretsiz plan yok','No free plan')],['special',tr('Diğer erişim durumları','Other access conditions')],['unknown',tr('Kaynakta bilgi yok','No source information')]].map(([k,l])=>option(k,l,filters.price)).join('')}</select><select id="detailFilter">${[['',tr('Tüm araçlar','All tools')],['detailed',tr('Ayrıntılı araçlar','Detailed tools')],['basic',tr('Destekleyici araçlar','Supporting tools')]].map(([k,l])=>option(k,l,filters.detail)).join('')}</select><select id="sortFilter" aria-label="${tr('Sıralama','Sort')}">${[['az','A–Z'],['za','Z–A'],['detail',tr('Ayrıntılı önce','Detailed first')]].map(([k,l])=>option(k,l,filters.sort)).join('')}</select><button data-reset>${tr('Filtreleri temizle','Clear filters')}</button></div><div id="results"></div>`}





// Editorial functional tags, not measured performance or new survey data.





const extraPurposes={ChatGPT:['coding','image','education','research','writing','data','business'],Claude:['coding','education','research','writing','data','business'],Gemini:['coding','image','education','research','writing','data','business'],Perplexity:['education','writing'], 'Notion AI':['writing','education','business'],'GitHub Copilot':['coding'],'Grammarly':['education'],'Midjourney':['design'],'Replit':['education'],'Lovable':['design'],'Bolt.new':['design'],'v0':['design'],'Make':['business'],'Zapier':['business'],'n8n':['business'],'Voiceflow':['business'],'Botpress':['business']};





function purposeMatch(t,p){return t.category_id===p||(extraPurposes[t.name]||[]).includes(p)}





function recommend(){return heading('Akıllı Araç Önerileri','Smart recommendations','İhtiyacına göre uygun araçları bul.','Find tools for your needs.')+`<div class="panel form"><label for="purpose">${tr('Hangi amaçla kullanacaksın?','What will you use it for?')}</label><select id="purpose">${categoryOptions(rec.purpose)}</select><label for="current">${tr('Şu anda kullandığın araç','Current tool')}</label><select id="current">${option('',tr('Araç seçilmedi','No current tool'),rec.current)}${tools.map(t=>option(t.id,t.name,rec.current)).join('')}</select><button class="primary" id="recommendBtn">✦ ${tr('Önerileri Göster','Show recommendations')}</button><p class="muted">${tr('Ana kategori ve editoryal kullanım alanları temel alınır. Performans sıralaması değildir.','Uses primary categories and editorial purpose tags, not a performance ranking.')}</p></div><div id="recResults"></div>`}





function recommendCards(arr,current,alts){return `<div class="tool-grid">${arr.map(t=>card(t).replace('</article>',`<div class="notice rec-reason"><strong>${tr('Neden önerildi?','Why suggested?')}</strong><p>${esc(t.category_id===rec.purpose?tr('Seçtiğin amaç ile aracın ana kategorisi eşleşiyor: ','Your purpose matches the primary category: ')+catName(t.category_id):tr('Editoryal kullanım alanı seçtiğin amaca uygun.','Editorial purpose tag matches your choice.'))}${current&&alts.has(t.id)?' '+tr('Mevcut aracının alternatifleri arasında.','Listed as an alternative to your current tool.'):''}</p></div></article>`)).join('')}</div>`}





function recommendResults(){const el=$('recResults');if(!el||!rec.submitted)return;const current=toolById(rec.current);const alternatives=new Set(current?.alternatives||[]);const sorted=(a,b)=>Number(alternatives.has(b.id))-Number(alternatives.has(a.id))||Number(b.category_id===rec.purpose)-Number(a.category_id===rec.purpose)||a.name.localeCompare(b.name);const matches=tools.filter(t=>!t.lifecycle_source&&t.id!==rec.current&&purposeMatch(t,rec.purpose));const confirmed=matches.filter(t=>t.recommendation_eligible===true).sort(sorted);const candidates=matches.filter(t=>t.detail_level==='basic'&&t.website&&t.access_status!=='inactive').sort(sorted);const other=matches.filter(t=>t.detail_level==='basic'&&!t.website).sort(sorted);el.innerHTML=`<div class="section-heading"><h2>${tr('Ayrıntılı öneri adayları','Detailed recommendation candidates')} (${confirmed.length})</h2></div>${confirmed.length?recommendCards(confirmed,current,alternatives):`<div class="notice">${tr('Bu ölçütlerle ayrıntılı bir öneri yok. Aşağıda daha az ayrıntı içeren kayıtlar gösteriliyor.','No detailed recommendation meets these criteria. The catalogue entries below have fewer details.')}</div>`}${candidates.length?`<div class="section-heading"><h2>${tr('Destekleyici katalog adayları','Supporting catalogue candidates')} (${candidates.length})</h2></div><p class="muted">${tr('Ürün ve fiyat bilgileri bağımsız olarak doğrulanmadı; kullanmadan önce kontrol et.','Product and price data are not independently verified; check before use.')}</p>${recommendCards(candidates,current,alternatives)}`:''}${other.length?`<details class="panel"><summary>${tr('Web sitesi eksik katalog kayıtları','Catalogue records without website')} (${other.length})</summary>${cards(other)}</details>`:''}${!matches.length?`<p>${tr('Bu kullanım amacına uygun katalog kaydı bulunamadı.','No catalogue records match this purpose.')}</p>`:''}`}





function comparisonSources(t,access){return access?(t.access_evidence||'').split('; ').join('\n'):t.price_source||'';}
function comparisonRows(toolsToCompare){
  const yn=value=>value===true?tr('Evet','Yes'):value===false?tr('Hayır','No'):'';
  const rows=[
    [tr('Kategori','Category'),t=>catName(t.category_id)],
    [tr('Durum duyurusu','Status notice'),t=>t.lifecycle_source||'',true],
    [tr('Açıklama','Description'),t=>[field(t,'description'),t['relation_'+language],t['comparison_note_'+language]].filter(Boolean).join(' ')],
    [tr('Katalog özellikleri','Catalogue features'),t=>(t['catalog_features_'+language]||[]).join(' • ')],
    [tr('Platform','Platform'),t=>t.platform],
    [tr('Kartın veri kaynakları','Card datasets'),t=>t.source_links.join('\n'),true],
    [tr('API erişimi','API access'),t=>t.api_conflict?(t.api_records||[]).map(([name,v])=>name+' · '+yn(v)).join('\n'):t.api_scope?yn(t.api_available)+' · '+tr(...t.api_scope):yn(t.api_available)],
    [tr('API kapsam kontrolü','API scope reference'),t=>t.api_review?.scope_checked_against||'',true],
    [tr('Açık kaynak','Open source'),t=>yn(t.open_source)],
    [tr('Ücretsiz erişim','Free access'),t=>t.free_records?t.free_records.map(([s,v])=>s+' · '+yn(v)).join('\n'):freeLabel(t)],
    [tr('Erişim kaynağı','Access source'),t=>comparisonSources(t,true),true],
    [tr('Fiyat','Pricing'),t=>(t['price_display_'+language]||'').split(' | ').map(v=>language==='tr'?v.replace(/\bmonth\b/g,'ay'):v).join('\n')],
    [tr('Fiyat kaynağı','Pricing source'),t=>comparisonSources(t,false),true],
    [tr('Limitler','Usage limits'),t=>t.usage_limits?.[language]],
    [tr('Avantajlar','Advantages'),t=>(t['advantages_'+language]||[]).join(' • ')],
    [tr('Dezavantajlar','Disadvantages'),t=>(t['disadvantages_'+language]||[]).join(' • ')],
    [tr('Alternatif araçlar','Alternative tools'),t=>t.alternatives.map(id=>toolById(id)?.name).filter(Boolean).join(' • ')]
  ];
  return rows.map(([label,get,isSource])=>[label,toolsToCompare.map(t=>get(t)||''),isSource]).filter(([,values])=>values.some(Boolean));
}
function compare(){let list=selected.map(toolById).filter(Boolean);if(list.length<2)return heading('Araç Karşılaştırma','Compare tools','Katalogdan en az iki araç seç.','Select at least two tools from the catalogue.')+`<div class="panel"><p>${tr('En az iki araç seçmelisin.','Select at least two tools.')}</p><button data-page="catalog">${tr('Kataloğa git','Go to catalogue')}</button></div>`;const rows=comparisonRows(list);return heading('Araç Karşılaştırma','Compare tools','Özellikleri yan yana incele.','Review features side by side.')+`<div class="actions compare-actions"><button data-page="catalog">+ ${tr('Araç ekle','Add tools')}</button><button id="exportCompare">${tr('CSV indir','Download CSV')}</button><button id="clearCompare">${tr('Tümünü kaldır','Clear selection')}</button></div><div class="table-wrap compare-table"><table><thead><tr><th>${tr('Özellik','Feature')}</th>${list.map(t=>`<th>${esc(t.name)} <button data-compare="${esc(t.id)}">×</button></th>`).join('')}</tr></thead><tbody>${rows.map(([label,values,isSource])=>`<tr><th>${esc(label)}</th>${values.map((v,i)=>`<td>${isSource&&v?v.split('\n').map(ref=>url(ref)?link(ref,list[i].sources[list[i].source_links.indexOf(ref)]||new URL(ref).hostname):esc(ref)).join('<br>'):(v?esc(v).replace(/\n/g,'<br>'):'<span title="'+esc(tr('Katalogda bilgi yok','No catalogue data'))+'">—</span>')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}





function statisticsPage(){if(!graph.key)graph.key=Object.keys(stats.general)[0];return heading('Veri Analizi ve İstatistikler','Data and statistics','Kaynak araştırmaları ayrı ayrı incele.','Explore the source studies separately.')+`<div class="panel"><div class="filters"><select id="graphKey">${Object.entries(stats.general).map(([k,v])=>option(k,field(v,'title'),graph.key)).join('')}</select><select id="graphType">${[['bar',tr('Çubuk grafik','Bar chart')],['doughnut',tr('Halka grafik','Doughnut chart')],['pie',tr('Pasta grafik','Pie chart')]].map(([k,l])=>option(k,l,graph.type)).join('')}</select><button id="exportGraph">${tr('CSV indir','Download CSV')}</button></div><div id="graphResults"></div></div>`}





function graphLabel(r){return r[`label_${language}`]||r.label}





function drawStats(){const d=stats.general[graph.key];if(!d)return;if(d.multiple_choice&&graph.type!=='bar'){graph.type='bar';$('graphType').value='bar';notify(tr('Çoklu seçimde çubuk grafik kullanılır.','Multiple-choice data uses a bar chart.'))}let rows=d.results.map(r=>({label:graphLabel(r),value:r.percentage,count:r.count}));$('graphResults').innerHTML=`<h2>${esc(field(d,'title'))}</h2><p class="muted">${tr('Kaynak','Source')}: ${esc(stats.sources[d.source]?.name||d.source)} · n=${d.total_responses} · ${d.multiple_choice?tr('Çoklu seçim','Multiple choice'):tr('Tek seçim / kayıt','Single choice / record')}</p>${graph.type==='bar'?bars(rows):donut(rows,graph.type==='doughnut')}<details class="subsection"><summary>${tr('Sayısal sonuçları göster','Show numeric results')}</summary><div class="table-wrap"><table><tr><th>${tr('Etiket','Label')}</th><th>n</th><th>%</th></tr>${rows.map(r=>`<tr><td>${esc(r.label)}</td><td>${r.count}</td><td>${r.value}</td></tr>`).join('')}</table></div></details>${d.question?`<p class="muted">${esc(d.question)}</p>`:''}<p class="muted">${tr('Çevirisi olmayan özgün araştırma etiketleri kaynak dilinde gösterilir.','Original study labels without translations are kept in their source language.')}</p>`}





function sources(){return heading('Veri Kaynakları ve Yöntem','Data sources and methodology','Katalog kaynakları ve araştırma yöntemi.','Catalogue sources and methodology.')+`<div class="panel"><h2>${tr('Yöntem ve sınırlamalar','Method and limitations')}</h2><p>${esc(field(stats.methodology,'denominator'))}</p><p>${esc(field(stats.methodology,'limitations'))}</p><p>${tr('Topluluk değerlendirmeleri kaynak anketlerden ayrı saklanır; gönüllü kullanıcı puanlarıdır.','Community reviews are stored separately from source surveys and represent voluntary user ratings.')}</p><p>${tr('Marmara Üniversitesi · Yazılım Mühendisliği Temelleri · Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi','Marmara University · Software Engineering Fundamentals · AI Tool Recommendation and Comparison System')}</p>${link('https://github.com/KeremKilicgedik/Proje-Marmara','GitHub')}</div>${Object.values(stats.sources||{}).map(s=>`<div class="panel subsection"><h2>${esc(s.name)}</h2><p>${esc(s.license)}</p>${link(s.url,tr('Kaynağı incele','View source'))}</div>`).join('')}`}





function link(v,label){const u=url(v);return u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label||u)} ↗</a>`:''}





function community(){return heading('Bizim Değerlendirmemiz','Our Reviews','Sitemizi kullananların gönüllü yıldızları ve yorumları.','Voluntary ratings and reviews from our visitors.')+`<div class="notice">${preview?tr('Önizleme: puanlar yalnızca bu tarayıcıda saklanır, başka kişilerle paylaşılmaz.','Preview: ratings are stored only in this browser and are not shared.'):''} ${tr('Bu bölüm anket sonuçları değildir. Puanlar gerçek site kayıtlarından hesaplanır; temsilî oy eklenmez. En az 3 puan alan araçlar sıralamaya girer, daha azı ön sonuçtur.','These are not survey results. Scores come from actual site records; no sample votes are added. Tools with at least 3 ratings are ranked; smaller samples are preliminary.')}</div><div id="communitySummary" class="summary-grid"></div><div class="panel"><div class="filters"><select id="rankCat">${option('overall',tr('Genel değerlendirme','Overall rating'),ranks.cat)}${categoryOptions(ranks.cat)}${Object.keys(criteria).map(k=>option(k,catName(k),ranks.cat)).join('')}</select><select id="rankMin">${option('1',tr('Tüm sonuçlar','All results'),ranks.min)}${option('3',tr('En az 3 puan','At least 3 ratings'),ranks.min)}${option('5',tr('En az 5 puan','At least 5 ratings'),ranks.min)}</select><button id="refreshRanks">${tr('Yenile','Refresh')}</button></div><div id="rankResults">${tr('Yükleniyor...','Loading...')}</div></div>`}





const preview=Boolean(window.AI_COMPASS_PREVIEW);





function previewApi(path,opts){if(path==='data.json')return window.AI_COMPASS_DATA;if(path==='statistics.json')return window.AI_COMPASS_STATS;let records=stored('compass_preview_reviews',[]);const body=opts?.body?JSON.parse(opts.body):null;if(body){records=records.filter(r=>r.tool_id!==body.tool_id||r.reviewer!==body.reviewer);if(path==='/api/reviews')records.push({...body,created_at:new Date().toISOString()});storage.setItem('compass_preview_reviews',JSON.stringify(records));return {success:true}}const aggregate=(arr,key)=>{let m=new Map();for(const r of arr){const k=key(r);let a=m.get(k)||{...r,count:0,sum:0};a.count++;a.sum+=r.rating;m.set(k,a)}return [...m.values()].map(r=>({...r,average:r.sum/r.count}))};const cats=arr=>arr.flatMap(r=>Object.entries(r.categories||{}).map(([category,rating])=>({tool_id:r.tool_id,category,rating})));if(path==='/api/ratings')return {overall:aggregate(records.map(({tool_id,rating})=>({tool_id,rating})),r=>r.tool_id),categories:aggregate(cats(records),r=>r.tool_id+'|'+r.category)};const id=new URL(path,'http://localhost').searchParams.get('tool_id');const a=records.filter(r=>r.tool_id===id);return {count:a.length,average:a.length?a.reduce((sum,r)=>sum+r.rating,0)/a.length:null,categories:aggregate(cats(a),r=>r.category),reviews:a.map(({reviewer,...r})=>r)} }





async function api(path,opts){if(preview)return previewApi(path,opts);const response=await fetch(path,{cache:'no-store',...opts});if(!response.ok)throw Error(`HTTP ${response.status}`);return response.json()}





async function refreshRanks(){const out=$('rankResults');if(!out)return;try{const data=await api('/api/ratings');if($('rankResults')!==out)return;let overall=data.overall.filter(r=>toolById(r.tool_id));let cats=data.categories.filter(r=>toolById(r.tool_id));$('communitySummary').innerHTML=[[tr('Genel değerlendirme','Overall ratings'),overall.reduce((s,r)=>s+r.count,0)],[tr('Puanlanan araç','Rated tools'),overall.length],[tr('Alan bazlı puan','Purpose ratings'),cats.filter(r=>!criteria[r.category]).reduce((s,r)=>s+r.count,0)],[tr('Puanlanan kullanım alanı','Rated purposes'),new Set(cats.filter(r=>!criteria[r.category]).map(r=>r.category)).size]].map(([l,n])=>`<div class="summary-card"><strong>${n}</strong><span class="muted">${l}</span></div>`).join('');let rows=(ranks.cat==='overall'?overall:cats.filter(r=>r.category===ranks.cat)).filter(r=>r.count>=Number(ranks.min)).sort((a,b)=>b.average-a.average||b.count-a.count||toolById(a.tool_id).name.localeCompare(toolById(b.tool_id).name));const row=(r,i)=>`<div class="rank-row"><span class="rank-num">${i==null?'—':i+1}</span><button data-tool="${esc(r.tool_id)}">${esc(toolById(r.tool_id).name)}</button><strong class="stars">★ ${Number(r.average).toFixed(2)}</strong><small>${r.count} ${tr('puan','ratings')}</small></div>`;let ranked=rows.filter(r=>r.count>=3),pending=rows.filter(r=>r.count<3);out.innerHTML=rows.length?`<h2>${tr('Sıralama','Ranking')}</h2>${ranked.length?ranked.map(row).join(''):`<p class="muted">${tr('Henüz yeterli puan yok.','Not enough ratings yet.')}</p>`}${pending.length?`<h2 class="subsection">${tr('Ön sonuçlar (3 puandan az)','Preliminary results (fewer than 3 ratings)')}</h2>${pending.map(r=>row(r,null)).join('')}`:''}`:`<p>${tr('Henüz bu alanda değerlendirme yok. Katalogdan bir araç seçerek ilk puanı ver.','No ratings for this selection yet. Open a tool to give the first rating.')}</p><button data-page="catalog">${tr('Kataloğa git','Go to catalogue')}</button>`}catch{if($('rankResults')===out)out.innerHTML=serverError()}}





function serverError(){return `<div class="notice">${tr('Yorum sunucusuna bağlanılamadı. Live Server yerine terminalde python server.py çalıştır ve http://localhost:8000 adresini aç.','Review server unavailable. Run python server.py in the terminal and open http://localhost:8000 instead of Live Server.')}</div>`}





function render(){const c=$('content');if(page==='home'){c.innerHTML=home();drawOrbit()}else if(page==='catalog'){c.innerHTML=catalog();renderCatalogResults()}else if(page==='recommend'){c.innerHTML=recommend();recommendResults()}else if(page==='compare')c.innerHTML=compare();else if(page==='stats'){c.innerHTML=statisticsPage();drawStats()}else if(page==='community'){c.innerHTML=community();refreshRanks()}else if(page==='favorites')c.innerHTML=heading('Favorilerim','Favorites','Kaydettiğin araçlar.','Your saved tools.')+cards(tools.filter(t=>favorites.includes(t.id)));else c.innerHTML=sources();if(preview)c.insertAdjacentHTML('afterbegin',`<div class="preview-banner">${tr('ÖNİZLEME · Python gerekmez · Değerlendirmeler yalnızca bu tarayıcıda saklanır.','PREVIEW · No Python required · Reviews are stored in this browser only.')}</div>`)}





function section(title,body){return `<section class="detail-section"><h2>${title}</h2>${body}</section>`}





function list(a){return a?.length?`<ul>${a.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:`<p class="muted">${unknown()}</p>`}





function priceTable(t){const verified=t.verified_plans||[];const plans=verified.length?verified:t.dataset_plans||[];return `<p>${esc(field(t,'price_display'))}</p>${plans.length?`<p class="muted">${verified.length?tr('Resmî kaynaklarda bulunan planlar; bölgesel fiyatlar değişebilir.','Plans found in official sources; regional prices may vary.'):tr('Veri setinde kayıtlı fiyatlar; plan tarihleri kaynak satırlarında bulunur.','Prices from the dataset snapshot; dates are recorded in the source rows.')}</p><div class="table-wrap"><table><tr><th>${tr('Plan','Plan')}</th><th>${tr('Aylık','Monthly')}</th><th>${tr('Yıllık planda aylık','Monthly on annual plan')}</th><th>${tr('Birim','Unit')}</th></tr>${plans.map(p=>`<tr><td>${esc(p.plan)}</td><td>${p.monthly==null?unknown():esc(`${p.monthly} ${p.currency||''}`)}</td><td>${p.annual_per_month==null?unknown():esc(`${p.annual_per_month} ${p.currency||''}`)}</td><td>${esc(p.unit||unknown())}</td></tr>`).join('')}</table></div>`:''}`}





function surveySection(t){let ss=stats.tool_statistics?.[t.id]?.surveys||[];return ss.length?ss.map(s=>`<h3>${esc(s.source)}</h3><p>${esc(field(s,'metric_title'))}</p><p class="muted">n=${s.total_responses} · ${esc(s.survey_label)} · ${s.scope==='group'?tr('Grup verisi','Grouped data'):tr('Bireysel etiket','Individual label')}</p>${s.results?.length?bars(s.results.map(r=>({label:graphLabel(r),value:r.percentage,count:r.count}))):`<h2>%${esc(s.percentage)} (${esc(s.count)} ${tr('kişi','people')})</h2>`}<p class="muted">${esc(s[`interpretation_${language}`]||'')}</p>`).join(''):`<p>${tr('Eşleşen araç bazlı anket bulunmuyor.','No matching tool-level survey.')}</p>`}





function picker(key,label){return `<div class="rating-row"><span>${esc(label)}</span><div class="star-picker" data-rating-key="${esc(key)}" role="group" aria-label="${esc(label)}">${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="${n}/5" aria-pressed="false">☆</button>`).join('')}${key==='overall'?'':`<button type="button" class="clear" data-star="0" aria-label="${tr('Puanı temizle','Clear rating')}">×</button>`}</div></div>`}





function reviewSection(t){return `<div id="reviewSummary" class="rating-summary">${tr('Yükleniyor...','Loading...')}</div><div id="categoryAverages"></div><form class="review-form" id="reviewForm"><h3>${tr('Deneyimini paylaş','Share your experience')}</h3><label for="nickname">${tr('Takma ad (isteğe bağlı)','Nickname (optional)')}</label><input id="nickname" maxlength="30" placeholder="${tr('Anonim','Anonymous')}"><label>${tr('Genel puan (zorunlu)','Overall rating (required)')}</label>${picker('overall',tr('Genel deneyim','Overall experience'))}<details open><summary><strong>${tr('Kullanım alanına göre puanla (isteğe bağlı)','Rate by use case (optional)')}</strong></summary><p class="muted">${tr('Sadece denediğin alanları puanla. Boş bırakılan alanlar ortalamaya dahil edilmez.','Rate only areas you have tried. Unrated areas are excluded from averages.')}</p>${categories().map(([k])=>picker(k,catName(k))).join('')}</details><details><summary><strong>${tr('Dört değerlendirme ölçütü (isteğe bağlı)','Four review criteria (optional)')}</strong></summary>${Object.keys(criteria).map(k=>picker(k,catName(k))).join('')}</details><label for="comment">${tr('Yorum (isteğe bağlı)','Comment (optional)')}</label><textarea id="comment" maxlength="500" placeholder="${tr('Bu araç hakkındaki deneyimin...','Your experience with this tool...')}"></textarea><small id="chars">0/500</small><p class="muted">${preview?tr('Önizleme modu: yorum ve puan yalnızca bu tarayıcıda saklanır. Kişisel bilgi paylaşma.','Preview mode: comments and ratings are saved in this browser only. Do not share personal information.'):tr('Takma ad ve yorum yerel sunucuyu kullananlara görünür. Kişisel bilgi paylaşma. Hesap açılmaz. Tekrar kaydetmek önceki puan ve alanları değiştirir.','Nickname and comment are visible to users of this local server. Do not share personal information. No account is created. Submitting again replaces your previous review.')}</p><button type="submit" class="primary" id="submitReview" disabled>${tr('Değerlendirmeyi paylaş','Submit review')}</button><button type="button" id="deleteReview" disabled>${tr('Bu tarayıcıdan yaptığım değerlendirmeyi sil','Delete my review from this browser')}</button><div id="reviewMessage" role="status"></div></form><div id="reviewList"></div>`}





function openTool(id){const t=toolById(id);if(!t)return;modalId=id;modalVersion++;reviewDraft={overall:0,categories:{}};const alts=(t.alternatives||[]).map(toolById).filter(Boolean);$('details').innerHTML=`${logoHTML(t)}<h1>${esc(t.name)}</h1><span class="tag">${esc(catName(t.category_id))}</span><p>${esc(field(t,'description'))}</p>${t.lifecycle_source?link(t.lifecycle_source,tr('Sağlayıcının durum duyurusu','Provider status notice')):cardEvidence(t,'description')}${t.relation_tr?'<p>'+esc(field(t,'relation'))+'</p>':''}${link(t.website,(t.website_kind==='vendor'?tr('Sağlayıcının sitesine git','Visit provider website'):tr('Ürün bağlantısını aç','Open product link')))}${t.detail_level==='basic'?`<p class="notice">${tr('Bu araç için açık veri kaynaklarında daha az ayrıntı bulunuyor.','The open datasets provide fewer details about this tool.')}</p>`:''}${!t.recommendation_eligible&&t.detail_level==='detailed'?`<p class="notice">${tr('Bu ürün güncel öneri listesi dışında. Geçmiş veriler korunuyor.','This product is excluded from current recommendations. Historical data is retained.')}</p>`:''}${t.catalog_features_en?.length?section(tr('Katalogda listelenen özellikler','Features listed in the catalogue'),list(t['catalog_features_'+language])+cardEvidence(t,'features')):''}${section(tr('Fiyatlandırma','Pricing'),priceTable(t)+(t.price_source?link(t.price_source,tr('Plan veri seti','Plan dataset')):''))}
${section(tr('Erişim','Access'),esc(freeLabel(t))+(t.platform?'<p>'+esc(tr('Platform: ','Platform: ')+t.platform)+'</p>':''))}
${t.plan_notes.length?section(tr('Planlara göre kapsam','What each plan includes'),t.plan_notes.map(p=>`<div><strong>${esc(p.name)}</strong>${p.models.length?'<p>'+esc(p.models.join(' · '))+'</p>':''}${p.limit?'<p>'+esc(p['limit_'+language]||p.limit)+'</p>':''}${p.constraint?'<p>'+esc(p.constraint)+'</p>':''}<small>${esc(p.source+' · '+p.date)}</small></div>`).join('')):''}
${profileDetails(t)}${section(tr('Kaynak anket istatistikleri','Source survey statistics'),surveySection(t))}${section(tr('Topluluk değerlendirmeleri','Community reviews'),reviewSection(t))}${section(tr('Kartın kaynakları','Card sources'),t.sources.map((name,i)=>link(t.source_links[i],name)).join(' · ')+(t.last_verified?'<p>'+esc(tr('En son tarihli kaynak kaydı: ','Latest dated source record: ')+t.last_verified)+'</p>':''))}`;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;loadReviews(id,modalVersion)}





function updatePicker(key,value){const group=[...document.querySelectorAll('.star-picker')].find(e=>e.dataset.ratingKey===key);if(!group)return;group.querySelectorAll('[data-star]').forEach(b=>{const n=Number(b.dataset.star);if(!n)return;b.textContent=n<=value?'★':'☆';b.classList.toggle('on',n<=value);b.setAttribute('aria-pressed',String(n===value))});if(key==='overall')reviewDraft.overall=value;else if(value)reviewDraft.categories[key]=value;else delete reviewDraft.categories[key]}





function downloadCSV(name,rows){const escCell=v=>{let s=String(v??'');if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};const blob=new Blob(['\ufeff'+rows.map(r=>r.map(escCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}





function exportGraph(){const d=stats.general[graph.key];if(!d)return;downloadCSV('AI-Compass-'+graph.key+'.csv',[[tr('Etiket','Label'),tr('Sayı','Count'),tr('Yüzde','Percentage'),tr('Geçerli kayıt','Valid responses'),tr('Kaynak','Source')],...d.results.map(r=>[graphLabel(r),r.count,r.percentage,d.total_responses,stats.sources[d.source]?.name||d.source])])}





function exportCompare(){
  const list=selected.map(toolById).filter(Boolean);
  const rows=comparisonRows(list);
  downloadCSV('AI-Compass-comparison.csv',[[tr('Araç','Tool'),...rows.map(row=>row[0])],...list.map((t,i)=>[t.name,...rows.map(row=>row[1][i])])]);
}
function reviewerId(){let id=storage.getItem('reviewerId');if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id||'')){id=crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),(v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('');storage.setItem('reviewerId',id)}return id}





async function loadReviews(id,version){try{const d=await api(`/api/reviews?tool_id=${encodeURIComponent(id)}`);if(modalId!==id||modalVersion!==version)return;$('reviewSummary').innerHTML=`<div class="score">${ratingText(d.average,d.count)}</div><div class="stars">${stars(d.average)}</div><p class="muted">${d.count} ${tr('değerlendirme','reviews')}</p>`;$('categoryAverages').innerHTML=d.categories.length?`<h3>${tr('Alan bazlı ortalamalar','Purpose averages')}</h3>${d.categories.map(r=>`<div class="rating-row"><span>${esc(catName(r.category))}</span><strong class="stars">★ ${Number(r.average).toFixed(2)} <small>n=${r.count}</small></strong></div>`).join('')}`:'';$('reviewList').innerHTML=d.reviews.length?d.reviews.map(r=>`<article class="review-item"><div class="tool-top"><strong>${esc(r.nickname||tr('Anonim','Anonymous'))}</strong><small>${esc(r.created_at.slice(0,10))}</small></div><div class="stars">${stars(r.rating)} · ${r.rating}/5</div><p class="review-comment">${esc(r.comment)}</p><div class="tags">${Object.entries(r.categories||{}).map(([k,v])=>`<span class="tag">${esc(catName(k))}: ★ ${v}/5</span>`).join('')}</div></article>`).join(''):`<p class="muted">${tr('Henüz değerlendirme yok.','No reviews yet.')}</p>`;$('submitReview').disabled=false;$('deleteReview').disabled=false}catch{if(modalId===id&&modalVersion===version){$('reviewSummary').innerHTML=serverError();$('reviewMessage').textContent=tr('Yorum kaydetmek için Python sunucusunu aç.','Start the Python server to submit reviews.')}}}





async function saveReview(form){const id=modalId,version=modalVersion;if(!reviewDraft.overall){$('reviewMessage').textContent=tr('Önce genel yıldız puanını seç.','Select an overall rating first.');return}const button=$('submitReview');button.disabled=true;try{await api('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tool_id:id,reviewer:reviewerId(),nickname:$('nickname').value.trim(),comment:$('comment').value.trim(),rating:reviewDraft.overall,categories:reviewDraft.categories})});if(modalId!==id||modalVersion!==version)return;form.reset();document.querySelectorAll('.star-picker').forEach(e=>updatePicker(e.dataset.ratingKey,0));$('chars').textContent='0/500';$('reviewMessage').textContent=tr('Değerlendirmen kaydedildi.','Your review has been saved.');await loadReviews(id,version);if(page==='community')refreshRanks()}catch{if(modalVersion===version)$('reviewMessage').textContent=tr('Kayıt başarısız. Sunucuyu kontrol et.','Could not save. Check the server.')}finally{if(modalVersion===version)button.disabled=false}}





async function deleteReview(){if(!confirm(tr('Bu tarayıcıdan yaptığın değerlendirme silinsin mi?','Delete your review from this browser?')))return;const id=modalId,version=modalVersion;try{await api('/api/reviews/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tool_id:id,reviewer:reviewerId()})});if(modalVersion!==version)return;$('reviewMessage').textContent=tr('Değerlendirmen silindi.','Your review was deleted.');await loadReviews(id,version);if(page==='community')refreshRanks()}catch{if(modalVersion===version)$('reviewMessage').textContent=tr('Silinemedi.','Could not delete.')}}





document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.orbit){if(d.orbit==='pause'){orbitPaused=!orbitPaused;document.querySelector('.orbit-ring')?.classList.toggle('paused',orbitPaused);$('orbitPause').textContent=orbitPaused?tr('Oynat','Play'):tr('Duraklat','Pause')}else{orbitGroup+=d.orbit==='next'?1:-1;drawOrbit()}}else if(b.id==='exportGraph')exportGraph();else if(b.id==='exportCompare')exportCompare();else if(b.id==='clearCompare'){selected=[];updateShell();render()}else if(d.page)go(d.page);else if(d.tool)openTool(d.tool);else if(d.cat){filters.cat=d.cat;filters.query='';$('search').value='';go('catalog')}else if(d.favorite){favorites=favorites.includes(d.favorite)?favorites.filter(v=>v!==d.favorite):[...favorites,d.favorite];storage.setItem('favorites',JSON.stringify(favorites));render()}else if(d.compare){if(selected.includes(d.compare))selected=selected.filter(x=>x!==d.compare);else selected.push(d.compare);updateShell();render();notify(`${selected.length} ${tr('araç seçildi','tools selected')}`)}else if('reset'in d){filters={query:'',cat:'',price:'',detail:'',sort:'az'};$('search').value='';render()}else if('star'in d)updatePicker(b.closest('.star-picker').dataset.ratingKey,Number(d.star));else if(b.id==='recommendBtn'){rec.submitted=true;recommendResults()}else if(b.id==='refreshRanks')refreshRanks();else if(b.id==='deleteReview')deleteReview();else if(b.id==='close')$('modal').close();else if(b.id==='lang'){language=language==='tr'?'en':'tr';storage.setItem('language',language);updateShell();render();if($('modal').open&&modalId)openTool(modalId)}else if(b.id==='theme'){document.body.classList.toggle('dark');storage.setItem('theme',document.body.classList.contains('dark')?'dark':'light');updateShell()}});





document.addEventListener('change',e=>{let id=e.target.id,v=e.target.value;if(id==='catFilter'||id==='priceFilter'||id==='detailFilter'||id==='sortFilter'){filters[({catFilter:'cat',priceFilter:'price',detailFilter:'detail',sortFilter:'sort'})[id]]=v;renderCatalogResults()}else if(['purpose','current'].includes(id)){rec[id]=v;if(rec.submitted)recommendResults()}else if(id==='graphKey'||id==='graphType'){graph[id==='graphKey'?'key':'type']=v;drawStats()}else if(id==='rankCat'||id==='rankMin'){ranks[id==='rankCat'?'cat':'min']=v;refreshRanks()}});





document.addEventListener('input',e=>{if(e.target.id==='search'){filters.query=e.target.value;if(page!=='catalog')go('catalog');else renderCatalogResults()}else if(e.target.id==='comment')$('chars').textContent=`${e.target.value.length}/500`});





document.addEventListener('submit',e=>{if(e.target.id==='reviewForm'){e.preventDefault();saveReview(e.target)}});





$('modal').addEventListener('close',()=>{modalId=null;modalVersion++;if(page==='community')refreshRanks()});





async function init(){document.body.classList.toggle('dark',storage.getItem('theme')==='dark');updateShell();try{[tools,stats]=await Promise.all([api('data.json'),api('statistics.json')]);if(!Array.isArray(tools)||!stats.general)throw Error('Invalid JSON schema');tools.sort((a,b)=>a.name.localeCompare(b.name));render()}catch(e){$('content').innerHTML=`<div class="panel"><h1>${tr('Veriler yüklenemedi','Could not load data')}</h1><p>${esc(e.message)}</p><p>${tr('data.json ve statistics.json dosyalarını kontrol et.','Check data.json and statistics.json.')}</p></div>`}}





init();





