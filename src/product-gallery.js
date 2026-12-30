// Recover from interrupted transfers of the complete catalog before asking for
// manual intervention. The timeout includes reading and parsing the body.
IconSite.productCatalog=async function loadProductCatalog(url,onRetry=()=>{},valid=data=>data.items?.length&&data.mockupVariants?.length,{signal}={}){
  for(let attempt=0;attempt<3;attempt++){
    if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
    if(attempt){onRetry(attempt+1);await new Promise(resolve=>setTimeout(resolve,attempt*300))}
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted)abort();
    try{
      const response=await fetch(url,{cache:'no-cache',signal:controller.signal});
      if(!response.ok)throw new Error('Catalog request failed');
      const data=await response.json();
      if(!valid(data))throw new Error('Incomplete screenshot catalog');
      return data;
    }catch(error){if(signal?.aborted||attempt===2)throw error}
    finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
  }
};

// Expand deterministic asset paths only after the requested metadata arrives.
IconSite.expandProductCatalog=function expandProductCatalog(data){
  if(!data.compactAssets)return data;
  for(const item of data.items){
    item.src=data.compactAssets+'originals/'+item.sha256+'/'+item.sha256+'.png';
    const t=item.thumbnail;
    t.src=data.compactAssets+'thumbnails/'+t.sha256+'/'+t.sha256+'.webp';
    t.previewSrc='thumb-cache/'+t.sha256+'.webp';
  }
  delete data.compactAssets;return data;
};

// The complete interaction index is present before any image or asset-page request.
IconSite.expandProductInteractions=function(data){
  IconSite.expandProductCatalog(data);
  if(!data.interactionColumns)return data;
  const ready=new Map(data.items.map(item=>[item.id,item]));
  const count=data.interactionColumns[0][2]?.length||data.interactionColumns[0][1].length;
  const items=Array.from({length:count},()=>({}));
  for(const [key,values,indices] of data.interactionColumns)
    for(let n=0;n<count;n++)items[n][key]=values[indices?indices[n]:n];
  const variants=new Map(data.mockupVariants.map(v=>[v.id,v])),groups=new Map();
  for(const item of items){
    item.id='v7-'+item.sourceNode.replace(':','-');
    const v=variants.get(item.variantId);item.deviceId=v.deviceId;item.viewId=v.viewId;
    if(!groups.has(item.groupId))groups.set(item.groupId,groups.size);
    item.assetPage=Math.floor(groups.get(item.groupId)/24);
    Object.assign(item,ready.get(item.id));
  }
  data.items=items;delete data.interactionColumns;return data;
};

// Shared asset-page requests have independent consumers. Leaving the viewport
// cancels a consumer; the transfer is aborted when nobody still needs that page.
IconSite.productAssets=function(data,url){
  const records=new Map(data.items.map(item=>[item.id,item])),jobs=new Map();
  return function ensureAsset(id,signal){
    const item=records.get(id),abortError=()=>new DOMException('Cancelled','AbortError');
    if(signal?.aborted)return Promise.reject(abortError());
    if(item?.src)return Promise.resolve(item);
    if(!item||!Number.isInteger(item.assetPage))return Promise.reject(new Error('截图资料缺失'));
    const page=item.assetPage;
    let job=jobs.get(page);
    if(!job){
      job={controller:new AbortController(),users:0,done:false};jobs.set(page,job);
      job.promise=IconSite.productCatalog(new URL('catalog-pages/'+page+'.json',url),undefined,
        d=>d.items?.length&&d.compactAssets,{signal:job.controller.signal}).then(part=>{
          const expanded=IconSite.expandProductCatalog(part);
          for(const row of expanded.items){const target=records.get(row.id);if(!target||target.assetPage!==page)throw new Error('截图资料不匹配')}
          for(const row of expanded.items)Object.assign(records.get(row.id),row);
        }).finally(()=>{job.done=true;if(jobs.get(page)===job)jobs.delete(page)});
    }
    job.users++;
    return new Promise((resolve,reject)=>{
      let done=false;
      function finish(error){
        if(done)return;done=true;signal?.removeEventListener('abort',abort);job.users--;
        if(!job.users&&!job.done){job.controller.abort();if(jobs.get(page)===job)jobs.delete(page)}
        if(error)reject(error);else if(item.src)resolve(item);else reject(new Error('截图资料缺失'));
      }
      const abort=()=>finish(abortError());signal?.addEventListener('abort',abort,{once:true});
      job.promise.then(()=>finish(),finish);
      if(signal?.aborted)abort();
    });
  };
};

