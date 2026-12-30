const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base=(process.env.PREVIEW_URL||'http://127.0.0.1:43127/').replace(/\/?$/,'/');
const out=process.argv[2]||'output/v7-integration/browser';fs.mkdirSync(out,{recursive:true});
const catalog=JSON.parse(fs.readFileSync('assets/product-ui/catalog.json','utf8'));
(async()=>{
 const {auditWebSelect}=await import(require('node:url').pathToFileURL(process.env.SELECT_AUDIT||'/Users/Eric Don/.codex/skills/viaim/38-web-workbench-platform-patterns/scripts/audit-web-select.mjs').href);
 const b=await chromium.launch({channel:'chrome'});
 const errors=[],requests=[],checks=[];
 try{
  const p=await b.newPage({viewport:{width:1440,height:1000}});p.setDefaultTimeout(45000);
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url()));
  const go=async query=>{await p.goto(base+'product-ui.html'+(query?'?'+query:''));await p.waitForSelector('#shot-preview img');await p.locator('.shot-card').first().scrollIntoViewIfNeeded();await p.waitForSelector('.shot-card .shot-stage img')};
  const choose=async(selector,value)=>{await p.locator(selector).click();await p.locator('.shot-menu [role=option][data-value="'+value+'"]').click()};
  await go();assert.equal(await p.locator('.shot-card').count(),24);assert.match(await p.locator('#shot-count').innerText(),/1496.*10,097/);
  assert(!requests.some(u=>u.includes('/originals/')),'first screen must not download originals');
  assert(!requests.some(u=>u.includes('/simulated/')||u.includes('/screenshots/P')),'old samples must not load');
  const initial=(await p.locator('.shot-card').first().getAttribute('data-id'));
  for(let i=0;i<25;i++)await p.locator('[data-act=next-page]').click();
  assert.equal(await p.locator('.shot-card').count(),24);assert.match(await p.locator('#page-count').innerText(),/^26 \/ 63$/);
  assert(await p.locator('*').count()<2200);checks.push('26 pages keep 24 cards and bounded DOM');console.log(checks.at(-1));
  await p.locator('[data-act=ungrouped]').click();assert.match(await p.locator('#shot-count').innerText(),/10097 张截图/);
  await p.locator('[data-act=grouped]').click();await p.locator('.shot-versions').first().click();
  assert(await p.locator('.shot-card').count()>1);assert(await p.locator('.shot-card').count()<=24);
  await p.locator('[data-act=back-groups]').click();checks.push('all records and group variants reachable');
  for(const [field,value,key] of [['language','ko','language'],['region','国内','region'],['purpose','应用市场截图','purpose'],['device','google-pixel-10','deviceId']]){
   await p.locator('#filter-all').click();await choose('#filter-'+field,value);
   const ids=await p.locator('.shot-card').evaluateAll(es=>es.map(e=>e.dataset.id));
   assert(ids.length);assert(ids.every(id=>catalog.items.find(i=>i.id===id)[key]===value));
  }
  await p.locator('#filter-all').click();await p.locator('#query').fill('P037.recording');
  assert.match(await p.locator('.shot-card').first().innerText(),/P037.recording/);checks.push('language/region/purpose/device filters and full-name search');
  await go('shot=P074.now&locale=ja&device=iphone-air&view=portrait&color=space-black&export=shadow&scale=2');
  const chosen=catalog.items.find(i=>i.id===new URL(p.url()).searchParams.get('shot'));
  assert.equal(chosen.name,'P074.now');assert.equal(chosen.language,'ja');assert.equal(new URL(p.url()).searchParams.get('export'),'shadow');checks.push('legacy aliases resolve to V7 sources');
  // Verify the actual PNG download for every source shape and all 8 languages.
  const examples=[...new Map(catalog.items.map(i=>[[i.deviceId,i.viewId].join('|'),i])).values()];
  for(const locale of catalog.locales)if(!examples.some(i=>i.language===locale.id))examples.push(catalog.items.find(i=>i.language===locale.id));
  for(const item of examples){
   await go('shot='+item.id+'&export=raw');
   const download=p.waitForEvent('download');await p.locator('#shots-panel [data-act=download]').click();
   const d=await download,where=path.join(out,item.id+'.png');await d.saveAs(where);
   const content=fs.readFileSync(where);assert.equal(crypto.createHash('sha256').update(content).digest('hex'),item.sha256);
   assert.equal(content.readUInt32BE(16),item.width);assert.equal(content.readUInt32BE(20),item.height);
  }
  checks.push('original PNG bytes for seven device/view shapes and eight languages');console.log(checks.at(-1));
  await go();await p.locator('.shot-card [data-act=select]').nth(0).click();await p.locator('.shot-card [data-act=select]').nth(1).click();
  const download=p.waitForEvent('download');await p.locator('#shots-panel [data-act=zip]').click();const d=await download;await d.saveAs(path.join(out,'two-originals.zip'));
  checks.push('selected ZIP download');
  for(const width of [1440,390]){
   await p.setViewportSize({width,height:1000});await go();
   assert.equal(await p.locator('select:visible,input[list]:visible').count(),0);
   for(const selector of ['#filter-language','#filter-device','#filter-view','#filter-region','#filter-purpose','#ui-shot','#ui-device','#ui-view','#ui-locale','#ui-scale','#ui-export']){
    const trigger=p.locator(selector);if(await trigger.isDisabled())continue;
    await trigger.click();await p.locator('.shot-menu [role=option]').first().waitFor();
    assert.equal((await p.evaluate(auditWebSelect,{triggerSelector:selector})).ok,true);
    const box=await p.locator('.shot-menu').boundingBox();assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=1001);
    assert.equal(await trigger.getAttribute('aria-expanded'),'true');assert(await p.locator('.shot-menu [role=option]').count()<=24);
    await p.screenshot({path:path.join(out,width+'-'+selector.slice(1)+'-pointer.png')});
    await p.keyboard.press('End');await p.keyboard.press('Home');await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>document.activeElement.id),selector.slice(1));
    await p.keyboard.press('ArrowDown');await p.screenshot({path:path.join(out,width+'-'+selector.slice(1)+'-keys.png')});await p.keyboard.press('Escape');
   }
   const duo=catalog.items.find(i=>i.deviceId==='iphone-duo'&&catalog.mockupVariants.filter(v=>v.deviceId===i.deviceId&&v.viewId===i.viewId).length>1);
   await go('shot='+duo.id);await p.waitForSelector('#shot-preview img');
   await p.locator('#ui-color').click();assert.equal((await p.evaluate(auditWebSelect,{triggerSelector:'#ui-color'})).ok,true);
   await p.screenshot({path:path.join(out,width+'-ui-color-pointer.png')});await p.locator('.shot-menu [role=option]').last().click();
   await p.locator('#ui-color').focus();await p.keyboard.press('ArrowDown');await p.screenshot({path:path.join(out,width+'-ui-color-keys.png')});await p.keyboard.press('End');await p.keyboard.press('Home');await p.keyboard.press('Escape');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'ui-color');
   await p.locator('#shot-preview').click();await p.waitForSelector('#shot-dialog[open] #shot-reader img');
   for(const key of ['shot','device','view','color','locale','scale','export']){
    const trigger=p.locator('#ui-dialog-'+key);if(await trigger.isDisabled())continue;
    await trigger.click();await p.locator('.shot-menu [role=option]').first().waitFor();
    assert.equal((await p.evaluate(auditWebSelect,{triggerSelector:'#ui-dialog-'+key})).ok,true);
    await p.screenshot({path:path.join(out,width+'-dialog-'+key+'.png')});await p.keyboard.press('End');await p.keyboard.press('Home');await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'ui-dialog-'+key);
   }
   await p.locator('[data-act=close]').click();await p.screenshot({path:path.join(out,width+'-library.png')});
  }
  checks.push('desktop/mobile panel/dialog rendered menus, keys, Escape and focus');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({passed:true,checks,requests:requests.length},null,2));console.log(checks.join('\n'));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
