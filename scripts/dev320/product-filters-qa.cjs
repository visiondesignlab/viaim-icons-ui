// Live checks for product gallery filtering, selection and lazy rendering.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const auditFile=process.env.SELECT_AUDIT||path.resolve(process.env.HOME,'.codex/skills/viaim/38-web-workbench-platform-patterns/scripts/audit-web-select.mjs');
const base=new URL('product-ui.html',process.env.PREVIEW_URL||'http://127.0.0.1:43127/').href;
const out=process.argv[2]||'/tmp/viaim-filter-qa';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {auditWebSelect}=await import(pathToFileURL(auditFile));
 const browser=await chromium.launch({channel:'chrome'});
 const results=[],errors=[];
 try{
 const p=await browser.newPage({viewport:{width:1440,height:980}});
 p.setDefaultTimeout(13000);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 const read=s=>p.innerText(s),click=s=>p.locator(s).click(),wait=s=>p.waitForSelector(s),key=k=>p.keyboard.press(k);
 const shot=name=>p.screenshot({path:path.join(out,name+'.png')});
 const menuCount=()=>p.locator('.shot-menu button').count();
 const select=async(id,value)=>{
   await click('#'+id);await click('.shot-menu [data-value="'+value+'"]');
 };
 const stats=()=>p.evaluate(()=>({items:document.querySelector('#shot-count').innerText,
    cards:document.querySelectorAll('.shot-card').length,images:document.querySelectorAll('.shot-stage img').length,
    active:document.querySelectorAll('.shot-card[data-selected=true]').length}));
 async function check(id,value,scope){
   const selector='#'+id,b=p.locator(selector);
   await b.evaluate(el=>el.scrollIntoView({block:'center'}));await b.click();
   const audit=await p.evaluate(auditWebSelect,{triggerSelector:selector});
   assert(audit.ok,JSON.stringify(audit));
   const metrics=await b.evaluate(el=>{
     const rect=el.getBoundingClientRect(),arrow=el.querySelector('svg').getBoundingClientRect();
     const list=document.getElementById(el.getAttribute('aria-controls')),box=list.getBoundingClientRect();
     const cs=getComputedStyle(list);
     const parent=list.parentElement,pointer=getComputedStyle(parent,'::before');
        const optionGaps=[...list.children].slice(1).map(el=>el.getBoundingClientRect().top-el.previousElementSibling.getBoundingClientRect().bottom);
        const offset=Math.abs(parent.getBoundingClientRect().left+parseFloat(pointer.left)-rect.left-rect.width/2);
        return {optionGaps,offset,shadow:cs.boxShadow,pointer:pointer.content,above:parent.classList.contains('above'),gap:rect.right-arrow.right-parseFloat(getComputedStyle(el).borderRightWidth),dy:Math.abs(rect.top+rect.height/2-arrow.top-arrow.height/2),
     inside:box.top>=0&&box.bottom<=innerHeight&&box.left>=0&&box.right<=innerWidth,options:list.childElementCount,
     borders:['Top','Right','Bottom','Left'].map(side=>cs['border'+side]),
     visible:list.contains(document.elementFromPoint(box.left+20,box.top+15))};
   });
   assert(metrics.optionGaps.length&&metrics.optionGaps.every(g=>Math.abs(g-2)<.01),JSON.stringify(metrics));
      assert(metrics.shadow!=='none'&&metrics.pointer!=='none'&&metrics.offset<1,JSON.stringify(metrics));
      assert.equal(metrics.gap,12);assert(metrics.dy<1&&metrics.inside&&metrics.visible,JSON.stringify(metrics));
   assert.equal(new Set(metrics.borders).size,1);
   const snap=kind=>p.locator('.shot-menu').screenshot({path:path.join(out,scope+'-'+id+'-'+kind+'.png')});
   await snap('click');
   await click('.shot-menu [data-value="'+value+'"]');
   await b.focus();await key('ArrowDown');await wait('.shot-menu');
   for(const k of ['End','Home','End']){
     await key(k);
     assert(await p.evaluate(()=>{
       const opt=document.activeElement,a=opt.getBoundingClientRect(),l=opt.parentElement.getBoundingClientRect();
       return opt.matches('[role=option]')&&a.top>=l.top&&a.bottom<=l.bottom&&getComputedStyle(opt).outlineStyle!=='none';
     }),scope+' '+id+' '+k);
   }
   await snap('keys');await key('ArrowUp');await key('Escape');
   assert.equal(await p.evaluate(()=>document.activeElement.id),id);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   results.push({url:p.url(),scope,id,audit,metrics});
 }
 await p.goto(base);await wait('#shot-preview img');
 assert((await p.evaluate(auditWebSelect)).ok);
 for(const [width,height] of [[1440,980],[390,844],[844,390],[320,700]]){
   await p.setViewportSize({width,height});
   if(width===390||width===844)await click('#theme');
   await click('#filter-all');
   await check('filter-language','en',width);
   assert.equal(await read('#ui-locale'),'English');
   await check('filter-view','duo-night-inner-landscape',width);
   assert.equal(await read('#ui-color'),'Night Sky');
   await check('filter-device','ipad-air-13',width);
   assert.equal(await read('#ui-device'),'iPad Air 13″ (M4)');
   await click('#filter-view');assert.equal(await menuCount(),3);
   await key('End');await key('Enter');
   assert.equal(await read('#ui-view'),'竖屏');
   await wait('#shot-preview img');await shot(width+'-filtered');
 }
 await p.reload();await wait('#shot-preview img');
 assert.equal(await read('#filter-view'),'竖屏');
 await p.setViewportSize({width:1440,height:980});
 await click('#filter-all');await click('#filter-view');assert.equal(await menuCount(),18);await key('Escape');
 await p.goto(base);
 await wait('#shot-preview img');
 // Construct a large batch of real PNG files. All four tags occur on all devices.
 const buffers=await p.evaluate(async()=>{
   const a=[];
   for(const [w,h] of [[420,912],[912,420],[1366,1024],[434,976],[1512,983],[669,951]]){
     const c=document.createElement('canvas');c.width=w;c.height=h;
     const ctx=c.getContext('2d');
     ctx.fillStyle='#edf1fa';ctx.fillRect(0,0,w,h);ctx.fillStyle='#4362c8';ctx.font='bold 36px sans-serif';
     ctx.fillText(w+' × '+h,50,122);ctx.fillRect(50,172,w*.5,10);
     a.push(c.toDataURL().split(',')[1]);
   }
   return a;
 });
 const files=Array.from({length:480},(_,n)=>({name:'screen-'+n+'.'+['zh-Hans','en','ja','none'][Math.floor(n/6)%4]+'.png',
   buffer:Buffer.from(buffers[n%6],'base64'),mimeType:'image/png'}));
 await p.setInputFiles('#shot-files',files);
 await wait('[data-local=true] .shot-stage img');
 await p.waitForTimeout(500);
 const first=await stats();results.push({first});console.log(first);
 assert.equal(first.cards,24);assert(first.images>0&&first.images<12);assert.equal(first.items,'480 张截图');
 await click('#shot-all');assert.equal(await read('#shot-count'),'480 张截图 · 已选 480');
 await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
 await p.waitForFunction(()=>document.querySelectorAll('.shot-card').length>24);
 await wait('.shot-card:nth-child(24) img');
 const second=await stats();results.push({second});console.log(second);
 assert.equal(second.cards,48);assert.equal(second.active,48);assert(second.images<16);
 assert.equal(await p.locator('.shot-card:first-child img').count(),0);
 await p.evaluate(()=>window.scrollTo(0,0));await wait('.shot-card:first-child img');
 await click('[data-act=none]');await select('filter-language','en');
 assert.equal(await read('#shot-count'),'120 张截图');
 await select('filter-device','iphone-air');assert.equal(await read('#shot-count'),'40 张截图');
 await select('filter-view','air-landscape');assert.equal(await read('#shot-count'),'20 张截图');
 assert.equal(await read('#ui-view'),'横屏');
 await p.fill('#query','screen-7.');assert.equal(await read('#shot-count'),'1 张截图');
 await click('#filter-all');assert.equal(await read('#shot-count'),'480 张截图');
 await select('filter-language','unknown');assert.equal(await read('#shot-count'),'120 张截图');
 await click('#shot-all');
 await check('tag-language','en','local-1440');
 assert.equal(await read('#shot-count'),'480 张截图 · 已选 120');
 await click('[data-act=none]');await select('filter-language','en');assert.equal(await read('#shot-count'),'240 张截图');
 await click('#filter-all');await click('#filter-language');assert.equal(await menuCount(),4);await key('Escape');
 await click('.shot-card:first-child .shot-check');
 for(const width of [390,320,1440]){
   await p.setViewportSize({width,height:860});
   await check('tag-language','ja','local-'+width+'-one');
   await check('ui-locale','en','local-'+width);
   await click('#shot-preview');await wait('#shot-reader img');
   await check('ui-dialog-locale','ja','local-'+width);
   await check('ui-dialog-shot','upload-479','local-'+width);
   await key('Escape');
 }
 await click('[data-act=none]');
 await p.fill('#query','screen-479.');await wait('.shot-stage img');
 assert.equal(await read('.shot-card h3'),'screen-479.none.png');
 await click('#docs');await wait('#guide h1');await click('#product-ui-link');await wait('#shot-preview img');
 assert.equal(await read('#shot-count'),'1 张截图');
 await p.fill('#query','nobody');await wait('#shot-empty');await click('#shot-empty button');
 assert.equal(await read('#shot-count'),'480 张截图');
 assert.deepEqual(errors,[]);
 console.log('Selection, facets, local tagging, 480 files and menu checks passed');
 }finally{
   fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));
   await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