// A bundled page can be rendered with several screens. Each imported file
// represents exactly one screen. Counts and selection use distinct item ids.
IconSite.productGallery=function createGallery(data,engine){
  const variants=data.mockupVariants;
  const devices=[...new Map(variants.map(v=>[v.deviceId,v.deviceLabel]))];
  const languages=[...data.locales.map(l=>[l.id,l.label]),['unknown','未标注']];
  const builtins=data.library?data.items.map(item=>({item,language:item.language,v:engine.variant(item.variantId)})):data.items.flatMap(item=>variants.flatMap(v=>
    data.locales.filter(l=>engine.screenshot(item.id,l.id,v.id)).map(l=>({item,language:l.id,v}))));
  function viewName(v,device){
    const color=!data.library&&variants.some(other=>other.deviceId===v.deviceId&&other.colorId!==v.colorId);
    return [!device&&v.deviceLabel,v.viewLabel,color&&v.colorLabel].filter(Boolean).join(' · ');
  }
  function collect(files,query,filters,saved,browse={}){
    const catalog=files?files.map(item=>({item,language:item.language,v:engine.variant(item.variantId)})):builtins;
    let entries=saved?catalog.filter(({item})=>saved.has(item.id)):catalog;
    if(data.library&&!files&&browse.groupId)entries=entries.filter(({item})=>item.groupId===browse.groupId);
    const q=query.trim().toLowerCase();
    const source=q?entries.filter(({item})=>[item.id,item.sourceNode,item.name,item.aliases,item.module,item.language].join(' ').toLowerCase().includes(q)):entries;
    const {language,device,view,region,purpose}=filters;
    const matchesLanguage=r=>!language||r.language===language;
    const matchesDevice=r=>!device||r.v.deviceId===device;
    const matchesView=r=>!view||r.v.id===view;
    const regional=source.filter(r=>(!region||r.item.region===region)&&(!purpose||r.item.purpose===purpose));
    const byLanguage=regional.filter(matchesLanguage);
    const byDevice=byLanguage.filter(matchesDevice);
    let rows=[...new Map(byDevice.filter(matchesView).map(r=>[r.item.id,r.item])).values()];
    const total=rows.length;
    if(data.library&&!files){
      if(browse.groupId)rows=rows.filter(i=>i.groupId===browse.groupId);
      else if(browse.grouped){
        const groups=new Map();
        for(const item of rows){if(!groups.has(item.groupId))groups.set(item.groupId,[]);groups.get(item.groupId).push(item)}
        rows=[...groups.values()].map(items=>({...items.find(i=>i.id===browse.current)||items[0],versions:items}));
      }
    }
    function menu(title,options,key,candidates){
      const available=new Set(entries.map(key));
      const counts=new Map([['',new Set()]]);
      for(const r of candidates){
        const k=key(r);
        if(!counts.has(k))counts.set(k,new Set());
        counts.get(k).add(r.item.id);counts.get('').add(r.item.id);
      }
      return [['','全部'+title],...options.filter(([id])=>available.has(id))].map(([id,label])=>{
        const n=counts.get(id)?.size||0;
        return [id,label,!!id&&!n,n];
      });
    }
    return {rows,total:browse.groupId?rows.length:total,menus:{
      region:menu('地区',[...new Set(data.items.map(i=>i.region).filter(Boolean))].map(x=>[x,x]),r=>r.item.region,source.filter(matchesLanguage).filter(matchesDevice).filter(matchesView).filter(r=>!purpose||r.item.purpose===purpose)),
      purpose:menu('用途',[...new Set(data.items.map(i=>i.purpose).filter(Boolean))].map(x=>[x,x]),r=>r.item.purpose,source.filter(matchesLanguage).filter(matchesDevice).filter(matchesView).filter(r=>!region||r.item.region===region)),
      language:menu('语言',languages,r=>r.language,regional.filter(matchesDevice).filter(matchesView)),
      // Changing the device releases any specific view on the old model.
      device:menu('机型',devices,r=>r.v.deviceId,byLanguage),
      view:menu('视角',variants.filter(v=>!device||v.deviceId===device).map(v=>[v.id,viewName(v,device)]),r=>r.v.id,byDevice)
    }};
  }
  return {collect,languages};
};

