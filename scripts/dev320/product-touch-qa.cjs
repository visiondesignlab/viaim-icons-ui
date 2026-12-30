const {chromium}=require(process.env.PLAYWRIGHT_MODULE)
const assert=require('node:assert/strict')
const out=process.argv[2]||'/tmp/viaim-product-touch'
require('node:fs').mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',timeout:90000})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  page.setDefaultTimeout(10000)
  const session=await page.context().newCDPSession(page)
  const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({id,x,y}))})
  await page.goto('http://127.0.0.1:43127/product-ui.html')
  await page.waitForSelector('#shot-preview img')
  await page.tap('#shot-preview')
  await page.waitForSelector('#shot-reader img')
  const c=await page.locator('.asset-viewport').boundingBox(),x=c.x+c.width/2,y=c.y+c.height/2
  const text=()=>page.locator('.asset-zoom-value').textContent()
  await touch('touchStart',[[x-30,y],[x+30,y]])
  await touch('touchMove',[[x-90,y],[x+90,y]])
  await touch('touchEnd',[])
  await page.waitForTimeout(120)
  console.log('pinch',await text())
  assert(parseInt(await text())>=240)
  const pos=()=>page.locator('.asset-viewer-frame').evaluate(el=>el.getBoundingClientRect().top)
  const old=await pos()
  await touch('touchStart',[[x,y]]);await touch('touchMove',[[x,y-70]]);await touch('touchEnd',[])
  await page.waitForTimeout(100)
  console.log('pan',old,await pos())
  assert(Math.abs(await pos()-old)>20)
  await page.tap('[data-viewer-action=fit]');assert.equal(await text(),'100%')
  await page.touchscreen.tap(x,y)
  assert(await page.isVisible('#shot-dialog'))
  await page.screenshot({path:out+'/touch.png'})
  if(await page.isVisible('#shot-dialog'))await page.tap('[data-act=close]')
  for(const theme of ['light','dark']){
    if(theme==='dark')await page.tap('#theme')
    for(const i of [1,2]){
      const card=page.locator('.shot-card:nth-child('+i+')')
      const check=card.locator('.shot-check')
      const uniform=()=>card.evaluate(el=>{
        const style=getComputedStyle(el),sides=['Top','Left','Bottom','Right'].map(side=>style['border'+side]);
        return new Set(sides).size===1&&style.borderTopWidth==='1px'&&style.boxShadow==='none'
      })
      assert(await uniform());await check.hover();assert(await uniform())
      await check.tap();await page.waitForTimeout(190);assert(await uniform())
      await check.press('Space');assert(await uniform())
    }
    await page.tap('#ui-device');await page.screenshot({path:out+'/touch-'+theme+'.png'})
    await page.getByRole('option',{name:'iPhone Duo'}).tap();await page.waitForSelector('#shot-preview img')
  }
  console.log('touch states OK')
 }finally{await browser.close()}
})().catch(e=>{console.log(e);process.exitCode=1})
