'use strict';

const $ = id => document.getElementById(id);

const storage=(()=>{const memory=new Map();let disk;try{disk=window.localStorage;disk.getItem('ai_compass_probe')}catch{}return {getItem(k){try{if(disk){const dv=disk.getItem(k);if(dv!==null)return dv}}catch{disk=null}return memory.get(k)??null},setItem(k,v){const s=String(v);memory.set(k,s);try{disk?.setItem(k,s)}catch{disk=null}}}})();

const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const url = v => {try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};

function stored(key, fallback){try{return JSON.parse(storage.getItem(key))??fallback}catch{return fallback}}

let language=storage.getItem('language')==='en'?'en':'tr';

const tr=(a,b)=>language==='tr'?a:b;

let tools=[],stats={},page='home',homeVisited=false,bfcacheHomeRestart=false, favorites=stored('favorites',[]), selected=[], modalId=null, modalVersion=0, reviewDraft=null;

// Recover gracefully from obsolete or malformed local favorite records.
favorites=Array.isArray(favorites)?[...new Set(favorites.filter(id=>typeof id==='string'))]:[];

let filters={query:'',cat:'',price:'',detail:'',sort:'az'}, graph={key:'',type:'bar'}, ranks={cat:'overall',min:'',tool:'',commentTool:'',commentCat:'overall',commentStar:''};

const palette=['#9478ee','#a78bfa','#40ad99','#f3a85b','#5b91ed','#ec79ac','#a3c95c','#e5bd4d','#68758d','#a17ed8','#ed887a','#65bdce','#8995ef'];

const phrases={explore:['KEŞFET','EXPLORE'],course:['Yazılım Mühendisliği Temelleri','Software Engineering Fundamentals'],project:['2026 · Öğrenci projesi','2026 · Student project'],search:['Bir araç, bir amaç, bir fikir ara...','Search a tool, a task, an idea...'],edition:['KEŞİF BURADA BAŞLAR','DISCOVERY STARTS HERE'],searchNote:['Bir sonraki fikrine yer aç.','Make room for your next idea.']};

const navs=[['home','⌂','Ana Sayfa','Home'],['catalog','▦','Araç Kataloğu','Tool catalogue'],['compare','⇄','Karşılaştırma','Compare'],['favorites','♡','Favorilerim','Favorites'],['community','★','Değerlendirmeler','Community reviews'],['stats','▥','İstatistikler','Statistics'],['sources','ⓘ','Veri Kaynakları','Data sources']];

const unknown=()=>'';
const clean=value=>typeof value==='string'&&!/^(unspecified|unknown|not available|belirtilmemiş|bilgi bulunmuyor|kaynakta belirtilmemiş|n\/a)$/i.test(value.trim())?value.trim():'';
const folded=value=>String(value||'').toLocaleLowerCase(language).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');

const field=(o,k)=>clean(o?.[`${k}_${language}`])||clean(o?.[`${k}_en`])||clean(o?.[`${k}_tr`]);

const toolById=id=>tools.find(t=>t.id===id);

const toolByName=name=>tools.find(t=>t.name===name);

const categories=()=>[...new Map(tools.map(t=>[t.category_id,[t.category_tr,t.category_en]])).entries()].sort((a,b)=>a[1][language==='tr'?0:1].localeCompare(b[1][language==='tr'?0:1],language));

const criteria={criterion_interface:['Arayüz ve kullanım kolaylığı','Interface and usability'],criterion_quality:['Çıktı kalitesi','Output quality'],criterion_speed:['Hız ve verimlilik','Speed and efficiency'],criterion_free:['Ücretsiz erişim ve limitler','Free access and limits']};

const catName=id=>{if(criteria[id])return tr(...criteria[id]);const c=categories().find(([k])=>k===id);return c?c[1][language==='tr'?0:1]:id};

const option=(v,label,current)=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(label)}</option>`;

const categoryOptions=current=>categories().map(([id])=>option(id,catName(id),current)).join('');

const fmtScore=v=>Number(v).toFixed(2).replace(/\.?0+$/,'');
const ratingText=(avg,count)=>count?`${fmtScore(avg)} / 5`:'— / 5';

const stars=n=>'★'.repeat(Math.max(0,Math.min(5,Math.round(n||0))))+'☆'.repeat(5-Math.max(0,Math.min(5,Math.round(n||0))));

function notify(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').style.display='none',3500)}

const iconPaths={home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',catalog:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',recommend:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',compare:'M3 7h18m-4-4 4 4-4 4M21 17H3m4-4-4 4 4 4',stats:'M4 20V10m8 10V4m8 16v-7',community:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z',favorites:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',sources:'M12 11v6m0-10v.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',arrow:'M5 12h14m-6-6 6 6-6 6',code:'m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',image:'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M16 7h.01',audio:'M12 3v18M6 7v10M18 7v10M2 10v4M22 10v4',write:'m16 3 5 5-13 13H3v-5ZM13 6l5 5',check:'m5 12 4 4 10-10',close:'m6 6 12 12M6 18 18 6',sun:'M12 3v1m0 16v1M3 12h1m16 0h1M5.6 5.6l.7.7m11.4 11.4.7.7M5.6 18.4l.7-.7M17.7 6.3l.7-.7M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',moon:'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z',pause:'M8 5v14M16 5v14',play:'m8 4 12 8-12 8Z',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5M20 2v4m-2-2h4'};
function icon(name,cls=''){return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]||iconPaths.recommend}"/></svg>`}
function updateShell(){
 document.documentElement.lang=language;
 document.querySelector('.brand small').textContent=tr('Yapay zekâ pusulan','Your AI compass');
 document.title=tr('AI Compass | Keşfet, karşılaştır, seç','AI Compass | Discover, compare, choose');
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=tr(...phrases[e.dataset.i]));
 document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=tr(...phrases[e.dataset.ph]));
 $('search').setAttribute('aria-label',tr('Araç, kategori veya kullanım amacı ara','Search tools, categories or use cases'));
 $('lang').textContent=tr('EN','TR');$('lang').setAttribute('aria-label',tr('İngilizceye geç','Switch to Turkish'));
 const dark=document.body.classList.contains('dark');
 $('theme').innerHTML=icon(dark?'sun':'moon');$('theme').setAttribute('aria-label',dark?tr('Açık temaya geç','Switch to light theme'):tr('Koyu temaya geç','Switch to dark theme'));
 if($('motion'))updateMotionButton();
 $('nav').setAttribute('aria-label',tr('Ana menü','Main menu'));
 const navEl=$('nav');
 const firstBuild=!navEl.querySelector('.nav-slider');
 if(firstBuild){
  navEl.innerHTML='<span class="nav-slider" aria-hidden="true"></span>'+navs.map(([id,_icon,a,b])=>`<button class="nav ${page===id?'active':''}" aria-current="${page===id?'page':'false'}" data-page="${id}">${icon(id)}<span class="nav-label">${tr(a,b)}</span><span class="nav-count" hidden></span></button>`).join('');
 }
 navs.forEach(([id,_icon,a,b])=>{
  const btn=navEl.querySelector(`button.nav[data-page="${id}"]`);
  if(!btn)return;
  const active=page===id;
  btn.classList.toggle('active',active);
  btn.setAttribute('aria-current',active?'page':'false');
  const lbl=btn.querySelector('.nav-label');
  if(lbl)lbl.textContent=tr(a,b);
  const cnt=btn.querySelector('.nav-count');
  if(cnt){
   const n=id==='compare'?selected.length:id==='favorites'?favorites.length:0;
   cnt.hidden=!n;
   if(n)cnt.textContent=String(n);
  }
 });
 syncNavSlider(!firstBuild);
 invalidateHomeMotionGeometry();
}
function syncNavSlider(animate=true){
 const navEl=$('nav');if(!navEl)return;
 const slider=navEl.querySelector('.nav-slider'),active=navEl.querySelector('button.nav.active');
 if(!slider||!active)return;
 const place=()=>{
  if(!animate)slider.classList.add('no-anim');
  slider.style.width=active.offsetWidth+'px';
  slider.style.height=active.offsetHeight+'px';
  slider.style.transform=`translate3d(${active.offsetLeft}px,${active.offsetTop}px,0)`;
  slider.style.opacity='1';
  if(!animate){void slider.offsetWidth;slider.classList.remove('no-anim');}
 };
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(place);else place();
}
window.addEventListener?.('resize',()=>syncNavSlider(false));

const validPages=new Set(['home','catalog','compare','stats','community','favorites','sources']);
let modalHistory=[],catalogReturnPage='',modalNavList=[],modalSliding=false;
let modalSlideTimer=0,modalSlideEndTimer=0,modalSlideEpoch=0,modalOpener=null;
function cancelModalSlide(){
 modalSlideEpoch++;clearTimeout(modalSlideTimer);clearTimeout(modalSlideEndTimer);
 modalSlideTimer=0;modalSlideEndTimer=0;modalSliding=false;
 const shell=document.querySelector('#modal .modal-shell');
 if(shell){shell.style.transition='';shell.style.transform='';shell.style.opacity='';}
}
function getModalNavList(){
 if(page==='favorites')return favorites.map(toolById).filter(Boolean);
 if(page==='catalog')return filteredTools();
 return tools;
}
function updateModalSideNav(){}
function stepModalTool(dir){
 const dialog=$('modal');
 if(!dialog?.open||modalSliding||!modalId||modalNavList.length<2)return;
 const idx=modalNavList.findIndex(x=>x.id===modalId);
 if(idx===-1)return;
 const target=modalNavList[(idx+dir+modalNavList.length)%modalNavList.length];
 if(!target||target.id===modalId)return;
 const shell=dialog.querySelector('.modal-shell');
 if(!shell){openTool(target.id,null,false,true);return;}
 if(motionPaused){openTool(target.id,null,false,true);return;}
 modalSliding=true;
 const epoch=++modalSlideEpoch,version=modalVersion;
 const outX=dir>0?-110:110,inX=dir>0?110:-110;
 shell.style.transition='transform 160ms cubic-bezier(.4,0,1,1), opacity 150ms ease';
 shell.style.transform=`translate3d(${outX}px,0,0)`;
 shell.style.opacity='0';
 modalSlideTimer=setTimeout(()=>{
  modalSlideTimer=0;
  if(epoch!==modalSlideEpoch)return;
  if(!dialog.open||version!==modalVersion){cancelModalSlide();return;}
  openTool(target.id,null,false,true,true);
  shell.style.transition='none';
  shell.style.transform=`translate3d(${inX}px,0,0)`;
  shell.style.opacity='0';
  void shell.offsetWidth;
  shell.style.transition='transform 240ms cubic-bezier(.22,1,.36,1), opacity 210ms ease';
  shell.style.transform='translate3d(0,0,0)';
  shell.style.opacity='1';
  modalSlideEndTimer=setTimeout(()=>{
   if(epoch!==modalSlideEpoch)return;
   modalSlideEndTimer=0;shell.style.transition='';shell.style.transform='';modalSliding=false;
  },260);
 },165);
}
function go(p,fromPop=false){
 if($('modal')?.open)$('modal').close();
 const raw=p==='reviews'?'community':(p==='recommend'?'catalog':p);
 const next=validPages.has(raw)?raw:'home';
 const homeEntry=next==='home'?(homeVisited?'gallery':'intro'):'';
 if(!fromPop&&next!=='catalog')catalogReturnPage='';
 if(next==='home'){orbitGatherTarget=0;orbitGatherSmooth=0;orbitFanTarget=0;orbitFanSmooth=0;window.scrollTo({top:0,left:0,behavior:'instant'});}
 page=next;document.body.dataset.page=next;
 if(!fromPop&&typeof history!=='undefined'&&history.pushState){
  try{if(history.state?.page!==next)history.pushState({page:next},'',next==='home'?'#':'#'+next);}catch{}
 }
 updateShell();render(homeEntry);
 if(next==='compare'){
  const title=$('content').querySelector('h1');
  if(title){
   title.tabIndex=-1;
   title.focus({preventScroll:true});
  }
 }
 if(next!=='home')window.scrollTo({top:0,left:0,behavior:'instant'});
}

function heading(a,b,c,d){return `<h1>${tr(a,b)}</h1><p class="muted">${tr(c,d)}</p>`}


function surveyData(t){return (stats.tool_statistics?.[t.id]?.surveys||[]).filter(s=>s.results?.some(r=>Number.isFinite(r.percentage))||(Number.isFinite(s.percentage)&&s.total_responses>0));}
function metricData(t){return (stats.tool_statistics?.[t.id]?.metrics||[]).filter(s=>s.results?.some(r=>Number.isFinite(r.value)));}
function hasStats(t){return surveyData(t).length+metricData(t).length>0;}
function priceModel(t){return t.price_model || 'unknown';}
// UI has three access groups; detailed provider pricing stays in data.json.
function accessGroup(t){return ({free:'free',self_hosted:'free',special:'mixed',paid:'paid',trial:'paid'})[priceModel(t)]||'';}
function accessLabel(group){return ({free:tr('Ücretsiz erişim','Free access'),mixed:tr('Ücretsiz ve ücretli erişim','Free and paid access'),paid:tr('Ücretli erişim','Paid access')})[group]||'';}
function freeLabel(t){return accessLabel(accessGroup(t));}
function accessScopeNote(t){return priceModel(t)==='self_hosted'?tr('Ücretsiz erişim yazılım içindir; model, API veya sunucu maliyeti olabilir.','Free access covers the software; model, API or hosting costs may apply.'):priceModel(t)==='trial'?tr('Ücretsiz deneme veya başlangıç kredisi sonrası ücretli erişim.','Paid access after the free trial or starter credit.'):'';}
function logoHTML(t,cls='tool-icon',eager=false){
 const kindLabel={product:tr('Ürün logosu','Product logo'),parent:tr('Sağlayıcı logosu','Provider logo'),platform:tr('Platform simgesi','Platform icon'),web:tr('Resmî site simgesi','Official website icon'),catalog:tr('Katalog simgesi','Catalogue icon')};
 const background=/^#[0-9a-f]{3,8}$/i.test(t.logo_info?.background||'')?t.logo_info.background:'#ffffff';
 return `<div class="${cls}" style="background:${background}" title="${esc(t.name+' · '+(kindLabel[t.logo_info?.status]||''))}"><img class="brand-image loaded local-mark" src="${esc(t.logo)}" alt="${esc(t.name)}" loading="${eager?'eager':'lazy'}" decoding="async" width="64" height="64"></div>`;
}

function cardEvidence(t,key) {
  const sources=t.field_sources?.[key]||[];
  return sources.length ? '<small class="muted">'+sources.map(s=>link(t.source_links[t.sources.indexOf(s)],s)).join(' · ')+'</small>' : '';
}

function profileFacts(t,key,trTitle,enTitle,missingTr,missingEn) {
  const items=t[key+'_'+language]||[];
  return section(tr(trTitle,enTitle),items.length ? list(items)+cardEvidence(t,key) : '');
}



function alternativeChoices(tool,purpose) {
 const listed = new Set(tool.alternatives || []);
 const matches = tools.filter(candidate => {
   if (candidate.id === tool.id || !candidate.recommendation_eligible || candidate.access_status === 'inactive') return false;
   return purpose ? purposeMatch(candidate,purpose) : listed.size?listed.has(candidate.id):candidate.category_id===tool.category_id;
 }).sort((a,b) => Number(listed.has(b.id)) - Number(listed.has(a.id))
   || Number(b.category_id === tool.category_id) - Number(a.category_id === tool.category_id)
   || a.name.localeCompare(b.name, language)).slice(0,3);
 if (!matches.length) return '<p>'+tr('Bu amaç için eşleşen alternatif bulunamadı.','No alternatives match this purpose.')+'</p>';
 return '<div class="suggestions">'+matches.map(candidate => {
   const reason = tool.alternative_reasons?.[candidate.id]?.[language] || (listed.has(candidate.id) ? tr('Benzer işlevler sunar','Offers similar functions')
     : purpose ? tr('Seçtiğin amaca uygun','Matches your use case') : tr('Aynı kullanım kategorisi','Same use category'));
   return `<button class="suggestion" data-tool="${esc(candidate.id)}">${logoHTML(candidate)}<span><strong>${esc(candidate.name)}</strong><small>${esc(reason)}</small></span><span aria-hidden="true">↗</span></button>`;
 }).join('')+'</div>';
}
function profileDetails(t){
 const limits=field(t.usage_limits,'text')||clean(t.usage_limits?.[language]);
 const alternatives=alternativeChoices(t,'');
 const external=(t.external_alternatives||[]).filter(a=>url(a.url));
 const note=field(t,'alternative_notes');
 const extras=(note?'<p class="alternative-note">'+esc(note)+'</p>':'')+(external.length?'<div class="external-alternatives"><strong>'+tr('Katalog dışı seçenekler','Options outside this catalogue')+'</strong>'+external.map(a=>'<p>'+link(a.url,a.name)+(field(a,'task')?' · '+esc(field(a,'task')):'')+'</p>').join('')+'</div>':'');
 return (!t.access_plans?.length&&limits?section(tr('Kullanım kapsamı','Usage details'),'<p>'+esc(limits)+'</p>'+cardEvidence(t,'limits')):'')
 +section(tr('Benzer araçları keşfet','Explore similar tools'),'<label class="alternative-label">'+tr('Kullanım amacı','Use case')+'<select id="alternativePurpose">'+option('',tr('Benzer araçlar','Similar tools'),'')+categoryOptions('')+'</select></label><div id="alternativeChoices">'+alternatives+'</div>'+extras);
}

document.addEventListener('error',e=>{if(e.target.matches?.('.brand-image'))e.target.remove()},true);

document.addEventListener('load',e=>{if(e.target.matches?.('.brand-image')){if(e.target.dataset.logoKind==='favicon_candidate'&&e.target.naturalWidth<24){e.target.remove();return}e.target.classList.add('loaded')}},true);

