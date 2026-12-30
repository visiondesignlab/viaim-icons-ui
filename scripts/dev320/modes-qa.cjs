const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
const out=process.argv[2]||'/tmp/viaim-modes';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const errors=[],results=[];
  const p=await browser.newPage({viewport:{width:2005,height:1802},locale:'zh-CN'});
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  const capture=(name,width=1296,height=326)=>p.screenshot({path:path.join(out,name+'.png'),clip:{x:Math.floor((p.viewportSize().width-width)/2),y:0,width,height}});
  async function ready(){
   await p.waitForSelector('#top .wordmark img');
   await p.evaluate(async()=>{await document.fonts.ready;await document.querySelector('#top .wordmark img').decode()});
   assert.equal(await p.textContent('#top .wordmark b'),'viaim Design');
   assert.match(await p.title(),/ · viaim Design$/);
   assert.equal(await p.getAttribute('link[rel=icon]','href'),await p.getAttribute('#top .wordmark img','src'));
  }
  for(const route of ['product-ui','docs','corner-lab','index','studio']){
   await p.goto(origin+route+'.html');
   await ready();
   if(route==='product-ui'){
    await capture('product',1296,140);
    await p.locator('#top .wordmark').screenshot({path:path.join(out,'wordmark.png')});
    await p.click('#theme');await p.waitForSelector('html.dark');
    await capture('dark',1296,140);
    await p.locator('#top .wordmark').screenshot({path:path.join(out,'wordmark-dark.png')});
    await p.click('#theme');
   }
  }
  async function geometry(){
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   return p.evaluate(()=>{
    const rect=s=>{const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();return [x,y,width,height]};
    return ['#icon-modes','#browse-link','#studio-link','.mode-row .query-box','#top .wordmark'].map(rect);
   });
  }
  async function change(target,keyboard=false){
   const link=p.locator('#'+target+'-link');
   if(keyboard)await link.press('Enter');else await link.click();
   await p.waitForSelector('#'+target+'-link[aria-current]');
   if(keyboard)assert.equal(await p.evaluate(()=>document.activeElement.id),target+'-link');
   return geometry();
  }
  for(const width of [2005,1440,1024,900,701,640,480,390,320]){
   await p.setViewportSize({width,height:width===2005?1802:880});
   await p.evaluate(()=>window.scrollTo(0,0));
   const studio=await geometry();
   if(width===2005)await capture('studio');
   if(width===320)await capture('mobile-studio',320,275);
   await p.evaluate(()=>window.scrollTo(0,950));
   assert.deepEqual(await geometry(),studio);
   const browse=await change('browse');
   assert.deepEqual(browse,studio,'browse at '+width);
   await p.evaluate(()=>window.scrollTo(0,0));
   if(width===2005)await capture('browse');
   if(width===320)await capture('mobile-browse',320,275);
   await p.evaluate(()=>window.scrollTo(0,950));
   assert.deepEqual(await geometry(),studio);
   assert.deepEqual(await change('studio',true),studio,'studio at '+width);
   results.push({width,studio,browse});console.log(width,studio[0]);
  }
  for(const lang of ['zh','en']){
   await p.evaluate(lang=>localStorage.setItem('viaim:settings',JSON.stringify({lang})),lang);
   await p.goto(origin+'index.html?category=saved');
   await p.waitForSelector('.saved-tabs');
   for(const width of [2005,701,640,390,320]){
    await p.setViewportSize({width,height:900});
    const before=await geometry(),saved=await p.locator('.saved-tabs').boundingBox();
    assert.equal(saved.height,before[0][3]);
    assert.ok(saved.x+saved.width+8<=before[0][0],'saved overlap '+lang+' '+width);
    const after=await change('studio');
    assert.deepEqual(after.slice(0,3),before.slice(0,3),'saved switch '+lang+' '+width);
    assert.deepEqual(await change('browse'),before);
    results.push({width,lang,saved:before[0],studio:after[0]});
   }
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
  console.log('Brand, switch, scroll, keyboard and saved views passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
