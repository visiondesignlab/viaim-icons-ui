// Production-artifact regression: blocked OSS, stuck requests, cancellation and sticky filters.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=(process.env.PREVIEW_URL||'http://localhost:8787/tools/').replace(/\/?$/,'/');
const output=process.argv[2]||'output/loading-fix/qa';fs.mkdirSync(output,{recursive:true});
(async()=>{
 const {auditWebSelect}=await import(require('node:url').pathToFileURL('/Users/Eric Don/.codex/skills/viaim/38-web-workbench-platform-patterns/scripts/audit-web-select.mjs').href);
 const b=await chromium.launch({channel:'chrome'}),checks=[],errors=[];
 const imageDir=path.resolve('assets/product-ui/assets/v7/thumbnails');
 try{
  const p=await b.newPage({viewport:{width:1920,height:1000}});p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*.aliyuncs.com/**',r=>r.abort());
  const t=Date.now();await p.goto(base+'product-ui.html',{waitUntil:'domcontentloaded'});await p.waitForSelector('#shot-preview img');await p.waitForSelector('.shot-stage img');
  const normalMs=Date.now()-t;
  assert((await p.locator('.shot-stage img').first().getAttribute('src')).includes('/thumb-cache/'));
  checks.push({check:'Gallery and preview work with all OSS requests blocked',firstImageMs:normalMs});
  for(const width of [1920,1440,390]){
   await p.setViewportSize({width,height:1000});await p.locator('.shot-card').nth(8).scrollIntoViewIfNeeded();
   const sticky=await p.locator('.shot-filter').boundingBox(),header=await p.locator('.mast').boundingBox();
   assert(sticky.y>=header.height-1&&sticky.y<=header.height+10,JSON.stringify({width,sticky,header}));
   assert(sticky.height<310,'Filters must leave room for gallery on mobile');
   for(const key of ['language','device','view','region','purpose']){
    const selector='#filter-'+key,trigger=p.locator(selector);await trigger.click();await p.locator('.shot-menu [role=option]').first().waitFor();
    assert.equal((await p.evaluate(auditWebSelect,{triggerSelector:selector})).ok,true);
    const box=await p.locator('.shot-menu').boundingBox();assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=1001);
    await p.screenshot({path:path.join(output,width+'-'+key+'-pointer.png')});
    await p.keyboard.press('End');await p.keyboard.press('Home');await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>document.activeElement.id),selector.slice(1));
    await p.keyboard.press('ArrowDown');await p.screenshot({path:path.join(output,width+'-'+key+'-keys.png')});await p.keyboard.press('Escape');
   }
   await p.locator('#filter-language').click();await p.locator('.shot-menu [data-value="ja"]').click();assert.match(await p.locator('#filter-language').innerText(),/日本語/);await p.locator('#filter-all').click();
   await p.locator('#query').fill('P037.recording');await p.waitForFunction(()=>document.querySelector('.shot-card')?.textContent.includes('P037.recording'));assert.match(await p.locator('.shot-card').first().innerText(),/P037.recording/);await p.locator('#query').fill('');
   await p.locator('.shot-card').nth(8).scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,width+'-sticky.png')});
   checks.push({check:'Sticky search, all five rendered filters, selection and keyboard',width,height:sticky.height});
  }
  await p.close();
  // Leave the first two thumbnail requests pending; later cards still render.
  const q=await b.newPage({viewport:{width:1920,height:1000}});q.on('pageerror',e=>errors.push(e.message));q.setDefaultTimeout(20000);
  const stalled=new Set();let releaseBlocked;const gate=new Promise(r=>releaseBlocked=r);
  await q.route('**/thumb-cache/*',async r=>{const name=new URL(r.request().url()).pathname.split('/').at(-1);if(stalled.has(name)||stalled.size<2){stalled.add(name);await gate;await r.abort().catch(()=>{});}else await r.continue()});
  await q.route('**/*.aliyuncs.com/**',async r=>{const name=new URL(r.request().url()).pathname.split('/').at(-1),file=path.join(imageDir,name);if(fs.existsSync(file))await r.fulfill({path:file,contentType:'image/webp'});else await r.abort()});
  const start=Date.now();await q.goto(base+'product-ui.html',{waitUntil:'domcontentloaded'});await q.waitForSelector('.shot-card:nth-child(3) img');
  const independentMs=Date.now()-start;assert(independentMs<8000,'Third image must not wait for first two timeouts');
  await q.waitForSelector('.shot-card:first-child img');assert((await q.locator('.shot-card:first-child img').getAttribute('src')).includes('.aliyuncs.com/'));
  checks.push({check:'Hung first requests do not block other cards; timed-out cache falls back to OSS',independentMs,totalMs:Date.now()-start});releaseBlocked();await q.close();
  // Cancel a whole stalled page and immediately load a fresh one.
  const r=await b.newPage({viewport:{width:1440,height:1000}});r.on('pageerror',e=>errors.push(e.message));r.setDefaultTimeout(20000);
  let stall=true,releasePage;const pageGate=new Promise(ok=>releasePage=ok);
  await r.route('**/thumb-cache/*',async route=>{if(stall){await pageGate;await route.abort().catch(()=>{})}else await route.continue()});
  await r.goto(base+'product-ui.html',{waitUntil:'domcontentloaded'});await r.waitForSelector('.shot-card');await r.waitForTimeout(150);stall=false;
  const cancelTime=Date.now();await r.locator('[data-act=next-page]').click();await r.waitForSelector('.shot-stage img');assert(Date.now()-cancelTime<5000);
  checks.push({check:'Changing page cancels old jobs without waiting for timeout',ms:Date.now()-cancelTime});releasePage();await r.close();
  // Complete failure reaches a retry state, and retry is local to that card.
  const f=await b.newPage({viewport:{width:1920,height:1000}});f.on('pageerror',e=>errors.push(e.message));f.setDefaultTimeout(20000);
  let fail=true;await f.route('**/thumb-cache/*',route=>fail?route.abort():route.continue());await f.route('**/*.aliyuncs.com/**',route=>route.abort());
  await f.goto(base+'product-ui.html',{waitUntil:'domcontentloaded'});await f.waitForSelector('.shot-stage[data-load-error=true]');fail=false;
  await f.locator('.shot-stage[data-load-error=true]').first().click();await f.waitForSelector('.shot-stage img');assert.equal(await f.locator('#shot-dialog[open]').count(),0);
  checks.push({check:'Failure exits loading; retry restores image without opening full original'});await f.close();
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(output,'result.json'),JSON.stringify({passed:true,base,checks,errors},null,2));console.log(JSON.stringify(checks,null,2));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
