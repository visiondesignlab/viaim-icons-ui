// Render the two focus sheets included in the SVG delivery from the current masters.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const sheets=[
  {
    file:'dictionary-styles',title:'字典',
    ids:['book-a','book-a+zh','book-a+ja','book-a+ko','book-a+ar','book-a+th'],
    columns:[['线性','line',0],['双色面性','bulk',0],['分层动态','layered',0]]
  },
  {
    file:'layered-outline',title:'分层动态',
    ids:['bot-message-square','briefcase','flash-record','field-record','channel-pair','mind-map','face-translate','device-case','book-a','wifi'],
    columns:[['静止','layered',0],['动作中','layered',1/6],['停留','layered',.5]]
  }
];
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const p=await browser.newPage({viewport:{width:920,height:900},deviceScaleFactor:1});
    await p.goto(pathToFileURL(path.resolve('studio.html')).href);
    await p.waitForSelector('.tile svg');
    for(const sheet of sheets){
      await p.evaluate(({title,ids,columns})=>{
        document.querySelectorAll('link[rel=stylesheet]').forEach(el=>el.remove());
        document.body.innerHTML=`<style>
          body{margin:0;background:white;color:#272a25;font:13px -apple-system,sans-serif}
          main{width:max-content;padding:28px}h1{font-size:25px;margin:0 0 12px}
          section{display:grid;grid-template-columns:190px repeat(3,192px);align-items:center}
          header{font-weight:600;padding:6px 14px}
          span{display:flex;align-items:center;gap:12px;height:66px;padding-left:14px}
          small{display:block;font:11px ui-monospace,monospace;margin-top:2px;color:#434840}
        </style><main><h1>${title} · 24 px / 48 px</h1><section><div></div></section></main>`;
        const grid=document.querySelector('section');
        for(const [name] of columns)grid.append(Object.assign(document.createElement('header'),{textContent:name}));
        for(const id of ids){
          const icon=allIcons.find(x=>x.id===id);
          const label=document.createElement('div');label.textContent=icon.name;
          label.append(Object.assign(document.createElement('small'),{textContent:id}));grid.append(label);
          for(const [,variant,t] of columns){
            const holder=document.createElement('span');grid.append(holder);
            for(const size of [24,48]){
              const host=document.createElement('i');holder.append(host);
              const drawing=drawOnce(host,icon,variant,{size,stroke:2,color:'#343731'});
              drawing.pose(t);
              for(const key of ['width','height'])drawing.svg.setAttribute(key,size);
              drawing.svg.style.display='block';
            }
          }
        }
      },sheet);
      await p.locator('main').screenshot({path:'review/'+sheet.file+'.png'});
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
