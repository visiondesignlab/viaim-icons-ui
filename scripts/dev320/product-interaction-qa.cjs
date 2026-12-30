const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.PREVIEW_URL||'http://localhost:8787/tools/',out=process.argv[2]||'output/interaction-ready/qa';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome'}),results=[];try{
for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:1000}}),errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 let release;const pending=new Promise(r=>release=r);
 await page.route(/\/(?:assets\/product-ui\/|src\/product-viewer\.js)/,async r=>{await pending;await r.abort().catch(()=>{})});
 const start=Date.now();await page.goto(base+'product-ui.html',{waitUntil:'domcontentloaded'});await page.waitForSelector('#filter-device');const interactiveMs=Date.now()-start;
 assert.equal(await page.locator('.shot-card').count(),24);assert((await page.locator('#shot-count').innerText()).startsWith('1496'));assert.equal(await page.locator('#shot-preview img').count(),0);
 const menuTimings=[];
 for(const key of ['language','device','view','region','purpose']){
  const start=Date.now();await page.locator('#filter-'+key).click();await page.locator('.shot-menu [role=option]').last().waitFor({timeout:1000});menuTimings.push(Date.now()-start);
  await page.keyboard.press('End');await page.keyboard.press('Home');await page.screenshot({path:out+'/'+width+'-'+key+'.png'});await page.keyboard.press('Escape');assert.equal(await page.locator('#filter-'+key).evaluate(e=>document.activeElement===e),true);
 }
 await page.locator('#filter-device').click();await page.locator('.shot-menu [data-value=google-pixel-10]').click();assert((await page.locator('.shot-card .shot-tags [data-tag=device]').allTextContents()).every(x=>x==='Google Pixel 10'));
 await page.locator('#query').fill('v7-853-278');await page.locator('#filter-all').click();await page.locator('#query').fill('v7-853-278');assert.equal(await page.locator('.shot-card').count(),1);assert.equal(await page.locator('#ui-device').isDisabled(),true);assert.match(await page.locator('#ui-device').innerText(),/iPad/);assert.match(await page.locator('#ui-view').innerText(),/横屏/);
 // Open the dialog and use controls even when every image and viewer script is pending.
 await page.locator('.shot-foot [data-act=open]').click();await page.locator('#shot-dialog[open]').waitFor({timeout:1000});assert.equal(await page.locator('#shot-reader img').count(),0);await page.locator('#ui-dialog-export').click();await page.locator('.shot-menu [data-value=raw]').click();assert.match(await page.locator('#ui-dialog-export').innerText(),/原始截图/);await page.keyboard.press('Escape');assert.equal(await page.locator('#shot-dialog[open]').count(),0);
 await page.locator('#filter-all').click();await page.locator('[data-act=next-page]').click();assert.equal(await page.locator('#page-count').innerText(),'2 / 63');assert.equal(await page.locator('.shot-card').count(),24);
 await page.locator('[data-act=ungrouped]').click();assert((await page.locator('#shot-count').innerText()).startsWith('10097'));
 assert(!requests.some(u=>/catalog(?:-index)?\.json|entry-index/.test(u)));assert.deepEqual(errors,[]);
 results.push({width,interactiveMs,menuTimings,errors,requests});release();await page.close();
}
// A filtered deep link must render complete controls while its asset page is delayed.
const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/assets/product-ui/**',r=>r.abort());await p.goto(base+'product-ui.html?shot=v7-853-278&filter-device=ipad-air-13&export=clean',{waitUntil:'domcontentloaded'});await p.waitForSelector('#filter-device');assert.match(await p.locator('#filter-device').innerText(),/iPad/);assert.match(await p.locator('#ui-view').innerText(),/横屏/);await p.locator('#filter-language').click();await p.locator('.shot-menu').waitFor({timeout:1000});await p.keyboard.press('Escape');assert.deepEqual(errors,[]);await p.close();
fs.writeFileSync(out+'/result.json',JSON.stringify({passed:true,results},null,2));console.log(results.map(({width,interactiveMs,menuTimings,errors})=>({width,interactiveMs,menuTimings,errors})));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
