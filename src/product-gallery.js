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

// Keep only nearby images decoded. A stale render may finish after a scroll,
// filter change or navigation, but can never replace another card's contents.
IconSite.productThumbnails=function createThumbnails(source){
  const pending=new Set(),visible=new Map();
  let running=0,observer;
  function discard(card){
    pending.delete(card);
    const job=visible.get(card);
    if(!job)return;
    visible.delete(card);
    if(job.image){job.image.src='';job.image=null}
    if(job.url)URL.revokeObjectURL(job.url);
    job.stage.replaceChildren();
    job.stage.setAttribute('aria-busy','true');
  }
  async function draw(card,job){
    const {stage}=job;
    try{
      const result=await source(card.dataset.id);
      if(visible.get(card)!==job)return;
      const image=job.image=new Image();
      image.alt=card.querySelector('h3').textContent;
      image.decoding='async';
      image.src=typeof result==='string'?result:(job.url=URL.createObjectURL(result));
      await image.decode();
      if(visible.get(card)!==job)return;
      stage.replaceChildren(image);
    }catch{
      if(visible.get(card)!==job)return;
      stage.textContent='图片加载失败，点击重试';
    }
    stage.setAttribute('aria-busy','false');
  }
  function drain(){
    while(running<2&&pending.size){
      const card=pending.values().next().value;
      pending.delete(card);
      running++;
      draw(card,visible.get(card)).finally(()=>{running--;drain()});
    }
  }
  function enqueue(card){
    if(visible.has(card))return;
    visible.set(card,{stage:card.querySelector('.shot-stage')});
    pending.add(card);drain();
  }
  function stop(){
    observer?.disconnect();observer=null;
    for(const card of visible.keys())discard(card);
  }
  function watch(cards){
    for(const card of cards){
      card.querySelector('.shot-stage').setAttribute('aria-busy','true');
      if(observer)observer.observe(card);else enqueue(card);
    }
  }
  function reset(cards,lazy){
    stop();
    if(lazy)observer=new IntersectionObserver((entries,self)=>{
      if(observer!==self)return;
      for(const {target,isIntersecting} of entries){
        if(isIntersecting)enqueue(target);else discard(target);
      }
    },{rootMargin:'520px 0px'});
    watch(cards);
  }
  return {reset,watch,stop};
};
