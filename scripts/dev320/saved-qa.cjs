// Exercise both bookmark collections against a live local preview in a fresh Chrome profile.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
const out=process.argv[2]||'/tmp/viaim-saved-qa';
const data=require('../../assets/product-ui/catalog.json');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 const errors=[],results=[];
 try{
 const context=await browser.newContext({viewport:{width:2005,height:1802}});
 const p=await context.newPage();
 p.setDefaultTimeout(9000);
 p.on('pageerror',error=>{console.error(error.message);errors.push(error.message)});
 const shot=name=>p.screenshot({path:path.join(out,name+'.png')});
 const click=s=>p.locator(s).first().click(), wait=s=>p.waitForSelector(s), key=k=>p.keyboard.press(k);
 const first='.shot-card:first-child ',mark='[data-act=bookmark]',saved='[data-saved-kind=product-ui]',icons='[data-saved-kind=icons]';
 const count=async(n,m)=>{
   assert.equal(await p.locator(icons+' span').textContent(),String(n));
   assert.equal(await p.locator(saved+' span').textContent(),String(m));
 };
 async function geometry(width,kind){
   await p.setViewportSize({width,height:width===2005?1802:950});
   const check=await p.evaluate(()=>{
     const rect=el=>el.getBoundingClientRect();
     const center=el=>rect(el).top+rect(el).height/2;
     const foot=[...document.querySelectorAll('.shot-foot')].map(row=>{
       const [text,buttons]=row.children,card=row.closest('.shot-card'),css=getComputedStyle(card);
       const mark=card.querySelector('[data-act=bookmark]'),tick=card.querySelector('.shot-check');
       return {dy:Math.abs(center(text)-center(buttons)),h:rect(row).height,
         gap:rect(tick).left-rect(mark).right,overflow:rect(buttons).right-rect(card).right,
         truncated:[...text.children].filter(el=>el.scrollWidth>el.clientWidth).map(el=>el.textContent),
         equal:new Set(['Top','Right','Bottom','Left'].map(side=>css['border'+side])).size===1};
     });
     return {foot,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   results.push({width,kind,...check});
   assert(check.overflow<=0&&check.foot.every(r=>r.dy<.25&&r.h===40&&r.equal&&r.gap>=6&&r.gap<14&&r.overflow<=0),JSON.stringify({width,kind,check}));
   if(kind==='builtin'&&width===2005)assert(check.foot.every(r=>!r.truncated.length),JSON.stringify(check));
 }
 const positions=()=>p.locator('.saved-tabs a').evaluateAll(links=>links.map(link=>{
   const {x,y,width,height}=link.getBoundingClientRect();
   return {x,y,width,height};
 }));
 async function compare(width){
   await p.setViewportSize({width,height:width===2005?1802:920});
   const before=await positions();
   assert.equal(before.length,2);
   await click(saved);await wait(saved+'[aria-current=page]');
   const after=await positions();
   assert.deepEqual(after,before);
   await click(icons);await wait(icons+'[aria-current=page]');
   assert.deepEqual(await positions(),before);
   results.push({width,before,after});
 }
 await p.goto(origin+'index.html?style=line');
 await wait('#results[aria-busy=false]');
 await p.locator('.cell').first().hover();await click('.save-cell');await click('#saved');
 await count(1,0);
 for(const width of [2005,1440,1024,768,390,320,2005])await compare(width);
 await click(saved);
 await wait('#shot-empty:visible');await count(1,0);assert(await p.isHidden('#shots-panel'));
 await click('[data-leave-saved]');await wait('.shot-card:last-child img');
 await geometry(2005,'builtin');await shot('cards');
 for(const w of [1702,1440,1024,901,768,521,390,320])await geometry(w,'builtin');
 await p.setViewportSize({width:1440,height:1020});
 await click(first+mark);
 assert.equal(await p.locator(first+'.shot-check').getAttribute('aria-checked'),'false');
 await click('.shot-card:nth-child(2) .shot-check');
 const eye=p.locator('.shot-card:nth-child(5) .shot-foot [data-act=open]');
 assert(await eye.locator('svg').isVisible());
 await eye.press('Enter');await wait('#shot-reader img');
 await click('.reader-head '+mark);await key('Escape');
 await wait('#shots-panel .saved-mark');await click('#saved');
 await count(1,2);await wait('.shot-card:last-child img');
 assert.equal(await p.locator('.shot-card').count(),2);
 assert.equal(await p.locator('.shot-card[data-selected=true]').count(),0);
 await shot('saved-screens');await click(icons);await count(1,2);
 assert.equal(await p.locator('.tile').count(),1);await shot('saved-icons');
 await compare(1440);
 await p.goBack();await wait('.shot-card:last-child img');await count(1,2);
 await p.reload();await wait('.shot-card:last-child img');await count(1,2);
 assert.equal(await p.locator('.shot-card').count(),2);
 await click('#shots-panel '+mark);await count(1,1);
 await click(first+'.shot-stage');await wait('#shot-reader img');await click('.reader-head '+mark);
 await wait('#shot-empty:visible');await count(1,0);
 await click('#saved');await wait('.shot-card:last-child img');
 await click(first+mark);
 const upload=data.items.slice(0,2).map((item,n)=>({name:'非常长的截图文件名'.repeat(5)+n+'.zh-Hans.png',mimeType:'image/png',
   buffer:fs.readFileSync(path.resolve(__dirname,'../../assets/product-ui',item.locales['zh-Hans'].src))}));
 await p.setInputFiles('#shot-files',upload);await wait('[data-local=true] .shot-card:last-child img');
 await click(first+mark);
 for(const width of [1440,768,390,320])await geometry(width,'local');
 await click('#theme');await click('#more');await click('#bubble a[href*="category=saved"]');
 await wait('.saved-bar:visible');await count(1,2);await wait('[data-local=true] .shot-card img');
 assert.equal(await p.locator('.shot-card').count(),1);await shot('mobile-saved');
 await click(icons);await count(1,2);await click(saved);await count(1,2);
 await wait('[data-local=true] .shot-card img');
 await click('[data-act=builtin]');await wait('[data-local=false] .shot-card img');
 assert.equal(await p.locator('.shot-card').count(),1);
 await click('[data-act=local]');await wait('[data-local=true] .shot-card img');
 await click('[data-leave-saved]');await wait('.shot-card:last-child img');await geometry(320,'local-dark');
 await p.locator('.shot-card:last-child').scrollIntoViewIfNeeded();await shot('mobile-upload');
 assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('非常长')));
 await p.reload();await wait('[data-local=false] .shot-card img');await click('#more');await click('#bubble a[href*="category=saved"]');
 await count(1,1);await geometry(320,'saved-dark');
 const second=await p.context().newPage();
 await second.goto(origin+'product-ui.html?category=saved');
 await second.locator(first+mark).click();
 await wait('#shot-empty:visible');await count(1,0);
 await second.locator('[data-leave-saved]').click();await second.locator(first+mark).click();
 await wait('.shot-card img');await count(1,1);await second.close();
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
 console.log('Card alignment, saved icons/screens, checkbox isolation, upload privacy, navigation, reload and mobile passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
