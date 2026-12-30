const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const base=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
 const out=process.argv[2]||'/tmp/viaim-components';fs.mkdirSync(out,{recursive:true});
 const proof=[],bad=[],errors=[];
 const p=await b.newPage({viewport:{width:1440,height:1000}});
 p.setDefaultTimeout(6400);p.on('pageerror',e=>errors.push(e.message));
 const wait=id=>p.waitForSelector(id),click=id=>p.locator(id).first().click(),esc=()=>p.keyboard.press('Escape');
 async function snap(name,selector,gap=12){
  const r=await p.locator(selector).first().boundingBox();
  const vp=p.viewportSize(),x=Math.max(0,r.x-gap),y=Math.max(0,r.y-gap);
  await p.screenshot({path:out+'/'+name+'.png',clip:{x,y,width:Math.min(r.width+gap*2,vp.width-x),height:Math.min(r.height+gap*2,vp.height-y)}})
 }
 for(const mode of ['light','dark']){
   for(const file of ['index','studio','product-ui','docs','corner-lab']){
    await p.goto(base+file+'.html?style=line');
    await wait('#theme');if(mode==='dark'&&!await p.isVisible('.dark #top'))await click('#theme');
    if(file==='product-ui')await wait('#shot-preview img');
    await p.waitForTimeout(190);
    const id=mode+'-'+file;
    async function field(q){
      const input=p.locator(q).first();await input.waitFor();await input.scrollIntoViewIfNeeded();
      function read(el){
        const root=el.closest('.query-box,.measure-box,.vd-field')||el;
        const cs=getComputedStyle(root),s=getComputedStyle(el),r=root.getBoundingClientRect();
        return {size:[r.x,r.y,r.width,r.height],border:cs.borderTopWidth,color:cs.borderTopColor,outline:s.outlineStyle,outer:cs.outlineStyle,shadow:cs.boxShadow,
          neutral:new Set(cs.borderTopColor.match(/\d+/g)).size===1,uniform:new Set(['Top','Right','Bottom','Left'].map(side=>cs['border'+side])).size===1};
      }
      const before=await input.evaluate(read);await input.click();await p.waitForTimeout(180);
      const info=await input.evaluate(read);const measure={id,q,info};proof.push(measure);
      if(info.border!=='1px'||!info.neutral||info.outline!=='none'||info.outer!=='none'||info.shadow!=='none'||!info.uniform||
         !before.size.every((v,n)=>Math.abs(v-info.size[n])<.01))bad.push({id,q,before,info});
      if(q==='#query'||q==='#guide-search')await snap(id+'-query','.query-box');
    }
    async function menu(q,name){
      await click(q);await wait('.menu-frame:visible');
      const stats=await p.locator('.menu-frame:visible').evaluate(f=>{
        const s=getComputedStyle(f.firstElementChild),r=f.getBoundingClientRect();
        return {pointer:getComputedStyle(f,'::before').content,shadow:s.boxShadow,within:r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth}
      });
      assert(stats.pointer==='""'&&stats.shadow!=='none'&&stats.within,JSON.stringify(stats));
      await snap(id+'-'+name,'.menu-frame:visible',20);
      await esc();
    }
    if(file==='index'){
      for(const q of ['#query','#size','#stroke'])await field(q);
      await click('#custom-color');await field('.hex');await esc();
      await click('#tune');await field('#axes input[type=text]');await click('#tune');
      await click('.tile');await wait('#vd-color');await p.waitForTimeout(350);await field('#vd-color');
      await menu('#vd-download','download');await click('#vd-settings');await p.waitForTimeout(240);await snap(id+'-detail','.v-detail');await esc();
    }
    if(file==='studio'){
      await field('#query');await field('#color');await menu('[aria-controls=gallerySize]','menu');
      await click('[aria-controls=galleryStroke]');await field('#galleryStroke input[type=text]');await esc();
    }
    if(file==='product-ui'){
      await field('#query');await menu('#filter-view','views');await menu('#ui-scale','scale');
      await click('#shot-preview');await wait('#shot-reader img');await menu('#ui-dialog-shot','reader');await esc();
    }
    if(file==='docs')await field('#guide-search');
    if(file==='corner-lab')for(const q of ['#base-val','#line-width-value','#angle-val'])await field(q);
   }
 }
 for(const width of [320,360,390,640,1024,1440]){
   await p.setViewportSize({width,height:860});await p.goto(base+'studio.html');await wait('.gallery-trigger');
   const layout=await p.locator('.gallery-trigger').evaluateAll(items=>items.filter(i=>i.offsetWidth>0).map(i=>{
     const a=i.getBoundingClientRect(),s=i.querySelector('svg').getBoundingClientRect();
     return [Math.abs(a.y+a.height/2-s.y-s.height/2),a.right-s.right-1,i.scrollWidth-i.clientWidth];
   }));
   if(layout.some(([dy,gap,over])=>dy>1||gap!==12||over>1))bad.push({width,layout});
   if(width===320)await snap('320-studio','.catalog-panel');
 }
 console.log('focus states',proof.length,'defects',JSON.stringify(bad),'page errors',errors);
 fs.writeFileSync(out+'/report.json',JSON.stringify({proof,bad,errors},null,2));
 assert.equal(bad.length+errors.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
