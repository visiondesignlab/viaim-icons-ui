// A single renderer serves the gallery, reader, PNG downloads and ZIP entries.
IconSite.productExporter = function createScreenshotExporter(data, catalogURL, uploads=new Map()) {
  const sources = new Map(), images = new Map(), renders = new Map();
  const records = new Map(data.items.map(item=>[item.id,item]));
  // A rebuilt layout keeps its filename. Refresh only the updated assets.
  const revisions = new Map();
  for(const layout of Object.values(data.simulation.layouts)){
    for(const languages of Object.values(layout.screenshots)){
      for(const shot of Object.values(languages))revisions.set(shot.src,shot.sha256.slice(0,12));
    }
  }
  const resolve = path => {
    const url=new URL(path,catalogURL);
    if(revisions.has(path))url.searchParams.set('v',revisions.get(path));
    return url.href;
  };
  const variant = (id=data.defaultVariantId) => data.mockupVariants.find(v=>v.id===id);
  function variantFor(id,requested) {
    const source=data.library&&!uploads.has(id)&&records.get(id),v=variant(requested);
    if(!source)return v;
    return v?.deviceId===source.deviceId&&v?.viewId===source.viewId?v:variant(source.variantId);
  }
  function screenshot(id,locale,variantId) {
    if(uploads.has(id))return uploads.get(id);
    if(data.library)return records.get(id);
    const v=variant(variantId);
    const locales=v?.simulated ? data.simulation.layouts[v.layoutId]?.screenshots[id]
      : records.get(id)?.locales;
    return locales?.[locale];
  }
  function cached(map,key,max,load) {
    if(map.has(key))return map.get(key);
    const result=load();
    map.set(key,result);
    if(map.size>max)map.delete(map.keys().next().value);
    result.catch(()=>{if(map.get(key)===result)map.delete(key)});
    return result;
  }
  function image(path) {
    return cached(images,path,10,()=>new Promise((ok,fail)=>{
      const img=new Image();
      // OSS images must be CORS-enabled before they enter the export canvas.
      if(new URL(resolve(path)).origin!==location.origin)img.crossOrigin='anonymous';
      img.onload=()=>ok(img);
      img.onerror=()=>fail(new Error('图片载入失败，请重试。'));
      img.src=resolve(path);
    }));
  }
  function geometry(mode,variantId) {
    const {screen,frame,shadow}=variant(variantId);
    const size=[screen.width,screen.height];
    if(mode==='raw')return {size,inset:[0,0]};
    const boxes=[[0,0,...size],frame.bounds];
    if(mode==='shadow'){
      if(!shadow)throw new Error('当前视角没有独立阴影，请选择无阴影机模。');
      boxes.push(shadow.bounds);
    }
    const start=[0,1].map(i=>Math.floor(Math.min(...boxes.map(b=>b[i])))-8);
    const end=[0,1].map(i=>Math.ceil(Math.max(...boxes.map(b=>b[i]+b[i+2])))+8);
    return {size:end.map((x,i)=>x-start[i]),inset:start.map(x=>-x)};
  }
  const dimensions=(mode,scale,variantId,id)=>{
    variantId=variantFor(id,variantId)?.id||variantId;
    const shot=data.library&&records.get(id);
    return shot&&mode==='raw'?[shot.width,shot.height].map(n=>Math.round(n*scale/shot.nativeScale)):geometry(mode,variantId).size.map(n=>n*scale);
  };
  const suffix=(id,mode)=>data.library?(mode==='raw'?'':'_'+id):variant(id).simulated?'_'+id+'_simulated':'';
  function filename(id,{locale,mode,scale,variantId}) {
    variantId=variantFor(id,variantId)?.id||variantId;
    const style={raw:'original',shadow:'mockup-shadow',clean:'mockup-no-shadow'}[mode];
    const custom=uploads.get(id);
    if(custom){
      const base=custom.name.replace(/\.[^.]+$/,'').replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,64).trim();
      return `${base||'screenshot'}_${id}_${variantId}_${mode}@${scale}x.png`;
    }
    return `viaim_${id}_${data.library?records.get(id).language:locale}${suffix(variantId,mode)}_${style}@${scale}x.png`;
  }
  async function render(id,{locale,mode,scale,variantId=data.defaultVariantId,preview=false,signal}) {
    variantId=variantFor(id,variantId)?.id||variantId;
    const v=variant(variantId),shot=screenshot(id,locale,variantId);
    if(!v||!shot||!['raw','shadow','clean'].includes(mode)||![1,2,3].includes(scale))
      throw new Error('请选择有效的截图与导出设置。');
    const custom=uploads.has(id);
    if(!preview&&!custom&&mode==='raw'&&(data.library?scale===shot.nativeScale:!v.simulated&&scale===3)){
      return cached(sources,shot.src,4,async()=>{
        const response=await fetch(resolve(shot.src));
        if(!response.ok)throw new Error('原图载入失败，请重试。');
        return response.blob();
      });
    }
    const {size,inset}=data.library&&!custom&&mode==='raw'?{size:[shot.width/shot.nativeScale,shot.height/shot.nativeScale],inset:[0,0]}:geometry(mode,variantId);
    const paint=async()=>{
      if(preview)scale=Math.min(1,512/Math.max(...size));
      const quick=(asset)=>IconSite.productImage([asset.previewSrc,asset.src].filter(Boolean).map(resolve),{signal,crossOrigin:true});
      const [source,frame,shadow]=await Promise.all([
        preview&&!custom?quick(shot.thumbnail):image(shot.src),mode==='raw'?null:preview?quick(v.frame):image(v.frame.src),mode==='shadow'?(preview?quick(v.shadow):image(v.shadow.src)):null
      ]);
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(size[0]*scale);canvas.height=Math.round(size[1]*scale);
      try{
        const ctx=canvas.getContext('2d');
        if(!ctx)throw new Error('当前浏览器无法创建画布。');
        ctx.scale(scale,scale);ctx.translate(...inset);
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        if(shadow)ctx.drawImage(shadow,...v.shadow.bounds);
        const {width,height,radii}=v.screen;
        ctx.save();
        if(frame){
          ctx.beginPath();ctx.roundRect(0,0,width,height,radii);ctx.clip();
        }
        if(data.library&&!custom&&mode==='raw'){
          ctx.drawImage(source,0,0,...size);
        }else if(custom||data.library){
          // Fit the entire image. Keep padding transparent, also in PNGs.
          const k=Math.min(width/shot.width,height/shot.height);
          const w=shot.width*k,h=shot.height*k;
          ctx.drawImage(source,(width-w)/2,(height-h)/2,w,h);
        }else ctx.drawImage(source,0,0,width,height);
        ctx.restore();
        if(frame){
          const [x,y,w,h]=v.frame.bounds;
          if(v.frame.rotation){
            ctx.translate(x+w/2,y+h/2);
            ctx.rotate(v.frame.rotation*Math.PI/180);
            ctx.drawImage(frame,-h/2,-w/2,h,w);
          }else ctx.drawImage(frame,x,y,w,h);
        }
        return await new Promise((ok,fail)=>canvas.toBlob(blob=>blob?ok(blob):fail(new Error('PNG 导出失败，请重试。')),preview?'image/webp':'image/png',preview?.85:undefined));
      }finally{canvas.width=canvas.height=0}
    };
    return preview?paint():cached(renders,[id,locale,mode,scale,variantId].join('|'),12,paint);
  }
  async function archive(ids,config,progress) {
    if(!globalThis.fflate)await IconSite.loadScript('vendor/fflate/index.js');
    if(ids.length>24)throw new Error('每次最多打包 24 张截图，请分批下载。');
    const files={},v=variant(config.variantId),local=uploads.has(ids[0]);
    // Snapshot all per-image choices before the first async render.
    const jobs=ids.map(id=>{
      const item=uploads.get(id);
      if(item)return {...config,variantId:item.variantId,mode:item.mode,scale:item.scale};
      if(!data.library)return config;
      const source=records.get(id),model=variantFor(id,config.variantId);
      return {...config,locale:source.language,variantId:model.id,
        mode:config.mode==='shadow'&&!model.shadow?'clean':config.mode,
        scale:config.mode==='raw'&&config.scale===records.get(ids[0]).nativeScale?source.nativeScale:config.scale};
    });
    for(const [index,id] of ids.entries()){
      progress(index+1,ids.length);
      const png=await render(id,jobs[index]);
      files[filename(id,jobs[index])]=new Uint8Array(await png.arrayBuffer());
    }
    const {locale,scale,mode,variantId}=config;
    const notes=local?['viaim · 我的截图',...ids.map((id,i)=>filename(id,jobs[i]))]:
      ['viaim · '+data.sourceLabel,'原始截图来源 '+(data.sourceLabelDetail||data.sourceCommit),
      data.library?'机型与方向逐张跟随原始截图':v.deviceLabel+' / '+v.viewLabel+' / '+v.colorLabel,
      `${locale} · ${mode} · @${scale}x · ${ids.length} 张`,
      v.simulated?data.simulation.note:'原生界面截图',...ids];
    files['说明.txt']=fflate.strToU8(notes.join('\n'));
    const name=local?`viaim-uploads_${ids.length}张.zip`:`viaim-capture_${locale}${suffix(variantId,mode)}_${mode}@${scale}x_${ids.length}张.zip`;
    return {name,blob:new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'})};
  }
  function forget(item){
    images.delete(item.src);
    for(const key of renders.keys())if(key.startsWith(item.id+'|'))renders.delete(key);
  }
  return {resolve,variant,variantFor,screenshot,geometry,dimensions,filename,render,archive,forget};
};
