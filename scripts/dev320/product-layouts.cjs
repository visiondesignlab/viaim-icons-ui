// Local, offline layout pass. Uses the three supplied Capture V6 languages
// and the measured screen geometry, never a stretched or rotated phone screen.
// Requires Chrome, Playwright and cwebp. The browser app only uses the results.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {execFileSync}=require('node:child_process')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const root=path.resolve(__dirname,'../../assets/product-ui')
const data=require(root+'/native.json'), frames=require(root+'/source-manifest.json')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const asset=src=>path.join(root,src)
const check=layer=>{if(hash(fs.readFileSync(asset(layer.src)))!==layer.sha256)throw Error(layer.src)}
if(data.sourceCommit!==frames.sourceCommit)throw Error('Capture batch mismatch')
for(const item of data.items)Object.values(item.locales).forEach(check)
for(const v of frames.mockupVariants){check(v.frame);if(v.shadow)check(v.shadow)}
const {mockupVariants,defaultVariantId,figmaUrl}=frames
const catalog={...data,figmaUrl,mockupVariants,defaultVariantId,simulation:{
  source:'local-reflow',sourceCommit:data.sourceCommit,nativeRuntimeVerified:false,
  note:'根据海外 3.1.0 原生截图内容在本地重新排版，非实机截图。',layouts:{}
}}
const layouts=new Map(mockupVariants.filter(v=>v.simulated).map(v=>[v.layoutId,v]))
const template=require('./product-template.cjs')
const dry=process.argv.includes('--check')
const requested=process.argv.filter(a=>a.startsWith('--layout=')).map(a=>a.slice(9))
for(const id of requested)if(!layouts.has(id))throw Error('Unknown layout '+id)
const previews=process.env.PRODUCT_PREVIEWS
// Keep the newest complete turns of speech, as in a live, auto-scrolling view.
function fitTurns(){
  const article=document.querySelector('.turns')
  if(!article)return
  while(article.scrollHeight>article.clientHeight+1 && article.childElementCount>1){
    article.classList.add('tight')
    if(article.scrollHeight<=article.clientHeight+1)break
    article.firstElementChild.remove()
    article.classList.remove('tight')
  }
}
// Audit visible glyph boxes, controls, and layout containers before rasterizing.
// Includes the actual camera holes, curved corners and notch of every frame
// that shares this screen layout, after applying the Figma rotation.
async function mask(layers){
  const canvas=document.createElement('canvas')
  canvas.width=innerWidth;canvas.height=innerHeight
  const ctx=canvas.getContext('2d')
  for(const {src,bounds,rotation} of layers){
    const img=new Image()
    img.src=src;await img.decode()
    ctx.save()
    if(rotation){
      const [x,y,w,h]=bounds
      ctx.translate(x+w/2,y+h/2);ctx.rotate(rotation*Math.PI/180)
      ctx.drawImage(img,-h/2,-w/2,h,w)
    }else ctx.drawImage(img,...bounds)
    ctx.restore()
  }
  const pixels=ctx.getImageData(0,0,innerWidth,innerHeight).data
  const stride=innerWidth+1
  const sums=new Uint32Array(stride*(innerHeight+1))
  for(let y=0;y<innerHeight;y++){
    let row=0
    for(let x=0;x<innerWidth;x++){
      row+=Number(pixels[(y*innerWidth+x)*4+3]>60)
      sums[(y+1)*stride+x+1]=row+sums[y*stride+x+1]
    }
  }
  window.obscured=({left,top,right,bottom})=>{
    const x=Math.max(0,Math.floor(left)-2),x2=Math.min(innerWidth,Math.ceil(right)+2)
    const y=Math.max(0,Math.floor(top)-2)*stride,y2=Math.min(innerHeight,Math.ceil(bottom)+2)*stride
    return sums[y2+x2]-sums[y2+x]-sums[y+x2]+sums[y+x]
  }
}
function inspect(){
  const problems=new Set(),leaves=[]
  for(const el of document.querySelectorAll('body,body *')){
    if(el.ownerSVGElement||!el.getClientRects().length)continue
    const key=el.getAttribute('class')||el.tagName
    const bounds=el.getBoundingClientRect()
    if(el.clientHeight && el.scrollHeight>el.clientHeight+1)problems.add(key+' height+'+(el.scrollHeight-el.clientHeight))
    if(el.clientWidth && el.scrollWidth>el.clientWidth+1)problems.add(key+' width+'+(el.scrollWidth-el.clientWidth))
    function examine(box,label){
      if(!box.width||!box.height)return
      if(box.left<-.5||box.top<-.5||box.right>innerWidth+.5||box.bottom>innerHeight+.5)problems.add('screen '+label)
      if(window.obscured(box))problems.add('frame '+label)
      leaves.push({box,label,el})
    }
    if(el.matches('svg,i,.meter,.round,.start,.timer,.stop,.lang'))examine(bounds,key)
    if(el.matches('svg'))continue
    for(const node of el.childNodes)if(node.nodeType===3&&node.textContent.trim()){
      const range=document.createRange()
      range.selectNodeContents(node)
      for(const box of range.getClientRects())examine(box,node.textContent.trim().slice(0,9))
    }
  }
  for(let i=0;i<leaves.length;i++){
    const {box:a,label,el}=leaves[i]
    for(let j=0;j<i;j++){
      const {box:b,label:other,el:sibling}=leaves[j]
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1&&!el.contains(sibling)&&!sibling.contains(el))problems.add('overlap '+label+'/'+other)
    }
  }
  return [...problems]
}
async function run(){
  const browser=await chromium.launch({channel:'chrome',timeout:90000})
  const failures=[]
  try{
    const p=await browser.newPage({deviceScaleFactor:dry?1:3})
    const origin='https://capture.invalid/'
    const paths=new Map(mockupVariants.map(({frame})=>[new URL(frame.src,origin).href,asset(frame.src)]))
    await p.route('**/*',route=>{
      const url=route.request().url()
      if(url===origin)return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
      return paths.has(url)?route.fulfill({path:paths.get(url)}):route.abort()
    })
    await p.goto(origin)
    if(previews)fs.mkdirSync(previews,{recursive:true})
    for(const [id,v] of layouts){
      const {width,height}=v.screen
      await p.setViewportSize({width,height})
      await p.evaluate(mask,mockupVariants.filter(t=>t.layoutId===id).map(t=>t.frame))
      const dir='assets/simulated/'+id
      fs.mkdirSync(asset(dir),{recursive:true})
      const shots={}
      for(const item of data.items){
        shots[item.id]={}
        for(const lang of Object.keys(item.locales)){
          const src=dir+'/'+item.id+'.'+lang+'@3x.webp'
          if(dry||!fs.existsSync(asset(src))||process.argv.includes('--force')||requested.includes(id)){
            await p.setContent(template(item.id,lang,v),{waitUntil:'load'})
            await p.evaluate(()=>document.fonts.ready)
            await p.evaluate(fitTurns)
            const issues=await p.evaluate(inspect)
            if(issues.length)failures.push([id,item.id,lang,issues.join(', ')].join(' '))
            if(dry){
              if(previews&&(!process.env.LANG_PICK||lang===process.env.LANG_PICK))
                await p.screenshot({path:path.join(previews,id+'-'+item.id+'.'+lang+'.png')})
              continue
            }
            if(issues.length)throw Error(failures.at(-1))
            const png=await p.screenshot({animations:'disabled'})
            const temp=asset(src)+'.part.png'
            fs.writeFileSync(temp,png)
            try{
              execFileSync('cwebp',['-quiet','-lossless','-m','2','-o',asset(src)+'.part',temp])
              fs.renameSync(asset(src)+'.part',asset(src))
            }finally{fs.unlinkSync(temp)}
          }
          const b=fs.readFileSync(asset(src))
          const bits=b.readUInt32LE(21)
          if(b.toString('ascii',12,16)!=='VP8L'||(bits&16383)+1!==width*3||((bits>>>14)&16383)+1!==height*3)throw Error(src)
          shots[item.id][lang]={src,width:width*3,height:height*3,bytes:b.length,sha256:hash(b),sourcePage:item.id}
        }
      }
      catalog.simulation.layouts[id]={width,height,screenshots:shots}
      console.log(id,'ready')
    }
    if(failures.length)throw Error(failures.length+' layout failures\n'+failures.join('\n'))
    if(!dry)fs.writeFileSync(root+'/catalog.json',JSON.stringify(catalog,null,2)+'\n')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
