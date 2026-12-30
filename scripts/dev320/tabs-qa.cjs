const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/';
const out=process.argv[2]||'/tmp/viaim-tabs-qa';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',timeout:90000});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:980},locale:'zh-CN',colorScheme:'light'});
  page.setDefaultTimeout(35000);
  const errors=[],documents=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',request=>{if(request.isNavigationRequest())documents.push(request.url())});
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.addInitScript(()=>{
    window.incompleteFrames=0;
    function check(){
      if(!document.documentElement.hasAttribute('data-starting') && document.querySelector('main') &&
        (!document.querySelector('#top .links [aria-current]')||
         (document.querySelector('#inspector') && !document.querySelector('#large svg'))||
         (document.querySelector('#sidebar') && !document.querySelector('#modes button'))))window.incompleteFrames++;
      requestAnimationFrame(check);
    }
    requestAnimationFrame(check);
  });
  await page.goto(origin+'index.html?category=communication&style=line&size=60&stroke=2&color=%23343731');
  const click=s=>page.locator(s).click();
  const wait=s=>page.waitForSelector(s);
  const shot=name=>page.screenshot({path:path.join(out,name+'.png')});
  const lab='#top a[href="corner-lab.html"]';
  const studio='#studio-link',home='#home';
  await wait('.tile svg');
  const header=()=>page.locator('.links').evaluate(el=>[...el.querySelectorAll("a,button")].map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth]));
  const initial=await header();
  const identity=await page.evaluate(()=>performance.timeOrigin);
  await page.fill('#query','录音');
  await page.waitForURL(url=>url.searchParams.get('q')==='录音');
  const galleryURL=page.url();
  await page.evaluate(()=>window.scrollTo(0,145));
  const y=await page.evaluate(()=>scrollY);
  await click(studio);await wait('#large svg');assert.deepEqual(await header(),initial);
  assert.equal(await page.inputValue('#query'),'录音');
  await click('[data-icon="call-record"]');
  await page.locator('#size').press('ArrowRight');
  await click('#formats button:text-is("PNG")');
  await page.waitForURL(url=>url.searchParams.get('icon')==='call-record');
  const studioURL=page.url();
  await click(lab);await wait('#actual-icon svg');assert.deepEqual(await header(),initial);
  await page.locator('#base').press('ArrowRight');
  await click('#theme');
  await click(home);await wait('#sidebar');assert.equal(page.url(),galleryURL);
  assert.equal(await page.inputValue('#query'),'录音');
  assert.equal(await page.evaluate(()=>scrollY),y);
  assert(await page.locator('html.dark').count());
  await click('#theme');
  await click(studio);await wait('#large svg');
  assert.equal(page.url(),studioURL);
  assert.equal(await page.inputValue('#query'),'录音');
  assert.equal(await page.inputValue('#size'),'25');
  assert.equal(await page.innerText('#name'),'通话录音');
  assert.equal(await page.innerText('#save'),'下载 PNG');
  console.log('Editors and search state OK');
  await page.goBack();await wait('#sidebar');assert.equal(page.url(),galleryURL);
  await page.goForward();await wait('#large svg');assert.equal(page.url(),studioURL);
  await click(lab);await wait('#actual-icon svg');assert.equal(await page.inputValue('#base'),'2.55');
  console.log('History OK');
  await click(home);await wait('#sidebar');
  await page.evaluate(()=>{for(const selector of ['#studio-link','#docs','.links a[href="corner-lab.html"]','#studio-link'])document.querySelector(selector).click()});
  await wait('#large svg');
  await click(home);await wait('#sidebar');await click('#clear-query');
  await wait('.tile svg');await shot('icons');
  await click(studio);await wait('#large svg');assert.equal(await page.inputValue('#query'),'');await click('#theme');await shot('studio-dark');
  await click('#theme');await page.setViewportSize({width:390,height:844});
  await click('#more');await click('#bubble a[href="corner-lab.html"]');await wait('#actual-icon svg');
  await click('#home');await wait('#studio-link');await click(studio);
  await wait('#large svg');
  await page.fill('#query','会议');
  await click('#browse-link');await wait('#studio-link');assert.equal(await page.inputValue('#query'),'会议');
  await page.goBack();await wait('#large svg');assert.equal(await page.inputValue('#query'),'会议');
  assert.equal(await page.evaluate(()=>performance.timeOrigin),identity);
  assert.equal(await page.evaluate(()=>window.incompleteFrames),0);
  assert.deepEqual(documents,[documents[0]]);
  assert.deepEqual(errors,[]);
  console.log('Single document, no incomplete frames, stable header, search, scroll, selection, edit, history, mobile, theme passed.');
  const md=await page.goto(origin+'README.md');
  assert.match(md.headers()['content-type'],/charset=utf-8/i);
  assert.equal(await page.evaluate(()=>document.body.innerText.trim()),fs.readFileSync('README.md','utf8').trim());
  console.log('README decoded as UTF-8 and matched source.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
