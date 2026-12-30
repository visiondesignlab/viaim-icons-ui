const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const dest=process.argv[2]||'/tmp/viaim-docs-qa';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:980},permissions:['clipboard-read','clipboard-write']});
 const errors=[];
 p.setDefaultTimeout(10000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 const shot=name=>p.screenshot({path:path.join(dest,name+'.png')});
 const click=s=>p.locator(s).click(), wait=s=>p.waitForSelector(s);
 const size=(width,height=920)=>p.setViewportSize({width,height});
 const overflow=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.goto(origin+'index.html?style=line');await wait('.tile svg');
 const start=await p.evaluate(()=>performance.timeOrigin);
 assert.deepEqual(await p.locator('#top .links > a').allInnerTexts(),['图标','文档','圆角实验室','产品界面']);
 assert.equal(await p.locator('#library-resources a').count(),2);
 for(const [width,height] of [[1978,1805],[1366,768],[1024,625],[390,844],[320,620]]){
   await size(width,height);await overflow();
   if(width>=1024){
     const rect=await p.locator('#library-resources').boundingBox();
     assert(rect.y+rect.height>=height-30&&rect.y+rect.height<=height);
     await click('#sidebar [data-sets]');
     await p.locator('#sidebar .plain').last().scrollIntoViewIfNeeded();
     assert((await p.locator('#sidebar .plain').last().boundingBox()).y+32<=rect.y);
     await click('#sidebar [data-sets]');
   }else{
     await click('#more');await wait('#bubble .resource-link');assert.equal(await p.locator('#bubble .resource-link').count(),2);
     assert(await p.locator('#bubble .pop-row+.pop-row').evaluateAll(rows=>rows.length>0&&rows.every(row=>
       Math.abs(row.getBoundingClientRect().top-row.previousElementSibling.getBoundingClientRect().bottom-2)<.01)));
     await p.locator('#bubble .resource-link').last().scrollIntoViewIfNeeded();await shot('more-'+width);await p.keyboard.press('Escape');
   }
   await shot('icons-'+width);
 }
 await size(1440,980);await click('#studio-link');await wait('#large svg');
 assert.equal(await p.locator('#home').getAttribute('aria-current'),'true');
 await shot('studio');await click('#browse-link');await wait('.tile svg');
 await click('#docs');await wait('#sample-icons svg');await shot('start');
 assert.equal(await p.locator('#chapters a').count(),8);
 for(const style of ['bulk','layered','line']){
   await click('[data-look='+style+']');
   assert.equal(await p.locator('#sample-icons svg').count(),5);
   await click('#copy-sample');
   const svg=await p.evaluate(()=>navigator.clipboard.readText());
   assert.match(svg,/width="24"/);assert.match(svg,/耳机闪录/);
 }
 await p.keyboard.press('/');await p.keyboard.insertText('自动匹配');
 assert.equal(await p.locator('#chapters a:visible').count(),1);
 await p.keyboard.press('Enter');await wait('#screens:visible');await click('#outline [href="#filter"]');await p.waitForURL('**#filter');
 await p.reload();await wait('#screens:visible');await click('#theme');await shot('deep-link');
 await click('#chapters [href="#export"]');await wait('#export:visible');
 await p.goBack();await wait('#screens:visible');
 await click('#chapters [href="#styles"]');await p.waitForFunction(()=>scrollY===0);
 await p.mouse.move(4,4);await p.waitForTimeout(200);await shot('styles-dark');
 await click('#theme');
 for(const width of [1440,960,390,320]){
   await size(width);
   for(const id of ['start','browse','styles','export','studio','corners','screens','sources']){
     if(width<761)await click('#guide-toggle');
     await click('#chapters [href="#'+id+'"]');await wait('#'+id+':visible');
     await overflow();assert.equal(await p.locator('#guide h1:visible').count(),1);
     if(width===390&&id==='start')await shot('mobile');
   }
 }
 await click('#guide-toggle');await p.fill('#guide-search','SVG');await shot('mobile-search');
 await p.keyboard.press('Escape');
 await size(1440);const t=await p.evaluate(()=>performance.timeOrigin);
 await click('#product-ui-link');await wait('#shot-preview img');await click('#docs');await wait('#sources:visible');
 assert.equal(await p.evaluate(()=>performance.timeOrigin),t);
 assert.notEqual(t,start);
 assert.deepEqual(errors,[]);
 console.log('Docs, search, samples, links, history, sidebar and modes passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