// Every network image has a deadline and can be cancelled when its card leaves.
// A slow storage connection must never hold the entire gallery's queue forever.
IconSite.productImage=async function loadProductImage(source,{signal,alt='',timeout=8000,priority='high',crossOrigin=false}={}){
  const abortError=()=>new DOMException('Image request cancelled','AbortError');
  function bounded(task){
    return new Promise((resolve,reject)=>{
      let timer;
      const finish=(fn,value)=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);fn(value)};
      const abort=()=>finish(reject,abortError());
      if(signal?.aborted){abort();return}
      signal?.addEventListener('abort',abort,{once:true});
      timer=setTimeout(()=>finish(reject,new Error('Image preparation timed out')),30000);
      Promise.resolve(task).then(value=>finish(resolve,value),error=>finish(reject,error));
    });
  }
  const result=await bounded(source);
  const candidates=Array.isArray(result)?result:[result];
  for(let n=0;n<candidates.length;n++){
    try{
      return await new Promise((resolve,reject)=>{
        const image=new Image(),candidate=candidates[n];
        let timer,url,owned=false,done=false;
        function finish(error){
          if(done)return;done=true;clearTimeout(timer);
          signal?.removeEventListener('abort',abort);image.onload=image.onerror=null;
          if(error){image.removeAttribute('src');if(owned)URL.revokeObjectURL(url);reject(error)}
          else resolve(image);
        }
        const abort=()=>finish(abortError());
        if(signal?.aborted){abort();return}
        signal?.addEventListener('abort',abort,{once:true});
        image.alt=alt;image.decoding='async';image.fetchPriority=priority;
        image.onload=()=>finish();image.onerror=()=>finish(new Error('Image request failed'));
        timer=setTimeout(()=>finish(new Error('Image request timed out')),timeout);
        owned=typeof candidate!=='string';url=owned?URL.createObjectURL(candidate):candidate;
        if(crossOrigin&&new URL(url,location.href).origin!==location.origin)image.crossOrigin='anonymous';
        image.src=url;
      });
    }catch(error){if(signal?.aborted||n===candidates.length-1)throw error}
  }
};

// Keep nearby images decoded and release cancelled work immediately on scroll.
IconSite.productThumbnails=function createThumbnails(source){
  const pending=new Set(),visible=new Map();
  let running=0,observer;
  function discard(card){
    pending.delete(card);
    const job=visible.get(card);
    if(!job)return;
    visible.delete(card);job.controller.abort();
    if(job.image){job.image.removeAttribute('src');job.image=null}
    if(job.url)URL.revokeObjectURL(job.url);
    job.stage.replaceChildren();
    job.stage.setAttribute('aria-busy','true');
    delete job.stage.dataset.loadError;
  }
  async function draw(card,job){
    const {stage}=job;
    try{
      const image=await IconSite.productImage(source(card.dataset.id,job.controller.signal),{
        signal:job.controller.signal,alt:card.querySelector('h3').textContent});
      if(visible.get(card)!==job){if(image.src.startsWith('blob:'))URL.revokeObjectURL(image.src);return}
      job.image=image;if(image.src.startsWith('blob:'))job.url=image.src;
      stage.replaceChildren(image);
    }catch{
      if(visible.get(card)!==job)return;
      stage.textContent='图片加载失败，点击重试';stage.dataset.loadError='true';
    }
    stage.setAttribute('aria-busy','false');
  }
  function drain(){
    while(running<6&&pending.size){
      const card=[...pending].sort((a,b)=>a.querySelector('.shot-stage').getBoundingClientRect().top-b.querySelector('.shot-stage').getBoundingClientRect().top)[0];
      pending.delete(card);
      running++;
      draw(card,visible.get(card)).finally(()=>{running--;drain()});
    }
  }
  function enqueue(card){
    if(visible.has(card))return;
    visible.set(card,{stage:card.querySelector('.shot-stage'),controller:new AbortController()});
    pending.add(card);
  }
  function stop(){
    observer?.disconnect();observer=null;
    for(const card of visible.keys())discard(card);
  }
  function watch(cards){
    for(const card of cards){
      card.querySelector('.shot-stage').setAttribute('aria-busy','true');
      if(observer)observer.observe(card.querySelector('.shot-stage'));else enqueue(card);
    }
    drain();
  }
  function reset(cards,lazy){
    stop();
    if(lazy)observer=new IntersectionObserver((entries,self)=>{
      if(observer!==self)return;
      for(const {target,isIntersecting} of entries){
        const card=target.closest('.shot-card');
        if(isIntersecting)enqueue(card);else discard(card);
      }
      drain();
    },{rootMargin:'0px'});
    watch(cards);
  }
  function retry(card){discard(card);enqueue(card);drain()}
  return {reset,watch,stop,retry};
};
