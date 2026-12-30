// Files stay in this page. Device detection uses the screen opening, never
// the outer bounds of the frame or its shadow.
IconSite.productUploads = function createUploads(data) {
  const items=new Map(), variants=data.mockupVariants;
  const scales=[1,2,3];
  let serial=0;
  function match(width,height,preferred){
    const ratio=width/height;
    const candidates=variants.map(v=>{
      const s=v.screen;
      const exact=scales.find(k=>width===s.width*k&&height===s.height*k);
      const delta=Math.abs(Math.log(ratio/(s.width/s.height)));
      // Folded and open Duo covers have the same display. Never infer a
      // colour from pixels, keep the chosen finish when there is a tie.
      const preference=Number(v.id===preferred?.id)*4+Number(v.colorId===preferred?.colorId)*2+
        Number(v.viewId==='outer-portrait');
      return {v,exact,delta,preference};
    });
    candidates.sort((a,b)=>Number(!!b.exact)-Number(!!a.exact)||a.delta-b.delta||b.preference-a.preference);
    const {v,exact}=candidates[0];
    // Native OS captures can differ by a few pixels from the design canvas.
    const near=scales.find(k=>Math.abs(width-v.screen.width*k)<=3&&Math.abs(height-v.screen.height*k)<=3);
    return {variantId:v.id,scale:exact||near};
  }
  // Only explicit language tokens in a name are useful here. An image's
  // device, dimensions and the current UI language say nothing about its text.
  function language(name){
    const parts=name.toLowerCase().split(/[^a-z0-9]+/);
    const matches=data.locales.filter(({id})=>{
      if(id==='zh-Hans')return !/繁體|繁体|zh[-_](tw|hant|hk)/i.test(name)&&(/简中|中文/.test(name)||parts.includes('zh'));
      if(id==='ja')return /日语|日文|日本語/.test(name)||parts.some(t=>['ja','jp','japanese'].includes(t));
      if(id==='en')return /英语|英文/.test(name)||parts.some(t=>['en','english'].includes(t));
      return parts.includes(id.toLowerCase());
    });
    return matches.length===1?matches[0].id:'unknown';
  }
  async function read(file,preferred,scale){
    const header=await file.slice(0,33).arrayBuffer();
    const magic=String.fromCharCode(...new Uint8Array(header));
    if(!magic.startsWith('\x89PNG\r\n\x1a\n')&&!magic.startsWith('\xff\xd8\xff')&&
        !(magic.startsWith('RIFF')&&magic.slice(8,12)==='WEBP')){
      throw Error('请选择 PNG、JPG 或 WebP 截图。');
    }
    const src=URL.createObjectURL(file);
    try{
      let width,height;
      if(magic.slice(12,16)==='IHDR'){
        // Standard PNG screenshots have their dimensions in the first chunk.
        const end=await file.slice(-12).arrayBuffer();
        if(new DataView(end).getUint32(4)!==0x49454e44)throw Error();
        const view=new DataView(header);
        width=view.getUint32(16);height=view.getUint32(20);
      }else{
        // Leave EXIF orientation to the browser. No forced full pixel decode.
        const img=new Image();
        await new Promise((resolve,reject)=>{
          img.onload=resolve;img.onerror=reject;img.src=src;
        });
        width=img.naturalWidth;height=img.naturalHeight;
      }
      if(!width||!height)throw Error();
      const best=match(width,height,preferred);
      const id='upload-'+(++serial);
      return {id,name:file.name||'截图 '+serial,module:'我的截图',src,width,height,
        variantId:best.variantId,language:language(file.name),scale:best.scale||scale,mode:'clean',best};
    }catch{
      URL.revokeObjectURL(src);
      throw Error('无法读取图片，请检查文件是否完整。');
    }
  }
  function remove(id){
    const item=items.get(id);
    if(!item)return;
    URL.revokeObjectURL(item.src);
    items.delete(id);
  }
  function describe(item,v){
    const {width,height}=v.screen;
    const error=Math.abs(Math.log(item.width*height/(item.height*width)));
    if(error>.035)return '比例不符，已等比留边';
    if(error>.001)return '比例接近，已等比适配';
    return scales.some(k=>item.width===width*k&&item.height===height*k)?'尺寸匹配':'比例匹配';
  }
  return {items,match,read,remove,describe};
};
