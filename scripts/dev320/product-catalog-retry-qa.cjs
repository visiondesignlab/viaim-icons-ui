const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=(process.env.PREVIEW_URL||'http://localhost:8787/tools/').replace(/\/?$/,'/');
const out=process.argv[2]||'output/interaction-ready/asset-retry';fs.mkdirSync(out,{recursive:true});
const target=JSON.parse(fs.readFileSync('dist/assets/product-ui/catalog-pages/1.json')).items[0].id;
(async()=>{const b=await chromium.launch({channel:'chrome'}),checks=[],errors=[];try{
 for(const kind of ['truncated','disconnected','timeout','exhausted']){
  const p=await b.newPage({viewport:{width:1440,height:1000}});p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.message));let calls=0,recovery=false,release;const pending=new Promise(r=>release=r);
  await p.route('**/assets/product-ui/catalog-pages/1.json',async route=>{calls++;
   if(kind==='truncated'&&calls===1)return route.fulfill({contentType:'application/json',body:'{"items":['});
   if(kind==='timeout'&&calls===1){await pending;return route.abort().catch(()=>{})}
   if(kind==='disconnected'&&calls<=2||kind==='exhausted'&&!recovery)return route.abort();
   return route.continue();
  });
  const start=Date.now();await p.goto(base+'product-ui.html?shot='+target+'&export=raw',{waitUntil:'domcontentloaded'});
  await p.locator('#filter-device').click();await p.locator('.shot-menu').waitFor({timeout:1000});await p.keyboard.press('Escape');
  if(kind==='exhausted'){
   await p.waitForFunction(()=>document.querySelector('#shot-preview').textContent.includes('预览加载失败'));assert.equal(calls,3);assert.equal(await p.locator('.shot-card').count(),24);await p.screenshot({path:path.join(out,'bounded-image-failure.png')});
   recovery=true;await p.locator('#ui-export').click();await p.locator('.shot-menu [data-value=clean]').click();await p.waitForSelector('#shot-preview img');assert.equal(calls,4);
  }else{await p.waitForSelector('#shot-preview img');assert.equal(calls,kind==='disconnected'?3:2)}
  if(kind==='timeout')assert(Date.now()-start>=15000&&Date.now()-start<24000);
  checks.push({kind,calls,ms:Date.now()-start});release();await p.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({passed:true,checks,errors},null,2));console.log(JSON.stringify(checks));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