// Motion controllers own their listeners/frames and only run while their scene is active.
const motionPreference=typeof window.matchMedia==='function'?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
let motionPaused=!!motionPreference?.matches;
let orbitGroup=0,orbitPaused=false,revealObserver=null;
const homeMotionControllers=new Set();
function stopHomeMotion(){
 homeMotionControllers.forEach(controller=>controller.dispose());
 homeMotionControllers.clear();
}
function invalidateHomeMotionGeometry(){homeMotionControllers.forEach(controller=>controller.invalidate());}
function wakeHomeMotion(){homeMotionControllers.forEach(controller=>controller.wake());}
function motionStyleWriter(){
 const values=new WeakMap();
 return (el,property,value)=>{
  if(!el)return;
  let previous=values.get(el);if(!previous){previous=new Map();values.set(el,previous);}
  if(previous.get(property)===value)return;
  previous.set(property,value);
  if(property.startsWith('--'))el.style.setProperty(property,value);else el.style[property]=value;
 };
}
function updateMotionButton(){}
function setMotionPaused(value){
 value=Boolean(value)||!!motionPreference?.matches;
 motionPaused=value;orbitPaused=value;
 document.body.classList.toggle('motion-paused',value);
 document.body.classList.toggle('motion-enabled',!value);
 document.querySelector('.orbit-ring')?.classList.toggle('paused',value);
 if(value)document.querySelectorAll('.reveal-ready').forEach(el=>el.classList.add('is-visible'));
 wakeHomeMotion();
}
motionPreference?.addEventListener?.('change',()=>setMotionPaused(!!motionPreference.matches));
document.addEventListener('visibilitychange',wakeHomeMotion);
function enhanceView(){
 const c=$('content');if(!c)return;
 if(revealObserver)revealObserver.disconnect();
 const items=[...c.querySelectorAll('.tool-card,.category-card,.spotlight-card,.summary-card')].filter(el=>!el.closest('#ideaTrack,.home-tools-stage'));
 if(motionPaused||typeof IntersectionObserver==='undefined'){items.forEach(el=>el.classList.add('is-visible'));return}
 revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}}),{rootMargin:'60px',threshold:0.05});
 items.forEach((el,i)=>{if(el.classList.contains('is-visible'))return;el.classList.add('reveal-ready');el.style.setProperty('--reveal-delay',Math.min(i%4,3)*45+'ms');revealObserver.observe(el)});
 const hero=c.querySelector('.discover-layout');
 if(hero&&!hero.dataset.pointerBound&&matchMedia('(hover: hover) and (pointer: fine)').matches){
  hero.dataset.pointerBound='1';let tick=0;
  hero.addEventListener('pointermove',e=>{if(motionPaused||tick)return;tick=requestAnimationFrame(()=>{const rect=hero.getBoundingClientRect();hero.style.setProperty('--pointer-x',(e.clientX-rect.left)/rect.width*100+'%');hero.style.setProperty('--pointer-y',(e.clientY-rect.top)/rect.height*100+'%');tick=0})});
  hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--pointer-x','70%');hero.style.setProperty('--pointer-y','35%')});
 }
}
function orbitHTML(){return `<section class="orbit-panel drift-panel" aria-hidden="true"><div id="orbitStage" class="orbit-stage drift-stage"></div></section>`}
let orbitRAF=0,orbitController=null,orbitWake=null;
function stopOrbitLoop(){if(orbitRAF){cancelAnimationFrame(orbitRAF);orbitRAF=0;}}
let orbitGatherTarget=0,orbitGatherSmooth=0,orbitFanTarget=0,orbitFanSmooth=0,orbitWheelSpin=0;
let orbitClipWidth=0,orbitClipHeight=0,orbitClipRevision=0,orbitMaskMoving=false;
function createOrbitToolSequence(catalogue){
 const preferred=['ChatGPT','Claude','Gemini','Cursor','Midjourney','Perplexity','Figma','Canva','Runway','ElevenLabs','GitHub Copilot','Notion AI','Replit','n8n','Zapier','Adobe Firefly','Synthesia','Suno','Lovable','Bolt.new','NotebookLM','DeepL','Grammarly','Mistral'];
 const byName=new Map(catalogue.map(tool=>[tool.name,tool]));
 const seen=new Set();
 const deck=[...preferred.map(name=>byName.get(name)),...catalogue].filter(tool=>{
  if(!tool||tool.id==null||seen.has(String(tool.id)))return false;
  seen.add(String(tool.id));return true;
 });
 let cursor=0;
 return {deck,next(){
  if(!deck.length)return null;
  const tool=deck[cursor];cursor=(cursor+1)%deck.length;return tool;
 },peek(ahead=0){return deck.length?deck[(cursor+ahead)%deck.length]:null;}};
}
function drawOrbit(){
 if(orbitController){const previous=orbitController;previous.dispose();homeMotionControllers.delete(previous);}
 stopOrbitLoop();
 const stage=$('orbitStage');if(!stage||!tools.length)return;
 const sequence=createOrbitToolSequence(tools);
 const tones=['light','dark','red','stone'];
 // Reuse a bounded visible pool; every catalogue tool visits it in order.
 const poolSize=Math.min(24,sequence.deck.length);
 if(!poolSize)return;
 const golden=2.39996323;
 let angleCursor=0.4;
 const nextAngle=()=>{angleCursor=(angleCursor+golden+(Math.random()-0.5)*0.24)%(Math.PI*2);return angleCursor;};
 const posterMarkup=(t)=>`<div class="poster-frame">${logoHTML(t,'orbit-logo',true)}</div><span class="poster-title">${esc(t.name)}</span>`;
 const preloadLogo=(tool)=>{
  if(!tool||!tool.logo)return;
  const pi=new Image();
  pi.decoding='async';
  pi.src=tool.logo;
 };
 const applyCardTool=(el,t,tone)=>{
  el.dataset.tool=t.id;
  el.title=t.name;
  el.className='orbit-tile drift-card poster-card tone-'+tone;
  const logoDiv=el.querySelector('.orbit-logo');
  const img=el.querySelector('.brand-image');
  const title=el.querySelector('.poster-title');
  if(logoDiv){
   const bg=/^#[0-9a-f]{3,8}$/i.test(t.logo_info?.background||'')?t.logo_info.background:'#ffffff';
   logoDiv.style.background=bg;
   logoDiv.title=t.name;
  }
  if(img){
   if(img.getAttribute('src')!==t.logo)img.src=t.logo;
   img.alt=t.name;
  }
  if(title)title.textContent=t.name;
 };
 const items=Array.from({length:poolSize},(_,i)=>{
  const t=sequence.next();
  return {
   p:i/poolSize,
   speed:0.15,
   angle:nextAngle(),
   baseTone:tones[i%tones.length],
   curTool:t,
   lastCycle:null,
   lastWheelAngle:null,
   lastZ:-1,
   lastOp:'',
   outsideClip:false,
   front:i%3!==0,
   t
  };
 });
 stage.innerHTML=`<div class="orbit-portal-halo" aria-hidden="true"></div><div class="orbit-ring drift-field">${items.map(it=>`<button type="button" tabindex="-1" class="orbit-tile drift-card poster-card tone-${it.baseTone}" data-tool="${esc(it.t.id)}" title="${esc(it.t.name)}">${posterMarkup(it.t)}</button>`).join('')}</div>`;
 const cards=[...stage.querySelectorAll('.poster-card')];
 cards.forEach(el=>{el.style.left='50%';el.style.top='50%';el.style.filter='none';});
 // Keep poster/button visuals static while the outer elements carry each animated pose.
 const poseNodes=cards.map(card=>{
  const pose=document.createElement('span');
  pose.className='orbit-motion-pose';
  card.before(pose);pose.append(card);
  return pose;
 });
 let poseWidth='',poseHeight='';
 const syncPoseGeometry=()=>{
  const first=cards[0];if(!first)return;
  const width=first.offsetWidth+'px',height=first.offsetHeight+'px';
  if(width!==poseWidth||height!==poseHeight){
   poseWidth=width;poseHeight=height;
   poseNodes.forEach(pose=>{pose.style.width=width;pose.style.height=height;});
  }
 };

 const haloEl=stage.querySelector('.orbit-portal-halo');
 let lastWheelText=false;
 let lastInteractive=null;
 // All three scenes consume one sequence; scrolling back never restarts it.
 const colScroll=new Array(6).fill(0);
 const colSpeeds=[32,40,34,42,31,37];
 let scatterSpin=0;
 const advanceCardTool=(it,idx)=>{
  const nextTool=sequence.next();
  it.curTool=nextTool;it.t=nextTool;
  applyCardTool(cards[idx],nextTool,it.baseTone);
  preloadLogo(sequence.peek(3));
 };
 for(let ahead=0;ahead<4;ahead++)preloadLogo(sequence.peek(ahead));
 const resetGridGeometry=()=>{
  items.forEach(it=>{it.lastCycle=null;});
  for(let c=0;c<colScroll.length;c++)colScroll[c]=0;
 };
 const write=motionStyleWriter();
 const scene=stage.closest('.intro-track')||stage;
 let visible=true,disposed=false,viewportDirty=true,lastClipRevision=-1,lastScatterOnly=false;
 const interactionRegion=stage.closest('.se-orbit-viewport')||stage;
 const syncInteraction=interactivePhase=>{
  if(interactivePhase===undefined){
   const f=Math.max(0,Math.min(1,motionPaused?orbitFanTarget:orbitFanSmooth));
   interactivePhase=f*f*(3-2*f)>0.65;
  }
  const enabled=interactivePhase&&visible&&!document.hidden&&page==='home'&&stage.isConnected;
  if(enabled===lastInteractive)return;
  lastInteractive=enabled;
  // Decorative cards stay outside keyboard navigation and the accessibility
  // tree. The same visible-grid threshold enables all three input modes.
  if(!enabled&&interactionRegion.contains(document.activeElement))document.activeElement?.blur?.();
  stage.classList.toggle('grid-interactive',enabled);
  interactionRegion.setAttribute('aria-hidden',String(!enabled));
  interactionRegion.toggleAttribute('inert',!enabled);
  cards.forEach(card=>{card.tabIndex=enabled?0:-1;});
 };
 syncInteraction();
 let vw=window.innerWidth||1440,vh=window.innerHeight||900;
 let last=performance.now();
 const measure=()=>{vw=window.innerWidth||1440;vh=window.innerHeight||900;syncPoseGeometry();viewportDirty=false;};
 const step=now=>{
  orbitRAF=0;
  if(disposed||page!=='home'||!stage.isConnected||document.hidden||!visible)return;
  const viewportChanged=viewportDirty;
  if(viewportDirty)measure();
  const dt=Math.max(0,Math.min(0.05,(now-last)/1000));last=Math.max(last,now);
  const reduced=motionPaused;
  if(reduced){orbitGatherSmooth=orbitGatherTarget;orbitFanSmooth=orbitFanTarget;}
  const lerpG=1-Math.exp(-dt*9);
  const lerpF=1-Math.exp(-dt*8.5);
  orbitGatherSmooth+=(orbitGatherTarget-orbitGatherSmooth)*lerpG;
  orbitFanSmooth+=(orbitFanTarget-orbitFanSmooth)*lerpF;
  const g=Math.max(0,Math.min(1,orbitGatherSmooth));
  const gEase=g*g*(3-2*g);
  const f=Math.max(0,Math.min(1,orbitFanSmooth));
  const fEase=f*f*(3-2*f);
  const scatterOnly=gEase<=0.002&&fEase<=0.002;
  const refreshEveryPose=viewportChanged||orbitMaskMoving||lastClipRevision!==orbitClipRevision||lastScatterOnly!==scatterOnly;
  lastClipRevision=orbitClipRevision;lastScatterOnly=scatterOnly;
  if(!reduced&&!motionPaused&&fEase<0.95){
   orbitWheelSpin=(orbitWheelSpin+dt*22*(1-fEase))%360;
   // Ambient rotation uses elapsed time, not scroll progress. The scroll
   // controller may sleep while these cards keep moving around the words.
   scatterSpin=(scatterSpin+dt*0.16*(1-fEase))%(Math.PI*2);
  }
  const isMob=vw<=780;
  const ringR=Math.min(205,Math.max(115,Math.min(vw,vh)*0.22));
  if(haloEl){
   write(haloEl,'opacity',(Math.max(0,(1-gEase*0.62)*(1-fEase))).toFixed(3));
  }
  // Smooth GPU-composited unified wheel color morph (peaks during wheel, returns to 4-swatch palette in left grid)
  const wOp=gEase*(1-fEase);
  write(stage,'--wheel-op',wOp.toFixed(3));
  const wantWheelText=wOp>0.5;
  if(wantWheelText!==lastWheelText){
   lastWheelText=wantWheelText;
   stage.classList.toggle('wheel-text-unified',wantWheelText);
  }
  syncInteraction(fEase>0.65);

  // Upright left-half grid geometry (exact same 24 cards fly out of the wheel into these clean slots!)
  const gCols=isMob?4:6;
  const gRows=Math.ceil(poolSize/gCols);
  const areaLeft=isMob?18:Math.max(24,Math.min(48,vw*0.03));
  const areaTop=isMob?88:98;
  const areaW=isMob?(vw-36):Math.min(vw*0.58,vw-450);
  const areaH=isMob?(vh*0.50):(vh-128);
  const cellW=areaW/gCols;
  const cellH=areaH/gRows;
  const colSpan=gRows*cellH;
  const baseCardW=112,baseCardH=136;
  const gScale=Math.max(0.56,Math.min(1.06,Math.min((cellW*0.86)/baseCardW,(cellH*0.86)/baseCardH)));
  const gridOriginX=areaLeft-vw*0.5+cellW*0.5;
  const gridOriginY=areaTop-vh*0.5+cellH*0.5;

  // Advance bottom-to-top per-column stream once the 24 cards land in the left grid
  const streamActive=fEase>0.92;
  const streamBlend=Math.max(0,Math.min(1,(fEase-0.92)/0.08));
  if(streamActive&&!motionPaused){
   for(let c=0;c<gCols;c++){
    colScroll[c]+=colSpeeds[c%colSpeeds.length]*dt*streamBlend;
   }
  }else if(fEase<0.85){
   let maxS=0;
   const decay=Math.exp(-dt*10);
   for(let c=0;c<gCols;c++){
    colScroll[c]*=decay;
    if(Math.abs(colScroll[c])<0.4)colScroll[c]=0;
    if(colScroll[c]>maxS)maxS=colScroll[c];
   }
   if(fEase<0.20&&maxS===0)resetGridGeometry();
  }

  items.forEach((it,idx)=>{
   const el=poseNodes[idx];if(!el)return;
   // Scatter content changes only as a fully faded particle starts again.
   // Gathering and flight keep their current tool identities unchanged.
   if(!reduced&&!motionPaused&&gEase<0.08&&fEase<0.01){
    it.p+=it.speed*dt;
    if(it.p>=1){
     it.p-=1;
     it.angle=nextAngle();
     if(scatterOnly)advanceCardTool(it,idx);
    }
   }
   const p=it.p;
   const ease=Math.pow(p,1.38);
   const rStart=12;
   const rEnd=78;
   const r=rStart+(rEnd-rStart)*ease;
   const scatterAngle=it.angle+scatterSpin;
   const ca=Math.cos(scatterAngle),sa=Math.sin(scatterAngle);
   const sx=(ca*r*1.18/100)*vw;
   const sy=(sa*r*1.12/100)*vh;
   const scScale=0.30+Math.pow(p,1.25)*1.10;
   const scRotZ=(Math.atan2(sa*1.12,ca*1.18)*180/Math.PI)+90;
   let scFoldX=0;
   if(p<0.30){
    const t=1-(p/0.30);
    scFoldX=72*(t*t);
   }else if(p>0.70){
    const t=(p-0.70)/0.30;
    scFoldX=-68*(t*t);
   }
   let scOpacity=1;
   if(p<0.15)scOpacity=p/0.15;
   else if(p>0.85)scOpacity=Math.max(0,(1-p)/0.15);

   // Phase B: 3D circular card wheel angle
   const wheelDeg=(idx/poolSize)*360+orbitWheelSpin;
   const whScale=1.08;
   const rad=wheelDeg*Math.PI/180;
   // A wheel card is edge-on at 180 degrees. Recycle there, once per turn,
   // only after the gather is settled; never swap during a scroll transition.
   const wheelAngle=((wheelDeg%360)+360)%360;
   if(!reduced&&gEase>=0.998&&fEase<=0.002){
    if(it.lastWheelAngle!==null&&it.lastWheelAngle<180&&wheelAngle>=180)advanceCardTool(it,idx);
    it.lastWheelAngle=wheelAngle;
   }else it.lastWheelAngle=null;

   // Phase C: target slot in left upright grid with bottom-to-top per-column marquee
   const col=idx%gCols;
   const row=Math.floor(idx/gCols);
   const gx=gridOriginX+col*cellW;
   const scrollAmt=colScroll[col]||0;
   const halfCell=cellH*0.5;
   let gy=gridOriginY+row*cellH;
   let gridOpacity=1;
   if(scrollAmt>0.01&&colSpan>0){
    const shifted=row*cellH-scrollAmt+halfCell;
    const cycle=Math.floor((-shifted)/colSpan);
    const wrapped=((shifted%colSpan)+colSpan)%colSpan-halfCell;
    gy=gridOriginY+wrapped;
    // Rebase after resizing or reversing, without consuming the sequence.
    // A normal forward wrap replaces a card outside the visible grid.
    if(it.lastCycle===null||viewportChanged||!streamActive){
     it.lastCycle=cycle;
    }else if(!reduced&&cycle>it.lastCycle){
     it.lastCycle=cycle;
     advanceCardTool(it,idx);
    }
    // Smooth GPU fade as each card exits the top edge and enters from the bottom edge
    if(wrapped<cellH*0.18){
     gridOpacity=Math.max(0,Math.min(1,(wrapped+halfCell*0.92)/(cellH*0.64)));
    }else if(wrapped>(gRows-1.18)*cellH){
     gridOpacity=Math.max(0,Math.min(1,((gRows-0.54)*cellH-wrapped)/(cellH*0.64)));
    }
   }else it.lastCycle=null;

   const zIdx=fEase>0.35?(12+row*4+col):(gEase>0.35?Math.round(50+Math.cos(rad)*40):((it.front&&p>0.54)?8:2));

   // Keep advancing all 24 cards, but avoid restyling scatter poses that are
   // already completely clipped. A conservative projected extent includes
   // both perspective planes, the full card and its shadow. Write an exit
   // pose once, and refresh every pose whenever the mask/viewport changes.
   let outsideClip=false;
   if(scatterOnly){
    const depth=68*scScale*Math.abs(Math.sin(scFoldX*Math.PI/180));
    const minW=Math.max(0.5,1-depth/950-depth/1100);
    const extent=Math.max(220,(90*scScale+Math.max(Math.abs(sx),Math.abs(sy))*depth/1100)/minW+120);
    outsideClip=Math.abs(sx)>(orbitClipWidth||vw)*0.5+extent||Math.abs(sy)>(orbitClipHeight||vh)*0.5+extent;
   }
   const skipPose=outsideClip&&it.outsideClip&&!refreshEveryPose;
   it.outsideClip=outsideClip;
   if(skipPose)return;

   if(fEase>=0.996){
    // Flat GPU-only 2D composite once landed in the left grid (zero 3D matrix overhead while streaming)
    el.style.transform=`translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0) scale(${gScale.toFixed(3)})`;
    const opStr=gridOpacity.toFixed(2);
    if(it.lastOp!==opStr){it.lastOp=opStr;el.style.opacity=opStr;}
   }else if(fEase>0.002){
    // TRUE single-layer flight from 3D wheel directly into the exact left-grid slot, then upward stream!
    const tx=gx*fEase;
    const ty=gy*fEase;
    const rX=(-14)*(1-fEase);
    const rY=wheelDeg*(1-fEase);
    const tZ=ringR*(1-fEase);
    const finY=90*(1-fEase);
    const scl=whScale*(1-fEase)+gScale*fEase;
    el.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) perspective(1100px) rotateX(${rX.toFixed(1)}deg) rotateY(${rY.toFixed(1)}deg) translateZ(${tZ.toFixed(1)}px) rotateY(${finY.toFixed(1)}deg) scale(${scl.toFixed(3)})`;
    const opStr=gridOpacity.toFixed(2);
    if(it.lastOp!==opStr){it.lastOp=opStr;el.style.opacity=opStr;}
   }else if(gEase<=0.002){
    el.style.transform=`translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) perspective(950px) rotateZ(${scRotZ.toFixed(1)}deg) rotateX(${scFoldX.toFixed(1)}deg) scale(${scScale.toFixed(3)})`;
    const scOpS=scOpacity.toFixed(3);if(it.lastOp!==scOpS){it.lastOp=scOpS;el.style.opacity=scOpS;}
   }else if(gEase>=0.998){
    el.style.transform=`perspective(1100px) rotateX(-14deg) rotateY(${wheelDeg.toFixed(2)}deg) translateZ(${ringR.toFixed(1)}px) rotateY(90deg) scale(${whScale})`;
    if(it.lastOp!=='1'){it.lastOp='1';el.style.opacity='1';}
   }else{
    const tx=sx*(1-gEase);
    const ty=sy*(1-gEase);
    const rZ=scRotZ*(1-gEase);
    const rX=scFoldX*(1-gEase)+(-14)*gEase;
    const rY=wheelDeg*gEase;
    const tZ=ringR*gEase;
    const finY=90*gEase;
    const scl=scScale*(1-gEase)+whScale*gEase;
    const op=scOpacity*(1-gEase)+gEase;
    el.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) perspective(1100px) rotateZ(${rZ.toFixed(1)}deg) rotateX(${rX.toFixed(1)}deg) rotateY(${rY.toFixed(1)}deg) translateZ(${tZ.toFixed(1)}px) rotateY(${finY.toFixed(1)}deg) scale(${scl.toFixed(3)})`;
    const mOpS=op.toFixed(3);if(it.lastOp!==mOpS){it.lastOp=mOpS;el.style.opacity=mOpS;}
   }
   if(it.lastZ!==zIdx){it.lastZ=zIdx;el.style.zIndex=String(zIdx);}
  });
  if(!reduced)orbitRAF=requestAnimationFrame(step);
 };
 const wake=()=>{
  if(disposed)return;
  stage.classList.toggle('motion-offscreen',document.hidden||!visible);
  syncInteraction();
  if(document.hidden||!visible||page!=='home'||!stage.isConnected){stopOrbitLoop();return;}
  if(!orbitRAF){last=performance.now();orbitRAF=requestAnimationFrame(step);}
 };
 const invalidate=()=>{viewportDirty=true;wake();};
 let observer=null;
 if(typeof IntersectionObserver!=='undefined'){
  observer=new IntersectionObserver(entries=>{
   const next=entries.some(entry=>entry.isIntersecting);
   if(next!==visible){visible=next;wake();}
  });
  observer.observe(scene);
 }
 window.addEventListener('resize',invalidate,{passive:true});
 const controller={wake,invalidate,dispose(){
  disposed=true;stopOrbitLoop();observer?.disconnect();window.removeEventListener('resize',invalidate);
  if(orbitWake===wake)orbitWake=null;
  if(orbitController===controller)orbitController=null;
 }};
 orbitController=controller;orbitWake=wake;homeMotionControllers.add(controller);
 step(last);
}

function premotioWallLeftHTML(){
 const preferred=['ChatGPT','Claude','Gemini','Cursor','Midjourney','Perplexity','Figma','Canva','Runway','ElevenLabs','GitHub Copilot','Notion AI','Replit','n8n','Zapier','Adobe Firefly','Synthesia','Suno','Lovable','Bolt.new','NotebookLM','DeepL','Grammarly','Mistral','V0','Luma AI','Kling AI','Pika'];
 const picked=[...preferred.map(toolByName).filter(Boolean),...tools.filter(t=>!preferred.includes(t.name))].slice(0,24);
 const tones=['light','dark','stone','red'];
 const cols=[0,1,2,3].map(c=>{
  const slice=picked.slice(c*6,(c+1)*6);
  const doubled=[...slice,...slice];
  return `<div class="wall-col wall-col-${c}"><div class="wall-track">${doubled.map((t,i)=>`<button type="button" class="wall-card tone-${tones[(i+c)%tones.length]}" data-tool="${esc(t.id)}" title="${esc(t.name)}"><div class="wall-card-top">${logoHTML(t,'wall-logo',true)}</div><strong class="wall-name">${esc(t.name)}</strong><small class="wall-cat">${esc(catName(t.category_id))}</small></button>`).join('')}</div></div>`;
 }).join('');
 return `<div class="intro-left-wall" id="introLeftWall" aria-label="${tr('Hareketli araç galerisi','Animated tool gallery')}"><div class="premotio-wall-stage"><div class="premotio-wall-plane">${cols}</div></div></div>`;
}
function premotioWallHTML(){
 const preferred=['ChatGPT','Claude','Gemini','Cursor','Midjourney','Perplexity','Figma','Canva','Runway','ElevenLabs','GitHub Copilot','Notion AI','Replit','n8n','Zapier','Adobe Firefly','Synthesia','Suno','Lovable','Bolt.new','NotebookLM','DeepL','Grammarly','Mistral','V0','Luma AI','Kling AI','Pika'];
 const picked=[...preferred.map(toolByName).filter(Boolean),...tools.filter(t=>!preferred.includes(t.name))].slice(0,24);
 const tones=['light','dark','stone','red'];
 const cols=[0,1,2,3].map(c=>{
  const slice=picked.slice(c*6,(c+1)*6);
  const doubled=[...slice,...slice];
  return `<div class="wall-col wall-col-${c}"><div class="wall-track">${doubled.map((t,i)=>`<button class="wall-card tone-${tones[(i+c)%tones.length]}" data-tool="${esc(t.id)}" title="${esc(t.name)}"><div class="wall-card-top">${logoHTML(t,'wall-logo',true)}</div><strong class="wall-name">${esc(t.name)}</strong><small class="wall-cat">${esc(catName(t.category_id))}</small></button>`).join('')}</div></div>`;
 }).join('');
 return `<section class="premotio-split-showcase" aria-label="${tr('Hareketli araç galerisi','Animated tool gallery')}"><div class="premotio-wall-stage"><div class="premotio-wall-plane">${cols}</div></div><div class="premotio-wall-copy"><h2>${tr('İYİ<br>KISIMDAN<br>BAŞLA','START<br>WITH<br>THE<br>GOOD<br>PART')}</h2></div></section>`;
}
const categoryAccents={coding:'#b59aff',automation:'#8fe3cb',image:'#f6a6cd',video:'#e9ad79',audio:'#f4ce81',chat:'#93b7ff',research:'#8edbdd',writing:'#cfb1ef',education:'#c5d88e',business:'#afc2ee',data:'#91d5bf',design:'#f4a4b7',presentation:'#e9c482'};
function categoryColor(id){return categoryAccents[id]||'#b59aff'}
function categoryIcon(id){return ({coding:'code',image:'image',writing:'write',audio:'audio',research:'search',data:'stats',automation:'recommend',chat:'community',video:'play',design:'image',business:'catalog',education:'spark',presentation:'catalog'})[id]||'recommend'}
function collectionButton(label,enLabel,kind,value,count){return `<button class="collection-link" data-collection="${kind}" data-value="${value}">${icon(kind==='chart'?'stats':kind==='access'?'spark':'catalog')}<span>${tr(label,enLabel)}</span><strong>${count}</strong>${icon('arrow')}</button>`}

function guideHTML(){return `<details class="panel intro-guide"><summary><strong>${tr('İlk kez mi buradasın?','First time here?')}</strong> · ${tr('Kısa kullanım rehberi','Quick start guide')}</summary><div class="guide-grid"><div><strong>01 · ${tr('Keşfet','Discover')}</strong><p>${tr('Katalogda isim, kategori ve ücretsiz erişim durumuyla filtrele.','Browse and filter by name, category and free access.')}</p></div><div><strong>02 · ${tr('İncele','Inspect')}</strong><p>${tr('Araç kartını aç, grafik verilerine ve benzer araçlara bak.','Open a tool card to check charts and similar tools.')}</p></div><div><strong>03 · ${tr('Karşılaştır','Compare')}</strong><p>${tr('En az iki araç ekle ve özelliklerini yan yana incele.','Add at least two tools and compare their features.')}</p></div></div></details>`}

function card(t){
 const shownCategory=page==='catalog'&&filters.cat&&purposeMatch(t,filters.cat)?filters.cat:t.category_id;
 const saved=favorites.includes(t.id),compared=selected.includes(t.id);
 return `<article class="tool-card" data-tool-card="${esc(t.id)}" style="--card-accent:${categoryColor(shownCategory)}"><div class="tool-top">${logoHTML(t)}<span class="card-category-kicker">${icon(categoryIcon(shownCategory))}${esc(catName(shownCategory))}</span><button type="button" class="favorite-button ${saved?'saved':''}" data-favorite="${esc(t.id)}" aria-pressed="${saved}" aria-label="${esc(t.name+' · '+(saved?tr('Favorilerden kaldır','Remove from favorites'):tr('Favorilere ekle','Add to favorites')))}"><svg class="icon fav-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></button></div><div class="card-title"><h3><button type="button" class="card-title-open" data-tool="${esc(t.id)}" aria-label="${esc(t.name+tr(' · Ayrıntıları aç',' · Open details'))}">${esc(t.name)}</button></h3></div><p class="card-description">${esc(field(t,'description'))}</p><div class="tags">${freeLabel(t)?`<span class="tag price-${accessGroup(t)}"><i aria-hidden="true"></i>${esc(freeLabel(t))}</span>`:''}${hasStats(t)?`<span class="tag chart-tag">${icon('stats')}${tr('Grafik verisi var','Charts available')}</span>`:''}${t.lifecycle_source?`<span class="tag update-tag">${tr('Ürün güncellemesi','Product update')}</span>`:''}</div><div class="actions"><button type="button" class="compare-button ${compared?'selected':''}" data-compare="${esc(t.id)}" aria-pressed="${compared}" aria-label="${esc(t.name+' · '+(compared?tr('Karşılaştırmadan kaldır','Remove from comparison'):tr('Karşılaştırmaya ekle','Add to comparison')))}">${icon(compared?'check':'compare')}<span>${tr('Karşılaştır','Compare')}</span></button></div></article>`;
}
function cards(list){return list.length?`<div class="tool-grid">${list.map(card).join('')}</div>`:`<p class="muted">${tr('Eşleşen araç bulunamadı.','No matching tools.')}</p>`}

function bars(rows,max=100,suffix='%'){return rows.filter(r=>Number.isFinite(r.value)).map(r=>`<div class="bar-row" title="${esc(r.label)}: ${esc(r.value)}${suffix}${r.count!=null?` · n=${r.count}`:''}"><span>${esc(r.label)}</span><div class="track"><span style="width:${Math.max(0,Math.min(100,r.value/max*100))}%"></span></div><strong>${esc(r.value)}${suffix}</strong></div>`).join('')}

function donut(rows,ring=true){const sum=rows.reduce((s,r)=>s+r.value,0);if(!sum)return `<p>${unknown()}</p>`;let end=0;const stops=rows.map((r,i)=>{let start=end;end+=r.value/sum*100;return `${palette[i%palette.length]} ${start}% ${end}%`});return `<div class="donut ${ring?'ring':''}" style="background:conic-gradient(${stops.join(',')})" role="img" aria-label="${tr('Dağılım grafiği','Distribution chart')}"></div><div class="legend">${rows.map((r,i)=>`<span title="${esc(r.label)}: ${r.value}"><i class="swatch" style="background:${palette[i%palette.length]}"></i>${esc(r.label)} · ${r.value}</span>`).join('')}</div>`}


