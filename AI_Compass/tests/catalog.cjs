const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png'};
const server = http.createServer(async (req, res) => {
  try {
    const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
    if (!file.startsWith(root + path.sep)) throw Error('Outside test fixture');
    const body = await fs.readFile(file);
    res.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'});
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});

async function check(browser, address) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  const reviewRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => {
    if (req.method() !== 'GET' || new URL(req.url()).pathname.startsWith('/api/')) reviewRequests.push(req.url());
  });
  await page.route(/^https?:/, route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
  try {
    await page.goto(address);
    await page.locator('#nav [data-page=recommend]').click();

    await page.locator('#budget').selectOption('free');
    await page.locator('#recommendBtn').click();
    const cards = page.locator('#recResults .tool-card');
    assert(await cards.count() > 0, 'Seed category should include a free tool');
    const results = await cards.locator('[data-tool]').evaluateAll(nodes => nodes.map(el => el.dataset.tool));
    const all = JSON.parse(await fs.readFile(path.join(root,'data.json'),'utf8'));
    for (const id of results) assert(all.some(t => t.id === id && t.free_plan === true && !t.lifecycle_source && t.access_status !== 'trial'));
    await page.locator('#current').selectOption(results[0]);
    assert.equal(await cards.locator('[data-tool="'+results[0]+'"]').count(),0);
    await page.locator('#budget').selectOption('trial');
    for (const id of await cards.locator('[data-tool]').evaluateAll(nodes=>nodes.map(el=>el.dataset.tool))) assert.equal(all.find(t=>t.id===id).access_status,'trial');
    for (const archived of all.filter(t=>t.lifecycle_source)) {
      await page.locator('#budget').selectOption('any');
      await page.locator('#purpose').selectOption(archived.category_id);
      assert.equal(await cards.locator('[data-tool="'+archived.id+'"]').count(),0,archived.name);
    }
    await page.locator('#nav [data-page=catalog]').click();
    for (const n of ['ChatGPT','Claude','CapCut','Kokoro','Canva','Gemini']) {
      await page.locator('#search').fill(n);
      await page.locator('.tool-card').filter({has:page.getByRole('heading',{name:n,exact:true})}).locator('[data-compare]').click();
    }
    await page.locator('#nav [data-page=compare]').click();
    assert.equal(await page.locator('.compare-table thead th').count(),7);
    await page.locator('#search').fill('ChatGPT');
    const open = () => page.locator('.tool-card').filter({has:page.getByRole('heading',{name:'ChatGPT',exact:true})}).locator('[data-tool]').click();
    await open();
    await page.locator('[data-rating-key=overall] [data-star="4"]').click();
    await page.locator('#reviewForm details').last().locator('summary').click();
    await page.locator('[data-rating-key=criterion_speed] [data-star="3"]').click();
    await page.locator('#comment').fill('Yerel test');
    await page.locator('#submitReview').click();
    await page.reload();
    await page.locator('#search').fill('ChatGPT');
    await open();
    assert.equal(await page.locator('#comment').inputValue(),'Yerel test');
    assert.equal(await page.locator('[data-rating-key=overall] [aria-pressed=true]').getAttribute('data-star'),'4');
    assert.equal(await page.locator('[data-rating-key=criterion_speed] [aria-pressed=true]').getAttribute('data-star'),'3');
    await page.locator('#close').click();
    await page.locator('#nav [data-page=community]').click();
    assert.match(await page.locator('#rankResults').innerText(),/ChatGPT/);
    await page.locator('#rankResults [data-tool]').click();
    page.once('dialog', d => d.accept());
    await page.locator('#deleteReview').click();
    assert.equal(await page.locator('#comment').inputValue(),'');
    assert.deepEqual(reviewRequests,[]);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}

(async () => {
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({headless:true});
    await check(browser,'http://127.0.0.1:'+server.address().port+'/index.html');
    await check(browser,pathToFileURL(path.join(root,'ONIZLEME.html')).href);
    console.log('PASS: static site and offline preview, budget, current/retired tools, six-tool comparison, personal ratings, reload and deletion.');
  } finally { if(browser)await browser.close(); server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});

