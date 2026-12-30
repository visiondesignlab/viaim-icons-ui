const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {unzipSync,strFromU8}=require('../../vendor/fflate/index.js');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
const out=process.argv[2]||'/tmp/viaim-product-ui-qa';
const root=path.resolve(__dirname,'../../assets/product-ui');
const auditFile=process.env.SELECT_AUDIT||path.resolve(process.env.HOME,'.codex/skills/viaim/38-web-workbench-platform-patterns/scripts/audit-web-select.mjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const data=require(root+'/catalog.json');
const results=[];
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {auditWebSelect}=process.argv.includes('--menus')?await import(pathToFileURL(auditFile)):{};
 const browser=await chromium.launch({channel:'chrome',timeout:90000});
 const log=message=>{console.log(message);results.push(message)};
 try{
  const p=await browser.newPage({viewport:{width:1440,height:980},locale:'zh-CN',acceptDownloads:true});
  p.setDefaultTimeout(Number(process.env.QA_TIMEOUT||22000));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const click=s=>p.locator(s).click(),wait=s=>p.waitForSelector(s);
  const read=s=>p.locator(s).innerText();
  const shot=name=>p.screenshot({path:path.join(out,name+'.png')});
  const focus=()=>p.evaluate(()=>document.activeElement.id);
  const key=k=>p.keyboard.press(k);
  const viewport=(width,height)=>p.setViewportSize({width,height});
  const url=k=>new URL(p.url()).searchParams.get(k);
  const preview=()=>wait('#shot-preview img');
  async function choose(id,text){
    await click('#ui-'+id);
    await p.getByRole('option',{name:text,exact:true}).click();
    assert.equal(await read('#ui-'+id),text);
  }
  async function save(selector){
    const [d]=await Promise.all([p.waitForEvent('download'),click(selector)]);
    const name=d.suggestedFilename();
    const bytes=fs.readFileSync(await d.path());
    fs.writeFileSync(path.join(out,name),bytes);
    return {bytes,name};
  }
  const imageSize=b=>[b.readUInt32BE(16),b.readUInt32BE(20)];
  const base=origin+'product-ui.html';
  const duo=base+'?device=iphone-duo&view=inner-landscape&color=white&scale=1';
  async function menus(width,height,large){
    await viewport(width,height);await p.goto(duo);await preview();
    if(width===390)await click('#theme');
    if(large){await click('#shot-preview');await wait('#shot-reader img')}
    const prefix=large?'ui-dialog-':'ui-';
    const scope=width+'-'+(large?'dialog':'panel');
    assert((await p.evaluate(auditWebSelect)).ok);
    for(const name of [...(large?['shot']:[]),'device','view','color','locale','scale','export']){
      const id=prefix+name,selector='#'+id;
      const trigger=p.locator(selector);
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      const audit=await p.evaluate(auditWebSelect,{triggerSelector:selector});
      assert(audit.ok,JSON.stringify({scope,id,audit}));
      const measure=await trigger.evaluate(b=>{
        const rect=b.getBoundingClientRect(),arrow=b.querySelector('svg').getBoundingClientRect();
        const menu=document.getElementById(b.getAttribute('aria-controls')),bounds=menu.getBoundingClientRect();
        const style=getComputedStyle(menu);
        const parent=menu.parentElement,pointer=getComputedStyle(parent,'::before');
        const optionGaps=[...menu.children].slice(1).map(el=>el.getBoundingClientRect().top-el.previousElementSibling.getBoundingClientRect().bottom);
        const offset=Math.abs(parent.getBoundingClientRect().left+parseFloat(pointer.left)-rect.left-rect.width/2);
        return {optionGaps,offset,shadow:style.boxShadow,pointer:pointer.content,above:parent.classList.contains('above'),gap:Math.round(rect.right-arrow.right-parseFloat(getComputedStyle(b).borderRightWidth)),dy:Math.abs(rect.top+rect.height/2-arrow.top-arrow.height/2),
         inside:bounds.left>=0&&bounds.right<=innerWidth&&bounds.top>=0&&bounds.bottom<=innerHeight,
         borders:['Top','Right','Bottom','Left'].map(side=>style['border'+side]),
         visible:menu.contains(document.elementFromPoint(bounds.left+20,bounds.top+15))};
      });
      assert(measure.optionGaps.length&&measure.optionGaps.every(g=>Math.abs(g-2)<.01),JSON.stringify(measure));
      assert(measure.shadow!=='none'&&measure.pointer!=='none'&&measure.offset<1,JSON.stringify(measure));
      assert.equal(measure.gap,12);assert(measure.dy<1);assert.equal(new Set(measure.borders).size,1);
      assert(measure.inside&&measure.visible,JSON.stringify({scope,id,measure}));
      const snap=async kind=>p.locator('.shot-menu').screenshot({path:path.join(out,scope+'-'+name+'-'+kind+'.png')});
      await snap('click');
      const option=p.locator('.shot-menu button[aria-selected=false]:enabled').first();
      const optionLabel=await option.innerText();
      if(name==='device'){
        // Keep Duo available for its multi-option colours, test another model and return.
        await option.click();assert.equal(await trigger.innerText(),optionLabel);
        await choose((large?'dialog-':'')+name,'iPhone Duo');
      }else{
        await option.click();assert.equal(await trigger.innerText(),optionLabel);
      }
      await trigger.focus();await key('ArrowDown');await wait('.shot-menu');
      for(const k of ['Home','End']){
        await key(k);
        assert(await p.evaluate(()=>{
          const sel=document.activeElement,rect=sel.getBoundingClientRect(),list=sel.parentNode.getBoundingClientRect();
          return sel.matches('[role=option]:enabled')&&rect.top>=list.top&&rect.bottom<=list.bottom&&getComputedStyle(sel).outlineStyle!=='none';
        }),scope+' '+id+' '+k);
      }
      await snap('keys');await key('ArrowUp');await key('Escape');assert.equal(await focus(),id);
      if(large)assert(await p.locator('dialog').evaluate(d=>d.open));
      results.push({url:p.url(),scope,id,audit,measure});
    }
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await shot(scope);
    log(scope+' checked all selectors');
  }
  if(process.argv.includes('--menus')){
    for(const [w,h] of [[1440,980],[390,844],[844,390]]){
      for(const large of [false,true])await menus(w,h,large);
    }
  }else if(process.argv.includes('--matrix')){
    await p.goto(base);await preview();
    const tests=await p.evaluate(async()=>{
      const url=new URL('assets/product-ui/catalog.json',location.href);
      const data=await (await fetch(url)).json(),engine=IconSite.productExporter(data,url);
      const rows=[];
      for(const v of data.mockupVariants){
        for(const mode of ['raw','clean','shadow']){
          const cfg={variantId:v.id,locale:'en',mode,scale:1};
          if(!v.shadow&&mode==='shadow'){
            const rejected=await engine.render('P037.recording',cfg).then(()=>false,()=>true);
            if(!rejected)throw Error(v.id+' unsupported shadow');
            continue;
          }
          const png=await engine.render('P037.recording',cfg);
          const b=await createImageBitmap(png);
          const c=document.createElement('canvas');c.width=b.width;c.height=b.height;
          const ctx=c.getContext('2d');ctx.drawImage(b,0,0);b.close();
          const dim=engine.dimensions(mode,1,v.id);
          if(c.width!==dim[0]||c.height!==dim[1])throw Error(v.id+' size');
          const {data:rgba}=ctx.getImageData(0,0,...dim);
          const at=(x,y)=>rgba[(y*c.width+x)*4+3];
          if(mode!=='raw'){
            for(let x=0;x<c.width;x++)if(at(x,0)||at(x,c.height-1))throw Error(v.id+' top/bottom');
            for(let y=0;y<c.height;y++)if(at(0,y)||at(c.width-1,y))throw Error(v.id+' left/right');
          }
          const [dx,dy]=engine.geometry(mode,v.id).inset;
          if(!at(dx+100,dy+100))throw Error(v.id+' empty');
          if(v.viewId==='outer-open'&&mode!=='raw'&&!at(200,300))throw Error('Duo back missing');
          rows.push([v.id,mode,...dim]);c.width=c.height=0;
        }
      }
      return rows;
    });
    assert.equal(tests.length,49);results.push(tests);log('49 PNGs, bounds and missing shadows checked');
  }else{
    await p.goto(origin);await wait('#product-ui-link');
    // The header appears before the icon bundle finishes. Test SPA persistence
    // only after the initial page has mounted its navigation controller.
    await wait('#results .tile .pic svg');
    const start=await p.evaluate(()=>performance.timeOrigin);
    assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/assets/product-ui/'))));
    await click('#product-ui-link');await preview();await wait('.shot-card:last-child img');
    assert.equal(await p.locator('#top #pack, #top a[href*="figma.com"]').count(),0);
    assert.equal(await p.locator('.shot-card').count(),6);
    assert(await p.isDisabled('#ui-color'));
    assert.equal(url('export'),'clean');
    assert.equal(await read('#ui-export'),'机模 · 无阴影');
    await p.waitForFunction(()=>[...document.querySelectorAll('.shot-stage img')]
      .filter(img=>img.naturalWidth===476&&img.naturalHeight===976).length===6);
    await shot('desktop');
    const framed=await save('#shots-panel [data-act=download]');
    assert.deepEqual(imageSize(framed.bytes),[1428,2928]);
    assert(framed.name.includes('mockup-no-shadow'));
    await choose('export','原生截图 · 无机模');
    await choose('device','MacBook Pro 14″ (M5)');await preview();
    assert.equal(url('export'),'clean');
    assert.equal(await read('#ui-export'),'机模 · 无阴影');
    assert.equal(await p.locator('#shot-preview img').evaluate(img=>img.naturalWidth),5838);
    await choose('device','iPhone Air');await choose('view','竖屏');
    await choose('export','原生截图 · 无机模');await preview();
    const png=await save('#shots-panel [data-act=download]');
    assert.equal(hash(png.bytes),data.items[0].locales['zh-Hans'].sha256);
    assert.deepEqual(imageSize(png.bytes),[1260,2736]);
    await click('.shot-card:nth-child(1) .shot-check');
    await p.fill('#query','翻译');assert.equal(await p.locator('.shot-card:visible').count(),2);
    await click('#shot-all');assert.equal(await read('#shot-count'),'2 个页面 · 已选 3');
    await click('#shot-all');assert.equal(await read('#shot-count'),'2 个页面 · 已选 1');
    await p.fill('#query','p037');await click('#shot-all');
    await click('.shot-card:visible .shot-stage');await wait('#shot-reader img');
    assert.equal(url('shot'),'P037.recording');await key('=');assert.equal(await read('.asset-zoom-value'),'125%');
    await key('0');assert.equal(await read('.asset-zoom-value'),'100%');
    await p.locator('.asset-viewport').hover();await p.mouse.wheel(0,-100);
    await p.waitForFunction(()=>document.querySelector('.asset-zoom-value').textContent!=='100%');
    await click('[data-viewer-action=fit]');
    await choose('dialog-device','iPhone Duo');await wait('#shot-reader img');
    assert.equal(url('export'),'clean');
    assert.equal(await read('#ui-dialog-export'),'机模 · 无阴影');
    assert.equal(await read('#ui-export'),'机模 · 无阴影');
    await choose('dialog-view','外屏展开');
    await choose('dialog-color','Night Sky');await choose('dialog-scale','@2x');
    await choose('dialog-locale','English');await choose('dialog-export','机模 · 带阴影');
    await wait('#shot-reader img');await click('#shot-dialog [data-bg=dark]');
    await shot('duo');const single=await save('#shot-dialog [data-act=download]');
    assert.deepEqual(imageSize(single.bytes),[2072,1514]);assert(single.name.includes('simulated'));
    await key('Escape');await click('#shots-panel [data-bg=white]');
    assert.equal(await read('#ui-color'),'Night Sky');
    const [dl]=await Promise.all([p.waitForEvent('download'),(async()=>{
      await click('#shots-panel [data-act=zip]');await choose('scale','@1x');
    })()]);
    const zip=unzipSync(fs.readFileSync(await dl.path()));
    assert.equal(Object.keys(zip).length,3);assert.equal(hash(zip[single.name]),hash(single.bytes));
    assert.match(strFromU8(zip['说明.txt']),/非实机/);assert.match(strFromU8(zip['说明.txt']),/@2x/);
    await click('#theme');await shot('dark');const urlBefore=p.url();
    await click('#home');await click('#studio-link');await wait('#large svg');await click('#product-ui-link');await preview();
    assert.equal(p.url(),urlBefore);assert.equal(await read('#shot-count'),'1 个页面 · 已选 2');
    assert.equal(await p.evaluate(()=>performance.timeOrigin),start);
    await p.reload();await preview();assert.equal(p.url(),urlBefore);assert.equal(await read('#shot-count'),'1 个页面');
    await choose('device','Google Pixel 10');await choose('view','横屏');
    assert.equal(url('export'),'clean');
    await click('#ui-export');assert(await p.getByRole('option',{name:'机模 · 带阴影'}).isDisabled());await key('Escape');
    await choose('scale','@2x');await preview();
    const pixel=await save('#shots-panel [data-act=download]');assert.deepEqual(imageSize(pixel.bytes),[2082,1002]);
    await p.fill('#query','不存在');await wait('#shot-empty');await click('#shot-empty button');
    await p.goto(base);await preview();await click('#shot-preview');await wait('#shot-reader img');
    const route='**/P029.home.ja@3x.png';
    await p.route(route,r=>r.abort());await choose('dialog-locale','日本語');
    await wait('#shot-reader [data-act=retry]');assert.equal(await p.locator('#shot-reader img,#shot-preview img').count(),0);
    await p.unroute(route);await click('#shot-reader [data-act=retry]');await wait('#shot-reader img');
    await p.route('**/catalog.json',r=>r.abort());await p.reload();await wait('[data-act=reload]');
    await p.unroute('**/catalog.json');await click('[data-act=reload]');await preview();
    await viewport(390,844);await click('#home');await wait('#more');await click('#more');await click('#bubble a[href="product-ui.html"]');await preview();
    await shot('mobile');await click('[data-act=browse]');await wait('.shot-card:last-child img');await shot('mobile-list');
    await click('.shot-card:nth-child(1) .shot-stage');await wait('#shot-reader img');await shot('mobile-reader');
    await viewport(844,390);await shot('landscape-reader');await key('Escape');
    for(const w of [320,375,390,768,900,1024,1120,1440,2320]){
      await viewport(w,980);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+w);
    }
    log('Navigation, selection, filters, error recovery, reader, URL, PNG bytes and ZIP verified');
  }
  assert.deepEqual(errors,[]);
 }catch(error){
  console.error('Product UI verification failed:',error);
  throw error;
 }finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
  await browser.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1});