function introSummaryDockHTML(){
 const cats=categories().length;
 const statsCount=tools.filter(hasStats).length;
 const rows=[
  ['catalog',tools.length,tr('Keşfedilecek araç','Tools to discover'),'catalog'],
  ['stats',statsCount,tr('Grafikli araç','Tools with charts'),'stats'],
  ['recommend',cats,tr('Kullanım alanı','Use cases'),'catalog'],
  ['favorites',favorites.length,tr('Favorin','Your favorites'),'favorites']
 ];
 return `<aside class="intro-summary-dock" id="introSummaryDock" aria-label="${tr('Hızlı özet','Quick summary')}"><div class="intro-summary-stack">${rows.map(([i,n,l,target])=>`<button type="button" class="summary-card intro-dock-btn" data-page="${target}"><span class="summary-icon">${icon(i)}</span><div><strong>${n}</strong><span>${l}</span></div>${icon('arrow')}</button>`).join('')}</div></aside>`;
}
// The intro stays in the scroll path so visitors can replay it by scrolling up.
function introHTML(){
 return `<section class="intro-track" id="introTrack" data-intro-mode="replayable" aria-label="${tr('AI Compass Giriş','AI Compass Intro')}"><div class="intro-sticky"><div class="se-wrap" id="seWrap"><div class="se-frame" id="seFrame"><div class="se-orbit-viewport" aria-hidden="true" inert><div id="orbitStage" class="orbit-stage drift-stage"></div></div></div><h1 class="se-headline" id="seHeadline"><span class="se-line se-line-top">${tr('SINIR','NO')}</span><span class="se-line se-line-bot">${tr('TANIMA','LIMITS')}</span></h1></div>${discoverIntroHTML()}${introSummaryDockHTML()}</div></section>`;
}
function discoverIntroHTML(){
 return `<div class="intro-stage discover-intro-stage" id="discoverIntroStage" aria-hidden="true"><div class="intro-step" data-step="0"><span class="intro-word">${tr('HAYAL ET','IMAGINE')}</span></div><div class="intro-step" data-step="1"><span class="intro-word">${tr('ARACINI SEÇ','CHOOSE YOUR TOOL')}</span></div><div class="intro-step" data-step="2"><span class="intro-word">${tr('OLUŞTUR','CREATE')}</span></div><div class="intro-arrows-mask" aria-hidden="true"><div class="intro-arrow-layer" id="introArrowLayer1"><svg class="intro-arrows-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"><path class="intro-arrow-path" id="introArrowPath1" d="M 668 162 C 782 154, 820 248, 750 272 C 694 290, 686 214, 752 216 C 820 218, 868 352, 718 424"/><path class="intro-arrow-head" id="introArrowHead1" d="M 740 391 L 718 424 L 757 427"/></svg></div><div class="intro-arrow-layer" id="introArrowLayer2"><svg class="intro-arrows-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"><path class="intro-arrow-path" id="introArrowPath2" d="M 332 162 C 218 154, 180 248, 250 272 C 306 290, 314 214, 248 216 C 180 218, 132 352, 282 424"/><path class="intro-arrow-head" id="introArrowHead2" d="M 260 391 L 282 424 L 243 427"/></svg></div></div></div>`;
}
let introScrollHandler=null,introRAF=0,introController=null;
function bindIntroScroll(){
 if(introController){const previous=introController;previous.dispose();homeMotionControllers.delete(previous);}
 if(introScrollHandler){window.removeEventListener?.('scroll',introScrollHandler);window.removeEventListener?.('resize',introScrollHandler);introScrollHandler=null;}
 if(introRAF){cancelAnimationFrame(introRAF);introRAF=0;}
 const headerEl=document.querySelector?.('.sidebar.site-header');
 const navEl=$('nav');
 const sliderEl=navEl?.querySelector?.('.nav-slider');
 const brandEl=document.querySelector?.('.header-brand-row .brand');
 const track=$('introTrack');
 const dStage=$('discoverIntroStage');
 let fly=$('flyingBrand');
 const clearHeaderState=()=>{
  if(fly){fly.style.opacity='0';fly.style.filter='none';}
  if(headerEl){
   headerEl.classList.remove('intro-header-morph');headerEl.inert=false;
   ['opacity','pointerEvents','background','borderColor','boxShadow','backdropFilter'].forEach(p=>headerEl.style[p]='');
   headerEl.style.removeProperty('-webkit-backdrop-filter');
   headerEl.style.removeProperty('--intro-active-reveal');
   const row=headerEl.querySelector('.header-brand-row');if(row)row.style.borderRightColor='';
  }
  if(navEl){
   navEl.style.opacity='';navEl.style.pointerEvents='';navEl.style.clipPath='';
   navEl.querySelectorAll('.nav').forEach(button=>{button.style.opacity='';button.style.transform='';});
  }
  if(sliderEl)sliderEl.style.opacity='';
  if(brandEl)brandEl.style.opacity='1';
 };
 clearHeaderState();
 if(!track){
  return;
 }
 if(!fly){
  fly=document.createElement('div');
  fly.id='flyingBrand';
  fly.setAttribute('aria-hidden','true');
  document.body.appendChild(fly);
 }
 fly.className='flying-nav-pill';
 fly.innerHTML='<span class="flying-nav-label">AI Compass</span>';

 const steps=dStage?[...dStage.querySelectorAll('.intro-step')]:[];
 const arrowDefs=[
  {layer:$('introArrowLayer1'),p:$('introArrowPath1'),h:$('introArrowHead1'),mid:2.10,drawStart:1.68,drawEnd:2.28,outEnd:3.00},
  {layer:$('introArrowLayer2'),p:$('introArrowPath2'),h:$('introArrowHead2'),mid:3.00,drawStart:2.58,drawEnd:3.18,outEnd:3.90}
 ].map(a=>{
  const len=(a.p&&typeof a.p.getTotalLength==='function')?a.p.getTotalLength():580;
  if(a.p){a.p.style.strokeDasharray=String(len);a.p.style.strokeDashoffset=String(len);}
  if(a.h){a.h.style.opacity='0';}
  if(a.layer){a.layer.style.opacity='0';}
  return {...a,len};
 });
 const seFrame=$('seFrame'),seHead=$('seHeadline');
 const centers=[1.65, 2.55, 3.45];
 const maxPos=9.90;
 const brandRowEl=headerEl?.querySelector?.('.header-brand-row');
 const navBtns=navEl?[...navEl.querySelectorAll('.nav')]:[];
 // Read the normal label opacity without inheriting a previous reveal transition.
 if(headerEl)headerEl.classList.add('intro-header-morph');
 const navOpacities=navBtns.map(button=>Number(getComputedStyle(button).opacity));
 const dockEl=$('introSummaryDock'),flyLabel=fly.querySelector('.flying-nav-label');
 const write=motionStyleWriter();
 let geometry=null,geometryDirty=true,disposed=false,wasLocked=false;
 const measure=()=>{
  const vw=window.innerWidth||1440,vh=window.innerHeight||900;
  const rect=track.getBoundingClientRect();
  const headerRect=headerEl?.getBoundingClientRect();
  const brandRect=brandEl?.getBoundingClientRect();
  const rowRect=brandRowEl?.getBoundingClientRect();
  const navRect=navEl?.getBoundingClientRect();
  const dockedTextW=brandRect?.width>20?brandRect.width:120;
  const hLeft=headerRect?.width>40?headerRect.left:24,hTop=headerRect?.height>20?headerRect.top:14;
  const hWidth=headerRect?.width>40?headerRect.width:Math.min(1080,vw-48),hHeight=headerRect?.height>20?headerRect.height:54;
  const stacked=!!(navRect&&rowRect&&navRect.top>=rowRect.bottom-2);
  // Read the final surface without changing geometry or allowing an intermediate paint.
  const morphing=headerEl?.classList.contains('intro-header-morph');
  if(morphing)headerEl.classList.remove('intro-header-morph');
  const surface=headerEl?getComputedStyle(headerEl):null;
  const headerSurface={background:surface?.background||'',borderColor:surface?.borderColor||'',boxShadow:surface?.boxShadow||'',backdropFilter:surface?.backdropFilter||'none',webkitBackdropFilter:surface?.getPropertyValue('-webkit-backdrop-filter')||'none',radius:parseFloat(surface?.borderTopLeftRadius)||0};
  if(morphing)headerEl.classList.add('intro-header-morph');
  geometry={vw,vh,top:rect.top+(window.scrollY||0),maxScroll:Math.max(1,track.offsetHeight+parseFloat(getComputedStyle(track).marginBottom)-vh),
   hLeft,hTop,hWidth,hHeight,stacked,headerSurface,
   dockedBrandW:stacked?Math.min(hWidth,dockedTextW+Math.max(28,2*((brandRect?.left||hLeft)-hLeft))):rowRect&&rowRect.right>hLeft+40?Math.max(dockedTextW+28,rowRect.right-hLeft):138,
   dockedBrandH:stacked?Math.min(hHeight,rowRect?.height||48):hHeight,
   brandX:(brandRect?.left||hLeft)-hLeft,brandY:(brandRect?.top||hTop)-hTop,
   brandW:dockedTextW,brandH:brandRect?.height||20,
   navFont:brandEl?parseFloat(getComputedStyle(brandEl).fontSize)||15.5:15.5,
   navTop:(navRect?.top||hTop)-hTop,navHeight:navRect?.height||42,
   navBounds:navBtns.map(button=>{
    const left=(navRect?.left||0)+button.offsetLeft-(navEl?.scrollLeft||0);
    const right=left+button.offsetWidth;
    return {left:Math.max(left,navRect?.left||left),right:Math.min(right,navRect?.right||right)};
   })};
  geometryDirty=false;
 };
 const readTarget=()=>Math.min(geometry.maxScroll,Math.max(0,(window.scrollY||0)-geometry.top))/geometry.maxScroll*maxPos;
 measure();
 orbitMaskMoving=false;
 let targetPos=readTarget(),smoothPos=targetPos,lastT=performance.now();
 const renderSteps=pos=>{
  const {vw,vh,hLeft,hTop,hWidth,hHeight,dockedBrandW,navFont}=geometry;
  // 1) Square moving-logo frame expands to fullscreen
  if(seFrame){
   const expT=Math.max(0,Math.min(1,pos/1.15));
   const expEase=expT*expT*(3-2*expT);
   const baseSz=vw<=640?Math.min(230,vw*0.54):Math.max(210,Math.min(310,vw*0.23));
   const curW=baseSz+(vw-baseSz)*expEase;
   const curH=baseSz+(vh-baseSz)*expEase;
   const rad=22*(1-expEase);
   const clipW=Number(curW.toFixed(1)),clipH=Number(curH.toFixed(1));
   if(clipW!==orbitClipWidth||clipH!==orbitClipHeight){orbitClipWidth=clipW;orbitClipHeight=clipH;orbitClipRevision++;}
   write(seFrame,'width',curW.toFixed(1)+'px');
   write(seFrame,'height',curH.toFixed(1)+'px');
   write(seFrame,'borderRadius',rad.toFixed(1)+'px');
   write(seFrame,'borderColor',`rgba(155,168,211,${(0.28*(1-expEase)).toFixed(3)})`);
  }
  // 2) SINIR TANIMA fades upward
  if(seHead){
   const ht=Math.max(0,Math.min(1,(pos-0.08)/0.98));
   const hEase=0.5-0.5*Math.cos(Math.PI*ht);
   write(seHead,'opacity',String((1-hEase).toFixed(3)));
   write(seHead,'transform',`translateY(${(-hEase*44).toFixed(1)}px) scale(${(1+hEase*0.05).toFixed(3)})`);
  }
  // 3) Hayal et -> Aracini sec -> Olustur glide continuously and smoothly without pausing
  steps.forEach((el,i)=>{
   const delta=pos-centers[i];
   const span=0.88;
   const u=Math.max(-1,Math.min(1,delta/span));
   const absU=Math.abs(u);
   const travel=Math.round(vh*0.44);
   const ty=-u*travel;
   const opacity=absU>=1?0:Math.max(0,Math.min(1,1-Math.pow(absU,2.2)));
   write(el,'opacity',opacity.toFixed(3));
   write(el,'transform',`translate3d(0,${ty.toFixed(1)}px,0)`);
   write(el,'filter','none');
   write(el,'pointerEvents','none');
  });
  // 3b) Scroll-locked curly loop arrows: draw downward ahead of incoming text, travel upward glued to both texts, fade smoothly at top via mask
  const arrowTravel=Math.round(vh*0.44);
  arrowDefs.forEach(a=>{
   if(!a.layer||!a.p)return;
   // Exact same upward velocity as .intro-step so arrow stays locked to the words above and below it
   const uArrow=(pos-a.mid)/0.88;
   const tyArrow=-uArrow*arrowTravel;
   write(a.layer,'transform',`translate3d(0,${tyArrow.toFixed(1)}px,0)`);
   const drawT=Math.max(0,Math.min(1,(pos-a.drawStart)/(a.drawEnd-a.drawStart)));
   const drawEase=drawT<0.5?2*drawT*drawT:1-Math.pow(-2*drawT+2,2)/2;
   write(a.p,'strokeDashoffset',(a.len*(1-drawEase)).toFixed(2));
   let op=0;
   if(pos>=a.drawStart-0.02&&pos<=a.outEnd){
    if(pos<a.drawStart+0.10)op=(pos-(a.drawStart-0.02))/0.12;
    else if(pos>a.outEnd-0.28)op=Math.max(0,(a.outEnd-pos)/0.28);
    else op=1;
   }
   write(a.layer,'opacity',Math.max(0,Math.min(1,op)).toFixed(3));
   if(a.h){
    const hOp=drawT<=0.86?0:Math.min(1,(drawT-0.86)/0.08);
    write(a.h,'opacity',hOp.toFixed(3));
   }
  });
  // 4) The brand stays opaque while labels lead the growing navigation surface.
  const pillInStart=3.68,pillInEnd=4.66;
  const moveStart=5.04,moveEnd=5.70;
  const stretchStart=5.70,stretchEnd=6.55;
  const locked=pos>=stretchEnd;
  const bigW=Math.min(268,Math.max(198,vw*0.34));
  const bigH=Math.max(66,Math.min(82,vh*0.105));
  const navPillW=dockedBrandW;
  const bigFont=Math.max(22,Math.min(29,bigH*0.36));
  const startLeft=(vw-bigW)*0.5;
  const startTop=(vh-bigH)*0.5;
  if(headerEl){headerEl.classList.toggle('intro-header-morph',!locked);headerEl.inert=!locked;}
  const placeLabel=(progress,width,height)=>{
   if(!flyLabel)return;
   write(flyLabel,'left',(geometry.brandX*progress).toFixed(2)+'px');
   write(flyLabel,'top',(geometry.brandY*progress).toFixed(2)+'px');
   write(flyLabel,'width',(width+(geometry.brandW-width)*progress).toFixed(2)+'px');
   write(flyLabel,'height',(height+(geometry.brandH-height)*progress).toFixed(2)+'px');
  };
  // 5) Gather all 24 cards into spinning 3D circular wheel
  orbitGatherTarget=Math.max(0,Math.min(1,(pos-6.55)/0.95));
  // 6) Fly those EXACT SAME 24 cards from wheel into upright left grid & slide metallic glass dock from right
  orbitFanTarget=Math.max(0,Math.min(1,(pos-7.95)/1.00));
  if(dockEl){
   const dT=Math.max(0,Math.min(1,(pos-8.15)/0.95));
   const dEase=1-Math.pow(1-dT,3);
   write(dockEl,'opacity',dEase.toFixed(3));
   const dockX=(vw<=780?-50:0)+(1-dEase)*118;
   write(dockEl,'transform',`translate3d(${dockX.toFixed(2)}%, -50%, 0)`);
   write(dockEl,'pointerEvents',dT>0.60?'auto':'none');
  }

  if(pos<pillInStart){
   write(fly,'opacity','0');write(fly,'filter','none');write(fly,'transform','none');
   if(headerEl){write(headerEl,'opacity','0');write(headerEl,'pointerEvents','none');}
   if(brandRowEl)write(brandRowEl,'borderRightColor','transparent');
   if(navEl){write(navEl,'opacity','0');write(navEl,'pointerEvents','none');write(navEl,'clipPath','');}
   if(sliderEl)write(sliderEl,'opacity','0');
   if(headerEl)write(headerEl,'--intro-active-reveal','0');
   navBtns.forEach(button=>{write(button,'opacity','0');write(button,'transform','none');});
   if(brandEl)write(brandEl,'opacity','0');
  }else if(pos<=moveStart){
   const t=Math.max(0,Math.min(1,(pos-pillInStart)/(pillInEnd-pillInStart)));
   const depthEase=Math.pow(t,1.15);
   const zScale=0.22+0.78*depthEase;
   const blur=(1-depthEase)*14;
   const op=t<0.24?t/0.24:1;
   write(fly,'left',startLeft.toFixed(1)+'px');write(fly,'top',startTop.toFixed(1)+'px');
   write(fly,'width',bigW.toFixed(1)+'px');write(fly,'height',bigH.toFixed(1)+'px');
   write(fly,'fontSize',bigFont.toFixed(1)+'px');
   ['background','borderColor','boxShadow','backdropFilter','borderRadius'].forEach(property=>write(fly,property,''));
   write(fly,'webkitBackdropFilter','');
   placeLabel(0,bigW,bigH);
   write(fly,'transform',`perspective(950px) scale(${zScale.toFixed(3)})`);
   write(fly,'filter',blur>0.15?`blur(${blur.toFixed(2)}px)`:'none');write(fly,'opacity',op.toFixed(3));
   if(headerEl){write(headerEl,'opacity','0');write(headerEl,'pointerEvents','none');}
   if(brandRowEl)write(brandRowEl,'borderRightColor','transparent');
   if(navEl){write(navEl,'opacity','0');write(navEl,'pointerEvents','none');write(navEl,'clipPath','');}
   if(sliderEl)write(sliderEl,'opacity','0');
   if(headerEl)write(headerEl,'--intro-active-reveal','0');
   navBtns.forEach(button=>{write(button,'opacity','0');write(button,'transform','none');});
   if(brandEl)write(brandEl,'opacity','0');
  }else if(!locked){
   const mt=Math.max(0,Math.min(1,(pos-moveStart)/(moveEnd-moveStart)));
   const mEase=0.5-0.5*Math.cos(Math.PI*mt);
   const st=Math.max(0,Math.min(1,(pos-stretchStart)/(stretchEnd-stretchStart)));
   const sEase=0.5-0.5*Math.cos(Math.PI*st);
   const curLeft=startLeft+(hLeft-startLeft)*mEase;
   const curTop=startTop+(hTop-startTop)*mEase;
   const midH=bigH+(geometry.dockedBrandH-bigH)*mEase;
   const curH=midH+(hHeight-midH)*Math.min(1,st*4);
   const curFont=bigFont+(navFont-bigFont)*mEase;
   const midW=bigW+(navPillW-bigW)*mEase;
   const curW=midW+(hWidth-midW)*sEase;
   write(fly,'left',curLeft.toFixed(1)+'px');write(fly,'top',curTop.toFixed(1)+'px');
   write(fly,'width',curW.toFixed(1)+'px');write(fly,'height',curH.toFixed(1)+'px');
   write(fly,'fontSize',curFont.toFixed(1)+'px');write(fly,'transform','none');write(fly,'filter','none');
   placeLabel(mEase,bigW,bigH);
   // One solid label owns the flight and expansion. No overlapping opacity ramps.
   write(fly,'opacity','1');
   ['background','borderColor','boxShadow','backdropFilter','webkitBackdropFilter'].forEach(property=>write(fly,property,st>0?geometry.headerSurface[property]:''));
   write(fly,'borderRadius',geometry.stacked?(22*(1-sEase)+geometry.headerSurface.radius*sEase).toFixed(1)+'px':'');
   if(headerEl){write(headerEl,'opacity',st>0?'1':'0');write(headerEl,'pointerEvents','none');}
   if(brandEl)write(brandEl,'opacity','0');
   if(navEl){write(navEl,'opacity',st>0?'1':'0');write(navEl,'clipPath','');write(navEl,'pointerEvents','none');}
   const lead=Math.min(28,Math.max(14,(hWidth-navPillW)*0.035));
   const revealRight=curLeft+curW+lead;
   const rowProgress=geometry.stacked?Math.max(0,Math.min(1,(curH-geometry.navTop+4)/geometry.navHeight)):1;
   const rowReveal=rowProgress*rowProgress*(3-2*rowProgress);
   let firstReveal=0,activeReveal=0;
   navBtns.forEach((button,index)=>{
    const bounds=geometry.navBounds[index];
    const progress=st>0&&bounds.right>bounds.left?Math.max(0,Math.min(1,(revealRight-bounds.left)/Math.max(1,bounds.right-bounds.left))):0;
    const reveal=progress*progress*(3-2*progress)*rowReveal;
    write(button,'opacity',(reveal*navOpacities[index]).toFixed(3));
    write(button,'transform',`translate3d(0,${((1-reveal)*4).toFixed(2)}px,0)`);
    if(index===0)firstReveal=reveal;
    if(button.classList.contains('active'))activeReveal=reveal;
   });
   if(sliderEl)write(sliderEl,'opacity',activeReveal.toFixed(3));
   if(headerEl)write(headerEl,'--intro-active-reveal',activeReveal.toFixed(3));
   if(brandRowEl)write(brandRowEl,'borderRightColor',firstReveal>0?`color-mix(in srgb, var(--border) ${Math.round(firstReveal*100)}%, transparent)`:'transparent');
  }else{
   // Atomically replace the fully formed visual pill with the real navigation.
   write(fly,'opacity','0');write(fly,'pointerEvents','none');
   if(headerEl){write(headerEl,'opacity','1');write(headerEl,'pointerEvents','auto');}
   if(brandRowEl)write(brandRowEl,'borderRightColor','');
   if(navEl){write(navEl,'opacity','1');write(navEl,'clipPath','');write(navEl,'pointerEvents','auto');}
   if(sliderEl)write(sliderEl,'opacity','');
   if(headerEl)write(headerEl,'--intro-active-reveal','');
   navBtns.forEach(button=>{write(button,'opacity','');write(button,'transform','');});
   if(brandEl)write(brandEl,'opacity','1');
   if(!wasLocked)syncNavSlider(false);
  }
  wasLocked=locked;
  orbitWake?.();
 };
 const tick=now=>{
  introRAF=0;
  if(disposed||page!=='home'||!track.isConnected||document.hidden)return;
  if(geometryDirty)measure();
  targetPos=readTarget();
  const dt=Math.max(0,Math.min(0.05,(now-lastT)/1000));lastT=Math.max(lastT,now);
  const factor=1-Math.exp(-6.2*dt);
  smoothPos=motionPaused?targetPos:smoothPos+(targetPos-smoothPos)*factor;
  if(Math.abs(targetPos-smoothPos)<0.0008){
   smoothPos=targetPos;orbitMaskMoving=false;renderSteps(smoothPos);return;
  }
  orbitMaskMoving=smoothPos<1.15||targetPos<1.15;
  renderSteps(smoothPos);
  introRAF=requestAnimationFrame(tick);
 };
 const wake=()=>{
  if(disposed)return;
  if(document.hidden||page!=='home'||!track.isConnected){if(introRAF)cancelAnimationFrame(introRAF);introRAF=0;return;}
  if(!introRAF){orbitMaskMoving=true;lastT=performance.now();introRAF=requestAnimationFrame(tick);}
 };
 const onScroll=()=>wake();
 const invalidate=()=>{geometryDirty=true;wake();};
 introScrollHandler=onScroll;
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',invalidate,{passive:true});
 let observer=null;
 if(typeof ResizeObserver!=='undefined'){
  observer=new ResizeObserver(invalidate);
  [track,headerEl,brandRowEl,navEl].filter(Boolean).forEach(el=>observer.observe(el));
 }
 const controller={wake,invalidate,dispose(){
  disposed=true;if(introRAF)cancelAnimationFrame(introRAF);introRAF=0;
  window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',invalidate);observer?.disconnect();
  clearHeaderState();
  if(introScrollHandler===onScroll)introScrollHandler=null;
  if(introController===controller)introController=null;
 }};
 introController=controller;homeMotionControllers.add(controller);
 renderSteps(smoothPos);
}
let ideaScrollHandler=null,ideaRAF=0,ideaController=null;
// Orthographic sphere and orbital plane. Static artwork remains available without WebGL.
function makeOrbit87(host){
 let gl,canvas,program,texture,buffer,timeLoc,viewLoc,frame=0,elapsed=0,prev=0,p=0,active=false,broken=false,dirty=true;
 let x=0,y=0,tx=0,ty=0,touched=0,boost=0,scale=1,slow=0,frames=0;
 const vertex=`attribute vec2 coord;varying vec2 uv;
 void main(){uv=coord*vec2(3.36,1.8666667);gl_Position=vec4(coord,0.,1.);}`;
 const fragment=`precision highp float;
 varying vec2 uv;uniform sampler2D lut;uniform float time;uniform vec4 view;
 float noise(vec2 q){return texture2D(lut,q).r;}
 void main(){
 float roll=view.x,tilt=view.y;
 vec2 q=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*uv;
 float r=length(q), t=time;
 float edge=1.-smoothstep(1.49,1.86,abs(uv.y));
 float z=sqrt(max(0.,1.-r*r));
 float aa=view.z;
 // Rotating photosphere with a turbulent luminous limb.
 vec3 s=vec3(q,z);
 float a=t*.115+view.x*1.6;
 vec2 surface=vec2(s.x*cos(a)+s.z*sin(a),s.y*cos(tilt)-s.z*sin(tilt));
 float gran=noise(surface*.16+vec2(0.,t*.006))*.55+noise(surface*.55)*.3+noise(surface*1.2)*.15;
 vec2 ray=q/max(r,.01);
 float plume=noise(ray*.12+t*.002)*.55+noise(ray*.45-t*.003)*.3+noise(q*.8)*.15;
 float limb=r-1.-(plume-.5)*.046;
 float mask=1.-smoothstep(-aa,aa,limb);
 float halo=exp(-abs(limb)*9.)*(.35+.55*plume)+.21*exp(-abs(limb)*3.);
 float light=halo+mask*(.79+.22*gran+.09*z);
 light+=.09*exp(-abs(limb-.105)*68.)+.04*exp(-abs(limb-.173)*94.);
 // Intersect the viewing ray with the tilted equatorial plane.
 float si=sin(tilt),co=cos(tilt);
 vec2 plane=vec2(q.x,q.y/si);
 float depth=-plane.y*co;
 float d=length(plane);
 float disk=smoothstep(.78,1.12,d)*(1.-smoothstep(2.45,3.23,d));
 float front=smoothstep(-.025,.025,depth-z);
 float visible=mix(1.,front,mask);
 float w=atan(plane.y,plane.x+.00001)*.15915494;
 float phase=w-t*.092*inversesqrt(max(.35,d*d*d))+.11*d;
 float lanes=noise(vec2(d*.24,.4))*.54+noise(vec2(d*.068,.6))*.46;
 float flow=noise(vec2(d*.049,phase))*.65+noise(vec2(d*.22,phase*2.))*.35;
 float density=(.22+.72*lanes+.23*flow)*exp(-.70*max(0.,d-1.));
 float arcs=exp(-abs(d-1.19)*80.)*.38+exp(-abs(d-1.79)*78.)*.22+exp(-abs(d-2.33)*88.)*.18;
 float dust=pow(max(0.,noise(vec2(d*.36,phase*3.))),10.);
 float belt=disk*(density+arcs+.56*dust);
 float haze=exp(-abs(q.y)*6.)*max(0.,1.-abs(q.x)*.31);
 light+=haze*.25;
 light=mix(light,light*max(.25,1.-disk*.66)+belt,visible);
 // Fine equatorial dust and the dark central aperture.
 float band=(1.-smoothstep(.16,.48,abs(q.y)/(.7+si*2.)))*(1.-smoothstep(.28,.94,r));
 float grain=noise(q*vec2(.69,1.82)+vec2(t*.022,0.));
 light=mix(light,.40+.64*grain,.82*band);
 light+=.19*exp(-abs(r-.096)*93.);
 light*=smoothstep(.073-aa,.073+aa,r);
 light*=edge*(1.-smoothstep(3.08,3.35,abs(uv.x)));
 light*=1.+view.w*.12;
 float alpha=max(clamp(light,0.,1.),mask);
 gl_FragColor=vec4(vec3(min(light,1.)),alpha);
 }`;
 function init(){
  canvas=document.createElement('canvas');
  gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL unavailable');
  program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'coord');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  timeLoc=gl.getUniformLocation(program,'time');viewLoc=gl.getUniformLocation(program,'view');
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  const pixels=new Uint8Array(512*512);let seed=317;
  for(let i=0;i<pixels.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pixels[i]=seed>>>24}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,512,512,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,pixels);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  canvas.addEventListener('webglcontextlost',fallback);host.append(canvas)
 }
 function fallback(){
  broken=true;cancelAnimationFrame(frame);frame=0;
  host?.classList.remove('live-orbit');canvas?.remove();canvas?.removeEventListener('webglcontextlost',fallback);
  if(gl){if(texture)gl.deleteTexture(texture);if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program)}
 }
 function tick(now){
  frame=0;
  if(!active||broken||!host.isConnected)return;
  try{
   if(!gl)init();
   const delta=prev?now-prev:16;
   if(delta<15)return schedule();
   prev=now;const dt=Math.min(delta,50)*.001;
   if(++frames>12&&delta>25)slow++;
   if(frames>=42){if(slow>16&&scale>.57){scale*=.75;dirty=true}frames=slow=0}
   if(dirty){
    dirty=false;
    const w=Math.round(Math.min(host.clientWidth*Math.min(1.6,devicePixelRatio||1),innerWidth<760?920:1500)*scale);
    if(w>0&&w!==canvas.width){canvas.width=w;canvas.height=Math.round(w*5/9);gl.viewport(0,0,w,canvas.height)}
   }
   if(now-touched>2600)tx=ty=0;
   const f=1-Math.exp(-dt*5.6);
   x+=(tx-x)*f;y+=(ty-y)*f;boost*=Math.exp(-dt*2.5);elapsed+=dt*(1+boost*1.8);
   const roll=.155*x+.032*Math.sin(elapsed*.47)+.045*Math.sin(p*14);
   const tilt=.174+.034*Math.sin(elapsed*.66)+.072*y+.024*Math.cos(p*17)+boost*.042;
   gl.uniform1f(timeLoc,elapsed);gl.uniform4f(viewLoc,roll,tilt,4.5/canvas.width,boost);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(!host.classList.contains('live-orbit'))host.classList.add('live-orbit');
  }catch(e){fallback();return}
  schedule()
 }
 function schedule(){
  if(!host||broken)return;
  if(!active||p<.035||p>.76){cancelAnimationFrame(frame);frame=prev=0;return}
  if(!frame)frame=requestAnimationFrame(tick)
 }
 function aim(e){
  if(!active||p<.095||p>.56||!e.isPrimary)return;
  tx=e.clientX/innerWidth*2-1;ty=Math.max(-1,Math.min(1,(e.clientY/innerHeight-.4)*2));touched=performance.now();
  if(e.type==='pointerdown'&&Math.abs(tx)<.8&&Math.abs(ty)<.5)boost=1
 }
 function release(){tx=ty=0}
 for(const type of ['pointermove','pointerdown'])window.addEventListener(type,aim,{passive:true});
 window.addEventListener('blur',release);
 return {progress(value){p=value;schedule()},visible(value){active=value;if(host)host.classList.toggle('live-orbit',!!gl&&!broken&&active);schedule()},
 resize(){dirty=true;schedule()},dispose(){fallback();for(const type of ['pointermove','pointerdown'])window.removeEventListener(type,aim);window.removeEventListener('blur',release)}}
}


