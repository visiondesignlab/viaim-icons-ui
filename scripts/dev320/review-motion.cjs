// Chromium, one CSS pixel per output pixel. Sample the same paths, poses and
// layer order as in the workbench, without scaling a raster preview.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const original=process.env.ICON_GROUP==='original';
const dest=path.resolve(process.argv[2]||(original?'review/original':'review/motion'));
const zoom=Number(process.argv[3]||1);
const filter=process.argv[4]?.split(',')||null;
fs.mkdirSync(dest,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1240,height:1150},deviceScaleFactor:zoom});
    p.on('pageerror',e=>console.error(e.message));
    await p.goto(pathToFileURL(path.resolve('studio.html')).href);
    await p.waitForSelector('.tile svg');
    const ids=await p.evaluate(original=>allIcons.filter(icon=>Boolean(icon.dev320.added)!==original).map(icon=>icon.id),original);
    if(original)ids.sort();
    const chosen=filter||ids;
    assert.equal(new Set(ids).size,original?314:120);
    const rows=zoom>1?8:20,limit=zoom>1?rows:2*rows;
    for(let offset=0;offset<chosen.length;offset+=limit){
      const batch=chosen.slice(offset,offset+limit);
      const info=await p.evaluate(({batch,rows,offset,original})=>{
        const section=allIcons.filter(icon=>Boolean(icon.dev320.added)!==original);
        const byID=new Map(section.map(x=>[x.id,x]));
        const all=byID.size;
        document.querySelectorAll('link[rel=stylesheet]').forEach(x=>x.remove());
        document.body.innerHTML=`<style>
        *{box-sizing:border-box}body{margin:0;background:white;color:#232623;font:13px -apple-system,sans-serif;}
        main{display:flex;width:max-content;gap:18px;padding:18px}section{width:590px}
        .row{display:grid;grid-template-columns:158px repeat(6,52px) 120px;height:46px;align-items:center}
        .row:nth-child(2n){background:#f6f7f7}.top{height:36px;font-size:12px;color:#4c5354;font-weight:600}
        span{justify-self:center}b{padding-left:9px;font-size:12px}small{display:block;font:10px ui-monospace,monospace;color:#585f60}
        i{display:grid;place-items:center}svg{width:24px;height:24px;display:block;overflow:hidden}
        aside{display:flex;background:#191b1d;align-items:center;justify-content:space-around;height:100%}
        </style><main></main>`;
        let rendered=0;
        for(let start=0;start<batch.length;start+=rows){
          const col=document.createElement('section');
          document.querySelector('main').append(col);
          col.innerHTML=`<div class="row top"><b>viaim · 24 px　${offset+start+1}–${offset+Math.min(batch.length,start+rows)}</b><span>线性</span><span>双色</span><span>分层</span><span>17%</span><span>33%</span><span>50%</span><span>深色 · 分层及双色</span></div>`;
          for(const id of batch.slice(start,start+rows)){
            const icon=byID.get(id);
            const row=document.createElement('div');row.className='row';
            row.innerHTML=`<b>${icon.name}<small>${id}</small></b>`;
            col.append(row);
            const dark=document.createElement('aside');
            const samples=[['line',0],['bulk',0],['layered',0],['layered',1/6],['layered',1/3],['layered',.5],['layered',0,true],['layered',.5,true],['bulk',0,true]];
            for(const [style,t,inverse] of samples){
              const host=document.createElement('i');(inverse?dark:row).append(host);
              const draw=drawOnce(host,icon,style,{stroke:2,color:inverse?'#E1E3DB':'#343731'});
              draw.pose(t);draw.svg.setAttribute('width',24);draw.svg.setAttribute('height',24);rendered++;
            }
            row.append(dark);
          }
        }
        return {all,rendered,wrongSize:[...document.querySelectorAll('svg')].filter(el=>{const r=el.getBoundingClientRect();return r.width!==24||r.height!==24||!el.querySelector('path')}).length};
      },{batch,rows,offset,original});
      assert.equal(info.rendered,batch.length*9);assert.equal(info.wrongSize,0);
      await p.locator('main').screenshot({path:path.join(dest,'motion-'+(1+offset/limit)+'.png')});
      console.log('Checked',offset+1,offset+batch.length,info.rendered,'samples');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

