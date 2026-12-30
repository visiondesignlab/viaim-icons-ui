// Verify the live category rail, detail dialog and the mobile category sheet.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dest=process.argv[2]||'/tmp/viaim-navigation-qa';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
fs.mkdirSync(dest,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const p=await browser.newPage({viewport:{width:1440,height:1220},locale:'zh-CN',colorScheme:'light',reducedMotion:'reduce'});
    const issues=[];
    p.on('pageerror',error=>{issues.push(error.message);console.error(error.message)});
    const shoot=name=>p.screenshot({path:path.join(dest,name+'.png')});
    const click=selector=>p.locator(selector).first().click();
    async function checkBookmark(selector,active){
      const mark=await p.locator(selector+' svg').first().evaluate(svg=>{
        const path=svg.querySelector('path');
        return {shape:path.closest('g')?.dataset.l,fill:getComputedStyle(path).fill,
          dark:document.documentElement.classList.contains('dark')};
      });
      assert.equal(mark.shape,'bookmark',selector);
      assert.equal(mark.fill,active?(mark.dark?'rgb(255, 211, 61)':'rgb(255, 202, 5)'):'none',selector);
    }
    async function checkDock(width){
      await p.setViewportSize({width,height:950});
      await p.locator('.dockbar').waitFor({state:'visible'});
      const delta=await p.evaluate(()=>{
        const center=selector=>{
          const box=document.querySelector(selector).getBoundingClientRect();
          return box.left+box.width/2;
        };
        return center('.dockbar')-center('#results');
      });
      assert(Math.abs(delta)<0.5,'Toolbar and icon grid centers differ by '+delta+'px at '+width+'px');
    }
    const style=(key,group='style')=>click('[data-group="'+group+'"] [data-value="'+key+'"]');
    const url='?style=line&category=recording&size=56&stroke=1.5&color=%232E3036';
    async function checkNav(selector,mode,count=30){
      const nav=p.locator(selector+' .nav-glyph');
      assert.equal(await nav.count(),count);
      const offsets=await p.locator(selector+' .nav-list').evaluate(list=>{
        const x=list.querySelector('[data-sets] .nav-glyph+span').getBoundingClientRect().left;
        return [...list.querySelectorAll('.set .nav-glyph')].map(glyph=>glyph.getBoundingClientRect().left-x);
      });
      assert.deepEqual(offsets,Array(count-21).fill(0),selector+' child glyphs must align with the parent label');
      const result=await nav.evaluateAll((els,mode)=>els.flatMap(el=>{
        const svg=el.querySelector('svg'),r=svg?.getBoundingClientRect();
        if(!svg||r.width!==18||r.height!==18||!el.parentNode.innerText.trim())return [el.dataset.glyph+' size'];
        if(!svg.querySelector(mode==='layered'?'g[data-n] path':'g[data-l] path'))return [el.dataset.glyph+' layers'];
        if((mode==='bulk')!==!!svg.querySelector('g[transform="scale(1.5)"]'))return [el.dataset.glyph+' bulk'];
        const tile=document.querySelector('.tile[data-icon="'+el.dataset.glyph+'"] svg');
        // On dark canvas the rail must lighten dim ink. Compare paint roles, paths
        // and exact widths there, and also require identical colours in light mode.
        const normalize=v=>document.documentElement.classList.contains('dark')?v.replace(/#[0-9a-f]{6}/ig,'ink'):v;
        const tracks=s=>Array.from(s.querySelectorAll('path'),x=>['d','fill','stroke','stroke-width'].map(attr=>normalize(x.getAttribute(attr)||'').replace(/v\d+/g,'v')));
        if(tile&&JSON.stringify(tracks(svg))!==JSON.stringify(tracks(tile)))return [el.dataset.glyph+' geometry'];
        return [];
      }),mode);
      assert.deepEqual(result,[]);
      assert.equal(new Set(await nav.evaluateAll(ns=>ns.map(x=>x.dataset.glyph))).size,count);
    }
    async function checkLine(){
      await p.waitForSelector('.tile svg');
      assert.equal(await p.locator('.tile svg').count(),29);
      assert.equal(await p.inputValue('#size'),'56');assert.equal(await p.inputValue('#stroke'),'1.5');
      const filled=await p.locator('.tile svg').evaluateAll(nodes=>nodes.flatMap(svg=>Array.from(svg.querySelectorAll('g[data-l] path')).filter(x=>getComputedStyle(x).fill!=='none').map(x=>svg.closest('button').dataset.icon)));
      assert.deepEqual(filled,[]);
      assert.equal(await p.locator('#modes [data-group=variant] button').count(),2);
      assert.equal(await p.locator('#modes [data-group=variant] [aria-pressed=true]').getAttribute('data-value'),'line');
      await checkNav('#sidebar','line');
    }
    await p.goto(origin+url);
    await p.evaluate(()=>localStorage.setItem('viaim:settings',JSON.stringify({style:'line',variant:'filled'})));
    await p.reload();await checkLine();
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('viaim:settings')).variant),'line');
    await p.goto(origin+url+'&variant=solid');await checkLine();
    assert(!p.url().includes('solid'));
    await shoot('recording-line');
    await click('#sidebar [data-sets]');await checkNav('#sidebar','line',21);
    await click('#sidebar [data-sets]');await checkNav('#sidebar','line');
    await click('.tile');await p.waitForSelector('.v-detail[open]');
    assert.equal(await p.locator('#vd-lines button').count(),2);
    await p.keyboard.press('Escape');await p.waitForTimeout(450);
    await click('#select-many');await click('.tile');
    assert.equal(await p.locator('#select-many').innerText(),'完成');
    assert.equal(await p.locator('#top #select-many').count(),0);
    await shoot('selecting');await click('.tile');await click('#select-many');
    for(const mode of ['duo','layered','bulk','line']){
      await style(mode,mode==='duo'?'variant':'style');await checkNav('#sidebar',mode);
      await shoot('recording-'+(mode==='line'?'return':mode));
    }
    await style('line','variant');await checkLine();
    await click('#theme');await shoot('recording-dark');
    await style('layered');await shoot('layered-dark');
    await p.setViewportSize({width:390,height:844});
    for(const mode of ['bulk','line','layered']){
      await style(mode);await click('#mobile-nav');await checkNav('#bubble',mode);
      await shoot('mobile-'+mode);
      await click('#bubble [data-sets]');await checkNav('#bubble',mode,21);
      await click('#bubble [data-sets]');await checkNav('#bubble',mode);
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'mobile-nav');
    }
    await click('#mobile-nav');await click('#bubble [data-category="meetings"] .nav-glyph');
    assert.equal(new URL(p.url()).searchParams.get('category'),'meetings');
    await p.setViewportSize({width:1440,height:950});
    await checkBookmark('#saved',false);
    await p.locator('.cell').first().hover();
    await click('.save-cell');
    for(const width of [1559,1024,1023,390,320,1440])await checkDock(width);
    await click('#saved');
    await checkDock(1559);
    assert.equal(await p.locator('.tile').count(),1);
    for(const selector of ['#saved','.save-cell','#saved-list'])await checkBookmark(selector,true);
    await click('.tile');await p.waitForSelector('.v-detail[open]');
    await checkBookmark('#vd-save',true);
    await p.keyboard.press('Escape');await p.waitForTimeout(450);
    await click('#theme');await checkBookmark('#saved',true);
    await p.setViewportSize({width:390,height:844});
    await click('#more');await checkBookmark('[data-task=saved]',true);
    await click('[data-task=saved]');await checkBookmark('#saved',false);
    assert.deepEqual(issues,[]);
    console.log('Desktop and mobile categories, recording outlines, legacy settings, detail, selection, bookmarks and dock alignment passed.');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