function bindIdeaScroll(){
 if(ideaController){const previous=ideaController;previous.dispose();homeMotionControllers.delete(previous);}
 if(ideaScrollHandler){window.removeEventListener?.('scroll',ideaScrollHandler);window.removeEventListener?.('resize',ideaScrollHandler);ideaScrollHandler=null;}
 if(ideaRAF){cancelAnimationFrame(ideaRAF);ideaRAF=0;}
 const track=$('ideaTrack'),head=$('ideaHeadlineLayer'),cardsWrap=$('ideaCardsLayer');
 if(!track||!head||!cardsWrap)return;
 const seqCards=[...cardsWrap.querySelectorAll('.idea-seq-card')];
 const space=track.querySelector('.idea-space');
 const distant=space?.querySelector('.sky-far'),near=space?.querySelector('.sky-near'),star=space?.querySelector('.sky-object');
 const gallery= document.querySelector('#introTrack .intro-sticky');
 const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
 const planet=makeOrbit87(star);
 const placeSky=p=>{
  planet.progress(p);
  if(!distant||!near||!star)return;
  write(distant,'transform','translate3d(0,'+(-3*p).toFixed(3)+'%,0)');
  write(near,'transform','translate3d(0,'+(-8*p).toFixed(3)+'%,0)');
  const t=clamp((p-.118)/.208);
  const growth=t*t*t*(10+t*(6*t-15));
  write(star,'transform','translate3d(-50%,-50%,0) scale('+(0.022+growth*.978).toFixed(5)+')');
  write(star,'opacity',(clamp((p-.088)*23)*(1-.83*clamp((p-.35)/.28))).toFixed(3));
 };
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const easeOut=t=>1-Math.pow(1-t,3);
 const write=motionStyleWriter();
 let geometryDirty=true,disposed=false,trackTop=0,total=1,lastProgress=null,lastStatic=null;
 let screenH=1;
 const skyProgress=()=>clamp(((window.scrollY||0)-trackTop)/screenH,-1,total/screenH);
 const measure=()=>{screenH=Math.max(1,window.innerHeight);const rect=track.getBoundingClientRect();trackTop=rect.top+(window.scrollY||0);total=Math.max(1,track.offsetHeight-window.innerHeight);geometryDirty=false;};
 const renderIdea=()=>{
  ideaRAF=0;
  if(disposed||page!=='home'||!track.isConnected||document.hidden)return;
  if(geometryDirty){
   syncSky();planet.resize();track.style.setProperty('--sky-width',document.documentElement.clientWidth+'px');
   track.style.setProperty('--original-grid',track.clientWidth+'px');
  }
  if(motionPaused){
   write(gallery,'opacity','');write(distant,'opacity','');write(near,'opacity','');
   placeSky(.31);
   if(lastStatic!==true){
    track.classList.remove('hold-sky');track.classList.add('idea-static');write(head,'transform','');write(head,'opacity','');
    seqCards.forEach(el=>{write(el,'transform','');write(el,'opacity','');write(el,'pointerEvents','');});
    write(cardsWrap,'pointerEvents','');lastStatic=true;lastProgress=null;geometryDirty=true;
   }
   return;
  }
  if(lastStatic!==false){track.classList.remove('idea-static');lastStatic=false;geometryDirty=true;}
  if(geometryDirty)measure();
  const offset=skyProgress();
  if(offset===lastProgress)return;
  lastProgress=offset;
  const entry=clamp(offset+1);
  const p=clamp(offset*screenH/total);
  // Anchor only the sky while the three foreground cards leave in normal flow.
  track.classList.toggle('hold-sky',p>=.55);
  // The far texture has an opaque base. Bring it in only after the stars fill the viewport.
  write(gallery,'opacity',entry===0?'':(1-smooth(entry/.94)).toFixed(4));
  write(near,'opacity',smooth((entry-.055)/.28).toFixed(4));
  write(distant,'opacity',smooth(p/.065).toFixed(4));


  placeSky(p);

  // Headline sweeps right -> center -> left off-screen (p: 0.04 -> 0.56)
  const hp=clamp((p-0.04)/0.52,0,1);
  // Subtle ease so it glides gracefully across center while moving continuously right->left
  const hx=105 - hp*215; // +105vw -> 0vw -> -110vw
  let hOp=1;
  if(p<0.04)hOp=0;
  else if(hp<0.12)hOp=hp/0.12;
  else if(hp>0.82)hOp=Math.max(0,(1-hp)/0.18);
  write(head,'transform',`translate3d(${hx.toFixed(2)}vw,0,0)`);
  write(head,'opacity',hOp.toFixed(3));
  write(head,'pointerEvents','none');

  // As soon as headline crosses center heading left (p >= 0.30), cards enter one by one sequentially
  const starts=[0.30,0.46,0.62];
  const dur=0.28;
  let anyVisible=false;
  seqCards.forEach((el,i)=>{
   const cp=clamp((p-starts[i])/dur,0,1);
   const e=easeOut(cp);
   const cx=(1-e)*108; // +108vw -> 0vw
   const op=cp<=0?0:clamp(cp/0.28,0,1);
   write(el,'transform',`translate3d(${cx.toFixed(2)}vw,0,0)`);
   write(el,'opacity',op.toFixed(3));
   write(el,'pointerEvents',cp>0.45?'auto':'none');
   if(cp>0.01)anyVisible=true;
  });
  write(cardsWrap,'pointerEvents',anyVisible?'auto':'none');
 };
 const wake=()=>{
  if(disposed)return;
  if(document.hidden||page!=='home'||!track.isConnected){if(ideaRAF)cancelAnimationFrame(ideaRAF);ideaRAF=0;return;}
  if(!ideaRAF)ideaRAF=requestAnimationFrame(renderIdea);
 };
 const onScroll=()=>{if(geometryDirty||!motionPaused&&lastProgress!==skyProgress())wake();};
 const invalidate=()=>{geometryDirty=true;lastProgress=null;wake();};
 let inView=false;
 const syncSky=()=>{const active=inView&&!document.hidden&&!motionPaused;space?.classList.toggle('sky-active',active);planet.visible(active)};
 const skyObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  if(disposed)return;
  inView=entries.some(entry=>entry.isIntersecting);syncSky();
 }):null;
 if(space)skyObserver?.observe(space);
 document.addEventListener('visibilitychange',syncSky);
 ideaScrollHandler=onScroll;
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',invalidate,{passive:true});
 let observer=null;
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(invalidate);observer.observe(track);}
 const controller={wake:invalidate,invalidate,dispose(){
  disposed=true;if(ideaRAF)cancelAnimationFrame(ideaRAF);ideaRAF=0;
  window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',invalidate);observer?.disconnect();
  planet.dispose();skyObserver?.disconnect();document.removeEventListener('visibilitychange',syncSky);
  if(ideaScrollHandler===onScroll)ideaScrollHandler=null;
  if(ideaController===controller)ideaController=null;
 }};
 ideaController=controller;homeMotionControllers.add(controller);
 renderIdea();
}
// Geometry is read only on layout changes. A single frame updates the visible sequence.
function bindToolStage(){
 const stage=document.querySelector('.home-tools-stage');
 const grid=stage?.querySelector('.tool-grid'),title=stage?.querySelector('.section-heading');
 if(!grid||!title)return;
 const cards=[...grid.querySelectorAll('.tool-card')];
 if(!cards.length)return;
 let docked=false;
 const pin=document.createElement('div'),win=document.createElement('div');
 pin.className='tool-pin';win.className='tool-window';
 stage.append(pin);pin.append(title,win);win.append(grid);
 const header=document.querySelector('.site-header'),write=motionStyleWriter();
 let raf=0,dirty=true,disposed=false,start=0,run=0,layout=[],shifts=[],last=null,enabled=false;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
 function measure(){
  dirty=false;last=null;
  enabled=!motionPaused&&innerHeight>=460;
  stage.classList.toggle('is-sequenced',enabled);
  if(!enabled){
   docked=false;title.classList.remove('docked');write(grid,'transform','');
   cards.forEach(c=>{write(c,'opacity','');write(c,'translate','');c.classList.remove('arriving')});
   return;
  }
  const top=Math.max(80,(header?.offsetHeight||64)+30);
  const room=Math.max(150,innerHeight-top-title.offsetHeight-16);
  let h=Math.min(room,grid.offsetHeight+20);
  // Align the top clip with a row gap when a preceding row leaves only a sliver.
  const limit=grid.offsetHeight+20-h;
  if(limit>0)for(const c of cards){
   const left=c.offsetTop+c.offsetHeight-limit;
   if(left>0&&left<32&&h-left>c.offsetHeight+20){h-=left+1;break}
  }
  const maxLift=Math.max(0,grid.offsetHeight+20-h);
  const rows=[...new Set(cards.map(c=>c.offsetTop))];
  const cols=cards.filter(c=>c.offsetTop===0).length||1;
  const step=Math.min(155,Math.max(100,innerHeight*.145));
  const duration=step*1.65;
  let cursor=12,lift=0;
  shifts=[];layout=[];
  for(const row of rows){
   const members=cards.filter(c=>c.offsetTop===row);
   const height=Math.max(...members.map(c=>c.offsetHeight));
   const dest=Math.min(maxLift,Math.max(0,row+height+20-h));
   if(dest>lift){
    const travel=dest-lift;
    const at=Math.max(0,cursor-step*.15,shifts.length?shifts[shifts.length-1].at+shifts[shifts.length-1].len:0);
    const len=Math.max(110,travel);
    shifts.push({at,len,lift,travel});
    cursor=at+Math.max(0,len-duration*.86);
    lift=dest;
   }
   for(const c of members){
    layout.push({c,at:cursor,len:duration,distance:Math.max(54,h-row+lift),row,height});
    cursor+=step;
   }
   cursor+=cols===1?0:step*.55;
  }
  run=Math.ceil(Math.max(cursor-step+duration,...shifts.map(s=>s.at+s.len))+Math.min(170,h*.22));
  stage.style.setProperty('--tools-top',top+'px');
  stage.style.setProperty('--tools-window',h+'px');
  stage.style.setProperty('--tools-run',run+'px');
  start=stage.getBoundingClientRect().top+scrollY+parseFloat(getComputedStyle(stage).paddingTop)-top;
 }
 function render(){
  raf=0;if(disposed||!stage.isConnected||document.hidden)return;
  if(dirty)measure();
  if(!enabled)return;
  const d=Math.max(0,Math.min(run,scrollY-start));
  const atTop=scrollY>=Math.ceil(start);
  if(atTop!==docked){docked=atTop;title.classList.toggle('docked',docked)}
  if(d===last)return;last=d;
  let lift=0;
  for(const s of shifts){
   if(d<=s.at)break;
   lift=s.lift+s.travel*ease(clamp((d-s.at)/s.len));
  }
  write(grid,'transform',lift?'translate3d(0,-'+lift.toFixed(2)+'px,0)':'');
  for(const item of layout){
   const c=item.c,k=clamp((d-item.at)/item.len);
   write(c,'opacity',k===1?'':String(ease(clamp(k*1.65)).toFixed(3)));
   write(c,'translate',k===1?'':'0 '+(item.distance*Math.pow(1-k,2.35)).toFixed(2)+'px');
   c.classList.toggle('arriving',k<.8);
  }
 }
 function wake(){
  if(!raf&&!disposed&&!document.hidden)raf=requestAnimationFrame(render)
 }
 function scroll(){
  if(dirty||enabled&&(docked!==(scrollY>=Math.ceil(start))||last!==Math.max(0,Math.min(run,scrollY-start))))wake()
 }
 function invalidate(){dirty=true;wake()}
 function focus(e){
  if(!enabled||!e.target.matches(':focus-visible'))return;
  const item=layout.find(o=>o.c.contains(e.target));
  if(!item)return;
  const rect=item.c.getBoundingClientRect(),r=win.getBoundingClientRect();
  if(item.c.classList.contains('arriving')||rect.top<r.top||rect.bottom>r.bottom)
   window.scrollTo({top:start+item.at+item.len+1,behavior:'instant'});
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(invalidate):null;
 for(const el of [grid,title,header,$('ideaTrack')])if(el)observer?.observe(el);
 window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',invalidate);
 stage.addEventListener('focusin',focus);
 homeMotionControllers.add({invalidate,wake:invalidate,dispose(){
  disposed=true;cancelAnimationFrame(raf);observer?.disconnect();stage.removeEventListener('focusin',focus);
  window.removeEventListener('scroll',scroll);window.removeEventListener('resize',invalidate);
 }});
 render();
}

function home(){
 const groups=categories().map(([id])=>({id,label:catName(id),value:tools.filter(t=>purposeMatch(t,id)).length})).sort((a,b)=>b.value-a.value);
 const spotlights=[{id:'coding',cls:'code',ey:['FİKİRDEN ÜRÜNE','FROM IDEA TO PRODUCT'],title:['Birlikte kodlayalım.','Let’s build something.'],desc:['İlk satırdan son dokunuşa.','From the first line to the final touch.'],names:['Cursor','GitHub Copilot','Claude Code']},{id:'image',cls:'create',ey:['HAYAL GÜCÜNE ALAN AÇ','ROOM FOR IMAGINATION'],title:['Aklındakini görünür yap.','Make your ideas visible.'],desc:['Bir fikri bin farklı biçimde anlat.','A thousand ways to express one idea.'],names:['Midjourney','Adobe Firefly','Canva']},{id:'research',cls:'research',ey:['MERAKLA BAŞLA','START WITH CURIOSITY'],title:['Soruların peşinden git.','Follow your questions.'],desc:['Bilgiyi bul. Bağlantıları keşfet.','Find knowledge. Discover connections.'],names:['Perplexity','NotebookLM','Consensus']}];
 return `${introHTML()}
 <section class="idea-track" id="ideaTrack" aria-label="${tr('Bir fikirle başla.','Start with an idea.')}">
  <div class="idea-sticky">
   <div class="idea-space" aria-hidden="true">
    <div class="sky-far"></div>
    <div class="sky-near"></div>
    <div class="sky-object"><i class="sky-trails"></i><i class="sky-belt"></i></div>
   </div>
   <div class="idea-headline-layer" id="ideaHeadlineLayer">
    <span class="eyebrow">${tr('BUGÜN NE ÜRETMEK İSTERSİN?','WHAT WILL YOU CREATE TODAY?')}</span>
    <h2 class="idea-big-title">${tr('Bir fikirle başla.','Start with an idea.')}</h2>
   </div>
   <div class="idea-cards-layer" id="ideaCardsLayer">
    <div class="spotlight-grid">${spotlights.map((x,idx)=>`<button class="spotlight-card theme-${x.cls} idea-seq-card" data-idea-idx="${idx}" data-cat="${x.id}"><div class="spotlight-copy"><div class="spotlight-copy-head"><span class="eyebrow">${tr(...x.ey)}</span><h3>${tr(...x.title)}</h3><p>${tr(...x.desc)}</p></div><span class="spotlight-cta">${tr('Araçları keşfet','Explore tools')}${icon('arrow')}</span></div><div class="spotlight-art" aria-hidden="true"><span class="art-orbit"></span>${x.names.map(toolByName).filter(Boolean).map((t,i)=>`<div class="art-logo art-logo-${i}">${logoHTML(t,'spotlight-logo',true)}</div>`).join('')}<span class="art-spark">✦</span></div></button>`).join('')}</div>
   </div>
  </div>
 </section>
 <section class="home-tools-stage"><div class="section-heading"><h2>${tr('TANIŞMAYA DEĞER ARAÇLAR','TOOLS WORTH MEETING')}</h2></div>${cards(['ChatGPT','Claude','Gemini','Perplexity','Cursor','GitHub Copilot','Midjourney','NotebookLM'].map(toolByName).filter(Boolean))}</section>
 `;
}

// Keep the catalogue field and legacy shell input on the same query without
// replacing the focused input while results are being updated.
function syncCatalogSearch(){
 for(const id of ['search','catalogSearch']){
  const input=$(id);if(input&&input.value!==filters.query)input.value=filters.query;
 }
 const clear=$('clearCatalogSearch');if(clear)clear.hidden=!filters.query;
 const hint=$('catalogSearchHint');if(hint)hint.hidden=!!filters.query;
}
function clearCatalogQuery(){
 filters.query='';renderCatalogResults();$('catalogSearch')?.focus();
}
function catalogSearchWords(value){
 return folded(value).match(/[\p{L}\p{N}]+(?:[+#]+)?/gu)||[];
}
function catalogSearchTools(query){
 if(!String(query||'').trim())return tools;
 const terms=catalogSearchWords(query);if(!terms.length)return [];
 const key=terms.join('');
 const names=tools.map(tool=>({tool,key:catalogSearchWords(tool.name).join('')}));
 // Resolve names against the whole catalogue before applying other filters.
 // A description mentioning an alternative must not impersonate that tool.
 const exact=names.filter(entry=>entry.key===key);
 if(exact.length)return exact.map(entry=>entry.tool);
 // Generic categories such as video/audio/research remain discovery queries,
 // even when a product name contains the same word (e.g. InVideo AI).
 const phrase=' '+terms.join(' ')+' ';
 const categoryQuery=terms.some(term=>!['ve','and','ai'].includes(term))&&tools.some(tool=>
  [tool.category_tr,tool.category_en].some(label=>(' '+catalogSearchWords(label).join(' ')+' ').includes(phrase)));
 if(!categoryQuery){
  const partial=names.filter(entry=>entry.key.includes(key));
  if(partial.length)return partial.map(entry=>entry.tool);
 }
 // Match whole words or word beginnings within one field, not arbitrary
 // substrings or phrases accidentally formed across different languages.
 const labels=new Map(categories());
 return tools.filter(tool=>[tool.name,tool.category_tr,tool.category_en,tool.description_tr,tool.description_en,...(tool.additional_category_ids||[]).flatMap(id=>labels.get(id)||[])].some(value=>{
  const words=catalogSearchWords(value);
  return terms.every(term=>words.some(word=>word.startsWith(term)));
 }));
}
function filteredTools(){
 return catalogSearchTools(filters.query).filter(t=>(!filters.cat||purposeMatch(t,filters.cat))&&(!filters.detail||hasStats(t)===(filters.detail==='detailed'))&&(!filters.price||accessGroup(t)===filters.price)).sort((a,b)=>filters.sort==='za'?b.name.localeCompare(a.name,language):filters.sort==='detail'?Number(hasStats(b))-Number(hasStats(a))||a.name.localeCompare(b.name,language):a.name.localeCompare(b.name,language));
}
function renderCatalogResults(){
 syncCatalogSearch();
 const list=filteredTools();
 const labels={query:filters.query.trim(),cat:filters.cat?catName(filters.cat):'',price:filters.price?accessLabel(filters.price):'',detail:filters.detail?(filters.detail==='detailed'?tr('Grafik verisi olanlar','With chart data'):tr('Grafik verisi olmayanlar','Without chart data')):''};
 const chips=Object.entries(labels).filter(([,v])=>v).map(([key,value])=>`<button class="filter-chip" data-clear-filter="${key}" aria-label="${esc(tr('Filtreyi kaldır: ','Remove filter: ')+value)}">${esc(value)}${icon('close')}</button>`).join('');
 $('results').innerHTML=`<div class="results-heading"><p role="status"><strong>${list.length}</strong> ${tr('araç','tools')}<span class="results-total"> / ${tools.length}</span></p>${chips?`<div class="active-filters">${chips}</div>`:`<span class="results-hint">${tr('Keşfet. Kaydet. Karşılaştır.','Explore. Save. Compare.')}</span>`}</div>${selected.length?`<div class="compare-strip"><span>${icon('compare')}<strong>${selected.length}</strong> ${tr('araç seçildi','tools selected')}</span><div><button class="text-button" id="clearCompare">${tr('Temizle','Clear')}</button><button class="primary" data-page="compare" ${selected.length<2?'disabled':''}>${tr('Yan yana karşılaştır','Compare side by side')}${icon('arrow')}</button></div></div>`:''}${list.length?cards(list):`<div class="panel empty-state">${icon('search')}<h2>${tr('Biraz farklı arayalım','Try another search')}</h2><p>${tr('Aramanı kısaltabilir veya seçtiğin filtreleri temizleyebilirsin.','Try a shorter search or clear your selected filters.')}</p><button class="primary" data-reset>${tr('Filtreleri temizle','Clear filters')}</button></div>`}`;
 document.querySelectorAll('.category-ribbon [data-cat]').forEach(el=>{const active=filters.cat===el.dataset.cat;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active))});
 const all=$('allCategories');if(all){all.classList.toggle('active',!filters.cat);all.setAttribute('aria-pressed',String(!filters.cat))}
 enhanceView();
}
function catalog(){
 const backBtn=catalogReturnPage==='compare'?`<button type="button" class="ctx-back-btn" id="catalogBackBtn" data-page="compare">← ${tr('Karşılaştırmaya dön','Back to compare')}</button>`:'';
 return `${backBtn}<section class="catalog-masthead"><div class="page-heading"><span class="eyebrow">${tr('SIRADAKİ FAVORİNİ BUL','FIND YOUR NEXT FAVORITE')}</span><h1>${tr('Araç kataloğu','Tool catalogue')}</h1><p>${tr('Fikrini ileri taşıyacak araçlarla tanış.','Meet the tools that take your ideas further.')}</p></div><div class="catalog-art" aria-hidden="true"><span class="catalog-art-ring"></span>${['ChatGPT','Figma','Claude'].map(toolByName).filter(Boolean).map((t,i)=>`<span class="catalog-float float-${i}">${logoHTML(t,'catalog-art-logo',true)}</span>`).join('')}<span class="catalog-art-spark">✦</span></div></section>
 <section class="catalog-search" role="search" aria-label="${tr('Katalogda ara','Search the catalogue')}">
  <label for="catalogSearch">${tr('Araç ara','Search tools')}</label>
  <div class="catalog-search-field">
   ${icon('search')}
   <input id="catalogSearch" type="search" value="${esc(filters.query)}" placeholder="${tr('Araç adı, kategori veya kullanım amacı ara...','Search by tool name, category or use case...')}" aria-controls="results" aria-keyshortcuts="/" autocomplete="off" spellcheck="false">
   <button type="button" id="clearCatalogSearch" aria-label="${tr('Aramayı temizle','Clear search')}" ${filters.query?'':'hidden'}>${icon('close')}</button>
   <kbd id="catalogSearchHint" aria-hidden="true" ${filters.query?'hidden':''}>/</kbd>
  </div>
 </section>
 <div class="filters catalog-filters"><label for="priceFilter">${tr('Erişim','Access')}<select id="priceFilter">${option('',tr('Tüm erişimler','All access'),filters.price)}${['free','mixed','paid'].map(k=>option(k,accessLabel(k),filters.price)).join('')}</select></label><label for="catFilter">${tr('Kullanım alanı','Use case')}<select id="catFilter">${option('',tr('Tüm kategoriler','All categories'),filters.cat)}${categoryOptions(filters.cat)}</select></label><label for="detailFilter">${tr('Grafik verisi','Chart data')}<select id="detailFilter">${option('',tr('Tüm araçlar','All tools'),filters.detail)}${option('detailed',tr('Grafik verisi olanlar','With chart data'),filters.detail)}${option('basic',tr('Grafik verisi olmayanlar','Without chart data'),filters.detail)}</select></label><label for="sortFilter">${tr('Sıralama','Sort')}<select id="sortFilter">${option('az','A–Z',filters.sort)}${option('za','Z–A',filters.sort)}${option('detail',tr('Grafikli araçları öncele','Prioritize tools with charts'),filters.sort)}</select></label><button class="reset-button" data-reset title="${tr('Tüm filtreleri temizle','Clear all filters')}">${icon('close')}<span>${tr('Sıfırla','Reset')}</span></button></div><div id="results"></div>`;
}

// Editorial functional tags, not measured performance or new survey data.

// The primary category still drives catalog statistics. Use cases can overlap.
function purposeMatch(t,p){return t.category_id===p||(t.additional_category_ids||[]).includes(p)}
function useCaseNames(t){return [t.category_id,...(t.additional_category_ids||[])].map(catName)}
function extraUseCases(t){
 const more=useCaseNames(t).slice(1);
 return more.length?'<p class="additional-uses"><strong>'+tr('Diğer kullanım alanları','Other use cases')+'</strong> · '+esc(more.join(' · '))+'</p>':'';
}

function comparisonSources(t){return (t.access_evidence||'').split('; ').join('\n');}
function fieldLinks(tool, field) {
  return (tool.field_sources[field] || []).map(s => tool.source_links[tool.sources.indexOf(s)]).filter(Boolean).join('\n');
}

function comparisonRows(toolsToCompare){
 const accessRank=t=>({free:2,mixed:1,paid:0}[accessGroup(t)]??-1);
 const accessScores=toolsToCompare.map(accessRank).filter(x=>x>=0);
 const maxAcc=accessScores.length?Math.max(...accessScores):-1,minAcc=accessScores.length?Math.min(...accessScores):-1;
 // The first four tuple fields remain plain data for Excel export. The final
 // field only describes how the same information is presented on screen.
 const rows=[
  [tr('Kullanım alanı','Use case'),t=>useCaseNames(t).join(' · '),false,null,'category'],
  [tr('Açıklama','Description'),t=>[field(t,'description'),field(t,'relation')].filter(Boolean).join(' '),false,null,'description'],
  [tr('Erişim','Access'),t=>[freeLabel(t),field(t,'pricing_scope')].filter(Boolean).join(' · '),false,t=>{const r=accessRank(t);if(r<0||maxAcc===minAcc)return null;return r===maxAcc?{type:'pos',text:tr('Avantajlı','Advantage')}:r===minAcc?{type:'neg',text:tr('Dezavantajlı','Disadvantage')}:null;},'access'],
  [tr('Ücretsiz katman','Free tier'),t=>{const g=accessGroup(t);return g==='free'||g==='mixed'?tr('Var','Available'):g==='paid'?tr('Yok (Ücretli)','None (Paid)'):'';},false,t=>{const g=accessGroup(t);return g==='free'||g==='mixed'?{type:'pos',text:tr('Var','Available')}:g==='paid'?{type:'neg',text:tr('Yok','None')}:null;},'flag'],
  [tr('API desteği','API support'),t=>t.api_available===true?tr('Var','Available'):t.api_available===false?tr('Yok','Not available'):'',false,t=>t.api_available===true?{type:'pos',text:tr('Var','Available')}:t.api_available===false?{type:'neg',text:tr('Yok','No')}:null,'flag'],
  [tr('Açık kaynak','Open source'),t=>t.open_source===true?tr('Açık kaynak','Open source'):t.open_source===false?tr('Kapalı kaynak','Closed source'):'',false,t=>t.open_source===true?{type:'pos',text:tr('Açık kaynak','Open source')}:t.open_source===false?{type:'neg',text:tr('Kapalı kaynak','Closed')}:null,'flag'],
  [tr('Grafik ve veri desteği','Chart data'),t=>[surveyData(t).length?tr('Anket sonuçları','Survey results'):'',metricData(t).some(m=>m.metric!=='repository_activity')?tr('Pazar göstergeleri','Market indicators'):'',metricData(t).some(m=>m.metric==='repository_activity')?tr('Geliştirici topluluğu','Developer community'):''].filter(Boolean).join(' · '),false,null,'charts'],
  [tr('Yapabildikleri','Capabilities'),t=>(t['catalog_features_'+language]||[]).join(' • '),false,null,'features'],


  [tr('Platform','Platform'),t=>clean(t['platform_'+language]||t.platform),false,null,'platform'],
  [tr('Benzer araçlar','Similar tools'),t=>(t.alternatives||[]).map(id=>toolById(id)?.name).filter(Boolean).join(' • '),false,null,'alternatives'],
  [tr('Resmî site','Official website'),t=>t.website||'',true,null,'source'],
  [tr('Durum değişikliği','Product update'),t=>t.lifecycle_source||t.provider_change_source||'',true,null,'source']
 ];
 return rows.map(([label,get,isSource,judge,kind])=>[label,toolsToCompare.map(t=>get(t)||''),isSource,judge?toolsToCompare.map(t=>judge(t)):null,kind]).filter(([,values])=>values.some(Boolean));
}

function comparisonFacts(items,cls=''){
 const values=items.map(value=>clean(value)).filter(Boolean);
 return values.length?`<ul class="cmp-facts${cls?' '+cls:''}">${values.map(value=>`<li>${esc(value)}</li>`).join('')}</ul>`:'';
}
function comparisonParts(value){
 // Split only explicit list separators, preserving sentences, decimal numbers,
 // product names and URLs exactly as written in the catalogue.
 return String(value||'').split(/\r?\n|\s*[;•]\s*/).map(value=>value.trim()).filter(Boolean);
}
function comparisonCellBody(tool,value,kind,isSource,badge){
 if(!value)return '';
 if(kind==='flag'&&badge)return '';
 if(isSource){
  const refs=value.split('\n').map(ref=>ref.trim()).filter(Boolean);
  return refs.length?`<ul class="cmp-facts cmp-sources">${refs.map(ref=>`<li>${url(ref)?link(ref,tool.sources[tool.source_links.indexOf(ref)]||new URL(ref).hostname):esc(ref)}</li>`).join('')}</ul>`:'';
 }
 if(kind==='plans'){
  const plans=(tool.access_plans||[]).map(plan=>{
   const name=field(plan,'name'),access=field(plan,'access'),limit=field(plan,'limit');
   if(!name&&!access&&!limit)return '';
   const note=access&&access!==name?`<span class="cmp-plan-access">${esc(access)}</span>`:'';
   return `<li>${name?`<strong class="cmp-plan-title">${esc(name)}</strong>`:''}${note}${comparisonFacts(comparisonParts(limit),'cmp-plan-details')}</li>`;
  }).filter(Boolean);
  return plans.length?`<ul class="cmp-facts cmp-plans">${plans.join('')}</ul>`:'';
 }
 let items;
 if(kind==='description')items=[field(tool,'description'),field(tool,'relation')];
 else if(kind==='features')items=tool['catalog_features_'+language]||[];
 else if(kind==='alternatives')items=(tool.alternatives||[]).map(id=>toolById(id)?.name||'');
 else if(kind==='access')items=[freeLabel(tool),...comparisonParts(field(tool,'pricing_scope'))];
 else if(kind==='charts')items=value.split(' · ');
 else items=comparisonParts(value);
 return comparisonFacts(items);
}

function compare(){
 const list=selected.map(toolById).filter(Boolean);
 if(list.length<2)return heading('Araç Karşılaştırma','Compare tools','Katalogdan en az iki araç seç.','Select at least two tools from the catalogue.')+`<div class="panel"><p>${tr('En az iki araç seçmelisin.','Select at least two tools.')}</p><button data-page="catalog">${tr('Kataloğa git','Go to catalogue')}</button></div>`;
 const rows=comparisonRows(list);
 const badgeHTML=badge=>badge?`<div class="cmp-badge cmp-${badge.type}"><span class="cmp-mark" aria-hidden="true">${badge.type==='pos'?'✓':'✕'}</span><span>${esc(badge.text)}</span></div>`:'';
 return heading('Araç Karşılaştırma','Compare tools','Özellikleri ve avantaj/dezavantajları yan yana incele.','Review features and pros/cons side by side.')+`
 <div class="actions compare-actions">
  <button id="compareAddTool">+ ${tr('Araç ekle','Add tools')}</button>
  <button id="exportCompare">${tr("Excel'de görüntüle",'View in Excel')}</button>
  <button id="clearCompare">${tr('Tümünü kaldır','Clear selection')}</button>
  <div class="cmp-legend"><span class="cmp-badge cmp-pos"><span class="cmp-mark" aria-hidden="true">✓</span>${tr('Avantajlı / Mevcut','Advantage / Available')}</span><span class="cmp-badge cmp-neg"><span class="cmp-mark" aria-hidden="true">✕</span>${tr('Dezavantajlı / Yok','Disadvantage / Unavailable')}</span></div>
 </div>
 <div class="table-wrap compare-table" role="region" tabindex="0" aria-label="${tr('Seçili araçların karşılaştırması','Comparison of selected tools')}">
  <table><thead><tr><th scope="col">${tr('Özellik','Feature')}</th>${list.map(tool=>`<th scope="col"><div class="cmp-tool-head">${logoHTML(tool,'cmp-logo',true)}<span class="cmp-tool-name">${esc(tool.name)}</span><button type="button" data-compare="${esc(tool.id)}" aria-label="${esc(tool.name+' · '+tr('Karşılaştırmadan kaldır','Remove from comparison'))}">×</button></div></th>`).join('')}</tr></thead>
  <tbody>${rows.map(([label,values,isSource,judges,kind])=>`<tr><th scope="row">${esc(label)}</th>${values.map((value,index)=>{const badge=judges?judges[index]:null;return `<td class="${badge?'cell-'+badge.type:''}">${badgeHTML(badge)}${comparisonCellBody(list[index],value,kind,isSource,badge)}</td>`;}).join('')}</tr>`).join('')}</tbody></table>
 </div>`;
}

function statisticsPage(){if(!graph.key)graph.key=Object.keys(stats.general)[0];return heading('Veri Analizi ve İstatistikler','Data and statistics','Kaynak araştırmaları ayrı ayrı incele.','Explore the source studies separately.')+`<div class="panel"><div class="filters study-controls"><select id="graphKey" aria-label="${tr('Veri serisi','Dataset')}">${Object.entries(stats.general).map(([k,v])=>option(k,field(v,'title'),graph.key)).join('')}</select><div class="study-switch" role="group" aria-label="${tr('Gösterim','View')}">
 <button type="button" data-study-view="bar" aria-pressed="${graph.type==='bar'}" aria-controls="graphResults"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4h13M3 10h8M3 16h15" stroke-width="2.6"/></svg>${tr('Çubuk grafik','Bar chart')}</button>
 <button type="button" data-study-view="table" aria-pressed="${graph.type==='table'}" aria-controls="graphResults"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M2 8h16M2 12.5h16M9 8v9"/></svg>${tr('Tablo','Table')}</button>
 </div><button id="exportGraph">${tr("Excel'de görüntüle",'View in Excel')}</button></div><div id="graphResults"></div></div>`}

function graphLabel(r){return r[`label_${language}`]||r.label}

function drawStats(){
 const d=stats.general[graph.key];
 if(!d)return;
 const rows=d.results.map(r=>({label:graphLabel(r),value:r.percentage,count:r.count}));
 const title=esc(field(d,'title'));
 const content=graph.type==='table'
  ? `<div class="table-wrap study-table"><table aria-label="${title}">
    <thead><tr><th scope="col">${tr('Etiket','Label')}</th><th scope="col">${tr('Sayı','Count')}</th><th scope="col">${tr('Oran','Share')}</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><th scope="row">${esc(r.label)}</th><td>${r.count}</td><td>${r.value}%</td></tr>`).join('')}</tbody></table></div>`
  : bars(rows);
 document.querySelectorAll('[data-study-view]').forEach(b=>b.setAttribute('aria-pressed',String(graph.type===b.dataset.studyView)));
 $('graphResults').innerHTML=`<h2>${title}</h2><ul class="study-facts muted">
  <li>${tr('Kaynak','Source')}: <strong>${esc(stats.sources[d.source]?.name||d.source)}</strong></li>
  <li>${tr('Örneklem büyüklüğü','Sample size')}: <strong>n=${d.total_responses}</strong></li>
  <li>${tr('Seçim türü','Selection type')}: <strong>${d.multiple_choice?tr('Çoklu seçim','Multiple choice'):tr('Tek seçim / kayıt','Single choice / record')}</strong></li>
 </ul>${content}${d.question?`<p class="muted">${esc(d.question)}</p>`:''}`;
}

function sources(){return heading('Veri Kaynakları ve Yöntem','Data sources and methodology','Katalog kaynakları ve araştırma yöntemi.','Catalogue sources and methodology.')+`<div class="panel"><h2>${tr('Yöntem ve sınırlamalar','Method and limitations')}</h2><p>${esc(field(stats.methodology,'denominator'))}</p><p>${esc(field(stats.methodology,'limitations'))}</p><p>${tr('Sunucu modunda anonim değerlendirmeler ortak olarak gösterilir; çevrimdışı önizleme yereldir. Kullanıcı puanları anket sonuçlarını etkilemez.','Server mode shares anonymous reviews; offline preview is local. User ratings do not affect survey results.')}</p><p>${tr('Marmara Üniversitesi · Yazılım Mühendisliği Temelleri · Yapay Zekâ Araç Öneri ve Karşılaştırma Sistemi','Marmara University · Software Engineering Fundamentals · AI Tool Recommendation and Comparison System')}</p>${link('https://github.com/KeremKilicgedik/Proje-Marmara','GitHub')}</div>
 <details class="panel subsection"><summary>${tr('Görseller ve lisanslar','Images and licences')}</summary>
 <p>${tr('Markalar sahiplerine aittir. Her görselin kaynak ve lisans kaydı aşağıda yer alır.','Trademarks belong to their owners. Source and licence details are listed for each image.')}</p>
 ${tools.map(t=>'<p>'+esc(t.name)+' · '+esc(t.logo_info.license)+' '+(url(t.logo_info.source)?link(t.logo_info.source,tr('Kaynak','Source')):'')+'</p>').join('')}</details>${Object.values(stats.sources||{}).map(s=>`<div class="panel subsection"><h2>${esc(s['name_'+language]||s.name)}</h2><p>${esc(s['license_'+language]||s.license)}</p>${link(s.url,tr('Kaynağı incele','View source'))} ${s.license_url?link(s.license_url,tr('Lisans','License')):''}</div>`).join('')}`}

function link(v,label){const u=url(v);return u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label||u)} ↗</a>`:''}

