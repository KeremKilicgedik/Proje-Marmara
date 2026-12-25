const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const dir=path.resolve(__dirname,'../rapor');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 const rows=[];
 try {
  const open=async(width,height)=>{
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'tr-TR'});
   page.setDefaultTimeout(6000);
   await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../ONIZLEME.html')).href+'#catalog');
   await page.waitForSelector('#results .tool-card');
   return page;
  };
  const record=async(page,title,expected,actual)=>{
   const id='T'+(rows.length+1);
   const ok=actual===expected;
   console.log(id,title,actual,ok);
   await page.screenshot({path:path.join(dir,id+'.png')});
   rows.push({id,title,expected,actual,ok});
   if(!ok)process.exitCode=1;
  };
  const p=await open(1440,900);
  const search=p.locator('#catalogSearch'),cards=p.locator('#results .tool-card');
  await search.fill('Chat GPT');
  await record(p,'Chat GPT araması','ChatGPT',(await cards.locator('.card-title-open').allTextContents()).join(', '));
  await search.fill('zzzz987654xyz');
  await record(p,'Geçersiz arama','0 kart ve temizleme',await cards.count()+' kart'+(await p.locator('#results').getByText('Filtreleri temizle',{exact:true}).isVisible()?' ve temizleme':''));
  await search.fill('ChatGPT');
  await cards.locator('.favorite-button').click();
  await p.reload();
  await search.fill('ChatGPT');
  const fav=cards.locator('.favorite-button');
  await record(p,'Yenileme sonrası ChatGPT','Favoride',(await fav.getAttribute('aria-pressed'))==='true'?'Favoride':'Kayıt yok');
  await search.fill('');
  const buttons=cards.locator('.compare-button');
  for(let i=0;i<5;i++)await buttons.nth(i).click();
  const count=await cards.locator('.compare-button[aria-pressed=true]').count();
  await record(p,'Beşinci aracı ekleme','4 seçim ve uyarı',count+' seçim'+((await p.locator('#toast').innerText()).includes('En fazla 4')?' ve uyarı':''));
  const names=await cards.locator('.card-title-open').allTextContents();
  await p.locator('#nav [data-page="compare"]').click();
  const table=await p.locator('table:visible').first().innerText();
  await record(p,'Karşılaştırma tablosu','4 ad eşleşti',names.slice(0,4).filter(name=>table.includes(name)).length+' ad eşleşti');
  // T5: check both entry points and the first keyboard action after navigation.
  const assert=require('node:assert/strict');
  const checkFocus=async(view)=>{
   assert.equal(await view.locator('#content h1:focus').count(),1,'Comparison heading must receive focus');
   await view.keyboard.press('Tab');
   assert.equal(await view.locator('#compareAddTool:focus').count(),1,'Tab should reach Add tools');
  };
  await checkFocus(p);
  await p.close();
  const k=await open(1440,900);
  for(const name of ['ChatGPT','Claude']){
   await k.locator('#catalogSearch').fill(name);
   await k.locator('#results .tool-card .compare-button').first().press('Enter');
  }
  await k.locator('button.primary[data-page="compare"]:visible').first().press('Enter');
  await k.locator('table:visible').first().waitFor();
  await checkFocus(k);
  console.log('T5 keyboard focus passed');
  await k.close();
  const m=await open(390,844);
  await m.locator('#lang').click();
  const hint=await m.locator('#catalogSearch').getAttribute('placeholder');
  await record(m,'Mobil dil değişimi','en ve Search',await m.locator('html').getAttribute('lang')+' ve '+hint.split(' ')[0]);
  await m.locator('#catalogSearch').fill('Claude');
  await record(m,'Mobil Claude araması','Claude',await m.locator('#results .card-title-open').first().innerText());
  fs.writeFileSync(path.join(dir,'sonuclar.json'),JSON.stringify({time:new Date().toISOString(),browser:browser.version(),playwright:require('playwright/package.json').version,node:process.version,rows},null,2));
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
