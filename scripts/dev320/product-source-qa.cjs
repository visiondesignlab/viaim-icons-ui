const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=(process.env.PREVIEW_URL||'http://localhost:8787/tools/').replace(/\/?$/,'/');
const out=process.argv[2]||'output/loading-fix/source-qa';fs.mkdirSync(out,{recursive:true});
const catalog=JSON.parse(fs.readFileSync('assets/product-ui/catalog.json'));
(async()=>{const b=await chromium.launch({channel:'chrome'}),errors=[],checks=[];try{
 const p=await b.newPage({viewport:{width:1440,height:1000}});p.setDefaultTimeout(45000);p.on('pageerror',e=>errors.push(e.message));
 const go=async query=>{await p.goto(base+'product-ui.html'+(query?'?'+query:''));await p.waitForSelector('#shot-preview img');await p.locator('.shot-card').first().scrollIntoViewIfNeeded();await p.waitForSelector('.shot-stage img')};
 await go();
 for(const width of [1920,1440,390]){
  await p.setViewportSize({width,height:1000});await p.locator('.shot-card').first().scrollIntoViewIfNeeded();
  const card=p.locator('.shot-card').first(),button=card.locator('.shot-versions');
  assert.equal(await card.locator('.shot-tags li').count(),5);
  const metrics=await card.evaluate(c=>{const image=c.querySelector('.shot-stage').getBoundingClientRect(),tags=c.querySelector('.shot-tags').getBoundingClientRect(),button=c.querySelector('.shot-versions').getBoundingClientRect();return {image:image.toJSON(),tags:tags.toJSON(),button:button.toJSON(),chips:[...c.querySelectorAll('.shot-tags li')].map(e=>({width:e.getBoundingClientRect().width,scroll:e.scrollWidth,client:e.clientWidth}))}});
  assert(Math.abs(metrics.button.x-metrics.image.x)<1&&Math.abs(metrics.button.width-metrics.image.width)<1);
  assert(metrics.button.y>=metrics.tags.bottom+8&&metrics.button.height>=36);
  assert(metrics.chips.every(x=>x.scroll<=x.client+1));
  for(const state of ['normal','hover','focus']){
   if(state==='hover')await button.hover();if(state==='focus')await button.focus();
   const borders=await button.evaluate(e=>{const s=getComputedStyle(e);return ['Top','Right','Bottom','Left'].map(d=>[s['border'+d+'Width'],s['border'+d+'Style'],s['border'+d+'Color']])});assert(borders.every(v=>JSON.stringify(v)===JSON.stringify(borders[0])));
  }
  await card.screenshot({path:path.join(out,width+'-card.png')});
  await button.focus();await p.keyboard.press('Enter');await p.locator('[data-act=back-groups]').waitFor();assert.equal(await p.locator('.shot-versions').count(),0);await p.locator('[data-act=back-groups]').click();
  checks.push({check:'Five visible wrapped labels and aligned full-width version action',width});
 }
 await p.setViewportSize({width:1440,height:1000});
 const examples=[...new Map(catalog.items.map(i=>[i.deviceId+'/'+i.viewId,i])).values()];
 for(const item of examples){
  const wrong=catalog.mockupVariants.find(v=>v.deviceId!==item.deviceId);
  await go('shot='+item.id+'&device='+wrong.deviceId+'&view='+wrong.viewId+'&color='+wrong.colorId+'&export=clean&scale=1&q='+item.id);
  const u=new URL(p.url());assert.equal(u.searchParams.get('device'),item.deviceId);assert.equal(u.searchParams.get('view'),item.viewId);
  assert(await p.locator('#ui-device').isDisabled());assert(await p.locator('#ui-view').isDisabled());
  await p.locator('#shot-preview').click();await p.waitForSelector('#shot-dialog[open] #shot-reader img');
  assert(await p.locator('#ui-dialog-device').isDisabled());assert(await p.locator('#ui-dialog-view').isDisabled());await p.locator('[data-act=close]').click();
  const tag=await p.locator('.shot-card[data-id="'+item.id+'"] .shot-tags [data-tag=device]').innerText();assert.equal(tag,catalog.mockupVariants.find(v=>v.id===item.variantId).deviceLabel);
 }
 checks.push({check:'All seven source shapes reject mismatched URL model/view; panel and modal locked'});
 // Locale switches only to a real screenshot with the same device and view.
 const ipad=catalog.items.find(i=>i.deviceId==='ipad-air-13'&&i.viewId==='landscape');await go('shot='+ipad.id);
 if(await p.locator('#ui-locale').isEnabled()){
  await p.locator('#ui-locale').click();await p.locator('.shot-menu [role=option][aria-selected=false]').first().click();
  const u=new URL(p.url()),chosen=catalog.items.find(i=>i.id===u.searchParams.get('shot'));assert.equal(chosen.deviceId,ipad.deviceId);assert.equal(chosen.viewId,ipad.viewId);
 }
 // Mixed-device ZIP must keep each source's frame geometry and filename.
 const mixed=[catalog.items.find(i=>i.deviceId==='iphone-air'),ipad,catalog.items.find(i=>i.deviceId==='iphone-duo'&&i.viewId==='inner-landscape')];
 const zipCheck=await p.evaluate(async ids=>{
  const url=new URL('assets/product-ui/catalog.json',location.href),data=await(await fetch(url)).json(),engine=IconSite.productExporter(data,url);
  const first=data.items.find(i=>i.id===ids[0]),config={locale:first.language,mode:'shadow',scale:1,variantId:first.variantId};
  const {blob}=await engine.archive(ids,config,()=>{}),files=fflate.unzipSync(new Uint8Array(await blob.arrayBuffer()));
  return ids.map(id=>{const item=data.items.find(i=>i.id===id),v=engine.variantFor(id,config.variantId),mode=v.shadow?'shadow':'clean',settings={...config,variantId:v.id,mode,locale:item.language},name=engine.filename(id,settings),bytes=files[name],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);return {id,device:v.deviceId,view:v.viewId,name,actual:[view.getUint32(16),view.getUint32(20)],expected:engine.dimensions(mode,1,v.id,id)}});
 },mixed.map(i=>i.id));
 for(const [n,r] of zipCheck.entries()){assert.equal(r.device,mixed[n].deviceId);assert.equal(r.view,mixed[n].viewId);assert.deepEqual(r.actual,r.expected)}checks.push({check:'Mixed-device ZIP preserves per-source frame, dimensions and filename',zipCheck});
 await go();await p.locator('#theme').click();await p.locator('.shot-card').first().scrollIntoViewIfNeeded();await p.locator('.shot-card').first().screenshot({path:path.join(out,'dark-card.png')});
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({passed:true,checks,errors},null,2));console.log(JSON.stringify(checks,null,2));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
