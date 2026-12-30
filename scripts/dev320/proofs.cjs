// Render the exact SVGs in the distribution at 1x, in alphabetical order by ID.
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');

async function makeSheets(dir,group) {
  const rows = JSON.parse(fs.readFileSync(path.join(dir, 'stats.json'),'utf8'))
    .filter(row => group==='new'?row.added:row.group===group)
    .sort((a,b) => a.id.localeCompare(b.id));
  const pageSize = group==='business'?rows.length:75;
  const total = Math.ceil(rows.length/pageSize);
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1240,height:1360},deviceScaleFactor:1});
    for(let i=0; i<total; i++) {
      const entries = rows.slice(i*pageSize,(i+1)*pageSize).map(({name,id}) => ({
        name,id,urls:['line','bulk','layered'].map(style => 'data:image/svg+xml;base64,' +
          fs.readFileSync(path.join(dir,style,id+'.svg')).toString('base64'))
      }));
      await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
        *{box-sizing:border-box}
        body{margin:0;color:#242823;background:white;font:13px -apple-system,sans-serif}
        main{width:1240px;padding:32px}
        header{display:flex;align-items:baseline;gap:16px;margin:0 0 20px}
        h1{font-size:22px;letter-spacing:-.5px;margin:0}
        aside{margin-left:auto;font-weight:600;font-variant-numeric:tabular-nums}
        small{display:block;font:10px ui-monospace,monospace;margin-top:1px}
        span,small{color:#50564e}
        article{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
        section{border:1px solid #d6dbd3;border-radius:12px;overflow:hidden}
        .row{display:grid;grid-template-columns:1fr repeat(3,58px);align-items:center;height:48px;padding:0 8px 0 14px}
        .head{background:#f2f4ef;font-size:12px;height:38px;font-weight:600}
        .row:nth-child(2n+3){background:#f9faf8}
        .row>*:not(:first-child){justify-self:center}
        img{width:24px;height:24px}
        b{font-weight:550;white-space:nowrap}
        </style><body><main><header><h1>${{business:'业务图标对照',common:'通用图标对照',new:'本次新增'}[group]} · 24 px</h1>
        <span>线性主线与分层外描边均为 2 px</span>
        <aside>viaim &nbsp; / &nbsp; ${i+1} &nbsp; / &nbsp; ${total}</aside></header><article></article></main></body></html>`);
      const count = await page.evaluate(async entries => {
        const height = Math.ceil(entries.length/3);
        for(let start=0; start<entries.length; start+=height){
          const col = document.createElement('section');
          col.innerHTML = '<div class="row head"><div>名称</div><div>线性</div><div>双色面性</div><div>分层动态</div></div>';
          for(const {id,name,urls} of entries.slice(start,start+height)){
            const row = document.createElement('div');
            row.className = 'row';
            const label = document.createElement('b');
            label.textContent = name;
            const key = document.createElement('small');
            key.textContent = id;
            label.append(key);
            row.append(label);
            for(const src of urls){
              const image = new Image(24,24);
              image.src = src;
              row.append(image);
            }
            col.append(row);
          }
          document.querySelector('article').append(col);
        }
        await Promise.all(Array.from(document.images,img=>img.decode()));
        for(const label of document.querySelectorAll('b')){
          if(label.offsetWidth < label.scrollWidth || label.getBoundingClientRect().right>label.nextElementSibling.getBoundingClientRect().left) throw Error('Label overflow '+label.innerText);
        }
        return [...document.images].filter(img=>img.width===24&&img.height===24&&img.naturalWidth===24).length;
      },entries);
      assert.equal(count,3*entries.length);
      await page.locator('main').screenshot({path:group==='business'?'review/dev320-styles.png':'review/'+group+'-styles-'+(i+1)+'.png'});
      console.log(i+1,entries.length,'icons',count,'SVGs at 24 px');
    }
  } finally { await browser.close(); }
}
if (!process.argv[2]) throw Error('Pass the staging directory for 24 px exports.');
(async()=>{for(const group of ['new','business','common'])await makeSheets(path.resolve(process.argv[2]),group)})().catch(error=>{console.error(error);process.exitCode=1;});