function personalRatings() {
  const saved = stored('compass_personal_ratings', null);
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
  const migrated = {};
  const previous = stored('compass_preview_reviews', []);
  const owner = storage.getItem('reviewerId');
  if (Array.isArray(previous)) {
    for (const record of previous) {
      if (record.reviewer === owner && typeof record.tool_id === 'string' && Number.isInteger(record.rating)) {
        migrated[record.tool_id] = {rating: record.rating, categories: record.categories || {}, comment: record.comment || ''};
      }
    }
  }
  storage.setItem('compass_personal_ratings', JSON.stringify(migrated));
  if (Array.isArray(previous)) storage.setItem('compass_preview_reviews', JSON.stringify(previous.filter(record => record.reviewer !== owner)));
  return migrated;
}

// The browser and API use the same local policy. Missing rules disable posting,
// while the catalogue and existing reviews remain readable.
let commentPolicy=null,commentPatterns=[];
function configureCommentPolicy(policy){
 if(!policy||policy.version!==1||policy.normalization?.form!=='NFKD'||!Array.isArray(policy.terms)||!policy.terms.length||typeof policy.separators!=='string'||!Number.isInteger(policy.max_separator_run)||policy.max_separator_run<1||policy.max_separator_run>4||!Number.isInteger(policy.max_letter_repeat)||policy.max_letter_repeat<1||policy.max_letter_repeat>4)throw Error('Invalid comment policy');
 const classEscape=value=>String(value).replace(/[\\\]\[\-^]/g,'\\$&');
 const join='['+classEscape(policy.separators)+']',patterns=policy.terms.map(term=>{
  if(typeof term!=='string'||!/^[a-z]+(?: [a-z]+)*$/.test(term))throw Error('Invalid comment policy term');
  const words=term.split(' ').map(word=>Array.from(word,letter=>'['+classEscape(letter+(policy.leet?.[letter]||''))+']{1,'+policy.max_letter_repeat+'}').join(join+'{0,'+policy.max_separator_run+'}'));
  return new RegExp('(?:^|[^a-z0-9])'+words.join(join+'{1,'+policy.max_separator_run+'}')+'(?![a-z0-9])');
 });
 commentPolicy=policy;commentPatterns=patterns;
}
function containsBlockedComment(value){
 if(!commentPolicy)return false;
 const plain=String(value||'').normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu,'').toLowerCase();
 const normalized=Array.from(plain,c=>commentPolicy.normalization.replacements?.[c]||c).join('');
 return commentPatterns.some(pattern=>pattern.test(normalized));
}
const blockedCommentMessage=()=>tr('Yorumun küfür veya hakaret içerdiği için yayımlanamadı. Lütfen bu ifadeleri düzenleyip tekrar gönder. Yazdıkların burada duruyor.','Your comment could not be published because it contains profanity or insults. Please edit those expressions and try again. Your draft is still here.');
const unavailableCommentPolicyMessage=()=>tr('Yorum kontrolü şu an yüklenemedi. Sayfayı yenileyip tekrar dene.','Comment checks could not be loaded. Refresh the page and try again.');

// One opposite-language translation per original comment, independent of UI language.
// The original review is never replaced in storage.
const commentTranslations=new Map(),commentTranslationLimit=128;
const normalizedComment=value=>String(value||'').replace(/\r\n?/g,'\n');
const commentTranslationKey=text=>normalizedComment(text);
const oppositeCommentLanguage=source=>source==='tr'?'en':source==='en'?'tr':'';
function rememberCommentTranslation(key,state){
 if(!commentTranslations.has(key)&&commentTranslations.size>=commentTranslationLimit){
  const oldest=[...commentTranslations].find(([,value])=>value.status!=='loading');
  if(oldest)commentTranslations.delete(oldest[0]);else return false;
 }
 commentTranslations.set(key,state);return true;
}
function commentTranslationStatus(state){
 if(!state)return '';
 if(state.status==='source')return tr('Yorumun dili:','Comment language:');
 if(state.status==='unavailable')return tr('Çeviri dosyaları yüklenemedi. Sayfayı yenileyip tekrar dene.','Translation files could not be loaded. Refresh the page and try again.');
 if(state.status==='error')return tr('Çeviri tamamlanamadı. Tekrar dene; sorun sürerse sayfayı yenile.','The translation could not be completed. Try again; if the problem continues, refresh the page.');
 if(state.status==='busy')return tr('Biraz sonra tekrar dene.','Try again shortly.');
 return '';
}
function commentTranslationContent(text,target,state){
 const translated=state?.status==='translated'&&state.showTranslated;
 let controls='';
 if(state?.status==='translated')controls='<button type="button" '+(translated?'data-comment-original':'data-comment-translate')+'>'+esc(translated?tr('Orijinali göster','Show original'):tr('Çeviriyi göster','Show translation'))+'</button>';
 else if(state?.status!=='source')controls='<button type="button" data-comment-translate '+(state?.status==='loading'?'disabled':'')+'>'+tr('Çevir','Translate')+'</button>';
 if(state?.status==='source')controls+='<span class="comment-source-options" role="group" aria-label="'+esc(tr('Yorumun dili','Comment language'))+'"><button type="button" data-comment-source="tr" lang="tr">Türkçe</button><button type="button" data-comment-source="en" lang="en">English</button></span>';
 const status=commentTranslationStatus(state);
 return '<p class="comment-original" dir="auto"'+(translated?' hidden':'')+'>'+esc(text)+'</p>'+
  '<p class="comment-translated" dir="auto"'+(target?' lang="'+target+'"':'')+(!translated?' hidden':'')+'>'+esc(state?.translatedText||'')+'</p>'+
  '<div class="comment-translation-controls">'+(translated?'<span class="comment-translation-label">'+tr('Otomatik çeviri','Machine translation')+'</span>':'')+controls+'</div>'+
  '<span class="comment-translation-status" role="status" aria-live="polite"'+(!status?' hidden':'')+'>'+esc(status)+'</span>';
}
function commentBodyHTML(value,reviewId=''){
 const text=normalizedComment(value);if(!text.trim())return '';
 const state=commentTranslations.get(commentTranslationKey(text)),target=state?.target||'',source=state?.source||'';
 return '<div class="comment-body" data-translation-target="'+target+'" data-translation-source="'+source+'" data-review-id="'+esc(reviewId||'')+'" aria-busy="'+String(state?.status==='loading')+'">'+commentTranslationContent(text,target,state)+'</div>';
}
function refreshCommentTranslation(text,state){
 if(commentTranslations.get(commentTranslationKey(text))!==state)return;
 document.querySelectorAll('.comment-body[data-translation-target]').forEach(body=>{
  if(normalizedComment(body.querySelector('.comment-original')?.textContent)!==text)return;
  const active=document.activeElement,focused=body.contains(active),focusAttr=focused?(active.hasAttribute('data-comment-original')?'data-comment-translate':state.status==='translated'&&state.showTranslated?'data-comment-original':'data-comment-translate'):'';
  body.dataset.translationTarget=state.target||'';body.dataset.translationSource=state.source||'';
  body.setAttribute('aria-busy',String(state.status==='loading'));body.innerHTML=commentTranslationContent(text,state.target||'',state);
  if(focused){const next=body.querySelector('['+focusAttr+']:not([disabled])')||body.querySelector('button:not([disabled]),a');if(next)next.focus({preventScroll:true});}
 });
}
function commentOperation(promise,signal){
 return new Promise((resolve,reject)=>{
  const abort=()=>{signal.removeEventListener('abort',abort);reject(new DOMException('Translation cancelled','AbortError'))};
  if(signal.aborted){abort();return}
  signal.addEventListener('abort',abort,{once:true});
  Promise.resolve(promise).then(value=>{signal.removeEventListener('abort',abort);resolve(value)},error=>{signal.removeEventListener('abort',abort);reject(error)});
 });
}
async function translateComment(body,chosenSource=''){
 if(!body)return;
 const text=normalizedComment(body.querySelector('.comment-original')?.textContent);
 if(!text.trim()||!['','en','tr'].includes(chosenSource))return;
 const key=commentTranslationKey(text),existing=commentTranslations.get(key);
 if(existing?.status==='loading')return;
 if(existing?.status==='translated'&&!chosenSource){existing.showTranslated=true;refreshCommentTranslation(text,existing);return}
 const source=chosenSource||existing?.source||'';
 const state={status:'loading',source,target:oppositeCommentLanguage(source),manualSource:!!chosenSource||!!existing?.manualSource,showTranslated:false};
 if(!rememberCommentTranslation(key,state))return;
 if([...commentTranslations.values()].filter(value=>value.status==='loading').length>4){state.status='busy';refreshCommentTranslation(text,state);return}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);
 refreshCommentTranslation(text,state);
 try{
  if(typeof window.AICompassTranslation?.translate!=='function')throw Error('Local translation files are missing');
  const result=await commentOperation(window.AICompassTranslation.translate(text,{source:state.source,signal:controller.signal}),controller.signal);
  if(!['tr','en'].includes(result.sourceLanguage)||result.targetLanguage!==oppositeCommentLanguage(result.sourceLanguage))throw Error('Invalid translation direction');
  if(typeof result.translatedText!=='string'||!result.translatedText.trim()||result.translatedText.length>4000)throw Error('Invalid translation response');
  if(containsBlockedComment(result.translatedText))throw Error('Translation did not pass comment checks');
  state.source=result.sourceLanguage;state.target=result.targetLanguage;
  state.translatedText=result.translatedText.trim();state.provider=result.provider;state.status='translated';state.showTranslated=true;
 }catch(error){state.status=error.code==='translation_needs_language'?'source':'error'}
 finally{clearTimeout(timer);refreshCommentTranslation(text,state)}
}
function showOriginalComment(body){
 if(!body)return;
 const text=normalizedComment(body.querySelector('.comment-original')?.textContent),state=commentTranslations.get(commentTranslationKey(text));
 if(state?.status==='translated'){state.showTranslated=false;refreshCommentTranslation(text,state)}
}

