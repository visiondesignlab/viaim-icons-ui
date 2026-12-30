const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.PREVIEW_URL||'http://localhost:8787/tools/';const out=process.argv[2]||'output/viewport-first/demand';fs.mkdirSync(out,{recursive:true});
const data=JSON.parse(fs.readFileSync('assets/product-ui/catalog.json'));
(async()=>{const b=await chromium.launch({channel:'chrome'}),errors=[],results=[];try{
const p=await b.newPage({viewport:{width:1440,height:1000}});p.setDefaultTimeout(45000);p.on('pageerror',e=>errors.push(e.message));
for(const style of ['', 'invalid','raw','shadow','clean']){
 await p.goto(base+'product-ui.html'+(style?'?export='+style:''));await p.waitForSelector('#shot-preview img');assert.equal(new URL(p.url()).searchParams.get('export'),['raw','shadow','clean'].includes(style)?style:'clean');
}
results.push('Missing/invalid export defaults clean; explicit modes preserved');
for(const [device,view] of [['google-pixel-10','portrait'],['ipad-air-13','landscape'],['iphone-duo','inner-landscape']]){
 const item=data.items.find(i=>i.deviceId===device&&i.viewId===view);
 const req=[];const record=r=>req.push(r.url());p.on('request',record);
 await p.goto(base+'product-ui.html?shot='+item.id+'&device=iphone-air&view=portrait');await p.waitForSelector('#shot-preview img');
 assert.equal(new URL(p.url()).searchParams.get('device'),device);assert.equal(new URL(p.url()).searchParams.get('view'),view);assert(!req.some(u=>u.includes('catalog-index.json')||u.includes('/originals/')));
 await p.locator('#query').fill(item.id);await p.waitForFunction(id=>document.querySelector('.shot-card')?.dataset.id===id,item.id);
 for(const width of [1440,390]){await p.setViewportSize({width,height:1000});const stage=p.locator('.shot-stage').first();await stage.scrollIntoViewIfNeeded();await stage.locator('img').waitFor();
 const r=await stage.evaluate(s=>{const i=s.querySelector('img'),a=s.getBoundingClientRect(),r=i.getBoundingClientRect();return {w:a.width,h:a.height,iw:r.width,ih:r.height,nw:i.naturalWidth,nh:i.naturalHeight,padding:getComputedStyle(s).padding}});
 assert.equal(r.padding,'0px');assert(Math.abs(r.w-r.iw)<1&&Math.abs(r.h-r.ih)<1);assert(Math.abs(r.w/r.h-r.nw/r.nh)<.003);await p.screenshot({path:out+'/'+device+'-'+width+'.png'});
 }p.off('request',record);await p.setViewportSize({width:1440,height:1000});
}
results.push('Pixel, iPad landscape, Duo desktop/mobile edge-to-edge complete aspect ratio; deep links load only needed metadata');
await p.goto(base+'product-ui.html');await p.waitForSelector('#shot-preview img');
await p.locator('#top a[href="index.html"]').click();await p.waitForSelector('.cell');await p.locator('#top a[href="product-ui.html"]').click();await p.waitForSelector('#shot-preview img');assert.equal(await p.locator('.shot-card').count(),24);
results.push('SPA navigation preserves embedded first screen');
await p.locator('#shot-preview').click();await p.waitForSelector('#shot-dialog[open] #shot-reader img');assert(await p.evaluate(()=>typeof IconSite.productViewer==='function'));await p.keyboard.press('Escape');
results.push('Lazy viewer loads and closes');
assert.deepEqual(errors,[]);fs.writeFileSync(out+'/result.json',JSON.stringify({results,errors},null,2));console.log(results);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
