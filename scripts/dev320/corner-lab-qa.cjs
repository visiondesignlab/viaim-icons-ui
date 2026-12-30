// Check the actual link from the gallery, direct entry and the browser-rendered controls.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const origin=process.env.PREVIEW_URL || 'http://127.0.0.1:43127/';
const out=process.argv[2] || '/tmp/viaim-corner-lab';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const p=await browser.newPage({viewport:{width:1559,height:1000},locale:'zh-CN',colorScheme:'light',reducedMotion:'reduce'});
    const errors=[];
    p.setDefaultTimeout(6000);
    p.on('pageerror',error=>errors.push(error.message));
    const click=selector=>p.locator(selector).click();
    const shoot=name=>p.screenshot({path:path.join(out,name+'.png')});
    async function geometry(selectors){
      return p.evaluate(list=>list.map(selector=>{
        const el=document.querySelector(selector), style=getComputedStyle(el);
        const {x,y,width,height}=el.getBoundingClientRect();
        // The gallery header also contains the mode switch. Compare the gap below each header.
        const belowHeader=y-document.querySelector('.mast').getBoundingClientRect().bottom;
        return {x:el.matches(".axis input")?null:x,width,top:selector==='.panel'?belowHeader:null,height:selector==='.panel'?null:height,
          family:style.fontFamily,size:style.fontSize,radius:style.borderRadius,
          border:style.border,background:style.backgroundColor};
      }),selectors);
    }
    await p.goto(origin);
    await p.waitForSelector('.tile svg');
    await click('#tune');
    await p.evaluate(()=>document.fonts.ready);
    const gallery=await geometry(['#top','.panel','#sidebar .plain[aria-current=true]','.axis input[type=text]']);
    await shoot('gallery-controls');
    await click('#top [href="corner-lab.html"]');
    const labReady=async()=>{
      await p.waitForSelector('#trial-zoom svg');
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await p.title(),'圆角实验室 · viaim Design');
      assert.equal(await p.locator('#top [aria-current=true]').innerText(),'圆角实验室');
      assert.equal(await p.locator('select:visible,datalist:visible').count(),0);
      assert.equal(await p.locator('#actual-icon svg').getAttribute('width'),'24');
      assert.equal(await p.innerText('#result'),'1.04');
      const lab=await geometry(['#top','.panel','#trial-rows .plain[aria-current=true]','.axis input[type=text]']);
      // Number fields have unit suffixes, and sit at their own position within the panel.
      assert.deepEqual(lab,gallery);
    };
    await labReady();
    await shoot('lab');
    await p.goto(new URL('corner-lab.html',origin).href);
    await labReady();
    for(const [key,val] of [['base','2.75'],['line-width','1.75'],['strength','65'],['concave','50'],['angle','60']]){
      const box=p.locator('[data-range="'+key+'"]'),slider=p.locator('#'+key);
      await box.fill(val);await box.press('Enter');
      assert.equal(await slider.inputValue(),val);
      await box.fill('99');await box.press('Escape');
      assert.equal(await box.inputValue(),val);
      await box.press('ArrowUp');assert.notEqual(await slider.inputValue(),val);
      await slider.press('ArrowLeft');assert.equal(await box.inputValue(),val);
    }
    await click('#reset');await labReady();
    for(const type of ['closed','open']){
      await click('[data-path-type='+type+']');
      const items=p.locator('#trial-rows button:visible');
      const count=type==='closed'?12:6;
      assert.equal(await items.count(),count);
      for(let i=0;i<count;i++){
        const row=items.nth(i);
        await row.click();
        assert.equal(await row.getAttribute('aria-current'),'true');
        assert((await p.innerText('#trial-name')).includes(await row.getAttribute('aria-label')));
        assert.equal(await p.locator('#trial-zoom figure').count(),3);
      }
    }
    await click('#reset');
    for (const w of [1440,1100,1024,1023,960,741,740,640,560,390,360,320]){
      await p.setViewportSize({width:w,height:900});
      await p.evaluate(()=>window.scrollTo(0,0));
      for(const mode of ['line','fill','open']){
        if(mode==='open')await click('[data-path-type=open]');
        else await click('[data-style='+mode+']');
        const spill=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,
          ...[...document.querySelectorAll('.axis,.tools,.segment,.adjustments,.lab-main,button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className)]);
        assert.deepEqual(spill,[0],w+'px '+mode+' overflow '+spill);
        if([320,390,1024].includes(w))await shoot('lab-'+w+'-'+mode);
      }
      await click('#reset');
    }
    await click('#theme');await shoot('lab-dark-mobile');
    await p.setViewportSize({width:1559,height:1000});
    await p.evaluate(()=>window.scrollTo(0,0));
    await shoot('lab-dark');
    assert.deepEqual(errors,[]);
    console.log('Gallery link and direct entry, shared geometry, numeric inputs, all 18 shapes, light/dark and 12 widths passed.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
