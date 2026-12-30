// End-to-end import checks against the live workbench. All fixtures are local.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {unzipSync,strFromU8}=require('../../vendor/fflate/index.js');
const catalog=require('../../assets/product-ui/catalog.json');
const out=process.argv[2]||'/tmp/viaim-product-upload';
const base=new URL('product-ui.html',process.env.PREVIEW_URL||'http://127.0.0.1:43127/').href;
const file=src=>path.resolve(__dirname,'../../assets/product-ui',src);
const pngSize=b=>[b.readUInt32BE(16),b.readUInt32BE(20)];
const asset=(id,shot='P029.home')=>file(catalog.simulation.layouts[id].screenshots[shot]['zh-Hans'].src);
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome',timeout:90000});
  const errors=[],requests=[];
  try{
    const p=await browser.newPage({viewport:{width:1440,height:980},acceptDownloads:true});
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.method()!=='GET'||r.url().includes('private_sample'))requests.push(r.url())});
    const read=sel=>p.locator(sel).innerText();
    const click=sel=>p.locator(sel).click();
    const snap=name=>p.screenshot({path:path.join(out,name+'.png')});
    const wait=sel=>p.waitForSelector(sel);
    const key=k=>p.keyboard.press(k);
    const choose=async(id,label)=>{
      await click('#ui-'+id);
      await p.getByRole('option',{name:label,exact:true}).click();
      assert.equal(await read('#ui-'+id),label);
    };
    async function pick(files,selector='.shot-drop'){
      const [picker]=await Promise.all([p.waitForEvent('filechooser'),click(selector)]);
      await picker.setFiles(files);
      await p.waitForFunction(()=>!document.querySelector('.shot-drop').disabled);
    }
    async function save(selector){
      const [d]=await Promise.all([p.waitForEvent('download'),click(selector)]);
      return {name:d.suggestedFilename(),bytes:fs.readFileSync(await d.path())};
    }
    await p.goto(base);
    await wait('.shot-card:last-child img');
    assert.match(await read('.shot-drop [data-suggest]'),/1260 × 2736/);
    const checks=await p.evaluate(async()=>{
      const data=await (await fetch('assets/product-ui/catalog.json')).json();
      const uploads=IconSite.productUploads(data);
      const cases=[];
      for(const v of data.mockupVariants)for(const k of [1,2,3]){
        const {width,height}=v.screen;
        const a=uploads.match(width*k,height*k,v);
        const b=uploads.match(width*k,height*k,data.mockupVariants[0]);
        if(a.variantId!==v.id||a.scale!==k||data.mockupVariants.find(t=>t.id===b.variantId).layoutId!==v.layoutId)throw Error(v.id);
        cases.push([v.id,k]);
      }
      return cases;
    });
    assert.equal(checks.length,51);
    await snap('entry');
    await choose('device','iPad Air 13″ (M4)');
    await choose('view','横屏');
    await choose('scale','@2x');
    assert.match(await read('.shot-drop [data-suggest]'),/2732 × 2048/);
    const source=fs.readFileSync(file(catalog.items[0].locales['zh-Hans'].src));
    const air={name:'private_sample.png',mimeType:'image/png',buffer:source};
    await pick([air]);
    await wait('[data-local=true] #shot-preview img');
    assert.equal(await read('#ui-device'),'iPhone Air');
    assert.equal(await read('#ui-scale'),'@3x');
    assert.equal(await read('#ui-view'),'竖屏');
    assert.equal(await read('#ui-export'),'机模 · 无阴影');
    assert.equal(await read('#ui-locale'),'未标注');
    assert(await p.isHidden('#share'));
    assert(!p.url().includes('private_sample'));
    await snap('single');
    const download=await save('#shots-panel [data-act=download]');
    assert.deepEqual(pngSize(download.bytes),[1428,2928]);
    assert(!download.name.includes('simulated'));
    await click('#shot-preview');
    await wait('#shot-reader img');
    await pick([asset('ipad-landscape'),asset('macbook','P037.recording')],'.reader-head [data-act=upload]');
    await wait('#shot-reader img');
    assert.equal(await read('#ui-dialog-device'),'iPad Air 13″ (M4)');
    assert.equal(await read('#ui-dialog-view'),'横屏');
    await choose('dialog-shot','P037.recording.zh-Hans@3x.webp');
    await wait('#shot-reader img');
    assert.equal(await read('#ui-dialog-device'),'MacBook Pro 14″ (M5)');
    await choose('dialog-scale','@1x');
    await key('Escape');
    await wait('.shot-card:last-child img');
    await wait('#shot-preview img');
    await snap('batch');
    await click('#shot-all');
    const zip=unzipSync((await save('#shots-panel [data-act=zip]')).bytes);
    const pngs=Object.keys(zip).filter(n=>n.endsWith('.png'));
    assert.equal(pngs.length,3);
    for(const [suffix,size] of [['ipad-landscape',[4518,3498]],['macbook',[1946,1287]],['air-portrait',[1428,2928]]]){
      const n=pngs.find(f=>f.includes(suffix));
      assert(n,suffix);assert.deepEqual(pngSize(Buffer.from(zip[n])),size);
    }
    assert(!strFromU8(zip['说明.txt']).includes('模拟'));
    await click('[data-act=builtin]');
    assert.equal(await read('#ui-device'),'iPad Air 13″ (M4)');
    assert.equal(await read('#ui-scale'),'@2x');
    await click('[data-act=local]');
    assert.equal(await read('#ui-device'),'MacBook Pro 14″ (M5)');
    await click('#home');await click('#studio-link');await wait('#large svg');await click('#product-ui-link');
    await wait('#shot-preview img');
    assert.equal(await read('#ui-device'),'MacBook Pro 14″ (M5)');
    await pick([{name:'broken.png',mimeType:'image/png',buffer:Buffer.from('bad')}]);
    assert.match(await read('.import-status'),/PNG/);
    assert.equal(await p.locator('.shot-card').count(),3);
    // Exercise drop, paste, and renderer with an actual JPEG and a square
    // whose corners must stay in view rather than be cropped to the screen.
    async function inject(type,w,h,name){
      await p.evaluate(async({type,w,h,name})=>{
        const c=document.createElement('canvas');c.width=w;c.height=h;
        const ctx=c.getContext('2d');ctx.fillStyle='#155acc';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='white';ctx.fillRect(w/4,h/4,w/2,h/2);
        const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg'));
        const dt=new DataTransfer();dt.items.add(new File([blob],name,{type:blob.type}));
        const opts={bubbles:true,cancelable:true,dataTransfer:dt,clipboardData:dt};
        const site=document.querySelector('#shots');
        if(type==='drop')site.dispatchEvent(new DragEvent('dragover',opts));
        site.dispatchEvent(type==='drop'?new DragEvent(type,opts):new ClipboardEvent(type,opts));
      },{type,w,h,name});
      await p.waitForFunction(name=>document.querySelector('#shots-panel [data-name]').textContent===name,name);
      await wait('#shot-preview img');
    }
    await inject('drop',1952,868,'test.jpg');
    assert.equal(await read('#ui-device'),'Google Pixel 10');
    assert.equal(await read('#ui-view'),'横屏');
    assert.equal(await read('#ui-scale'),'@2x');
    await choose('device','iPhone Duo');
    await choose('color','Night Sky');
    await choose('view','外屏展开');
    await inject('paste',932,1356,'cover.jpg');
    assert.equal(await read('#ui-view'),'外屏展开');
    assert.equal(await read('#ui-color'),'Night Sky');
    await inject('drop',3024,1964,'retina.jpg');
    assert.equal(await read('#ui-device'),'MacBook Pro 14″ (M5)');
    assert.equal(await read('#ui-scale'),'@2x');
    await inject('paste',500,500,'square.jpg');
    assert.match(await read('#shots-panel .upload-result'),/留边/);
    await choose('device','iPhone Air');await choose('view','竖屏');await choose('scale','@1x');
    await choose('export','我的截图 · 无机模');await wait('#shot-preview img');
    const measured=await p.evaluate(()=>{
      const c=document.createElement('canvas');c.width=420;c.height=912;
      const ctx=c.getContext('2d');ctx.drawImage(document.querySelector('#shot-preview img'),0,0);
      return [0,245,246,665,666,911].map(y=>ctx.getImageData(210,y,1,1).data[3]);
    });
    assert.deepEqual(measured,[0,0,255,255,0,0]);
    await click('#shots-panel [data-act=match]');assert.equal(await read('#ui-export'),'机模 · 无阴影');
    console.log('51 screen matches, uploads, PNG, mixed ZIP, cover, paste, drop, ratio and restore OK');
    const long='private_sample_很长的文件名_<img onerror=alert(1)>_'+('截图'.repeat(25))+'.png';
    await pick([{...air,name:long}]);await wait('#shot-preview img');
    assert.equal(await read('#shots-panel [data-name]'),long);
    assert(await p.isHidden('img[onerror]'));
    await click('#theme');
    for(const width of [320,390,768,1024,1440]){
      await p.setViewportSize({width,height:900});
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(width===390)await snap('dark-phone');
    }
    await click('#shot-preview');await wait('#shot-reader img');
    await click('#ui-dialog-shot');
    assert(await p.isHidden('img[onerror]'));
    await snap('local-menu');
    for(const k of ['End','Home']){
      await key(k);
      assert(await p.evaluate(()=>{
        const item=document.activeElement,r=item.getBoundingClientRect(),list=item.parentNode.getBoundingClientRect();
        return item.matches('[role=option]')&&r.top>=list.top&&r.bottom<=list.bottom&&getComputedStyle(item).outlineStyle!=='none';
      }));
    }
    await key('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'ui-dialog-shot');
    await key('Escape');await click('#theme');
    while(await p.locator('.shot-card [data-act=remove]').count())await p.locator('.shot-card [data-act=remove]').first().click();
    assert.equal(await p.locator('.shot-card').count(),6);
    assert(await p.isVisible('#ui-locale'));assert(await p.isVisible('#share'));
    await pick([air]);await wait('[data-local=true] #shot-preview img');
    await p.reload();await wait('#shot-preview img');
    assert(await p.isHidden('[data-act=local]'));
    assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
    console.log('Long file names, focus, local-only storage, removal, reload OK');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
