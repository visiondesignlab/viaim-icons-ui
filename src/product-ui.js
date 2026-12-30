IconSite.pages['product-ui'] = function initProductUI(){
  'use strict';
  const body=document.body, $=id=>body.querySelector('#'+id), root=$('shots');
  const ui=IconSite.ui, all=selector=>[...root.querySelectorAll(selector)];
  const catalogURL=new URL('assets/product-ui/catalog.json',location.href);
  const {screens,uploads}=IconSite.bookmarks;
  const savedIds=()=>uploading()?uploads:screens;
  const selections={builtin:new Set(),local:new Set(),savedBuiltin:new Set(),savedLocal:new Set()};
  let savedOnly=false;
  let selected, local, lastBuiltin, lastUpload, importing=false;
  let records,groups,completeTask,intent=0;
  const embedded=body.querySelector('#product-bootstrap')?.textContent;
  const broadURL=()=>[...new URLSearchParams(location.search).keys()].some(k=>['q','group','category','browse','filters'].includes(k)||k.startsWith('filter-'));
  const partialGroups=()=>data?.partial&&!uploading()&&!isFiltered()&&grouped&&!savedOnly;
  const rowCount=()=>partialGroups()?data.stats.groups:rows.length;
  let pageNumber=0,groupId='',grouped=true,totalRecords=0;
  let data,engine,viewer,dialog,opener,menu,active=true,busy=false,loading=false;
  let previewToken=0,previewURL,readyKey,previewTask,previewController,filterObserver,previewObserver,openIntent=0;
  const defaultMode='clean';
  let query='',current,variantId,locale,mode=defaultMode,scale=3,background='checker';
  const variant=()=>engine.variant(variantId);
  const uploading=()=>local?.items.has(current);
  const itemsFromUploads=()=>[...local.items.values()].reverse();
  const config=(id=current)=>{
    const item=local.items.get(id),record=records?.get(id);
    if(!item&&data?.library)return {locale:record.language,mode,scale:id===current?scale:record.nativeScale,variantId:id===current?variantId:record.variantId};
    return item?{locale,mode:item.mode,scale:item.scale,variantId:item.variantId}:{locale,mode,scale,variantId};
  };
  const find=id=>local.items.get(id)||records.get(id);
  const filterNames={language:'语言',device:'机型',view:'视角',region:'地区',purpose:'用途'};
  const filters={language:'',device:'',view:'',region:'',purpose:''};
  let gallery,thumbs,menus,rows=[],more;
  const visibleRows=()=>rows.slice(pageNumber*24,pageNumber*24+24);
  const versionName=i=>[i.name,data.locales.find(l=>l.id===i.language)?.label,engine.variant(i.variantId).deviceLabel,engine.variant(i.variantId).viewLabel,i.region,i.sourceNode].filter(Boolean).join(' · ');
  const isFiltered=()=>!!(query||groupId||Object.values(filters).some(Boolean));
  function resetFilters(){
    groupId='';pageNumber=0;
    for(const key of Object.keys(filters))filters[key]='';
  }
  const unique=(rows,key)=>[...new Map(rows.map(v=>[v[key+'Id'],[v[key+'Id'],v[key+'Label']]])).values()];
  const fields={shot:'截图版本',device:'机型',view:'视角',color:'颜色',locale:'截图语言',scale:'导出倍率',export:'导出样式'};
  const values=()=>({shot:current,device:variant().deviceId,view:variant().viewId,color:variant().colorId,locale:uploading()?find(current).language:locale,scale:String(scale),export:mode});
  function options(key){
    const v=variant(),locked=data.library&&!uploading(),models=data.mockupVariants.filter(m=>m.deviceId===v.deviceId&&(!locked||m.viewId===v.viewId));
    switch(key){
      case 'shot':return (data.library&&!uploading()?groups.get(find(current).groupId):visibleRows().length?visibleRows():[find(current)]).map(i=>[i.id,data.library&&!uploading()?versionName(i):i.name]);
      case 'device':return unique(locked?[v]:data.mockupVariants,key);
      case 'view':case 'color':return unique(models,key);
      case 'locale':return uploading()?gallery.languages:data.locales.filter(l=>!data.library||groups.get(find(current).groupId).some(i=>i.language===l.id&&i.deviceId===find(current).deviceId&&i.viewId===find(current).viewId)).map(l=>[l.id,l.label]);
      case 'scale':return [1,2,3].map(s=>[String(s),'@'+s+'x']);
      case 'export':return [['raw',uploading()?'我的截图 · 无机模':'原始截图 · 无机模'],['clean','机模 · 无阴影'],['shadow','机模 · 带阴影',!v.shadow]];
    }
  }
  function normalize(){
    if(data.library&&!uploading())variantId=engine.variantFor(current,variantId).id;
    if(!variant().shadow&&mode==='shadow')mode='clean';
  }
  function activate(id){
    const item=local.items.get(id);
    current=id;
    if(!item&&data.library){
      const record=records.get(id);variantId=record.variantId;locale=record.language;scale=record.nativeScale;normalize();
    }
    if(item){
      lastUpload=id;
      ({variantId,mode,scale}=item);
    }
  }
  function showLocal(id){
    if(!uploading())lastBuiltin=current;
    closeMenu();
    activate(id);
    $('query').value=query='';
    resetFilters();filterCards(true);
  }
  function showBuiltin(){
    closeMenu();
    root.querySelector('.import-status').textContent='';
    readURL();
    if(savedOnly){query='';resetFilters()}
    $('query').value=query;
    filterCards(true);
  }
  function removeFile(id){
    if(busy||!local.items.has(id))return;
    engine.forget(find(id));local.remove(id);uploads.delete(id);
    selections.local.delete(id);selections.savedLocal.delete(id);
    if(!local.items.size){
      lastUpload=null;
      showBuiltin();
      root.querySelector('.shot-drop').focus({preventScroll:true});
    }else{
      if(current===id)activate(rows.find(i=>i.id!==id)?.id||itemsFromUploads()[0].id);
      syncFilters();filterCards(true);
      root.querySelector('.shot-card:not([hidden]) [data-act=remove]')?.focus({preventScroll:true});
    }
  }
  async function importFiles(files){
    if(!files.length||!active||!data||importing)return;
    const message=root.querySelector('.import-status');
    const added=[],preferred=variant(),initialScale=scale;
    let failed=0,reason='';
    importing=true;closeMenu();
    message.textContent='正在识别截图尺寸…';
    for(const b of all('[data-act=upload]'))b.disabled=true;
    try{
      for(let i=0;i<files.length;i+=4){
        const batch=files.slice(i,i+4);
        const results=await Promise.allSettled(batch.map(file=>local.read(file,preferred,initialScale)));
        for(const result of results){
          if(result.status==='fulfilled')added.push(result.value);
          else {failed++;reason=result.reason.message}
        }
        if(files.length>4)message.textContent='正在识别截图尺寸 · '+(i+batch.length)+' / '+files.length;
      }
      // Show the latest batch first, in the same order as the picker.
      for(let i=added.length-1;i>=0;i--)local.items.set(added[i].id,added[i]);
      message.textContent=failed?(files.length===1?reason:failed+' 张未导入。'+reason):'';
      if(added.length){
        savedOnly=false;showLocal(added[0].id);
        if(active&&!dialog.open){
          $('shots-panel').scrollTop=0;
          if(root.getBoundingClientRect().top<0)root.querySelector('.shot-import').scrollIntoView({block:'start'});
        }
      }
      if(failed&&dialog.open)status(message.textContent,true);
    }finally{
      importing=false;
      for(const b of all('[data-act=upload]'))b.disabled=false;
    }
  }
  function dragFiles(e){
    if(!data||!e.dataTransfer.types.includes('Files'))return;
    e.preventDefault();
    e.dataTransfer.dropEffect='copy';
    root.dataset.dragging='true';
  }
  body.addEventListener('dragover',dragFiles);
  body.addEventListener('dragleave',e=>{
    if(!e.relatedTarget||!body.contains(e.relatedTarget))delete root.dataset.dragging;
  });
  body.addEventListener('drop',e=>{
    delete root.dataset.dragging;
    if(!data||!e.dataTransfer.types.includes('Files'))return;
    e.preventDefault();
    importFiles(Array.from(e.dataTransfer.files));
  });
  body.addEventListener('paste',e=>{
    const files=Array.from(e.clipboardData?.files||[]).filter(file=>file.type.startsWith('image/'));
    if(!data||!files.length)return;
    e.preventDefault();importFiles(files);
  });
  function readURL(){
    const p=new URLSearchParams(location.search);
    const match=data.mockupVariants.find(v=>['device','color','view'].every(k=>v[k+'Id']===p.get(k)));
    variantId=match?.id||variantId||data.defaultVariantId;
    locale=data.locales.find(l=>l.id===p.get('locale'))?.id||locale||data.locales[0].id;
    const requestedId=p.get('shot');
    const candidates=data.items.filter(i=>i.name===requestedId);
    const legacy=candidates.find(i=>i.language===locale&&i.deviceId===engine.variant(variantId).deviceId&&i.viewId===engine.variant(variantId).viewId)||candidates.find(i=>i.language===locale)||candidates[0];
    current=records.has(requestedId)?requestedId:legacy?.id||lastBuiltin||data.items[0].id;
    if(data.library){
      const chosen=find(current);locale=chosen.language;scale=chosen.nativeScale;if(!match)variantId=chosen.variantId;
    }
    if(['1','2','3'].includes(p.get('scale')))scale=Number(p.get('scale'));
    const requested=p.get('export');
    mode=['raw','clean','shadow'].includes(requested)?requested:defaultMode;
    query=p.get('q')||'';normalize();
    resetFilters();
    grouped=p.get('browse')!=='all';
    groupId=groups.has(p.get('group'))?p.get('group'):'';
    for(const key of (p.get('filters')||'').split(',')){
      if(key==='language')filters.language=locale;
      if(key==='device')filters.device=variant().deviceId;
      if(key==='view')filters.view=variantId;
    }
    for(const key of Object.keys(filters)){
      const val=p.get('filter-'+key);
      if(val!==null)filters[key]=val;
    }
  }
  function syncURL(){
    if(!active||!body.isConnected)return;
    const url=new URL(location.href);
    if(savedOnly)url.searchParams.set('category','saved');else url.searchParams.delete('category');
    // Do not put imported image names, ids, queries or settings in browser history.
    if(uploading()){
      if(url.href!==location.href)IconSite.replaceURL(url);
      return;
    }
    for(const [key,val] of Object.entries(values()))url.searchParams.set(key,val);
    if(query)url.searchParams.set('q',query);else url.searchParams.delete('q');
    const keys=Object.keys(filters).filter(k=>filters[k]);
    if(keys.length)url.searchParams.set('filters',keys.join(','));else url.searchParams.delete('filters');
    for(const key of Object.keys(filters)){
      if(filters[key])url.searchParams.set('filter-'+key,filters[key]);else url.searchParams.delete('filter-'+key);
    }
    if(groupId)url.searchParams.set('group',groupId);else url.searchParams.delete('group');
    if(!grouped)url.searchParams.set('browse','all');else url.searchParams.delete('browse');
    if(url.href!==location.href)IconSite.replaceURL(url);
  }
  function setSetting(key,val){
    if(data.library&&!uploading()&&['device','view'].includes(key))return;
    if(key==='shot')activate(val);
    else if(key==='scale')scale=Number(val);
    else if(key==='export')mode=val;
    else if(key==='locale'){
      if(uploading())find(current).language=val;else if(data.library){
        const currentItem=find(current),matches=groups.get(currentItem.groupId).filter(i=>i.language===val&&i.deviceId===currentItem.deviceId&&i.viewId===currentItem.viewId);
        if(!matches.length)return;
        activate((matches.find(i=>i.variantId===currentItem.variantId)||matches[0]).id);
      }else locale=val;
    }
    else {
      const old=variant(), candidates=data.mockupVariants.filter(v=>v[key+'Id']===val&&(key==='device'||v.deviceId===old.deviceId));
      const priority=key==='color'?['viewId','colorId']:['colorId','viewId'];
      const score=v=>Number(v[priority[0]]===old[priority[0]])*2+Number(v[priority[1]]===old[priority[1]]);
      variantId=candidates.sort((a,b)=>score(b)-score(a))[0].id;
      // An explicit unframed export applies only to the current device.
      if(key==='device'&&mode==='raw')mode='clean';
    }
    if(data.library&&!uploading()&&['shot','locale'].includes(key)){
      const item=find(current),source={language:item.language,device:item.deviceId,view:item.variantId,region:item.region,purpose:item.purpose};
      for(const field of Object.keys(filters))if(filters[field])filters[field]=source[field];
    }
    normalize();
    if(uploading())Object.assign(find(current),{variantId,mode,scale});
    if(['shot','device','view','color','locale'].includes(key)){
      syncFilters();if(filterCards())return;
    }
    refresh(!['scale','shot'].includes(key)&&!(key==='locale'&&uploading()));
  }
  function syncFilters(){
    const state={language:values().locale,device:variant().deviceId,view:variantId};
    for(const key of Object.keys(filters)){
      if(key in state&&filters[key]&&filters[key]!==state[key]&&!data.library)filters[key]=uploading()?'':state[key];
    }
  }
  function setFilter(key,value){
    filters[key]=value;
    if(key==='device')filters.view='';
    if(!uploading()&&value&&!data.library){
      if(key==='device'){setSetting('device',value);return}
      if(key==='language')locale=value;
      if(key==='view'){
        if(engine.variant(value).deviceId!==variant().deviceId&&mode==='raw')mode=defaultMode;
        variantId=value;normalize();
      }
    }
    filterCards(true);
  }
  function tagSelection(value){
    for(const id of selected)if(local.items.has(id))find(id).language=value;
    if(filters.language&&filters.language!==value)filters.language='';
    if(!filterCards())updateControls();
    status('已标注 '+selected.size+' 张截图的语言。');
  }
  function button(action,label,glyph,extra='round-control'){
    return `<button data-act="${action}" aria-label="${label}" title="${label}" class="${extra}">${ui(glyph)}</button>`;
  }
  async function showCollection(on){
    if(on&&data?.partial&&!await ensureComplete())return;
    if(!data){
      const url=new URL(location.href);
      if(on)url.searchParams.set('category','saved');else url.searchParams.delete('category');
      IconSite.replaceURL(url);
      IconSite.savedBar(body,'product-ui',on);
      return;
    }
    if(on===savedOnly)return;
    closeMenu();closeDialog();
    savedOnly=on;
    resetFilters();$('query').value=query='';
    if(on&&!savedIds().size){
      if(uploads.size)return showLocal(uploads.values().next().value);
      if(screens.size&&uploading()){readURL();resetFilters();$('query').value=query=''}
    }
    filterCards(true);
    window.scrollTo({top:0,behavior:'instant'});
  }
  function bookmarkButton(){return button('bookmark','收藏界面','bookmark')}
  function toggleBookmark(id,trigger){
    const ids=savedIds(),remove=ids.has(id);
    if(remove){
      ids.delete(id);
      (uploading()?selections.savedLocal:selections.savedBuiltin).delete(id);
    }else ids.add(id);
    if(!uploading()){
      try{localStorage.setItem('viaim:screen-bookmarks',JSON.stringify([...screens]))}
      catch{status('浏览器未能存储收藏，仅本次打开期间有效。',true)}
    }
    if(!savedOnly){selection();return}
    const n=rows.findIndex(item=>item.id===id);
    if(dialog.open)closeDialog();
    filterCards(true);
    const next=$('shot-grid').children[Math.min(n,$('shot-grid').childElementCount-1)];
    const target=trigger.isConnected&&trigger.getClientRects().length?trigger:
      next?.querySelector('[data-act=bookmark]')||body.querySelector('[data-leave-saved]');
    target?.focus({preventScroll:true});
  }
  function syncBookmarks(){
    IconSite.savedBar(body,'product-ui',savedOnly);
    const entry=$('saved');
    if(entry.getAttribute('aria-current')!==String(savedOnly)){
      entry.setAttribute('aria-current',savedOnly);
      entry.href=savedOnly?'product-ui.html':'product-ui.html?category=saved';
      entry.innerHTML=ui(savedOnly?'bookmark-fill':'bookmark')+'收藏';
    }
    for(const btn of all('[data-act=bookmark]')){
      const id=btn.closest('.shot-card')?.dataset.id||current,marked=savedIds().has(id);
      if(btn.dataset.for===id&&btn.getAttribute('aria-pressed')===String(marked))continue;
      btn.dataset.for=id;
      btn.setAttribute('aria-pressed',marked);
      btn.title=(marked?'取消收藏':'收藏')+'「'+find(id).name+'」'+(uploading()?'（仅本标签页）':'');
      btn.setAttribute('aria-label',btn.title);
      btn.innerHTML=ui(marked?'bookmark-fill':'bookmark');
    }
  }
  function controls(large=false){
    const prefix=large?'ui-dialog-':'ui-';
    const field=key=>`<div class="shot-field"><label for="${prefix+key}">${fields[key]}</label>
      <button class="shot-choice" id="${prefix+key}" data-field="${key}" aria-haspopup="listbox" aria-expanded="false"><span></span>${ui('chevron-down')}</button></div>`;
    return `<div class="shot-controls">
      <div class="shot-bg"><span>预览底色</span><div class="segment">${[['checker','透明'],['white','白色'],['dark','深色']].map(([id,name])=>`<button data-bg="${id}"><i data-surface="${id}"></i>${name}</button>`).join('')}</div></div>
      ${large||data.library?field('shot'):''}
      <div class="upload-result" hidden><span role="status"></span><button class="plain" data-act="match">自动匹配</button></div>
      ${field('device')}
      <div class="shot-pair">${field('view')}${field('color')}</div>
      <div class="shot-pair shot-locale">${field('locale')}${field('scale')}</div>
      ${field('export')}
      <div class="shot-meta"><span data-pixels></span><span data-kind></span></div>
      <button class="btn export-action" data-act="download">${ui('download')}下载 PNG</button>
      <button class="raised" data-act="zip"></button>
      <p class="shot-status" role="status"></p><p class="shot-source"></p>
    </div>`;
  }
  function mount(){
    root.innerHTML=`<section class="shot-library">
      <div class="shot-import">
        <input type="file" id="shot-files" accept="image/png,image/jpeg,image/webp" multiple hidden>
        <button class="shot-drop" data-act="upload">
          <span class="import-icon">${ui('upload',21)}</span>
          <span class="import-text"><strong>上传截图</strong><span data-suggest></span></span>
          <span class="import-formats">拖入或粘贴 · PNG / JPG / WebP</span>
        </button>
        <p class="import-status" role="status"></p>
        <div class="segment source-switch" hidden>
          <button data-act="builtin">产品图库</button><button data-act="local">我的截图</button>
        </div>
      </div>
      <div class="panel shot-filter">
        <div class="query-box">${ui('search',18)}<input type="text" id="query" autocomplete="off" placeholder="按页面名称、编号或模块搜索" aria-label="搜索产品界面"><kbd>/</kbd>${button('clear','清空搜索','close')}</div>
        <div class="shot-facets" role="group" aria-label="筛选截图">
          <div class="shot-heading"><h2>产品界面</h2><span class="mini">${data.sourceLabel}</span></div>
          <div class="shot-filters">
            <button id="filter-all" data-act="reset" class="plain">全部</button>
            ${Object.keys(filterNames).map(key=>`<button class="shot-choice" id="filter-${key}" data-filter="${key}" aria-haspopup="listbox" aria-expanded="false"><span></span>${ui('chevron-down',15)}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="shot-bar shot-selection"><span id="shot-count" aria-live="polite"></span>
        <div><button class="plain" id="shot-all" data-act="all"></button><button class="plain" data-act="none">清空选择</button>
        <button class="shot-choice" id="tag-language" data-tag="language" aria-haspopup="listbox" aria-expanded="false" hidden><span>批量标注语言</span>${ui('chevron-down',15)}</button>
        <button class="plain shot-jump" data-act="settings">导出设置 ${ui('arrow-up',14)}</button></div>
      </div>
      <div class="shot-library-mode"><div class="segment"><button data-act="grouped" aria-pressed="true">按页面归组</button><button data-act="ungrouped" aria-pressed="false">全部截图</button></div><button class="plain" data-act="back-groups" hidden>返回页面组</button><span id="group-context"></span></div>
      <div id="shot-grid"></div>
      <nav class="shot-pagination" aria-label="截图分页"><button class="raised" data-act="previous-page">上一页</button><span id="page-count" aria-live="polite"></span><button class="raised" data-act="next-page">下一页</button></nav>
      <button class="plain" id="shot-more" data-act="more" hidden>加载更多</button>
      <div id="shot-empty" hidden><p>没有匹配的结果</p><button class="raised" data-act="reset">查看全部</button></div>
    </section>
    <aside class="panel" id="shots-panel" aria-label="预览与下载">
      <div class="shot-bar"><h2 data-name></h2><button class="plain shot-jump" data-act="browse">浏览页面 ${ui('arrow-down',14)}</button>${bookmarkButton()}<button class="round-control" data-act="open" title="放大预览与配置" aria-label="放大预览与配置"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></button></div>
      <button id="shot-preview" data-surface="checker" data-act="open" aria-label="放大当前预览"></button>
      ${controls()}
    </aside>
    <dialog id="shot-dialog" aria-label="放大预览与配置">
      <div class="reader-body">
        <div class="shot-bar reader-head"><h2 data-name></h2><span data-suggest></span><button class="plain" data-act="upload">${ui('upload')}上传截图</button>${bookmarkButton()}${button('close','关闭预览','close')}</div>
        <div id="shot-reader" data-surface="checker"></div>
        <aside class="reader-config" aria-label="大图导出设置">${controls(true)}</aside>
      </div>
    </dialog>`;
    filterObserver?.disconnect();
    filterObserver=new ResizeObserver(([entry])=>root.style.setProperty('--filter-height',(entry.borderBoxSize?.[0]?.blockSize||entry.target.getBoundingClientRect().height)+'px'));
    filterObserver.observe(root.querySelector('.shot-filter'));
    previewObserver?.disconnect();
    previewObserver=new IntersectionObserver(entries=>{if(active&&data&&current&&entries.some(e=>e.isIntersecting))preview()});
    previewObserver.observe($('shot-preview'));
    dialog=$('shot-dialog');
    dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
    dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog()});
    $('query').oninput=async e=>{const ticket=++intent;query=e.target.value;if(!await ensureComplete()||ticket!==intent||!active)return;filterCards();syncURL()};
    $('query').onkeydown=e=>{if(e.key==='Escape')clearQuery()};
    $('shot-files').onchange=e=>{
      const files=Array.from(e.target.files);
      e.target.value='';
      importFiles(files);
    };
    more=new IntersectionObserver(entries=>{
      if(active&&entries.some(e=>e.isIntersecting)&&!$('shot-more').hidden)appendCards();
    },{rootMargin:'800px 0px'});
  }
  function cardMeta(card,item){
    const custom=local.items.has(item.id),v=engine.variant(item.variantId||variantId);
    const language=gallery.languages.find(([id])=>id===item.language)?.[1]||'未标注语言';
    const tags=[['language','语言',language],['device','机型',v.deviceLabel],['view','视角',v.viewLabel],
      ...custom?[['source','来源','我的截图'],['size','尺寸',item.width+' × '+item.height]]:
      [['region','地区',item.region||'未标注地区'],['purpose','用途',item.purpose||'界面截图']]];
    card.querySelector('.shot-tags').replaceChildren(...tags.map(([key,label,value])=>{
      const tag=document.createElement('li');tag.dataset.tag=key;tag.textContent=value;tag.setAttribute('aria-label',label+'：'+value);return tag;
    }));
    if(data.library&&!custom){card.style.setProperty('--shot-ratio',item.width+' / '+item.height);return}
    if(custom){const [w,h]=engine.dimensions(item.mode,1,item.variantId);card.style.setProperty('--shot-ratio',w+' / '+h)}
  }
  function appendCards(initial=false){
    const start=pageNumber*24;
    $('shot-grid').replaceChildren();
    const cards=[];
    const custom=uploading();
    const grid=$('shot-grid');
    for(const i of rows.slice(start,start+24)){
      const card=document.createElement('article');
      card.className='shot-card';card.dataset.id=i.id;
      card.innerHTML=`<div class="shot-bar"><code></code>
        ${custom?button('remove','移除截图','trash'):''}
        ${bookmarkButton()}<button class="shot-check" data-act="select" role="checkbox" aria-checked="false">${ui('check',15)}</button></div>
        <button class="shot-stage" data-act="open"><span></span></button>
        <div class="shot-foot"><div><h3></h3></div>
        <div>${button('open','预览','eye')}${button('download','下载截图','download')}</div></div><ul class="shot-tags" aria-label="截图标签"></ul>`;
      card.querySelector('code').textContent=custom?i.width+' × '+i.height+' px':data.library?i.sourceNode:i.id;
      card.querySelector('h3').textContent=i.name;
      card.querySelector('h3').title=i.name;
      if(i.versions?.length>1){
        const versions=document.createElement('button');versions.className='raised shot-versions';versions.dataset.act='versions';versions.innerHTML='<span>查看全部 '+i.versions.length+' 个版本</span>'+ui('chevron-right',16);card.append(versions);
      }
      for(const [action,label] of [['select','选择'],['download','下载'],['remove','移除'],['open','查看']]){
        card.querySelector('[data-act='+action+']')?.setAttribute('aria-label',label+i.name);
      }
      card.querySelector('.shot-foot [data-act=open]').setAttribute('aria-label','预览'+i.name);
      cardMeta(card,i);cards.push(card);
    }
    grid.append(...cards);
    $('shot-more').hidden=true;more.disconnect();
    const pages=Math.max(1,Math.ceil(rowCount()/24));
    $('page-count').textContent=(pageNumber+1)+' / '+pages;
    root.querySelector('[data-act=previous-page]').disabled=pageNumber===0;
    root.querySelector('[data-act=next-page]').disabled=pageNumber+1>=pages;
    if(!initial){selection();thumbs.reset(cards,true)}
  }
  function clearQuery(){
    ++intent;
    $('query').value=query='';filterCards();syncURL();$('query').focus();
  }
  function filterCards(reload=false){
    const previous=rows;
    selected=uploading()?(savedOnly?selections.savedLocal:selections.local):(savedOnly?selections.savedBuiltin:selections.builtin);
    ({rows,menus,total:totalRecords}=gallery.collect(uploading()?itemsFromUploads():null,query,filters,savedOnly?savedIds():null,{groupId,grouped:grouped&&!savedOnly,current}));
    root.querySelector('[data-act=back-groups]').hidden=!groupId;
    root.querySelector('[data-act=grouped]').setAttribute('aria-pressed',grouped);
    root.querySelector('[data-act=ungrouped]').setAttribute('aria-pressed',!grouped);
    $('group-context').textContent=groupId?(groups.get(groupId)?.[0].name||''):'';
    if(rows.length&&!rows.some(i=>i.id===current||i.versions?.some(v=>v.id===current)))activate(rows[0].id);
    const changed=previous.length!==rows.length||previous.some((i,n)=>rows[n]!==i);
    if(changed){
      pageNumber=0;more.disconnect();thumbs.stop();$('shot-grid').replaceChildren();appendCards(true);
    }
    const empty=savedOnly&&!savedIds().size;
    $('shot-empty').hidden=!!rows.length;
    $('shot-empty').querySelector('p').textContent=empty?(uploading()?'还没有收藏自己的截图':'还没有收藏产品界面'):'没有匹配的结果';
    const back=$('shot-empty').querySelector('button');
    back.textContent=empty?'浏览全部界面':'查看全部';back.dataset.act=empty?'leave-saved':'reset';
    $('shots-panel').hidden=savedOnly&&!rows.length;
    root.querySelector('[data-act=settings]').hidden=$('shots-panel').hidden;
    $('filter-all').setAttribute('aria-pressed',!isFiltered());
    for(const b of all('[data-filter]')){
      const key=b.dataset.filter,selected=filters[key];
      const label=menus[key].find(([value])=>value===selected)?.[1];
      b.dataset.active=!!selected;
      b.firstElementChild.textContent=selected?label:filterNames[key];
      b.title=selected?filterNames[key]+' · '+label:filterNames[key];
      b.setAttribute('aria-label',b.title);
    }
    root.querySelector('.query-box kbd').hidden=!!query;
    root.querySelector('.query-box button').hidden=!query;
    if(active&&(reload||changed))refresh(true);
    else selection();
    return changed;
  }
  function selection(){
    syncBookmarks();
    const count=selected.size;
    $('tag-language').hidden=!uploading()||!count;
    $('tag-language').setAttribute('aria-label','批量标注语言，已选 '+count+' 张');
    $('shot-count').textContent=rowCount()+(uploading()||!grouped||groupId||savedOnly?' 张截图':' 个页面组')+(!uploading()?' · '+(partialGroups()?data.stats.records:totalRecords).toLocaleString()+' 条来源记录':'')+(count?' · 已选 '+count:'');
    $('shot-all').textContent=visibleRows().length&&visibleRows().every(r=>selected.has(r.id))?'取消本页选择':'选择本页';
    $('shot-all').disabled=!rows.length;
    root.querySelector('[data-act=none]').hidden=!count;
    for(const el of all('.shot-card')){
      const chosen=selected.has(el.dataset.id);
      el.querySelector('.shot-check').setAttribute('aria-checked',chosen);
      el.dataset.selected=chosen;el.dataset.current=el.dataset.id===current;
    }
    for(const b of all('[data-act=download],[data-act=remove]'))b.disabled=busy;
    for(const b of all('[data-act=zip]')){
      b.disabled=!count||busy||count>24;b.textContent='打包下载 ZIP'+(count?'（'+count+' 张）':'')+(count>24?' · 每次最多 24 张':'');
    }
  }
  function syncBackground(){
    for(const el of all('#shot-preview,#shot-reader'))el.dataset.surface=background;
    for(const b of all('[data-bg]'))b.setAttribute('aria-pressed',b.dataset.bg===background);
  }
  function updateControls(){
    const v=variant(),settings=values(),custom=local.items.get(current);
    const size=[v.screen.width*scale,v.screen.height*scale].join(' × ')+' px';
    const suggestion='建议 '+size+' · 自动匹配机模';
    root.querySelector('.shot-drop [data-suggest]').textContent=suggestion;
    root.querySelector('.reader-head [data-act=upload]').title=suggestion;
    root.querySelector('.reader-head [data-suggest]').textContent='建议 '+size;
    root.dataset.local=!!custom;
    root.querySelector('.source-switch').hidden=!local.items.size;
    root.querySelector('[data-act=local]').textContent='我的截图 '+(savedOnly?uploads.size:local.items.size);
    root.querySelector('[data-act=builtin]').textContent='产品图库'+(savedOnly?' '+screens.size:'');
    root.querySelector('[data-act=local]').setAttribute('aria-pressed',!!custom);
    root.querySelector('[data-act=builtin]').setAttribute('aria-pressed',!custom);
    root.querySelector('.shot-heading').hidden=!!custom;
    $('query').placeholder=custom?'按文件名搜索':'按页面名称、编号或模块搜索';
    $('query').setAttribute('aria-label',$('query').placeholder);
    $('share').hidden=!!custom;
    for(const el of all('.upload-result')){
      el.hidden=!custom;
      if(!custom)continue;
      el.firstElementChild.textContent=custom.width+' × '+custom.height+' px · '+local.describe(custom,v);
      el.lastElementChild.hidden=custom.best.variantId===variantId;
    }
    fields.locale=custom?'语言标注':'截图语言';
    for(const b of all('[data-field=locale]'))b.previousElementSibling.textContent=fields.locale;
    if(custom)for(const card of all('.shot-card'))cardMeta(card,find(card.dataset.id));
    for(const b of all('[data-field]')){
      const key=b.dataset.field,opts=key==='shot'?null:options(key);
      const label=opts?opts.find(o=>o[0]===settings[key])?.[1]||settings[key]:data.library&&!custom?versionName(find(current)):find(current).name;
      b.firstElementChild.textContent=label;
      b.disabled=(opts?opts.length:options('shot').length)<=1;
      b.setAttribute('aria-label',fields[key]+'，'+label);
      b.title=label;
    }
    const dimensions=engine.dimensions(mode,scale,variantId,current);
    root.style.setProperty('--shot-ratio',dimensions.join(' / '));
    $('shot-grid').dataset.wide=dimensions[0]>dimensions[1];
    for(const el of all('[data-name]'))el.title=el.textContent=find(current).name;
    for(const el of all('[data-pixels]'))el.textContent=dimensions.join(' × ')+' px';
    for(const el of all('[data-kind]'))el.textContent=custom?'我的截图':'V7 原始截图';
    for(const el of all('.shot-source'))el.textContent=(custom?'当前屏幕建议 '+size+'。图片仅在本页处理，刷新后清除。':'缩略预览，放大读取原图。选择「原始截图 · 无机模」和 @'+find(current).nativeScale+'x 可下载原始文件。机型与方向跟随原始截图固定。')+
      (v.shadow?'':'当前视角无独立阴影。')+'底色仅用于预览。';
    syncBackground();selection();
  }

  // Mount outside the scrolling panels, inside the active modal when applicable.
  function closeMenu(restore=false){
    if(!menu)return;
    const {trigger,popover}=menu;menu=null;
    trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-controls');
    popover.remove();if(restore)trigger.focus({preventScroll:true});
  }
  function placeMenu(){
    if(!menu)return;
    const {trigger,list}=menu,r=trigger.getBoundingClientRect();
    const panel=trigger.closest('aside')?.getBoundingClientRect()||{top:0,bottom:innerHeight};
    if(r.top>Math.min(innerHeight,panel.bottom)||r.bottom<Math.max(0,panel.top)){closeMenu();return}
    const width=Math.max(r.width,trigger.dataset.filter==='view'?350:trigger.dataset.filter?260:205);
    IconSite.placePopover(trigger,list,width,'left');
  }
  async function openMenu(trigger){
    const ticket=++intent;
    if(trigger.dataset.filter&&data.partial){if(!await ensureComplete()||ticket!==intent||!active)return;filterCards()}
    if(!trigger.isConnected)return;
    if(menu?.trigger===trigger){closeMenu(true);return}
    closeMenu();
    const {field:key,filter,tag}=trigger.dataset;
    const opts=filter?menus[filter]:tag?gallery.languages:options(key);
    const valueNow=filter?filters[filter]:tag?null:values()[key];
    const name=filter?filterNames[filter]:tag?'批量标注语言':fields[key];
    const list=document.createElement('div');
    list.id=trigger.id+'-list';list.className='shot-menu';
    list.setAttribute('role','listbox');list.setAttribute('aria-label',name);
    for(const [value,label,disabled,count] of opts){
      const opt=document.createElement('button');
      opt.setAttribute('role','option');opt.tabIndex=-1;
      opt.setAttribute('aria-selected',value===valueNow);opt.dataset.value=value;
      if(disabled){opt.disabled=true;opt.setAttribute('aria-disabled','true')}
      opt.innerHTML='<span></span>'+ui('check',15);
      opt.firstElementChild.textContent=label;
      if(count!==undefined){
        const total=document.createElement('small');
        total.textContent=count;total.setAttribute('aria-hidden','true');
        opt.setAttribute('aria-description',count+(uploading()?' 张截图':' 个页面'));
        opt.lastElementChild.before(total);
      }
      list.append(opt);
    }
    trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',list.id);
    const popover=IconSite.wrapPopover(list);
    (dialog.open?dialog:root).append(popover);menu={trigger,list,popover};placeMenu();
    list.onclick=e=>{
      const opt=e.target.closest('[role=option]');
      if(!opt||opt.disabled)return;
      closeMenu(true);
      const value=opt.dataset.value;
      if(valueNow===value)return;
      if(filter)setFilter(filter,value);
      else if(tag)tagSelection(value);
      else setSetting(key,value);
    };
    list.onkeydown=e=>{
      const opts=[...list.querySelectorAll('button:enabled')],n=opts.length,i=opts.indexOf(document.activeElement);
      if(e.key==='Tab'){closeMenu(true);return}
      const index={Home:0,End:n-1,ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n}[e.key];
      if(index!==undefined){e.preventDefault();opts[index].focus({preventScroll:true});opts[index].scrollIntoView({block:'nearest'})}
    };
    const chosen=list.querySelector('[aria-selected=true]:enabled')||list.querySelector('button:enabled');
    chosen.focus({preventScroll:true});chosen.scrollIntoView({block:'nearest'});
  }
  body.addEventListener('pointerdown',e=>{
    if(menu&&!menu.trigger.contains(e.target)&&!menu.list.contains(e.target))closeMenu();
  },true);
  body.addEventListener('keydown',e=>{
    if(e.key==='Escape')++intent;
    if(menu&&e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenu(true);return}
    const field=e.target.closest('.shot-choice');
    if(field&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openMenu(field);return}
    if(dialog?.open){viewer?.shortcut(e);return}
    if(e.key==='Escape')++openIntent;
    if(data&&e.key==='/'&&!e.metaKey&&!e.ctrlKey&&e.target!==$('query')){
      e.preventDefault();closeMenu();$('query').focus();$('query').select();
    }
  });
  window.addEventListener('resize',placeMenu);
  window.addEventListener('scroll',e=>{if(menu&&e.target!==menu.list)placeMenu()},{capture:true,passive:true});
  function release(){
    ++previewToken;++openIntent;previewController?.abort();readyKey=previewTask=null;
    if(previewURL)URL.revokeObjectURL(previewURL);
    previewURL=null;
    thumbs?.stop();more?.disconnect();
  }
  function libraryThumbnail(id){
    const thumbnail=records.get(id).thumbnail;
    return [...new Set([thumbnail.previewSrc,thumbnail.src].filter(Boolean).map(src=>engine.resolve(src)))];
  }
  function thumbnailSource(id){
    if(data.library&&!local.items.has(id))return libraryThumbnail(id);
    const settings={...config(id),scale:1};
    if(settings.mode==='raw'&&!local.items.has(id))return engine.resolve(engine.screenshot(id,settings.locale,settings.variantId).src);
    return engine.render(id,settings);
  }
  function thumbnails(){
    thumbs.reset(all('.shot-card'),true);
    // Cards are replaced on each page; the DOM stays bounded.
  }
  function showReader(){
    const el=$('shot-reader');
    viewer?.destroy();viewer=null;el.replaceChildren();
    el.setAttribute('aria-busy',!!previewTask);
    if(!readyKey){
      if(previewTask)el.textContent='正在生成预览…';
      else el.innerHTML='<button class="raised" data-act="retry">预览加载失败，点击重试</button>';
      return;
    }
    const view=viewer=IconSite.productViewer(el,{onBackdrop:closeDialog});
    const img=new Image();img.alt=find(current).name;img.draggable=false;
    img.onload=()=>{if(viewer===view)view.setContent(img,img.naturalWidth,img.naturalHeight)};
    img.onerror=()=>{if(viewer===view)view.status.innerHTML='<button class="raised" data-act="retry">加载失败，重试</button>'};
    img.src=previewURL;
  }
  function preview(force=false){
    const box=$('shot-preview').getBoundingClientRect();
    if(!force&&!dialog.open&&(box.bottom<=0||box.top>=innerHeight))return Promise.resolve(false);
    const key=[current,variantId,locale,mode,scale,dialog?.open].join('|');
    if(key===readyKey)return Promise.resolve(true);
    previewController?.abort();
    const controller=previewController=new AbortController();
    const panel=$('shot-preview'),token=++previewToken;
    const id=current,settings=config();
    readyKey=null;panel.replaceChildren();panel.setAttribute('aria-busy','true');
    if(previewURL)URL.revokeObjectURL(previewURL);
    previewURL=null;
    previewTask=(async()=>{
      let url;
      try{
        if(data.library&&!uploading()&&mode==='raw'&&!dialog.open)url=libraryThumbnail(id);
        else {const blob=await engine.render(id,{...settings,preview:!dialog.open,signal:controller.signal});
        if(!active||token!==previewToken)return false;
        url=URL.createObjectURL(blob);}
        const img=await IconSite.productImage(url,{signal:controller.signal,alt:find(id).name});
        url=img.src;
        if(!active||token!==previewToken){URL.revokeObjectURL(url);return false}
        readyKey=key;previewURL=url;
        panel.replaceChildren(img);
        return true;
      }catch{
        if(url)URL.revokeObjectURL(url);
        if(token===previewToken&&active)panel.textContent='预览加载失败，点击重试';
        return false;
      }finally{
        if(active&&token===previewToken){
          previewTask=null;panel.setAttribute('aria-busy','false');
          if(dialog.open)showReader();
        }
      }
    })();
    if(dialog.open)showReader();
    return previewTask;
  }
  function refresh(cards=true){
    ++openIntent;updateControls();syncURL();
    if(!busy)status('');
    if(cards)thumbnails();
    if($('shots-panel').hidden)return;
    return preview();
  }
  async function openDialog(trigger,id){
    const ticket=++openIntent;
    if(id&&current!==id){activate(id);updateControls();syncURL()}
    if(trigger.closest('.shot-card')?.querySelector('.shot-stage[aria-busy=false]:not(:has(img))'))thumbnails();
    const [ok]=await Promise.all([preview(true),IconSite.loadScript('src/product-viewer.js')]).catch(()=>[false]);
    if(!active||ticket!==openIntent||dialog.open)return;
    if(!ok){status('图片加载失败，请重试。',true);return}
    opener=trigger;closeMenu();
    dialog.showModal();readyKey=null;preview();showReader();
    dialog.querySelector('[data-act=close]').focus({preventScroll:true});
  }
  function closeDialog(){
    closeMenu();viewer?.destroy();viewer=null;
    if(!dialog?.open)return;
    dialog.close();$('shot-reader').replaceChildren();
    const target=opener?.getClientRects().length?opener:root.querySelector('#shots-panel [data-act=open]');
    target.focus({preventScroll:true});opener=null;
  }
  function status(message,error=false){
    for(const el of all('.shot-status')){el.textContent=message;el.setAttribute('role',error?'alert':'status')}
    if(error&&active&&!dialog.open){
      const toast=$('toast');toast.textContent=message;toast.classList.add('visible');
      setTimeout(()=>toast.classList.remove('visible'),3000);
    }
  }
  async function download(ids,zipped){
    if(busy||!ids.length)return;
    const settings=config(ids[0]);busy=true;selection();status('正在生成…');
    try{
      const {blob,name}=zipped?
        await engine.archive(ids,settings,(i,n)=>status('正在打包 '+i+' / '+n)):
        {blob:await engine.render(ids[0],settings),name:engine.filename(ids[0],settings)};
      const link=document.createElement('a'),url=URL.createObjectURL(blob);
      link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      status('已生成文件并发起下载。');
    }catch(e){status(e.message||'下载失败，请重试。',true)}
    finally{busy=false;selection()}
  }
  root.addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.classList.contains('shot-choice')){openMenu(b);return}
    if(b.dataset.bg){background=b.dataset.bg;syncBackground();return}
    if(['next-page','ungrouped'].includes(b.dataset.act)&&data.partial){const ticket=++intent;if(!await ensureComplete()||ticket!==intent||!active)return;filterCards()}
    const id=b.closest('[data-id]')?.dataset.id;
    switch(b.dataset.act){
      case 'upload':$('shot-files').click();break;
      case 'bookmark':toggleBookmark(id||current,b);break;
      case 'leave-saved':showCollection(false);break;
      case 'remove':removeFile(id);break;
      case 'local':if(!uploading())showLocal(lastUpload);break;
      case 'builtin':if(uploading())showBuiltin();break;
      case 'match':{
        const item=find(current);
        item.variantId=item.best.variantId;item.mode=defaultMode;
        activate(current);syncFilters();filterCards(true);break;
      }
      case 'all':{
        const action=visibleRows().every(r=>selected.has(r.id))?'delete':'add';
        if(action==='add'&&new Set([...selected,...visibleRows().map(i=>i.id)]).size>24){status('每次最多选择 24 张，请先清空选择或分批下载。',true);break}
        visibleRows().forEach(i=>selected[action](i.id));selection();break;
      }
      case 'none':selected.clear();selection();break;
      case 'select':if(!selected.has(id)&&selected.size>=24){status('每次最多选择 24 张，请分批下载。',true);break}selected.has(id)?selected.delete(id):selected.add(id);selection();break;
      case 'clear':clearQuery();break;
      case 'reset':resetFilters();$('query').value=query='';filterCards(true);$('filter-all').focus({preventScroll:true});break;
      case 'previous-page':case 'next-page':
        pageNumber+=b.dataset.act==='next-page'?1:-1;appendCards();root.querySelector('.shot-library-mode').scrollIntoView({block:'start'});$('shot-grid').querySelector('[data-act=open]')?.focus({preventScroll:true});break;
      case 'grouped':case 'ungrouped':grouped=b.dataset.act==='grouped';groupId='';filterCards(true);break;
      case 'back-groups':groupId='';filterCards(true);break;
      case 'versions':groupId=find(id).groupId;filterCards(true);root.querySelector('[data-act=back-groups]').focus();break;
      case 'more':break;
      case 'browse':$('query').focus({preventScroll:true});root.querySelector('.shot-filter').scrollIntoView({block:'start'});break;
      case 'settings':$('ui-export').focus({preventScroll:true});root.querySelector('.shot-controls').scrollIntoView({block:'center'});break;
      case 'open':if(b.dataset.loadError){thumbs.retry(b.closest('.shot-card'));break}openDialog(b,id);break;
      case 'close':closeDialog();break;
      case 'download':download([id||current],false);break;
      case 'zip':download([...selected],true);break;
      case 'retry':readyKey=null;refresh();break;
      case 'reload':load();break;
    }
  });
  async function restore(){
    if(data.partial&&broadURL()&&!await ensureComplete())return;
    closeDialog();
    savedOnly=new URLSearchParams(location.search).get('category')==='saved';
    if(!uploading())readURL();
    $('query').value=query;filterCards(true);
  }
  function installCatalog(next){
    data=IconSite.expandProductCatalog(next);records=new Map(data.items.map(i=>[i.id,i]));groups=new Map();
    root.dataset.partial=!!data.partial;
    for(const item of data.items){if(!groups.has(item.groupId))groups.set(item.groupId,[]);groups.get(item.groupId).push(item)}
    local ||= IconSite.productUploads(data);
    engine=IconSite.productExporter(data,catalogURL,local.items);
    gallery=IconSite.productGallery(data,engine);thumbs ||= IconSite.productThumbnails(thumbnailSource);
    if(!data.partial){
      for(const id of [...screens])if(!records.has(id)){
        const matches=data.items.filter(i=>i.name===id);
        const replacement=matches.find(i=>i.language==='zh-Hans'&&i.deviceId==='iphone-air')||matches[0];
        screens.delete(id);if(replacement)screens.add(replacement.id);
      }
      try{localStorage.setItem('viaim:screen-bookmarks',JSON.stringify([...screens]))}catch{}
    }
  }
  function ensureComplete(){
    if(!data.partial||uploading())return Promise.resolve(true);
    if(completeTask)return completeTask;
    const bar=$('shot-count');
    bar.textContent='正在加载完整图库…';bar.setAttribute('aria-busy','true');
    completeTask=(async()=>{
      try{
        installCatalog(await IconSite.productCatalog(new URL('catalog-index.json',catalogURL)));
        if(active&&$('shot-grid'))filterCards();
        return true;
      }
      catch{bar.textContent='完整图库加载失败，请重试搜索、筛选或翻页。';return false}
      finally{completeTask=null;bar.setAttribute('aria-busy','false')}
    })();return completeTask;
  }
  async function load(){
    if(loading)return;
    loading=true;
    try{
      if(location.protocol==='file:')throw new Error();
      let next;
      if(embedded){
        next=IconSite.expandProductCatalog(JSON.parse(embedded));
        if(broadURL())next=await IconSite.productCatalog(new URL('catalog-index.json',catalogURL));
        else {
          const shot=new URLSearchParams(location.search).get('shot');
          if(shot&&!next.items.some(i=>i.id===shot||i.name===shot)){
            const index=await IconSite.productCatalog(new URL('entry-index.json',catalogURL),undefined,d=>d.ids&&d.names);
            const pages=Object.hasOwn(index.ids,shot)?[index.ids[shot]]:Array.isArray(index.names[shot])?index.names[shot]:[];
            for(const page of pages){
              if(!Number.isInteger(page)||page<0||page>=Math.ceil(next.stats.groups/24))continue;
              const part=IconSite.expandProductCatalog(await IconSite.productCatalog(new URL('catalog-pages/'+page+'.json',catalogURL),undefined,d=>d.items?.length&&d.compactAssets));
              next.items=[...new Map([...next.items,...part.items].map(i=>[i.id,i])).values()];
            }
          }
        }
      }else next=await IconSite.productCatalog(catalogURL);
      installCatalog(next);
      mount();if(active)restore();
    }catch{
      data=null;
      const msg=location.protocol==='file:'?'产品界面需要通过本地预览服务打开。':'界面素材清单加载失败';
      const retry=location.protocol==='file:'?'<a href="http://127.0.0.1:43127/product-ui.html" class="raised">打开本地预览</a>':'<button class="raised" data-act="reload">重新加载</button>';
      root.innerHTML=`<div class="shot-wait" role="alert"><p>${msg}</p>${retry}</div>`;
    }finally{loading=false}
  }
  window.addEventListener('bookmarks-changed',event=>{
    if(!data)return;
    if(event.detail==='screens'){
      for(const id of selections.savedBuiltin)if(!screens.has(id))selections.savedBuiltin.delete(id);
      if(active&&savedOnly){
        if(!uploading()&&dialog.open&&!screens.has(current))closeDialog();
        closeMenu();filterCards(true);return;
      }
    }
    if(active)syncBookmarks();
  });
  IconSite.savedBar(body,'product-ui',new URLSearchParams(location.search).get('category')==='saved');
  load();
  return {
    saved:showCollection,
    leave(){active=false;closeDialog();release()},
    resume(){active=true;if(data)restore();else load()},
    history(){if(data)restore()}
  };
};
