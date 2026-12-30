// Run against the local server. Keep evidence outside the application bundle.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const dir=process.argv[2]||'/tmp/viaim-browse-qa',origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
const selectTool=path.resolve(process.env.HOME,'.codex/skills/viaim/38-web-workbench-platform-patterns/scripts/audit-web-select.mjs');
const results=[],issues=[];
const root=path.resolve(__dirname,'../..');
const dataDir=path.join(root,'design/dev320');
const generated=fs.readFileSync(path.join(root,'src/dev320-data.js'),'utf8');
const {icons}=JSON.parse(generated.match(/const DEV320\s*=\s*([\s\S]+?)\s*;?\s*$/)[1]);
const ids=Object.keys(icons);
const additions=fs.readdirSync(dataDir).filter(file=>/^extra-.*\.json$/.test(file))
  .flatMap(file=>JSON.parse(fs.readFileSync(path.join(dataDir,file),'utf8')));
const fresh=additions.map(item=>item.id).sort();
const groups=Object.fromEntries(['business','common'].map(group=>[group,ids.filter(id=>icons[id].group===group)]));
assert.equal(ids.length,314+fresh.length,'Rebuild the catalogue with all extra-*.json files');
assert.deepEqual(ids.filter(id=>icons[id].added).sort(),fresh,'Incorrect set of additions');
assert.equal(groups.business.length+groups.common.length,ids.length);
for(const item of additions)assert.equal(icons[item.id].group,item.group,item.id);
const counts={total:ids.length,new:fresh.length,original:ids.length-fresh.length,business:groups.business.length,common:groups.common.length};
fs.mkdirSync(dir,{recursive:true});
async function searchQA(browser,width,height,touch){
  const p=await browser.newPage({viewport:{width,height},locale:'zh-CN',hasTouch:touch,reducedMotion:'reduce'});
  p.on('pageerror',e=>issues.push(e.message));
  const input=p.locator('#query'),tiles=p.locator('.tile[data-icon]');
  const visibleIDs=()=>tiles.evaluateAll(nodes=>nodes.map(n=>n.dataset.icon));
  const start=new URL('?style=line&category=arrows&variant=duo&size=64&color=mixed',origin);
  const checkURL=(q,category='arrows')=>{
    const params=new URL(p.url()).searchParams;
    for(const [key,value] of start.searchParams)assert.equal(params.get(key),key==='category'?category:value,key);
    assert.equal(params.get('q'),q);
  };
  await p.goto(start.href);
  await p.waitForSelector('.tile .pic svg');
  const arrows=await visibleIDs();
  assert(arrows.includes('arrow-left')&&!arrows.includes('call-record'));
  const restored=async()=>{
    assert.equal(await input.inputValue(),'');
    assert.deepEqual(await visibleIDs(),arrows);
    assert(await p.locator('#clear-query').isHidden());
    checkURL(null);
  };
  await p.keyboard.press('/');
  assert(await input.evaluate(el=>el===document.activeElement));
  await p.keyboard.insertText('录音');
  const recordings=await visibleIDs();
  for(const id of ['field-record','call-record','flash-record'])assert(recordings.includes(id),id);
  assert.deepEqual(recordings.slice(0,3),['field-record','call-record','flash-record']);
  assert(!recordings.some(id=>arrows.includes(id)));
  assert.equal(await p.locator('#set-name [role=status]').innerText(),'全库搜索 · '+recordings.length+' 个图标');
  checkURL('录音');
  await p.screenshot({path:path.join(dir,width+'-search.png')});
  for(const [q,id] of [['翻译播报速度','speech-rate'],['earbud_left','earbud-left'],['recording_call','call-record'],
    ['Earbud Left','earbud-left'],['会议 纪要','meeting-summary'],['耳机降噪','noise-cancellation'],
    ['icon_ai_lengthen','ai-expand'],['upload_menu_transfer','voice-to-text'],['语音消息','voice-message']]){
    await input.fill(q);
    assert.equal(await tiles.first().getAttribute('data-icon'),id,q);
    checkURL(q);
  }
  await input.fill('搜索');
  assert(!(await visibleIDs()).some(id=>['play','stop'].includes(id)));
  await p.reload();
  await p.waitForSelector('.tile svg');
  assert.equal(await input.inputValue(),'搜索');
  assert.equal((await visibleIDs())[0],'search');
  await p.locator('#clear-query').click();
  await restored();
  await input.fill('no-such-viaim-icon-zz999');
  assert.equal(await tiles.count(),0);
  assert(await p.locator('#empty').isVisible());
  assert.match(await p.locator('#empty').innerText(),/没有找到匹配的图标/);
  await p.keyboard.press('Escape');
  await restored();
  await input.fill('录音');
  if(width<1024)await p.locator('#mobile-nav').click();
  const entry=p.locator((width<1024?'#bubble':'#sidebar')+' [data-category=new]');
  assert.equal(await entry.innerText(),'本次新增 · '+fresh.length);
  await entry.click();
  assert.equal(await input.inputValue(),'');
  checkURL(null,'new');
  assert.deepEqual((await visibleIDs()).sort(),fresh);
  assert.equal(await p.locator('.tile .pic svg').count(),fresh.length);
  await p.screenshot({path:path.join(dir,width+'-new.png')});
  results.push({width,height,touch,name:'search',recordings:recordings.length,new:fresh.length});
  console.log('Search checks passed',width,recordings.length,fresh.length);
  await p.close();
}
(async()=>{
const audit=fs.existsSync(selectTool)?(await import(pathToFileURL(selectTool))).auditWebSelect:null;
const browser=await chromium.launch({channel:'chrome'});
try {
const viewports=[[1440,940,false],[390,844,false],[320,680,true]];
for(const viewport of viewports)await searchQA(browser,...viewport);
for(const [width,height,touch] of viewports){
  const p=await browser.newPage({viewport:{width,height},locale:'zh-CN',hasTouch:touch,reducedMotion:'reduce'});
  p.setDefaultTimeout(4500);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))issues.push(r.url()+r.failure().errorText)});
  const go=async url=>{await p.goto(url);await p.waitForSelector('.tile .pic svg');await p.evaluate(()=>document.fonts.ready)};
  const snap=async name=>{await p.mouse.move(1,1);await p.waitForTimeout(130);await p.screenshot({path:path.join(dir,width+'-'+name+'.png')})};
  const press=key=>p.keyboard.press(key),click=id=>p.locator(id).first().click();
  const valid=async()=>{
    const info=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,selects:document.querySelectorAll('select,input[list]').length}));
    assert.deepEqual(info,{overflow:false,selects:0});
    if(audit)assert.ok((await p.evaluate(audit)).ok);
  };
  async function menu(id,name,asList=true){
    const trigger=p.locator(id);
    await trigger.click();
    const popup=id==='#vd-download'?p.locator('.v-detail [role=listbox]'):p.locator('#bubble');
    await popup.waitFor({state:'visible'});
    await valid();
    const check=async()=>{
      const gaps=await popup.locator('.pop-row + .pop-row,.nav-list .plain + .plain,.vd-formats button + button').evaluateAll(items=>
        items.filter(i=>i.offsetWidth).map(i=>i.getBoundingClientRect().top-i.previousElementSibling.getBoundingClientRect().bottom));
      assert(gaps.every(g=>Math.abs(g-2)<.01),name+JSON.stringify(gaps));
      const area=await popup.boundingBox();
      assert(area.x>=0&&area.y>=0&&area.x+area.width<=width+1&&area.y+area.height<=height+1,name+JSON.stringify(area));
      if(asList&&audit){
        const scan=await p.evaluate(audit,{triggerSelector:id});
        assert.equal(scan.ok,true,name+JSON.stringify(scan));
      }
    };
    await check();await snap(name+'-pointer');
    await press('Escape');
    assert(await trigger.evaluate(el=>el===document.activeElement),'return focus '+name);
    await press('Enter');await popup.waitFor({state:'visible'});
    await press('End');await check();await press('ArrowUp');await press('Home');await snap(name+'-key');
    await press('Escape');
    assert(await trigger.evaluate(el=>el===document.activeElement),'escape '+id);
    results.push({width,height,touch,id,name,asList});
  }
  await go(origin+'?style=line');
  await p.waitForSelector('#results[aria-busy=false]');
  assert.equal(await p.locator('.tile .pic svg').count(),counts.total);
  assert.deepEqual((await p.locator('.tile').evaluateAll(nodes=>nodes.map(n=>n.dataset.icon))).sort(),ids.slice().sort());
  await valid();await snap('gallery');
  const desk=width>=1024;
  if(desk){
    for(const [w,h] of [[1280,844],[1100,844],[1024,844],[960,844],[800,844],[600,844],[390,844],[360,780],[width,height]]){
      await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);await valid();
      await snap('width-'+w);
      console.log(w,await p.locator('.tile').first().boundingBox());
    }
    assert.equal(await p.locator('#compare').count(),0);
    await menu('#language','locale');
    await click('#language');await click('[data-task=en]');await valid();await snap('english');
    await click('#language');await click('[data-task=zh]');
    await click('[data-sets]');await click('[data-category=recording]');await valid();
    await click('#home');await click('[data-category=business]');
    assert.equal(await p.locator('.tile').count(),counts.business);await snap('business');
    await click('#home');
  } else {
    await menu('#mobile-nav','categories');
    await click('#mobile-nav');await click('#bubble [data-category=business]');
    assert.equal(await p.locator('.tile').count(),counts.business);
    await click('#home');await menu('#more','more',false);
  }
  await click('#docs');await p.waitForSelector('#guide h1');await snap('docs');
  await click('#home');await p.waitForSelector('.tile svg');
  await menu('#pack','download');
  for(const [name,value] of [['size',24],['stroke',2]]){
    const id='#measure-'+name+' button';await menu(id,name);await click(id);
    await p.locator('.keys button').getByText(''+value,{exact:true}).click();
    await press('Escape');assert.equal(await p.inputValue('#'+name),''+value);
  }
  await snap('actual-24');
  await click('#custom-color');await snap('color');await p.fill('#bubble .hex','#FF3B0F');await press('Enter');
  await p.waitForTimeout(260);
  assert((await p.locator('.tile .pic').first().innerHTML()).includes('#FF3B0F'));
  await click('#tune');await click('#next');await click('#next');
  await p.waitForTimeout(250);await valid();await snap('axes');
  await click('#tune');
  await menu('#apply','apply',false);
  for(const [group,st] of [['variant','duo'],['variant','line'],['style','layered'],['appearance','soft'],['style','bulk'],['style','line']]){
    await click('[data-group="'+group+'"] [data-value="'+st+'"]');
    await p.waitForTimeout(160);await valid();await snap(st);
    await p.waitForSelector('#results[aria-busy=false]');
    assert.equal(await p.locator('.tile svg').count(),counts.total);
  }
  await p.fill('#query','语音转文字');
  assert(await p.locator('[data-icon="live-transcript"]').count());
  await click('#clear-query');
  await click('.tile');await p.waitForSelector('.v-detail[open]');await valid();await snap('detail');
  await menu('#vd-download','single');
  await press('Escape');await p.waitForTimeout(520);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.icon),'flash-record');
  await click('#select-many');await click('.tile');await click('#select-many');
  await menu('#download-saved','saved-download');await menu('#exit-many','manage-saved',false);
  if(desk){
    await p.mouse.wheel(0,1600);await p.waitForTimeout(240);await snap('scrolled');await menu('#measure-size button','sticky-size');
    await click('#theme');await snap('dark');await click('#theme');
  }
  await p.close();
}
const p=await browser.newPage();
await p.goto(pathToFileURL(path.join(root,'index.html')).href+'?style=line');await p.waitForSelector('.tile svg');assert.equal(await p.locator('.tile').count(),counts.total);
const searchErrors=await p.evaluate(()=>{
  const catalog=buildBrowseCatalog(allIcons), search=createIconSearch(allIcons,catalog);
  const homes=catalog.categories.flatMap(c=>c.ids);
  return allIcons.filter(icon=>homes.filter(id=>id===icon.id).length!==1 ||
    search(icon.id)[0]?.id!==icon.id || !search(icon.name).includes(icon) ||
    icon.sourceRows.some(row=>!search(row.id).includes(icon))).map(icon=>icon.id);
});
assert.deepEqual(searchErrors,[]);
for(const url of ['studio.html?compare=new#comparison-title','?compare=business','studio.html']){
  await p.goto(origin+url);await p.waitForSelector('.tile svg');
  assert.equal(await p.locator('.comparison,#compare,a[href*="compare="]').count(),0);
  assert(!new URL(p.url()).searchParams.has('compare'));
  await p.fill('#query','耳机降噪');
  assert.equal(await p.locator('.tile').first().getAttribute('data-icon'),'noise-cancellation');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('.tile').count(),url.startsWith('studio')?counts.total:counts.business);
}
assert.deepEqual(issues,[]);
console.log('Event and keyboard checks passed',results.length,dir);
}finally{
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({origin,counts,results,issues},null,2));
  await browser.close();
}
})().catch(error=>{console.error(error);process.exitCode=1});