let communityRecords=[], reviewError='', communityVersion=0,reviewConfig={moderation_enabled:false,translation_enabled:false};
const publishedReviews=()=>communityRecords.filter(r=>(!r.status||r.status==='approved')&&!r.comment_blocked&&!containsBlockedComment(r.comment));
function criterionOptions(value){return option('overall',tr('Genel puan','Overall rating'),value)+categories().map(([k])=>option(k,catName(k),value)).join('')+Object.keys(criteria).map(k=>option(k,catName(k),value)).join('')}
function toolOptions(value){return option('',tr('Tüm araçlar','All tools'),value)+tools.map(t=>option(t.id,t.name,value)).join('')}
function starOptions(value,avg){if(!avg)return option('',tr('Tüm puanlar','All ratings'),value)+[5,4,3,2,1].map(n=>option(String(n),n+' ★',value)).join('');return option('',tr('Tüm puanlar','All ratings'),value)+[5,4.5,4,3.5,3,2.5,2,1.5].map(n=>{const num=language==='tr'?String(n).replace('.',','):String(n);return option(String(n),n===5?'5 ★':num+' ★ '+tr('ve üzeri','and up'),value);}).join('')}
function scoreOf(record,key){return key==='overall'?record.rating:record.categories?.[key]}
function average(list,key){const scores=list.map(r=>scoreOf(r,key)).filter(n=>Number.isInteger(n)&&n>=1&&n<=5);return {count:scores.length,value:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:0}}
function community(){
 return heading('Değerlendirmeler','Community reviews','Kullanıcı puanlarını, anonim yorumları keşfet ve araçları değerlendir.','Explore user ratings, anonymous comments, and review tools.')+
 '<div class="panel community-search-panel"><h2>'+tr('ARAÇ ARA VE DEĞERLENDİR','SEARCH & REVIEW A TOOL')+'</h2><div class="community-rate-bar"><input type="search" id="communityRateSearch" placeholder="'+tr('Değerlendirmek istediğin aracı ara (ör. ChatGPT, Cursor, Midjourney)...','Search for a tool to review (e.g. ChatGPT, Cursor, Midjourney)...')+'" autocomplete="off"></div><div id="communityRateResults" class="community-rate-results"></div></div>'+
 '<section id="communityFeed" class="community-feed"></section>';
}
function renderCommunitySearch(q=''){
 const box=$('communityRateResults');if(!box)return;
 const query=folded(q).trim();
 if(!query){
  box.innerHTML='<p class="muted community-rate-hint">'+tr('Puan vermek veya yorum yazmak için yukarıdan bir araç adı arat.','Search a tool name above to rate or write a review.')+'</p>';
  return;
 }
 const byName=(a,b)=>a.name.localeCompare(b.name,language);
 let list=tools.filter(t=>folded(t.name).startsWith(query)).sort(byName);
 if(!list.length)list=tools.filter(t=>folded(t.name).includes(query)).sort(byName);
 if(!list.length)list=tools.filter(t=>folded([...useCaseNames(t),field(t,'description')].join(' ')).includes(query)).sort(byName).slice(0,12);
 if(!list.length){
  box.innerHTML='<p class="muted">'+tr('Eşleşen araç bulunamadı.','No matching tools found.')+'</p>';
  return;
 }
 const revs=publishedReviews();
 box.innerHTML='<div class="community-rate-grid">'+list.map(t=>{
  const avg=average(revs.filter(r=>r.tool_id===t.id),'overall');
  const meta=avg.count?('★ '+avg.value.toLocaleString(language,{minimumFractionDigits:1,maximumFractionDigits:2})+'/5 · '+avg.count+' '+tr('oy','votes')):tr('Henüz değerlendirilmedi','Not rated yet');
  return `<button type="button" class="community-rate-item" data-rate-tool="${esc(t.id)}">${logoHTML(t)}<span class="community-rate-info"><strong>${esc(t.name)}</strong><small>${esc(catName(t.category_id))} · ${esc(meta)}</small></span><span class="community-rate-cta">${tr('Değerlendir','Review')}${icon('arrow')}</span></button>`;
 }).join('')+'</div>';
}
function commentHTML(r,key='overall',showTool=false){
 const t=toolById(r.tool_id);return '<article class="community-comment"><strong>'+ (showTool&&t?esc(t.name)+' · ':'')+tr('Anonim kullanıcı','Anonymous user')+' · ★ '+esc(scoreOf(r,key))+'/5</strong>'+commentBodyHTML(r.comment,r.review_id)+'<small>'+esc((r.updated_at||'').slice(0,10))+'</small></article>';
}
function refreshRanks(){
 const feed=$('communityFeed');if(!feed)return;
 if(reviewError){feed.innerHTML='<p class="muted community-empty">'+esc(reviewError)+'</p>';return;}
 const revs=publishedReviews();
 const rows=tools.map(tool=>{
  const toolRevs=revs.filter(r=>r.tool_id===tool.id);
  const overall=average(toolRevs,'overall');
  return {tool,toolRevs,...overall};
 }).filter(r=>r.count>0).sort((a,b)=>b.value-a.value||b.count-a.count||a.tool.name.localeCompare(b.tool.name,language));
 if(!rows.length){
  feed.innerHTML='<p class="muted community-empty">'+tr('Henüz değerlendirilmiş araç yok. Yukarıdan bir araç aratıp ilk değerlendirmeyi yapabilirsin.','No rated tools yet. Search for a tool above to add the first review.')+'</p>';
  return;
 }
 feed.innerHTML='<div class="community-feed-list">'+rows.map(({tool,toolRevs,count,value})=>{
  const score='★ '+value.toLocaleString(language,{minimumFractionDigits:1,maximumFractionDigits:2})+'/5';
  const critKeys=[...new Set(toolRevs.flatMap(r=>Object.keys(r.categories||{})))];
  const critBadges=critKeys.map(k=>{
   const a=average(toolRevs,k);
   return a.count?`<span class="community-crit-chip">${esc(catName(k))}: ★ ${a.value.toLocaleString(language,{minimumFractionDigits:1,maximumFractionDigits:2})}/5</span>`:'';
  }).filter(Boolean).join('');
  const comments=toolRevs.filter(r=>r.comment);
  const commentsBlock=comments.length?`<div class="community-tool-comments">${comments.map(r=>commentHTML(r,'overall',false)).join('')}</div>`:'';
  return `<article class="tool-card community-tool-entry" data-tool-card="${esc(tool.id)}"><div class="community-tool-head">${logoHTML(tool)}<div class="review-info"><small>${esc(catName(tool.category_id))}</small><h3><button data-tool="${esc(tool.id)}">${esc(tool.name)}</button></h3><div class="community-score-line"><span class="review-score">${score}</span><small>${count} ${tr('oy','votes')}</small></div>${critBadges?`<div class="community-crit-row">${critBadges}</div>`:''}</div><button type="button" class="community-rate-cta" data-rate-tool="${esc(tool.id)}">${tr('Değerlendir','Review')}${icon('arrow')}</button></div>${commentsBlock}</article>`;
 }).join('')+'</div>';
}
function reviewToken(){let token=storage.getItem('compass_review_token');if(!/^[a-f0-9]{64}$/.test(token||'')){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');storage.setItem('compass_review_token',token)}return token}
async function reviewRequest(method='GET',body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetch('/api/reviews',{method,signal:controller.signal,cache:'no-store',headers:{'X-Review-Token':reviewToken(),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(!response.ok){const details=await response.json().catch(()=>({}));const error=new Error('HTTP '+response.status);error.status=response.status;error.code=details.code;throw error}
  return response.json();
 }finally{clearTimeout(timer)}
}
async function syncReviews(){
 reviewError='';
 if(preview){communityRecords=Object.entries(personalRatings()).filter(([id])=>toolById(id)).map(([tool_id,r])=>{const blocked=containsBlockedComment(r.comment);return {...r,tool_id,mine:true,status:blocked?'rejected':'approved',comment_blocked:blocked}});return}
 try{const result=await reviewRequest();communityRecords=result.reviews.filter(r=>toolById(r.tool_id));reviewConfig=result.config||{moderation_enabled:false};}
 catch(e){communityRecords=[];reviewError=e.status===429?tr('Çok sayıda istek gönderildi. Biraz bekleyip tekrar aç.','Too many requests. Wait a moment and reopen this view.'):tr('Değerlendirmelere şu an ulaşılamıyor. Sunucu bağlantısını kontrol edip tekrar dene.','Reviews are temporarily unavailable. Check the server connection and try again.')}
}

async function loadCommunity(){const version=++communityVersion;await syncReviews();if(page==='community'&&version===communityVersion)refreshRanks()}

// GitHub Pages serves the JSON files but has no shared review API.
const preview = Boolean(window.AI_COMPASS_PREVIEW) || window.location?.hostname?.endsWith('.github.io') === true;
async function api(path) {
  if (window.AI_COMPASS_PREVIEW) return {'data.json':window.AI_COMPASS_DATA,'statistics.json':window.AI_COMPASS_STATS,'comment_policy.json':window.AI_COMPASS_COMMENT_POLICY}[path];
  const response = await fetch(path, {cache:'no-store'});
  if (!response.ok) throw Error('HTTP '+response.status);
  return response.json();
}

function render(homeEntry=''){
 stopHomeMotion();closeToolDropdowns();
 const c=$('content');document.body.dataset.page=page;
 if(page!=='home'){
  const h=document.querySelector('.sidebar.site-header');
  if(h){h.style.opacity='';h.style.background='';h.style.borderColor='';h.style.boxShadow='';h.style.backdropFilter='';h.style.pointerEvents='';}
  const nv=$('nav');
  if(nv){nv.style.opacity='';nv.style.pointerEvents='';nv.style.clipPath='';nv.querySelectorAll('.nav').forEach(el=>{el.style.opacity='';el.style.transform='';});}
  const b=document.querySelector('.header-brand-row .brand');if(b)b.style.opacity='1';
  const f=$('flyingBrand');if(f)f.style.opacity='0';
 }
 if(page==='home'){
  c.innerHTML=home();
  // Only a new Home entry chooses a starting phase. A language rerender keeps
  // its current scroll position, and the full intro remains available above.
  if(homeEntry){
   const gallery=homeEntry==='gallery',track=$('introTrack');
   orbitGatherTarget=orbitGatherSmooth=gallery?1:0;
   orbitFanTarget=orbitFanSmooth=gallery?1:0;
   const top=track?track.getBoundingClientRect().top+(window.scrollY||0):0;
   const start=gallery&&track?Math.max(0,top+track.offsetHeight+parseFloat(getComputedStyle(track).marginBottom)-window.innerHeight):0;
   window.scrollTo({top:start,left:0,behavior:'instant'});
  }
  homeVisited=true;
  bindIntroScroll();bindIdeaScroll();drawOrbit();bindToolStage();
 }else if(page==='catalog'){c.innerHTML=catalog();renderCatalogResults();}
 else if(page==='compare')c.innerHTML=compare();
 else if(page==='stats'){c.innerHTML=statisticsPage();drawStats();}
 else if(page==='community'){c.innerHTML=community();renderCommunitySearch('');loadCommunity();}
 else if(page==='favorites')c.innerHTML=heading('Favorilerim','Favorites','Kaydettiğin araçlar.','Your saved tools.')+cards(tools.filter(t=>favorites.includes(t.id)));
 else c.innerHTML=sources();
 enhanceView();
}

function section(title,body){return body ? `<section class="detail-section"><h2>${title}</h2>${body}</section>` : ''}

function list(a){return a?.length?`<ul>${a.filter(clean).map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:''}

function accessTable(t){
 const group=freeLabel(t);
 const label=group||tr('Veri setinde erişim türü belirtilmemiş.','Access type is unavailable in the dataset.');
 return '<div class="pricing-summary"><span class="tag">'+esc(label)+'</span></div>'+
  '<p>'+esc(accessScopeNote(t))+'</p>'+cardEvidence(t,'free_plan');
}
function surveySection(t){
 return surveyData(t).map(s=>{
  const rows=s.results?.length?s.results:[{label:s.survey_label||t.name,label_tr:s.survey_label_tr,label_en:s.survey_label_en,percentage:s.percentage,count:s.count}];
  const sourceURL=s.source_url||stats.sources[s.source_id]?.url;
  return `<article class="stat-block"><div class="stat-source">${icon('stats')}<span>${esc(s.source)}</span>${s.scope==='group'?`<span class="tag">${tr('Araç grubu','Tool group')}</span>`:''}</div><h3>${esc(field(s,'metric_title'))}</h3><ul class="chart-context study-facts"><li>${tr('Yanıtlayan kişi','Respondents')}: <strong>${s.total_responses}</strong></li><li>${s.selection_unknown?tr('Anket kapsamı aşağıda','See survey context below'):s.multiple_choice?tr('Birden çok seçenek işaretlenebilir','Multiple selections allowed'):tr('Tek seçim','Single selection')}</li></ul>${bars(rows.map(r=>({label:graphLabel(r),value:r.percentage,count:r.count})))}<p class="chart-interpretation">${esc(field(s,'interpretation'))}${s.verification==='retained_imported_aggregate'?' '+tr('Önceki sürümden korunan özet: kaynak ve aritmetik kontrol edildi; ham yanıtlar bu sürümde yeniden sayılamadı.','Retained summary: source and arithmetic checked; raw responses were not recounted in this release.'):''}</p>${link(sourceURL,tr('Araştırma ve yöntem','Study and methodology'))}</article>`;
 }).join('');
}
function metricChart(m){
 const rows=m.results.filter(r=>Number.isFinite(r.value));if(!rows.length)return '';
 if(m.unit!=='rank')return bars(rows.map(r=>({label:graphLabel(r),value:r.value})),Math.max(...rows.map(r=>r.value),1),m.unit==='count'?'':m.unit||'');
 const width=620,height=190,left=40,right=38,top=22,bottom=40,max=Math.max(m.rank_max||50,...rows.map(r=>r.value));
 const x=i=>rows.length===1?width/2:left+i*(width-left-right)/(rows.length-1),y=v=>top+(v-1)*(height-top-bottom)/Math.max(1,max-1);
 const ticks=[1,Math.round(max/2),max];
 return `<div class="rank-chart"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(field(m,'title')+': '+rows.map(r=>graphLabel(r)+' '+r.value).join(', '))}">${ticks.map(v=>`<line class="chart-gridline" x1="${left}" y1="${y(v)}" x2="${width-right}" y2="${y(v)}"/><text class="axis-label" x="${left-9}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}${rows.length>1?`<polyline class="rank-line" points="${rows.map((r,i)=>x(i)+','+y(r.value)).join(' ')}"/>`:''}${rows.map((r,i)=>`<circle class="rank-dot" cx="${x(i)}" cy="${y(r.value)}" r="5"/><text class="rank-value" x="${x(i)}" y="${Math.max(13,y(r.value)-12)}" text-anchor="middle">#${r.value}</text><text class="axis-label" x="${x(i)}" y="${height-11}" text-anchor="middle">${esc(graphLabel(r))}</text>`).join('')}</svg></div><div class="rank-values">${rows.map(r=>`<span><strong>#${r.value}</strong>${esc(graphLabel(r))}</span>`).join('')}</div>`;
}
function marketSection(t,kind='market'){return metricData(t).filter(m=>(m.metric==='repository_activity')===(kind==='community')).map(m=>`<article class="stat-block"><div class="stat-source">${icon('stats')}${esc(m.source)}</div><h3>${esc(field(m,'title'))}</h3>${[m.snapshot_date?esc(m.snapshot_date):'',esc(field(m,'population')),m.unit==='rank'?tr('Küçük sıra numarası daha üst sırayı gösterir.','A lower rank number means a higher position.'):'' ].filter(Boolean).map(v=>`<li>${v}</li>`).join('').replace(/^(.+)$/, '<ul class="chart-context study-facts">$1</ul>')}${metricChart(m)}<p class="chart-interpretation">${esc(field(m,'interpretation'))}</p>${link(m.source_url||stats.sources[m.source_id]?.url,tr('Gösterge kaynağı','Metric source'))}</article>`).join('')}

function picker(key,label){return `<div class="rating-row"><span>${esc(label)}</span><div class="star-picker" data-rating-key="${esc(key)}" role="group" aria-label="${esc(label)}">${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="${n}/5" aria-pressed="false">☆</button>`).join('')}${key==='overall'?'':`<button type="button" class="clear" data-star="0" aria-label="${tr('Puanı temizle','Clear rating')}">×</button>`}</div></div>`}

function reviewSection(t){return `<div id="reviewSummary" class="rating-summary">${tr('Yükleniyor...','Loading...')}</div><div id="reviewStatus" class="review-status" role="status"></div><div id="categoryAverages"></div><form class="review-form" id="reviewForm"><h3>${tr('Kişisel puanım','My rating')}</h3><label>${tr('Genel puan (zorunlu)','Overall rating (required)')}</label>${picker('overall',tr('Genel deneyim','Overall experience'))}<details><summary><strong>${tr('Kullanım alanına göre puanla (isteğe bağlı)','Rate by use case (optional)')}</strong></summary><p class="muted">${tr('Sadece denediğin alanları puanla. Boş bırakılan alanlar ortalamaya dahil edilmez.','Rate only areas you have tried. Unrated areas are excluded from averages.')}</p>${categories().map(([k])=>picker(k,catName(k))).join('')}</details><details><summary><strong>${tr('Dört değerlendirme ölçütü (isteğe bağlı)','Four review criteria (optional)')}</strong></summary>${Object.keys(criteria).map(k=>picker(k,catName(k))).join('')}</details><label for="comment">${tr('Yorum (isteğe bağlı)','Comment (optional)')}</label><textarea id="comment" maxlength="500" placeholder="${tr('Bu araç hakkındaki deneyimin...','Your experience with this tool...')}"></textarea><small id="chars">0/500</small><p class="muted">${tr('Önizlemede kayıtlar yereldir; sunucu modunda yorum ve puanın herkesçe görülebilir. Kişisel bilgi paylaşma.','Preview stores locally; in server mode your review and rating are public. Do not share personal information.')}</p><button type="submit" class="primary" id="submitReview" disabled>${tr('Puanı kaydet','Save rating')}</button><button type="button" id="deleteReview" disabled>${tr('Kendi değerlendirmemi sil','Delete my review')}</button><div id="reviewMessage" role="status"></div></form><div id="reviewList"></div>`}

function openTool(id,sourceCard=null,focusReview=false,isBack=false,fromSlide=false){
 const t=toolById(id);if(!t)return;
 if(!fromSlide)cancelModalSlide();
 closeToolDropdowns();
 const dlg=$('modal');
 const wasOpenNow=!!(dlg&&dlg.open);
 if(!wasOpenNow){modalOpener=sourceCard?.closest?.('.tool-card')?.querySelector('.card-title-open')||sourceCard||document.activeElement;}
 if(!wasOpenNow||!modalNavList.length){modalNavList=getModalNavList();}
 if(wasOpenNow&&modalId&&modalId!==id&&!isBack){modalHistory.push(modalId);}
 modalId=id;modalVersion++;reviewDraft={overall:0,categories:{},categoryComments:{}};
 updateModalSideNav();
 const backEl=$('modalBack');
 if(backEl){
  const prevId=modalHistory.length?modalHistory[modalHistory.length-1]:null;
  const prevTool=prevId?toolById(prevId):null;
  backEl.hidden=!prevTool;
  if(prevTool){backEl.title='← '+prevTool.name;backEl.setAttribute('aria-label',tr('Önceki araç: ','Previous tool: ')+prevTool.name);}
 }
 const features=t['catalog_features_'+language]||t.catalog_features_en||[],surveys=surveySection(t),metrics=marketSection(t),community=marketSection(t,'community'),access=accessTable(t);
 const official=(t.official_sources||[]).map(x=>typeof x==='string'?x:x.url).filter(url);
 const refs=[...new Map([...official.map(u=>[u,tr('Sağlayıcı kaynağı','Provider source')]),...(t.sources||[]).map((name,i)=>[t.source_links?.[i],name])].filter(([u])=>url(u)).map(([u,name])=>[u,{u,name}])).values()];
 const topAction=$('modalTopAction');
 if(topAction){topAction.innerHTML=link(t.website,tr('Resmî siteyi aç','Visit official website'));}
 const hasAnyStats=!!(surveys||metrics||community);
 const statsBlock=hasAnyStats
  ? `${surveys}${metrics}${community}`
  : `<div class="tb-plans-fallback">${access}</div>`;
 const statsHeading=hasAnyStats
  ? tr('Anket ve veri göstergeleri','Survey & data indicators')
  : tr('Erişim','Access');
 const listedAlts=new Set(t.alternatives||[]);const simItems=tools.filter(c=>c.id!==t.id&&c.recommendation_eligible&&c.access_status!=='inactive'&&(listedAlts.size?listedAlts.has(c.id):c.category_id===t.category_id)).sort((a,b)=>Number(listedAlts.has(b.id))-Number(listedAlts.has(a.id))).slice(0,4);
 const simHTML=simItems.length
  ? `<div class="tb-sim-list">${simItems.map(c=>`<button type="button" class="tb-sim-item" data-tool="${esc(c.id)}">${logoHTML(c,'tb-sim-logo',true)}<span class="tb-sim-name">${esc(c.name)}</span></button>`).join('')}</div>`
  : `<p class="muted">${tr('Bu kategoride benzer araç bulunamadı.','No similar tools found in this category.')}</p>`;
 const catOpts=categories().map(([k])=>`<option value="${esc(k)}">${esc(catName(k))}</option>`).join('');
 const reviewBentoHTML=`<div class="tb-reviews-grid">
  <form class="review-form tb-rate-box" id="reviewForm">
   <div class="tb-rate-head"><strong>${tr('Değerlendir','Rate')}</strong></div>
   <div class="tb-rate-cols">
    <div class="tb-rate-col">
     <span class="tb-rate-label">${tr('Genel','Overall')}</span>
     ${picker('overall',tr('Genel deneyim','Overall experience'))}
     <textarea id="comment" maxlength="500" placeholder="${tr('Genel deneyimin...','Your overall experience...')}"></textarea>
     <small id="chars">0/500</small>
    </div>
    <div class="tb-rate-col">
     <select id="bentoRatePurpose" class="tb-purpose-select" aria-label="${tr('Kullanım alanı seçin','Choose use case')}"><option value="">${tr('Kullanım alanı','Use case')}</option>${catOpts}</select>
     <div id="bentoPurposePicker" class="tb-purpose-picker-empty" aria-disabled="true">${picker('__none__',tr('Kullanım alanı','Use case'))}</div>
     <textarea id="purposeComment" maxlength="300" disabled placeholder="${tr('Önce kullanım alanı seçin...','Select a use case first...')}"></textarea>
     <small id="purposeChars">0/300</small>
    </div>
   </div>
   <div class="tb-rate-actions">
    <button type="submit" class="primary" id="submitReview" disabled>${tr('Puanı kaydet','Save rating')}</button>
    <button type="button" id="deleteReview" disabled>${tr('Değerlendirmemi sil','Delete review')}</button>
    <span id="reviewStatus" class="review-status" role="status"></span>
   </div>
   <div id="reviewMessage" role="status"></div>
  </form>
  <div class="tb-user-reviews">
   <h3>${tr('Kullanıcı Yorumları','User Reviews')}</h3>
   <select id="tbReviewFilter" class="tb-purpose-select" aria-label="${tr('Yorumları filtrele','Filter reviews')}"><option value="">${tr('Genel','General')}</option>${catOpts}</select>
   <div id="categoryAverages"></div>
   <div id="reviewList" class="tb-review-list"></div>
  </div>
 </div>`;
 $('details').innerHTML=`<div class="tb-modal">
  <div class="tb-row-top">
   <div class="tb-identity">
    ${logoHTML(t,'tool-icon tb-logo',true)}
    <div class="tb-id-text">
     <div class="tb-title-row"><h1 id="toolTitle">${esc(t.name)}</h1></div>
     <span class="tb-cat">${esc(catName(t.category_id))}</span>
     <div class="tb-identity-meta">
      <div class="tags">${freeLabel(t)?`<span class="tag price-${accessGroup(t)}">${esc(freeLabel(t))}</span>`:''}${hasStats(t)?`<span class="tag chart-tag">${icon('stats')}${tr('Grafik verisi var','Charts available')}</span>`:''}</div>
      <button type="button" id="reviewSummary" class="tb-top-rating" hidden title="${tr('Değerlendirmelere git','Jump to reviews')}"></button>
     </div>
    </div>
   </div>
   <div class="tb-desc-box">
    <p>${esc(field(t,'description'))}</p>
    ${extraUseCases(t)}
    ${t.relation_tr?`<p class="tb-rel">${esc(field(t,'relation'))}</p>`:''}
   </div>
  </div>
  ${t.lifecycle_source?`<p class="notice tb-notice">${esc(field(t,'lifecycle_note')||tr('Ürün veya erişim koşulları değişti.','The product or access conditions have changed.'))} ${link(t.lifecycle_source,tr('Sağlayıcının açıklaması','Provider announcement'))}</p>`:''}
  <div class="tb-row-mid">
   <div class="tb-left-col">
    <div class="tb-action-row">
     <button type="button" class="tb-compare-chip ${selected.includes(t.id)?'selected':''}" data-compare="${esc(t.id)}" aria-pressed="${selected.includes(t.id)}">${icon(selected.includes(t.id)?'check':'compare')}<span>${selected.includes(t.id)?tr('Karşılaştırmada','In compare'):tr('Karşılaştır','Compare')}</span></button>
     <button type="button" class="favorite-button tb-fav-inline ${favorites.includes(t.id)?'saved':''}" data-favorite="${esc(t.id)}" aria-pressed="${favorites.includes(t.id)}" aria-label="${esc(t.name+' · '+(favorites.includes(t.id)?tr('Favorilerden kaldır','Remove from favorites'):tr('Favorilere ekle','Add to favorites')))}"><span>${favorites.includes(t.id)?tr('Favorilerde','Favorited'):tr('Favorilere ekle','Add to favorites')}</span><svg class="icon fav-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></button>
    </div>
    <section class="tb-card tb-features">
    <h2>${tr('Bu araçla neler yapabilirsin?','What can you do with it?')}</h2>
    ${features.length?list(features)+cardEvidence(t,'features'):`<p class="muted">${tr('Özellik listesi yakında eklenecek.','Feature list coming soon.')}</p>`}
    </section>
   </div>
   <section class="tb-card tb-data" id="tbDataCard">
    <div class="tb-data-head"><h2>${statsHeading}</h2>${hasAnyStats?`<button type="button" id="tbExpandStats" class="tb-expand-btn" aria-expanded="false" aria-label="${tr('Grafikleri tam ekran göster','View charts fullscreen')}" title="${tr('Tam ekran','Fullscreen')}"><svg class="tb-ic-expand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg><svg class="tb-ic-shrink" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg></button>`:''}</div>
    <div class="tb-data-body">${statsBlock}</div>
   </section>
  </div>
  <div class="tb-row-bot">
   <section class="tb-card tb-similar">
    <h2>${tr('Benzer Araçlar','Similar Tools')}</h2>
    ${simHTML}
   </section>
   <section class="tb-card tb-reviews-card">
    ${reviewBentoHTML}
   </section>
  </div>
  <div class="tb-footer-meta">
   ${hasAnyStats&&access?`<section class="tb-card tb-plans-open"><h2>${tr('Erişim','Access')}</h2>${access}</section>`:''}
   <details class="detail-section source-details"><summary><strong>${tr('Kaynaklar ve doğrulama','Sources and verification')}</strong></summary><div class="source-links">${refs.map(r=>link(r.u,r.name)).join('')}</div>${t.last_verified?'<p class="evidence-date">'+esc(tr('Katalog kayıt tarihi: ','Catalogue record date: ')+t.last_verified)+'</p>':''}</details>
  </div>
 </div>`;
 const purpSel=$('bentoRatePurpose');
 if(purpSel){
  purpSel.value='';
  purpSel.addEventListener('change',()=>{
   const k=purpSel.value;
   const wrap=$('bentoPurposePicker');
   const pComment=$('purposeComment');
   const pChars=$('purposeChars');
   if(wrap){
    if(!k){
     wrap.classList.add('tb-purpose-picker-empty');
     wrap.setAttribute('aria-disabled','true');
     wrap.innerHTML=picker('__none__',tr('Kullanım alanı','Use case'));
    }else{
     wrap.classList.remove('tb-purpose-picker-empty');
     wrap.removeAttribute('aria-disabled');
     wrap.innerHTML=picker(k,catName(k));
     const active=reviewDraft.categories[k]||0;
     wrap.querySelectorAll('[data-star]').forEach(btn=>{
      const n=Number(btn.dataset.star);
      if(!n)return;
      const on=n<=active;
      btn.textContent=on?'★':'☆';
      btn.classList.toggle('on',on);
      btn.setAttribute('aria-pressed',String(n===active));
     });
    }
   }
   if(pComment){
    if(!k){
     pComment.value='';
     pComment.disabled=true;
     pComment.placeholder=tr('Önce kullanım alanı seçin...','Select a use case first...');
     if(pChars)pChars.textContent='0/300';
    }else{
     pComment.disabled=false;
     const existing=reviewDraft.categoryComments?.[k]||'';
     pComment.value=existing;
     pComment.placeholder=catName(k)+' '+tr('için deneyimin...','experience...');
     if(pChars)pChars.textContent=existing.length+'/300';
    }
   }
  });
  attachDownwardSelect(purpSel);
 }
 const revFilterSel=$('tbReviewFilter');
 if(revFilterSel){
  revFilterSel.value='';
  revFilterSel.addEventListener('change',()=>renderModalReviews());
  attachDownwardSelect(revFilterSel);
 }
 $('modal').setAttribute?.('aria-labelledby','toolTitle');
 const topRate=$('reviewSummary');
 if(topRate&&topRate.addEventListener){topRate.addEventListener('click',()=>{const rc=document.querySelector('.tb-reviews-card');if(rc&&rc.scrollIntoView)rc.scrollIntoView({behavior:'smooth',block:'center'});});}
 const expBtn=$('tbExpandStats'),dataCard=$('tbDataCard');
 if(expBtn&&dataCard&&expBtn.addEventListener){
  const setExp=on=>{
   dataCard.classList.toggle('tb-data-fullscreen',on);
   expBtn.setAttribute('aria-expanded',String(on));
   expBtn.title=on?tr('Küçült','Exit fullscreen'):tr('Tam ekran','Fullscreen');
  };
  expBtn.addEventListener('click',()=>setExp(!dataCard.classList.contains('tb-data-fullscreen')));
  dataCard.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&dataCard.classList.contains('tb-data-fullscreen')){ev.preventDefault();ev.stopPropagation();setExp(false);}});
 }
 const m=$('modal'),wasOpen=m.open;
 if(!wasOpen)m.showModal();
 m.scrollTop=0;const detEl=$('details');if(detEl)detEl.scrollTop=0;
 if(!wasOpen&&!motionPaused&&typeof requestAnimationFrame==='function'){
  let dx=0,dy=24,sx=0.92,sy=0.92;
  if(sourceCard?.getBoundingClientRect){
   const r=sourceCard.getBoundingClientRect(),mr=m.getBoundingClientRect();
   const cx=r.left+r.width*0.5,cy=r.top+r.height*0.5;
   const mcx=mr.left+mr.width*0.5||window.innerWidth*0.5,mcy=mr.top+mr.height*0.5||window.innerHeight*0.5;
   dx=cx-mcx;dy=cy-mcy;
   sx=Math.max(0.32,Math.min(0.85,r.width/Math.max(1,mr.width||760)));
   sy=Math.max(0.32,Math.min(0.85,r.height/Math.max(1,mr.height||540)));
  }
  m.style.transition='none';
  m.style.opacity='0';
  m.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
  void m.offsetWidth;
  m.style.transition='transform 0.44s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease';
  m.style.opacity='1';
  m.style.transform='translate3d(0,0,0) scale(1)';
 }
 loadReviews(id,modalVersion);if(focusReview){setTimeout(()=>{const rf=$('reviewForm');if(rf)rf.scrollIntoView({behavior:'smooth',block:'center'});},220);}
}

function updatePicker(key,value){if(key==='__none__'||!reviewDraft)return;if(key==='overall')reviewDraft.overall=value;else if(value)reviewDraft.categories[key]=value;else delete reviewDraft.categories[key];const group=[...document.querySelectorAll('.star-picker')].find(e=>e.dataset.ratingKey===key);if(!group)return;group.querySelectorAll('[data-star]').forEach(b=>{const n=Number(b.dataset.star);if(!n)return;b.textContent=n<=value?'★':'☆';b.classList.toggle('on',n<=value);b.setAttribute('aria-pressed',String(n===value))});}

function buildXLSX(sheetName,title,headers,rows,colWidths){
 const enc=new TextEncoder();
 const xmlEsc=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const colName=i=>{let s='',n=i+1;while(n>0){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
 const safeSheet=String(sheetName||'Veri').replace(/[\\/?*\[\]:]/g,' ').trim().slice(0,31)||'Veri';
 const colCount=headers.length;
 const widths=colWidths||headers.map((_,i)=>i===0?28:34);
 const colsXml=widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');
 const makeCell=(rIdx,cIdx,cell)=>{
  const ref=colName(cIdx)+rIdx;
  const obj=(cell&&typeof cell==='object')?cell:{v:cell,s:0};
  const sIdx=obj.s??0;
  if(obj.t==='n'&&typeof obj.v==='number'&&Number.isFinite(obj.v)){
   return `<c r="${ref}" s="${sIdx}"><v>${obj.v}</v></c>`;
  }
  let txt=String(obj.v??'');
  if(/^[=+@-]/.test(txt))txt="'"+txt;
  return `<c r="${ref}" t="inlineStr" s="${sIdx}"><is><t xml:space="preserve">${xmlEsc(txt)}</t></is></c>`;
 };
 const estHeight=(cells,minH)=>{
  let maxLines=1;
  cells.forEach((cell,i)=>{
   const txt=String((cell&&typeof cell==='object'?cell.v:cell)??'');
   const w=Math.max(12,(widths[i]||28)-3);
   let lines=0;
   txt.split('\n').forEach(p=>{lines+=Math.max(1,Math.ceil(p.length/w))});
   if(lines>maxLines)maxLines=lines;
  });
  return Math.max(minH,Math.min(240,maxLines*15+10));
 };
 const rowXmls=[];
 rowXmls.push(`<row r="1" ht="28" customHeight="1">${makeCell(1,0,{v:title,s:6})}</row>`);
 rowXmls.push(`<row r="2" ht="26" customHeight="1">${headers.map((h,i)=>makeCell(2,i,{v:h,s:1})).join('')}</row>`);
 rows.forEach((r,idx)=>{
  const rNum=idx+3;
  const ht=estHeight(r,22);
  rowXmls.push(`<row r="${rNum}" ht="${ht}" customHeight="1">${r.map((cell,i)=>makeCell(rNum,i,cell)).join('')}</row>`);
 });
 const mergeXml=colCount>1?`<mergeCells count="1"><mergeCell ref="A1:${colName(colCount-1)}1"/></mergeCells>`:'';
 const sheetXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>${colsXml}</cols><sheetData>${rowXmls.join('')}</sheetData>${mergeXml}<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
 const stylesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="6"><font><sz val="10.5"/><color rgb="FF111111"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="10.5"/><color rgb="FF111111"/><name val="Calibri"/></font><font><sz val="10.5"/><color rgb="FF116329"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF111111"/><name val="Calibri"/></font><font><sz val="10.5"/><color rgb="FFB42318"/><name val="Calibri"/></font></fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF111111"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF4F4F5"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFECFDF3"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFEF3F2"/></patternFill></fill></fills><borders count="5"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE2E2E2"/></left><right style="thin"><color rgb="FFE2E2E2"/></right><top style="thin"><color rgb="FFE2E2E2"/></top><bottom style="thin"><color rgb="FFE2E2E2"/></bottom><diagonal/></border><border><left style="thin"><color rgb="FFC6EED3"/></left><right style="thin"><color rgb="FFC6EED3"/></right><top style="thin"><color rgb="FFC6EED3"/></top><bottom style="thin"><color rgb="FFC6EED3"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FFE52E1E"/></bottom><diagonal/></border><border><left style="thin"><color rgb="FFFECDCA"/></left><right style="thin"><color rgb="FFFECDCA"/></right><top style="thin"><color rgb="FFFECDCA"/></top><bottom style="thin"><color rgb="FFFECDCA"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="4" borderId="2" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="5" fillId="5" borderId="4" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf><xf numFmtId="0" fontId="4" fillId="0" borderId="3" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs></styleSheet>`;
 const contentTypes=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`;
 const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
 const wbXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEsc(safeSheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`;
 const wbRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
 const files=[
  ['[Content_Types].xml',enc.encode(contentTypes)],
  ['_rels/.rels',enc.encode(rels)],
  ['xl/workbook.xml',enc.encode(wbXml)],
  ['xl/_rels/workbook.xml.rels',enc.encode(wbRels)],
  ['xl/styles.xml',enc.encode(stylesXml)],
  ['xl/worksheets/sheet1.xml',enc.encode(sheetXml)]
 ];
 const crcTable=new Uint32Array(256);
 for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);crcTable[i]=c>>>0}
 const crc32=buf=>{let c=0xffffffff;for(let i=0;i<buf.length;i++)c=crcTable[(c^buf[i])&0xff]^(c>>>8);return (c^0xffffffff)>>>0};
 const locals=[],centrals=[];
 let offset=0;
 files.forEach(([name,data])=>{
  const nb=enc.encode(name),crc=crc32(data),sz=data.length;
  const lh=new Uint8Array(30+nb.length),lv=new DataView(lh.buffer);
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);lv.setUint16(8,0,true);
  lv.setUint32(14,crc,true);lv.setUint32(18,sz,true);lv.setUint32(22,sz,true);lv.setUint16(26,nb.length,true);
  lh.set(nb,30);locals.push(lh,data);
  const ch=new Uint8Array(46+nb.length),cv=new DataView(ch.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);
  cv.setUint32(16,crc,true);cv.setUint32(20,sz,true);cv.setUint32(24,sz,true);cv.setUint16(28,nb.length,true);
  cv.setUint32(42,offset,true);ch.set(nb,46);centrals.push(ch);
  offset+=lh.length+sz;
 });
 const cdSize=centrals.reduce((a,b)=>a+b.length,0);
 const eocd=new Uint8Array(22),ev=new DataView(eocd.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
 ev.setUint32(12,cdSize,true);ev.setUint32(16,offset,true);
 const parts=[...locals,...centrals,eocd];
 const total=parts.reduce((a,b)=>a+b.length,0);
 const out=new Uint8Array(total);
 let pos=0;parts.forEach(p=>{out.set(p,pos);pos+=p.length});
 return out;
}

function downloadXLSX(name,sheetName,title,headers,rows,colWidths){
 const bytes=buildXLSX(sheetName,title,headers,rows,colWidths);
 const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 const u=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=u;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(u),1000);
}

