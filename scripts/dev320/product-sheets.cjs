// Inspect the very same frame compositor used by downloads, including rotated frames.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:43127/'
const out=process.argv[2]||'/tmp/viaim-views',locale=process.argv[3]||'zh-Hans'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',timeout:90000})
 try{
  const p=await b.newPage()
  await p.goto(origin+'product-ui.html?scale=1')
  await p.waitForSelector('#shot-preview img')
  const views=await p.evaluate(async()=>{
    const url=new URL('assets/product-ui/catalog.json',location.href)
    window.catalog=await(await fetch(url,{cache:'no-cache'})).json()
    window.engine=IconSite.productExporter(window.catalog,url)
    return window.catalog.mockupVariants
  })
  for(const v of views){
    const {src}=await p.evaluate(async({v,locale})=>{
      const [w,h]=engine.dimensions('clean',1,v.id)
      const cols=w/h>1.23?2:3, scale=Math.min(1,1850/cols/w,1950/(6/cols)/h)
      const x=Math.round(w*scale),y=Math.round(h*scale),gap=14
      const sheet=document.createElement('canvas')
      sheet.width=cols*(x+gap)+gap;sheet.height=6/cols*(y+gap)+gap
      const ctx=sheet.getContext('2d')
      ctx.fillStyle='#e6e9ef';ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.imageSmoothingQuality='high'
      for(const [i,item] of catalog.items.entries()){
        const img=await createImageBitmap(await engine.render(item.id,{locale,scale:1,mode:'clean',variantId:v.id}))
        if(img.width!==w||img.height!==h)throw Error(v.id)
        ctx.drawImage(img,gap+(x+gap)*(i%cols),gap+(y+gap)*Math.floor(i/cols),x,y)
        img.close()
      }
      return {src:sheet.toDataURL('image/jpeg',.94).split(',')[1]}
    },{v,locale})
    fs.writeFileSync(path.join(out,v.id+'.jpg'),Buffer.from(src,'base64'))
    console.log(v.id)
  }
  if(locale==='zh-Hans'){
    const items=await p.evaluate(()=>catalog.items)
    fs.writeFileSync(path.join(out,'index.html'),overview(views,items))
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Local proof page, separate from the product navigation. A sheet always
// links to its full pixels and to the corresponding live device settings.
function overview(views,items){
  const groups=[
    ['iPad Air','ipad-air-13'],['MacBook Pro','macbook-pro'],['iPhone Air','iphone-air'],
    ['Duo · 白色','iphone-duo','white'],['Duo · 深色','iphone-duo','night'],['Pixel 10','google-pixel-10']
  ]
  const nav=groups.map(([name],i)=>`<a href="#g${i}">${name}</a>`).join('')
  const blocks=groups.map(([name,id,color],i)=>{
    const list=views.filter(v=>v.deviceId===id&&(!color||color===v.colorId))
    return `<section id="g${i}"><h2>${name}</h2>${list.map(v=>{
      const cfg=new URLSearchParams({device:v.deviceId,view:v.viewId,color:v.colorId,locale,scale:3,export:'clean'})
      const url='../../../product-ui.html?'+cfg
      const label=v.deviceLabel+' · '+v.viewLabel+' · '+(v.colorLabel==='源文件配色'?'原色':v.colorLabel)
      return `<article><h3>${label}</h3><a class="picture" href="${v.id}.jpg"><img loading="lazy" alt="${label} 六个页面" src="${v.id}.jpg"></a>
      <div>${items.map((item,k)=>`<a href="${url}&shot=${item.id}">${['首页','录音','翻译','编辑','任务','现在'][k]} ↗</a>`).join('')}</div></article>`
    }).join('')}</section>`
  }).join('')
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>机模校样 · viaim Design</title>
<link rel="icon" type="image/svg+xml" href="../../../svg/viaim-symbol.svg">
<link rel="stylesheet" href="../../../vendor/geist/latin.css"><link rel="stylesheet" href="../../../site.css">
<script>try{document.documentElement.classList.toggle('dark',localStorage.getItem('viaim:theme')==='dark')}catch{}</script>
<style>
body{max-width:1180px;padding:36px 18px;margin:auto}h1{font-size:28px;line-height:1.4}
nav,article div{display:flex;flex-wrap:wrap;gap:6px}nav{margin:24px 0 40px}
h2{font-size:21px;margin:24px 0}h3{font-size:16px;font-weight:560;margin:6px 4px 18px}
p{font-size:14px;line-height:1.65;margin:12px 0;color:color-mix(in srgb,var(--fg),var(--bg) 32%)}
article{border-radius:18px;padding:16px;border:1px solid var(--edge);margin:0 0 30px}
a{display:block;font-weight:500;border-radius:9px;background:var(--subtle);padding:8px 12px}
a:is(:hover,:active){background:var(--edge)}a:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
a.picture{padding:0;cursor:zoom-in;background:transparent}
article div{margin-top:16px}img{width:100%;display:block;border-radius:12px}
@media(max-width:600px){article{padding:9px}a{font-size:13px;padding:7px 9px}body{padding:20px 12px}}
</style><h1>产品界面 · 17 个机模视角</h1>
<p>简体中文 · 无阴影机模 · 102 张预览<br>每组按首页、录音、翻译、编辑、任务、现在排列。点图片放大，点下方页面名进入工作台。<br>iPhone Air 竖屏使用原生截图，其余视角按同批内容模拟排版。</p>
<nav>${nav}</nav>${blocks}</html>`
}
