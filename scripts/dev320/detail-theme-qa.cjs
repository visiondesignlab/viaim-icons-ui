// Smoke-test the actual business detail in Chrome on both desktop and touch.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const dir = process.argv[2] || '/tmp/viaim-detail-qa';
const url = process.argv[3] ? pathToFileURL(path.resolve(process.argv[3])).href :
    process.env.PREVIEW_URL || 'http://127.0.0.1:43127/';
const query='?style=line&category=business&variant=filled&color=mixed&icon=speech-rate';
fs.mkdirSync(dir,{recursive:true});

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    for (const [width,height] of [[1280,720],[390,844]]) {
      const p=await browser.newPage({viewport:{width,height},locale:'zh-CN',hasTouch:width<640,offline:url.startsWith('file:')});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('requestfailed',r=>errors.push(r.url()));
      p.setDefaultTimeout(6000);
      await p.goto(url+'?style=line');
      if(width<640) {
        await p.click('#more');
        await p.click('[data-task="theme"]');
      } else await p.click('#theme');
      await p.goto(url+query);
      await p.waitForSelector('html.dark #vd-samples svg');
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await p.locator('#vd-lines button').count(),2);
      assert.equal(await p.locator('#vd-lines [aria-pressed=true]').getAttribute('data-key'),'line');
      assert.equal(await p.inputValue('#vd-color'),'#EC4899');
      const checkDark=async()=>{
        const samples=await p.evaluate(()=>{
          const css=q=>getComputedStyle(document.querySelector(q));
          return {
            large:css('.vd-preview').backgroundColor,
            small:[...document.querySelectorAll('#vd-samples button')].map(el=>getComputedStyle(el).backgroundColor),
            image:css('.vd-copy').backgroundImage,
            ink:css('#vd-copy-svg').color,
            sizes:[...document.querySelectorAll('#vd-samples svg')].map(n=>n.getBoundingClientRect().width)
          };
        });
        assert.equal(samples.large,'rgb(27, 27, 27)');
        assert.deepEqual(samples.small,Array(4).fill('rgb(38, 38, 38)'));
        assert.doesNotMatch(samples.image,/rgb\(2\d\d,/);
        assert.equal(samples.ink,'rgb(250, 250, 250)');
        assert.deepEqual(samples.sizes,[16,24,32,48]);
      };
      await checkDark();
      await p.locator('dialog').screenshot({path:path.join(dir,'detail-dark-'+width+'.png')});
      for(const style of ['bulk','layered','line']){
        await p.click('#vd-styles [data-key="'+style+'"]');await checkDark();
      }
      await p.fill('#vd-color','#2E3036');await checkDark();
      await p.locator('dialog').screenshot({path:path.join(dir,'ink-'+width+'.png')});
      await p.fill('#vd-color','#EC4899');
      await p.click('#vd-download');await p.waitForSelector('.vd-formats [role=option]');
      assert.equal(await p.locator('.vd-formats [role=option]').count(),5);
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'vd-download');
      assert.deepEqual(errors,[]);
      console.log(width,'dark preview, samples, copy, download and focus OK');
      await p.close();
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