function exportGraph(){
 const d=stats.general[graph.key];if(!d)return;
 const src=stats.sources[d.source]?.name||d.source;
 const headers=[tr('Etiket','Label'),tr('Sayı','Count'),tr('Yüzde (%)','Percentage (%)'),tr('Geçerli kayıt','Valid responses'),tr('Kaynak','Source')];
 const rows=d.results.map(r=>[{v:graphLabel(r),s:2},{v:Number(r.count)||0,t:'n',s:5},{v:Number(r.percentage)||0,t:'n',s:5},{v:Number(d.total_responses)||0,t:'n',s:5},{v:src,s:0}]);
 downloadXLSX('AI-Compass-'+graph.key+'.xlsx',tr('İstatistikler','Statistics'),'AI Compass · '+field(d,'title'),headers,rows,[44,14,14,16,34]);
}

function exportCompare(){
 const list=selected.map(toolById).filter(Boolean);
 if(!list.length)return;
 const rows=comparisonRows(list);
 const headers=[tr('Özellik','Feature'),...list.map(t=>t.name)];
 const sheetRows=rows.map(([label,values,isSource,judges])=>[
  {v:label,s:2},
  ...values.map((v,i)=>{
   const b=judges?judges[i]:null;
   const dup=b&&v&&v.trim().toLowerCase()===b.text.trim().toLowerCase();
   const body=dup?'':(v||'');
   const prefix=b?(b.type==='pos'?'✓ ':'✕ ')+b.text+(body?'\n':''):'';
   const style=b?(b.type==='pos'?3:4):0;
   return {v:prefix+body,s:style};
  })
 ]);
 const widths=[26,...list.map(()=>38)];
 downloadXLSX(tr('AI-Compass-karsilastirma.xlsx','AI-Compass-comparison.xlsx'),tr('Karşılaştırma','Comparison'),tr('AI Compass · Araç Karşılaştırma','AI Compass · Tool Comparison'),headers,sheetRows,widths);
}
function categoryKeyByLabel(label){
 const norm=(s)=>String(s||'').trim().toLocaleLowerCase('tr');
 const target=norm(label);
 for(const [k,v] of categories()){
  if(norm(catName(k))===target||norm(v?.[0])===target||norm(v?.[1])===target||norm(k)===target)return k;
 }
 return '';
}
function parseReviewComment(raw){
 const overallLines=[],byCat={};
 let activeCategory='';
 for(const line of String(raw||'').split(/\r?\n/)){
  const m=line.match(/^\[([^\]]+)\]\s*(.*)$/);
  if(m){
   const k=categoryKeyByLabel(m[1]);
   if(k){activeCategory=k;byCat[k]=byCat[k]===undefined?m[2]:byCat[k]+'\n'+m[2];continue;}
  }
  if(activeCategory)byCat[activeCategory]+='\n'+line;
  else overallLines.push(line);
 }
 return {overall:overallLines.join('\n').trim(),byCat};
}
function composeReviewComment(overallRaw,byCat){
 const base=parseReviewComment(overallRaw).overall;
 const catLines=Object.entries(byCat||{}).filter(([,v])=>v&&v.trim()).map(([k,v])=>'['+catName(k)+'] '+v.trim());
 return [base,...catLines].filter(Boolean).join('\n');
}
let modalReviewRows=[];
function renderModalReviews(){
 const filterEl=$('tbReviewFilter');
 const catKey=filterEl?filterEl.value:'';
 const avgEl=$('categoryAverages'),listEl=$('reviewList');
 if(!avgEl||!listEl)return;
 const rows=modalReviewRows||[];
 if(!catKey){
  const ov=average(rows,'overall');
  avgEl.innerHTML=ov.count?'<p class="tb-review-avg"><span><strong>'+esc(tr('Genel','General'))+'</strong> · ★ '+fmtScore(ov.value)+'/5</span><span class="tb-review-count">'+ov.count+' '+esc(tr('yorum','reviews'))+'</span></p>':'';
  const cards=rows.map(r=>{
   const parsed=parseReviewComment(r.comment||'');
   if(!parsed.overall)return '';
   return commentHTML({...r,comment:parsed.overall},'overall');
  }).filter(Boolean).join('');
  listEl.innerHTML=cards||(ov.count?'':`<p class="tb-no-reviews">${tr('Henüz değerlendirme yok.','No reviews yet.')}</p>`);
 }else{
  const ca=average(rows,catKey);
  avgEl.innerHTML=ca.count?'<p class="tb-review-avg"><span><strong>'+esc(catName(catKey))+'</strong> · ★ '+fmtScore(ca.value)+'/5</span><span class="tb-review-count">'+ca.count+' '+esc(tr('yorum','reviews'))+'</span></p>':'';
  const cards=rows.map(r=>{
   const parsed=parseReviewComment(r.comment||'');
   const cText=(parsed.byCat&&parsed.byCat[catKey])?parsed.byCat[catKey].trim():'';
   const hasScore=Number.isFinite(Number(r.categories?.[catKey]))&&Number(r.categories?.[catKey])>0;
   if(!cText&&!hasScore)return '';
   const scoreKey=hasScore?catKey:'overall';
   return cText?commentHTML({...r,comment:cText},scoreKey):'';
  }).filter(Boolean).join('');
  listEl.innerHTML=cards||(ca.count?'':`<p class="tb-no-reviews">${tr('Bu kullanım alanında henüz değerlendirme yok.','No reviews for this use case yet.')}</p>`);
 }
}
async function loadReviews(id,version=modalVersion) {
 await syncReviews();if(version!==modalVersion||modalId!==id||!$('modal').open)return;
 const rows=publishedReviews().filter(r=>r.tool_id===id),record=communityRecords.find(r=>r.tool_id===id&&r.mine);
 $('reviewStatus').textContent=record?.comment_blocked?blockedCommentMessage():record?.status==='pending'?tr('Değerlendirmen inceleme bekliyor. Onaylandıktan sonra herkese görünür ve ortalamaya katılır.','Your review is awaiting approval. It becomes public and counts toward averages after approval.'):record?.status==='rejected'?tr('Bu değerlendirmen yayımlanmadı. Düzenleyip yeniden gönderebilirsin.','This review was not published. You can edit and submit it again.'):reviewConfig.moderation_enabled&&!preview?tr('Bu sitede yeni değerlendirmeler yayımlanmadan önce incelenir.','New reviews on this site are checked before publication.'):'';
 if(record){
  reviewDraft.overall=record.rating;
  reviewDraft.categories={...(record.categories||{})};
  updatePicker('overall',record.rating);
  for(const [key,score] of Object.entries(record.categories||{}))updatePicker(key,score);
  const parsed=parseReviewComment(record.comment||'');
  $('comment').value=parsed.overall;
  reviewDraft.categoryComments={...parsed.byCat};
  const pk=$('bentoRatePurpose')?.value;
  const pCom=$('purposeComment'),pCh=$('purposeChars');
  if(pk&&pCom){const pv=reviewDraft.categoryComments[pk]||'';pCom.value=pv;if(pCh)pCh.textContent=pv.length+'/300';}
 }
 $('chars').textContent=$('comment').value.length+'/500';
 const a=average(rows,'overall'),sumEl=$('reviewSummary');
 if(sumEl){
  if(!reviewError&&a.count){sumEl.textContent='★ '+fmtScore(a.value)+'/5 · '+a.count+' '+tr('değerlendirme','reviews');sumEl.hidden=false;}
  else{sumEl.textContent='';sumEl.hidden=true;}
 }
 const message=$('reviewMessage');
 if(reviewError||!commentPolicy){message.textContent=reviewError||unavailableCommentPolicyMessage();message.dataset.loadError='1';}
 else if(message.dataset.loadError){message.textContent='';delete message.dataset.loadError;}
 modalReviewRows=rows;
 renderModalReviews();
 $('submitReview').disabled=!!reviewError||!commentPolicy;$('deleteReview').disabled=!record||!!reviewError;
}
async function saveReview(){
 if(!commentPolicy){$('reviewMessage').textContent=unavailableCommentPolicyMessage();return}
 if(!reviewDraft.overall){$('reviewMessage').textContent=tr('Önce bir puan seç.','Select a rating first.');return}
 const comment=composeReviewComment($('comment').value,reviewDraft.categoryComments);
 if(comment.length>500){$('reviewMessage').textContent=tr('Genel ve kullanım alanı yorumlarının toplamı, alan başlıkları dahil en fazla 500 karakter olabilir. Lütfen yorumları kısalt.','Overall and use-case comments, including their headings, can total at most 500 characters. Please shorten the comments.')+' ('+comment.length+'/500)';return;}
 if(containsBlockedComment(comment)){$('reviewMessage').textContent=blockedCommentMessage();return}
 const id=modalId,version=modalVersion,record={rating:reviewDraft.overall,categories:{...reviewDraft.categories},comment,updated_at:new Date().toISOString()};
 let savedStatus='approved';
 $('submitReview').disabled=true;
 try{
 if(preview){const records=personalRatings();records[id]=record;storage.setItem('compass_personal_ratings',JSON.stringify(records));communityRecords=Object.entries(records).filter(([tid])=>toolById(tid)).map(([tool_id,r])=>({...r,tool_id,mine:true,status:'approved'}));}
 else savedStatus=(await reviewRequest('POST',{tool_id:id,...record})).status||'approved';
 await loadReviews(id,version);if(version===modalVersion&&$('modal').open)$('reviewMessage').textContent=savedStatus==='pending'?tr('Değerlendirmen kaydedildi ve incelemeye gönderildi.','Review saved and sent for approval.'):tr('Değerlendirmen kaydedildi.','Review saved.');if(page==='community')refreshRanks();
 }catch(e){if(version===modalVersion&&$('modal').open){$('reviewMessage').textContent=e.code==='comment_blocked'?blockedCommentMessage():e.status===429?tr('Kısa sürede çok sayıda işlem yaptın. Biraz bekleyip yeniden dene.','Too many actions in a short time. Wait a moment and try again.'):tr('Kaydedilemedi. Tekrar dene.','Could not save. Try again.');$('submitReview').disabled=false}}
}
async function deleteReview(){
 if(!confirm(tr('Kendi değerlendirmen silinsin mi?','Delete your review?')))return;
 const id=modalId,version=modalVersion;
 try{
 if(preview){const records=personalRatings();delete records[id];storage.setItem('compass_personal_ratings',JSON.stringify(records))}
 else await reviewRequest('POST',{tool_id:id,delete:true});
 if(version===modalVersion&&$('modal').open){openTool(id);$('reviewMessage').textContent=tr('Değerlendirmen silindi.','Review deleted.')}
 if(page==='community')loadCommunity();
 }catch(e){if(version===modalVersion&&$('modal').open)$('reviewMessage').textContent=tr('Silinemedi. Tekrar dene.','Could not delete. Try again.')}
}

