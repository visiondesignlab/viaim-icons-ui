const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.PREVIEW_URL||'http://localhost:8787/tools/';
const out=process.argv[2]||'output/viewport-first';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome'});const results=[];try{
for(const width of [1440,390]){
 const context=await browser.newContext({viewport:{width,height:1000}}),page=await context.newPage(),requests=[],errors=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('viaim:screen-bookmarks',JSON.stringify(['v7-853-278'])));
 const start=Date.now();await page.goto(base+'product-ui.html');await page.waitForSelector('#shot-preview img');
 await page.waitForFunction(()=>[...document.querySelectorAll('.shot-stage')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).every(e=>e.querySelector('img')?.complete));
 const ready=Date.now()-start;
 assert.equal(new URL(page.url()).searchParams.get('export'),'clean');assert.equal(await page.locator('#shots').getAttribute('data-partial'),'false');
 assert((await page.locator('#shot-count').innerText()).includes('1496'));assert.equal(await page.locator('#page-count').innerText(),'1 / 63');assert.equal(await page.locator('.shot-card').count(),24);
 assert(!requests.some(u=>/catalog(?:-index)?\.json|entry-index|product-viewer|fflate|catalogue.bundle|\/originals\/|aliyuncs/.test(u)),requests.join('\n'));
 assert((await page.evaluate(()=>JSON.parse(localStorage.getItem('viaim:screen-bookmarks')))).includes('v7-853-278'));
 const requestsAtReady=[...requests];
 await page.locator('.shot-card').first().scrollIntoViewIfNeeded();await page.waitForSelector('.shot-stage img');
 const geometry=await page.locator('.shot-card').first().evaluate(c=>{const s=c.querySelector('.shot-stage'),i=s.querySelector('img'),a=s.getBoundingClientRect(),b=i.getBoundingClientRect();return {stage:a.toJSON(),image:b.toJSON(),padding:getComputedStyle(s).padding,ratio:i.naturalWidth/i.naturalHeight}});
 assert.equal(geometry.padding,'0px');assert(Math.abs(geometry.stage.width-geometry.image.width)<1);assert(Math.abs(geometry.stage.height-geometry.image.height)<1);assert(Math.abs(geometry.image.width/geometry.image.height-geometry.ratio)<.002);
 await page.screenshot({path:out+'/'+width+'.png'});
 await page.locator('#filter-device').click();await page.locator('.shot-menu [role=option]').last().waitFor();assert.equal(await page.locator('#shots').getAttribute('data-partial'),'false');
 await page.keyboard.press('End');await page.keyboard.press('Home');await page.keyboard.press('Escape');assert.equal(await page.locator('#filter-device').evaluate(e=>e===document.activeElement),true);
 for(const key of ['language','view','region','purpose']){await page.locator('#filter-'+key).click();assert(await page.locator('.shot-menu [role=option]').count()>1);await page.keyboard.press('Escape')}
 await page.locator('[data-act=next-page]').click();assert.equal(await page.locator('#page-count').innerText(),'2 / 63');assert.equal(await page.locator('.shot-card').count(),24);
 assert.deepEqual(errors,[]);results.push({width,ready,requestsAtReady,geometry,errors});await context.close();
}
fs.writeFileSync(out+'/result.json',JSON.stringify(results,null,2));console.log(results.map(r=>({width:r.width,ready:r.ready,requests:r.requestsAtReady.length})));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
