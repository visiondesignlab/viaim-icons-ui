// Run from the project root. PLAYWRIGHT_MODULE can point to an installed Playwright package.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function exportIcons(directory) {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.resolve('index.html'));
    url.searchParams.set('view','dev320-24');
    await page.goto(url.href);
    await page.waitForSelector('.tile svg');
    const ids = await page.evaluate(() => Object.keys(DEV320.icons));
    const results = [];
    for (let offset=0; offset<ids.length; offset+=20) {
      const batch = await page.evaluate(async keys => {
        const rows=[];
        for (const key of keys) {
          const icon=allIcons.find(item=>item.id===key);
          const variants={};
          const options={size:24,stroke:2,duration:900,color:'#343731'};
          for(const variant of ['line','duo','bulk','layered']){
            const svg=assetSvg(icon,variant,options);
            const image=new Image();
            image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
            await image.decode();
            const canvas=document.createElement('canvas');
            canvas.width=canvas.height=24;
            const context=canvas.getContext('2d');
            context.drawImage(image,0,0);
            const pixels=context.getImageData(0,0,24,24).data;
            let n=0;
            for(let i=3;i<pixels.length;i+=4) if(pixels[i]>40)n++;
            if(!n)throw new Error('Empty export: '+key+' / '+variant);
            variants[variant]={svg,n};
          }
          rows.push({id:key,group:icon.libraryGroup,added:!!icon.dev320.added,name:icon.name,variants});
        }
        return rows;
      },ids.slice(offset, offset+20));
      for (const row of batch) {
        for (const [variant,data] of Object.entries(row.variants)) {
          const folder=path.join(directory,variant);
          fs.mkdirSync(folder,{recursive:true});
          fs.writeFileSync(path.join(folder,row.id+'.svg'),data.svg);
          delete data.svg;
        }
        results.push(row);
      }
    }
    fs.writeFileSync(path.join(directory,'stats.json'),JSON.stringify(results));
  } finally {
    await browser.close();
  }
}
if (!process.argv[2])throw new Error('Pass the staging directory for 24 px exports.');
exportIcons(path.resolve(process.argv[2])).catch(error=>{console.error(error);process.exitCode=1;});