document.addEventListener('click',e=>{if(e.target.closest?.('[data-comment-translation-link]'))return;let b=e.target.closest?.('button');if(!b){const tc=e.target.closest?.('.tool-card[data-tool-card]');if(tc)openTool(tc.dataset.toolCard,tc);return;}const d=b.dataset;
 if('commentTranslate'in d){translateComment(b.closest('.comment-body'));return}else if('commentOriginal'in d){showOriginalComment(b.closest('.comment-body'));return}else if('commentSource'in d){translateComment(b.closest('.comment-body'),d.commentSource);return}else if(b.id==='motion'){setMotionPaused(!motionPaused)}else if(b.id==='clearCatalogSearch'){clearCatalogQuery()}else if(d.collection){filters={query:'',cat:'',price:d.collection==='access'?d.value:'',detail:d.collection==='chart'?d.value:'',sort:'az'};$('search').value='';go('catalog')}else if(d.clearFilter){if(d.clearFilter==='query')clearCatalogQuery();else{filters[d.clearFilter]='';render()}}else if(d.orbit){if(d.orbit==='pause'){setMotionPaused(!motionPaused)}else{orbitGroup+=d.orbit==='next'?1:-1;drawOrbit()}}else if(b.dataset.studyView){graph.type=b.dataset.studyView;drawStats()}else if(b.id==='exportGraph')exportGraph();else if(b.id==='exportCompare')exportCompare();else if(b.id==='compareAddTool'){if(selected.length>=4){notify(tr('En fazla 4 aracı yan yana karşılaştırabilirsin. 4’ten fazla araç eklenemez.','Compare up to 4 tools at a time. You cannot add more than 4 tools.'));return;}{catalogReturnPage='compare';go('catalog');}}else if(b.id==='clearCompare'){selected=[];updateShell();if(page==='compare'){render()}else{document.querySelectorAll('.compare-strip').forEach(el=>el.remove());document.querySelectorAll('.compare-button.selected').forEach(btn=>{const t=toolById(btn.dataset.compare);btn.classList.remove('selected');btn.setAttribute('aria-pressed','false');if(t)btn.setAttribute('aria-label',t.name+' · '+tr('Karşılaştırmaya ekle','Add to comparison'));btn.innerHTML=icon('compare')+'<span>'+tr('Karşılaştır','Compare')+'</span>';});const mc=$('details').querySelector?.('[data-compare]');if(mc){mc.innerHTML=icon('compare')+tr('Karşılaştırmaya ekle','Add to comparison');mc.setAttribute('aria-pressed','false');}}}else if(d.page)go(d.page);else if(d.tool)openTool(d.tool,b.closest('.tool-card')||b);else if(d.rateTool)openTool(d.rateTool,b,true);else if(d.cat){filters.cat=d.cat;filters.query='';$('search').value='';go('catalog')}else if(d.favorite){e.stopPropagation();const id=d.favorite,adding=!favorites.includes(id);favorites=adding?[...favorites,id]:favorites.filter(v=>v!==id);storage.setItem('favorites',JSON.stringify(favorites));updateShell();const t=toolById(id);document.querySelectorAll('[data-favorite]').forEach(btn=>{if(btn.dataset.favorite!==id)return;btn.classList.toggle('saved',adding);btn.setAttribute('aria-pressed',String(adding));if(btn.classList.contains('tb-fav-inline')){const lbl=btn.querySelector('span');if(lbl)lbl.textContent=adding?tr('Favorilerde','Favorited'):tr('Favorilere ekle','Add to favorites');}if(t)btn.setAttribute('aria-label',t.name+' · '+(adding?tr('Favorilerden kaldır','Remove from favorites'):tr('Favorilere ekle','Add to favorites')));if(adding){btn.classList.remove('popping');void btn.offsetWidth;btn.classList.add('popping');clearTimeout(btn._popT);btn._popT=setTimeout(()=>btn.classList.remove('popping'),620);}else{btn.classList.remove('popping');}});document.querySelectorAll('.summary-card[data-page="favorites"] strong').forEach(el=>el.textContent=String(favorites.length));if(page==='favorites'&&!adding){const cardEl=b.closest('.tool-card');if(cardEl)cardEl.remove();const favCount=document.querySelector('.collection-count');if(favCount)favCount.textContent=favorites.length+' '+tr('araç','tools');if(!favorites.length)render();}}else if(d.compare){const id=d.compare;if(selected.includes(id))selected=selected.filter(x=>x!==id);else if(selected.length<4)selected.push(id);else{notify(tr('En fazla 4 aracı yan yana karşılaştırabilirsin.','Compare up to 4 tools at a time.'));return;}updateShell();if(page==='compare'){render();}else{const compared=selected.includes(id),t=toolById(id);document.querySelectorAll('.compare-button[data-compare]').forEach(btn=>{if(btn.dataset.compare!==id)return;btn.classList.toggle('selected',compared);btn.setAttribute('aria-pressed',String(compared));if(t)btn.setAttribute('aria-label',t.name+' · '+(compared?tr('Karşılaştırmadan kaldır','Remove from comparison'):tr('Karşılaştırmaya ekle','Add to comparison')));btn.innerHTML=icon(compared?'check':'compare')+'<span>'+tr('Karşılaştır','Compare')+'</span>';});const resultsEl=$('results');if(resultsEl){let strip=resultsEl.querySelector('.compare-strip');if(selected.length){const html=`<span>${icon('compare')}<strong>${selected.length}</strong> ${tr('araç seçildi','tools selected')}</span><div><button class="text-button" id="clearCompare">${tr('Temizle','Clear')}</button><button class="primary" data-page="compare" ${selected.length<2?'disabled':''}>${tr('Yan yana karşılaştır','Compare side by side')}${icon('arrow')}</button></div>`;if(strip){strip.innerHTML=html;}else{strip=document.createElement('div');strip.className='compare-strip';strip.innerHTML=html;const grid=resultsEl.querySelector('.tool-grid');if(grid)resultsEl.insertBefore(strip,grid);else resultsEl.appendChild(strip);}}else if(strip){strip.remove();}}}const modalCompare=$('details').querySelector?.('[data-compare]');if(modalCompare){const checked=selected.includes(modalId);modalCompare.classList.toggle('selected',checked);modalCompare.innerHTML=icon(checked?'check':'compare')+'<span>'+(checked?tr('Karşılaştırmada','In compare'):tr('Karşılaştır','Compare'))+'</span>';modalCompare.setAttribute('aria-pressed',String(checked))}notify(`${selected.length} ${tr('araç seçildi','tools selected')}`)}else if('reset'in d){filters={query:'',cat:'',price:'',detail:'',sort:'az'};$('search').value='';render()}else if('star'in d)updatePicker(b.closest('.star-picker').dataset.ratingKey,Number(d.star));else if(b.id==='refreshRanks')refreshRanks();else if(b.id==='deleteReview')deleteReview();else if(b.id==='close')$('modal').close();else if(b.id==='lang'){language=language==='tr'?'en':'tr';storage.setItem('language',language);updateShell();render();if($('modal').open&&modalId)openTool(modalId)}else if(b.id==='theme'){document.body.classList.toggle('dark');storage.setItem('theme',document.body.classList.contains('dark')?'dark':'light');updateShell()}});

document.addEventListener('change',e=>{let id=e.target.id,v=e.target.value;if(id==='alternativePurpose'){$('alternativeChoices').innerHTML=alternativeChoices(toolById(modalId),v)}else if(id==='catFilter'||id==='priceFilter'||id==='detailFilter'||id==='sortFilter'){filters[({catFilter:'cat',priceFilter:'price',detailFilter:'detail',sortFilter:'sort'})[id]]=v;renderCatalogResults()}else if(id==='graphKey'||id==='graphType'){graph[id==='graphKey'?'key':'type']=v;drawStats()}else if(['rankCat','rankMin','rankTool','commentTool','commentCat','commentStar'].includes(id)){ranks[({rankCat:'cat',rankMin:'min',rankTool:'tool',commentTool:'commentTool',commentCat:'commentCat',commentStar:'commentStar'})[id]]=v;refreshRanks()}});

document.addEventListener('input',e=>{if(e.target.id==='search'||e.target.id==='catalogSearch'){filters.query=e.target.value;if(page!=='catalog')go('catalog');else renderCatalogResults()}else if(e.target.id==='comment')$('chars').textContent=`${e.target.value.length}/500`;else if(e.target.id==='purposeComment'){const pk=$('bentoRatePurpose')?.value;if(pk){if(!reviewDraft.categoryComments)reviewDraft.categoryComments={};if(e.target.value.trim())reviewDraft.categoryComments[pk]=e.target.value;else delete reviewDraft.categoryComments[pk];}const pc=$('purposeChars');if(pc)pc.textContent=`${e.target.value.length}/300`;}else if(e.target.id==='communityRateSearch')renderCommunitySearch(e.target.value)});

// Search shortcut must not steal typing or interfere with a modal dialog.
document.addEventListener('keydown',e=>{
 if(e.key!=='/'||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||$('modal').open||!tools.length)return;
 const target=e.target;
 if(target.isContentEditable||target.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"],[role="combobox"]'))return;
 e.preventDefault();if(page!=='catalog')go('catalog');$('catalogSearch')?.focus();
});

document.addEventListener('submit',e=>{if(e.target.id==='reviewForm'){e.preventDefault();saveReview(e.target)}});

$('modalBack')?.addEventListener('click',()=>{if(modalHistory.length){const prev=modalHistory.pop();openTool(prev,null,false,true);}});
// Two-finger trackpad horizontal swipe (wheel deltaX) inside tool modal
// Gesture-latch ensures 1 trackpad flick always advances exactly 1 card (ignores momentum inertia tail).
let wheelAccumX=0,wheelResetTimer=0,wheelIdleTimer=0,wheelLocked=false,wheelCooldown=0;
$('modal')?.addEventListener('wheel',ev=>{
 const dlg=$('modal');
 if(!dlg||!dlg.open||modalNavList.length<2)return;
 if(document.querySelector('.tb-data-fullscreen'))return;
 const tag=(ev.target?.tagName||'').toLowerCase();
 if(tag==='input'||tag==='textarea'||tag==='select')return;
 if(Math.abs(ev.deltaX)<=Math.abs(ev.deltaY)*1.3||Math.abs(ev.deltaX)<4)return;
 ev.preventDefault();
 // Keep extending the idle unlock timer for the full duration of trackpad inertia
 clearTimeout(wheelIdleTimer);
 wheelIdleTimer=setTimeout(()=>{wheelLocked=false;wheelAccumX=0;},220);
 const now=Date.now();
 if(wheelLocked||now<wheelCooldown||modalSliding)return;
 wheelAccumX+=ev.deltaX;
 clearTimeout(wheelResetTimer);
 wheelResetTimer=setTimeout(()=>{wheelAccumX=0;},160);
 if(Math.abs(wheelAccumX)>=75){
  const dir=wheelAccumX>0?1:-1;
  wheelAccumX=0;
  wheelLocked=true;
  wheelCooldown=now+480;
  stepModalTool(dir);
 }
},{passive:false});
// Touch swipe left / right inside tool modal (works on both Catalog & Favorites)
let swipeStartX=0,swipeStartY=0,swipeActive=false;
$('modal')?.addEventListener('touchstart',ev=>{
 if(!ev.touches||ev.touches.length!==1)return;
 const tag=(ev.target?.tagName||'').toLowerCase();
 if(tag==='input'||tag==='textarea'||tag==='select')return;
 swipeStartX=ev.touches[0].clientX;swipeStartY=ev.touches[0].clientY;swipeActive=true;
},{passive:true});
$('modal')?.addEventListener('touchend',ev=>{
 if(!swipeActive||!ev.changedTouches||!ev.changedTouches.length)return;
 swipeActive=false;
 if(document.querySelector('.tb-data-fullscreen'))return;
 const dx=ev.changedTouches[0].clientX-swipeStartX;
 const dy=ev.changedTouches[0].clientY-swipeStartY;
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){
  stepModalTool(dx<0?1:-1);
 }
},{passive:true});
$('modal').addEventListener('close',()=>{if($('modal').open)return;cancelModalSlide();closeToolDropdowns();document.querySelectorAll('.tb-dd-menu').forEach(el=>el.remove());if(modalOpener?.isConnected&&typeof modalOpener.focus==='function')modalOpener.focus({preventScroll:true});modalOpener=null;wheelLocked=false;wheelAccumX=0;wheelCooldown=0;clearTimeout(wheelIdleTimer);clearTimeout(wheelResetTimer);modalId=null;modalHistory=[];modalNavList=[];const bk=$('modalBack');if(bk)bk.hidden=true;const pb=$('modalPrevTool'),nb=$('modalNextTool');if(pb)pb.hidden=true;if(nb)nb.hidden=true;modalVersion++;if(page==='community')refreshRanks()});
if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('popstate',ev=>{
  const dlg=$('modal');
  if(dlg&&dlg.open)dlg.close();
  const h=(location.hash||'').replace(/^#/,'');
  const target=validPages.has(h)?h:(validPages.has(ev.state?.page)?ev.state.page:'home');
  // BFCache traversal can dispatch popstate immediately after pageshow.
  // Its Home entry has already restarted; do not replace it with the gallery.
  if(bfcacheHomeRestart&&target==='home'&&page==='home'){bfcacheHomeRestart=false;return;}
  bfcacheHomeRestart=false;
  go(target,true);
 });
}

// A new document or a restored home entry starts the intro afresh. No saved
// 'intro seen' preference is read or written; only the current page lifetime
// remembers Home visits. Theme and favorites retain their existing storage.
window.addEventListener?.('pageshow',event=>{
 if(event.persisted&&page==='home'&&$('introTrack')){
  bfcacheHomeRestart=true;homeVisited=false;go('home',true);
  // Only the current restoration task may suppress a paired popstate.
  setTimeout(()=>{bfcacheHomeRestart=false;},0);
 }
});

async function init(){try{history.scrollRestoration='manual'}catch{}document.body.classList.toggle('dark',storage.getItem('theme')!=='light');setMotionPaused(motionPaused,false);updateShell();try{const loaded=await Promise.all([api('data.json'),api('statistics.json'),api('comment_policy.json').catch(()=>null)]);[tools,stats]=loaded;try{configureCommentPolicy(loaded[2])}catch{commentPolicy=null;commentPatterns=[]}if(!Array.isArray(tools)||!stats.general)throw Error('Invalid JSON schema');tools.sort((a,b)=>a.name.localeCompare(b.name));selected=selected.filter(id=>toolById(id));favorites=favorites.filter(id=>toolById(id));const route=(location.hash||'').replace(/^#/,'');page=validPages.has(route)?route:(route==='reviews'?'community':route==='recommend'?'catalog':'home');try{history.replaceState({...history.state,page},'')}catch{}if(page==='home')window.scrollTo({top:0,left:0,behavior:'instant'});updateShell();render(page==='home'?'intro':'')}catch(e){$('content').innerHTML=`<div class="panel"><h1>${tr('Veriler yüklenemedi','Could not load data')}</h1><p>${esc(e.message)}</p><p>${tr('data.json ve statistics.json dosyalarını kontrol et.','Check data.json and statistics.json.')}</p></div>`}}

init();

// Keep the native select as the single source of selection and change events.
function addFilterSearch(select) {
 if (select.dataset.searchable || !['catFilter','current','rankTool','commentTool','graphKey','alternativePurpose'].includes(select.id) || select.options.length<9) return;
 select.dataset.searchable = '1';
 const wrapper = document.createElement('div');
 const input = document.createElement('input');
 const panel = document.createElement('div');
 const listId = select.id + '-choices';
 const labels = {catFilter:['Kullanım alanı','Use case'],priceFilter:['Fiyatlandırma','Pricing'],detailFilter:['Grafik verisi','Chart data'],sortFilter:['Sıralama','Sort'],graphKey:['Veri serisi','Dataset'],graphType:['Grafik türü','Chart type']};
 const label = labels[select.id] ? tr(...labels[select.id]) : select.labels?.[0]?.firstChild?.textContent || select.getAttribute('aria-label') || select.options[0]?.text;
 wrapper.className = 'combo';
 input.type = 'text';
 input.autocomplete = 'off';
 input.setAttribute('role','combobox');
 input.setAttribute('aria-label',label);input.id=select.id+'-search';if(select.labels)Array.from(select.labels).forEach(l=>{if(l.htmlFor===select.id)l.htmlFor=input.id});
 input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-controls',listId);
 panel.id = listId;
 panel.className = 'combo-options';
 panel.setAttribute('role','listbox');
 select.before(wrapper);
 wrapper.append(input,panel,select);
 select.hidden = true;
 const fold = text => text.toLocaleLowerCase(language).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 let matches = [], active = -1;
 function close() {
  panel.hidden = true;
  input.value = select.selectedOptions[0]?.text || '';
  input.setAttribute('aria-expanded','false');
  input.removeAttribute('aria-activedescendant');
 }
 function choose(option) {
  if (!option) return;
  select.value = option.value;
  close();
  select.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function highlight(index) {
  if(!matches.length)return;
  active=(index+matches.length)%matches.length;
  Array.from(panel.children).forEach((el,i)=>el.classList.toggle('highlight',i===active));
  const el=panel.children[active];
  input.setAttribute('aria-activedescendant',el.id);
  el.scrollIntoView({block:'nearest'});
 }
 function open(query='') {
  panel.hidden=false;
  input.setAttribute('aria-expanded','true');
  input.removeAttribute('aria-activedescendant');
  matches=Array.from(select.options).filter(o=>fold(o.text).includes(fold(query)));
  active=-1;
  panel.replaceChildren();
  matches.forEach((o,i)=>{
   const item=document.createElement('div');
   item.setAttribute('role','option');
   item.setAttribute('aria-selected',String(o.selected));
   item.id=listId+'-'+i;
   item.textContent=o.text;
   item.onmousedown=e=>e.preventDefault();
   item.onclick=()=>choose(o);
   panel.append(item);
  });
  if(!matches.length)panel.textContent=tr('Eşleşme bulunamadı','No matches');
 }
 input.onfocus=()=>{open();input.select()};
 input.onclick=()=>{if(panel.hidden){open();input.select()}};
 input.oninput=()=>open(input.value);
 input.onblur=close;
 select.addEventListener('change',close);
 input.onkeydown=e=>{
  if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();close();input.select()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(panel.hidden)open();highlight(active<0?(e.key==='ArrowDown'?0:matches.length-1):active+(e.key==='ArrowDown'?1:-1))}
  if(e.key==='Enter'&&!panel.hidden){e.preventDefault();choose(matches[active<0?0:active]);input.select()}
 };
 close();
}
if(typeof MutationObserver!=='undefined'){
 const attach=node=>{if(node.nodeType!==1)return;if(node.matches('select'))addFilterSearch(node);else node.querySelectorAll('select').forEach(addFilterSearch)};
 new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(attach))).observe(document.body,{subtree:true,childList:true});
 attach(document.body);
}

const toolDropdownClosers=new Set();
function closeToolDropdowns(){for(const close of [...toolDropdownClosers])close();}
$('modal').addEventListener('cancel',ev=>{
 if(toolDropdownClosers.size){ev.preventDefault();closeToolDropdowns();return;}
 const expanded=$('modal').querySelector('.tb-data-fullscreen');
 if(expanded){ev.preventDefault();expanded.querySelector('.tb-expand-btn')?.click();}
});
function attachDownwardSelect(select){
 if(!select||!select.dataset||typeof select.before!=='function'||typeof document.createElement!=='function'||select.dataset.downwardReady)return;
 select.dataset.downwardReady='1';
 const modalEl=document.getElementById('modal');
 const scrollEl=document.getElementById('details');
 const wrap=document.createElement('div');
 wrap.className='tb-dd-wrap';
 const btn=document.createElement('button');
 btn.type='button';
 btn.className='tb-dd-trigger';
 btn.setAttribute('aria-haspopup','listbox');
 btn.setAttribute('aria-expanded','false');
 btn.setAttribute('aria-label',select.getAttribute('aria-label')||'');
 const labelSpan=document.createElement('span');
 labelSpan.className='tb-dd-label';
 const chev=document.createElement('span');
 chev.className='tb-dd-chev';
 chev.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
 btn.append(labelSpan,chev);
 select.before(wrap);
 wrap.append(btn,select);
 select.hidden=true;

 const menu=document.createElement('div');
 menu.className='tb-dd-menu';
 menu.setAttribute('role','listbox');
 menu.hidden=true;
 wrap.append(menu);

 let activeIdx=-1;
 const syncLabel=()=>{labelSpan.textContent=select.selectedOptions[0]?.text||select.options[0]?.text||'';};
 const positionMenu=()=>{
  const r=btn.getBoundingClientRect();
  const avail=window.innerHeight-r.bottom-16;
  menu.style.maxHeight=Math.max(150,Math.min(240,avail))+'px';
 };
 const closeMenu=()=>{
  menu.hidden=true;
  toolDropdownClosers.delete(closeMenu);
  wrap.classList.remove('open');
  btn.classList.remove('open');
  btn.setAttribute('aria-expanded','false');
  activeIdx=-1;
  document.removeEventListener('pointerdown',onDocDown,true);
  window.removeEventListener('resize',onReposition);
 };
 const onDocDown=e=>{if(!wrap.contains(e.target))closeMenu();};
 const onReposition=()=>{if(!menu.hidden)positionMenu();};
 const highlight=idx=>{
  const items=[...menu.querySelectorAll('.tb-dd-option')];
  if(!items.length)return;
  activeIdx=(idx+items.length)%items.length;
  items.forEach((el,i)=>el.classList.toggle('active',i===activeIdx));
  items[activeIdx].scrollIntoView({block:'nearest'});
 };
 const buildOptions=()=>{
  menu.innerHTML='';
  [...select.options].forEach((opt,i)=>{
   const item=document.createElement('button');
   item.type='button';
   item.className='tb-dd-option'+(opt.selected?' selected':'');
   item.setAttribute('role','option');
   item.setAttribute('aria-selected',String(opt.selected));
   item.textContent=opt.text;
   item.addEventListener('click',()=>{
    select.value=opt.value;
    syncLabel();
    select.dispatchEvent(new Event('change',{bubbles:true}));
    closeMenu();
    btn.focus();
   });
   menu.append(item);
   if(opt.selected)activeIdx=i;
  });
 };
 const openMenu=()=>{
  closeToolDropdowns();
  // Ensure there is room below the trigger inside the modal scroll area so it always opens downward visibly
  if(scrollEl){
   const r=btn.getBoundingClientRect();
   const needed=200-(window.innerHeight-r.bottom);
   if(needed>0)scrollEl.scrollTop+=needed+16;
  }
  buildOptions();
  menu.hidden=false;
  wrap.classList.add('open');
  btn.classList.add('open');
  btn.setAttribute('aria-expanded','true');
  positionMenu();
  toolDropdownClosers.add(closeMenu);
  document.addEventListener('pointerdown',onDocDown,true);
  window.addEventListener('resize',onReposition);
 };
 btn.addEventListener('click',()=>{if(menu.hidden)openMenu();else closeMenu();});
 btn.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();if(menu.hidden)openMenu();else highlight(activeIdx+1);}
  else if(e.key==='ArrowUp'){e.preventDefault();if(menu.hidden)openMenu();else highlight(activeIdx-1);}
  else if(e.key==='Enter'&&!menu.hidden&&activeIdx>=0){e.preventDefault();menu.querySelectorAll('.tb-dd-option')[activeIdx]?.click();}
  else if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();closeMenu();}
 });
 select.addEventListener('change',syncLabel);
 syncLabel();
}
