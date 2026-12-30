// A single document owns the local tabs. Load each classic script once,
// in dependency order, but let the browser download them in parallel.
(() => {
  'use strict';
  const root=document.documentElement;
  const initial=document.body.dataset.page || 'icons';
  if(initial==='icons' && useStudio)return;
  const revision=new URL(document.currentScript.src).search;
  const urls={icons:'index.html',docs:'docs.html',studio:'studio.html','corner-lab':'corner-lab.html','product-ui':'product-ui.html'};
  const shared=['vendor/kubai/ui.js','src/site.js'];
  const artwork='src/catalogue.bundle.js';
  const files={
    icons:[artwork,'vendor/fflate/index.js','src/icon-detail.js','src/browser.js'],
    docs:[artwork,'src/docs.js'],
    studio:[artwork,'src/studio.js'],
    'corner-lab':['src/corner-lab.js'],
    'product-ui':['vendor/fflate/index.js','src/product-export.js','src/product-uploads.js','src/product-gallery.js','src/product-viewer.js','src/product-ui.js']
  };
  const scripts=new Map(),views=new Map(),pending=new Map();
  let current,serial=0;
  function load(file){
    if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.async=false;
      tag.src=file+revision;
      tag.onload=resolve;
      tag.onerror=()=>reject(new Error(file));
      document.head.append(tag);
    }));
    return scripts.get(file);
  }
  function makeView(name,doc){
    return {name,body:doc.body,title:doc.title,lang:doc.documentElement.lang,
      styles:[...doc.querySelectorAll('link[data-view-style]')],url:doc===document?location.href:new URL(urls[name],location.href).href,
      scroll:0};
  }
  async function fetchView(name){
    const response=await fetch(urls[name]);
    if(!response.ok)throw new Error(response.statusText);
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    if((doc.body.dataset.page||'icons')!==name||!doc.querySelector('main'))throw new Error('Invalid view');
    const entry=doc.querySelector('script[src^="src/load-studio.js"]');
    if(!entry||new URL(entry.getAttribute('src'),location.href).search!==revision)throw new Error('Version changed');
    doc.querySelectorAll('script').forEach(tag=>tag.remove());
    const view=makeView(name,doc);
    await Promise.all(view.styles.map(link=>new Promise((resolve,reject)=>{
      link.media='not all';
      link.onload=resolve;
      link.onerror=()=>reject(new Error(link.href));
      document.head.append(link);
    })));
    return view;
  }
  function prepare(name){
    if(views.has(name))return Promise.resolve(views.get(name));
    if(!pending.has(name)){
      const task=Promise.all([fetchView(name),...files[name].map(load)]).then(([view])=>{
        views.set(name,view);return view;
      });
      pending.set(name,task);
    }
    return pending.get(name);
  }
  function start(view){
    if(view.name==='icons'||view.name==='studio')IconSite.mountIconBar();
    if(view.name!=='icons')view.header=IconSite.mount(view.name);
    view.controller=IconSite.pages[view.name]()||{};
    view.url=location.href;
  }
  function target(url){
    if(url.origin!==location.origin)return;
    if(url.pathname===new URL('.',location.href).pathname)return 'icons';
    return Object.keys(urls).find(name=>new URL(urls[name],location.href).pathname===url.pathname);
  }
  function moveSelection(previous){
    const active=document.querySelector('.links [aria-current=true]');
    if(!active||!previous?.width||!active.offsetWidth)return;
    const box=active.getBoundingClientRect();
    const pill=document.createElement('span');
    pill.ariaHidden='true';
    pill.className='tab-motion';
    // The highlight travels under every label, never inside the new tab's stacking context.
    Object.assign(pill.style,{left:active.offsetLeft+'px',top:active.offsetTop+'px',
      width:box.width+'px',height:box.height+'px'});
    active.parentElement.append(pill);
    active.classList.add('moving');
    const motion=pill.animate([
      {transform:'translateX('+(previous.x-box.x)+'px) scaleX('+(previous.width/box.width)+')'},
      {transform:'none'}
    ],{duration:165,easing:'cubic-bezier(.2,.75,.35,1)'});
    motion.onfinish=motion.oncancel=()=>{active.classList.remove('moving');pill.remove()};
  }
  function show(view,back,modeQuery){
    const old=current;
    const focused=old.body.querySelector('#top :focus-visible');
    const modeFocused=old.body.querySelector('#icon-modes :focus-visible');
    const previous=old.body.querySelector('.links [aria-current=true]')?.getBoundingClientRect();
    old.scrollContainer=old.body.querySelector('#sidebar,#inspector,.lab aside,#shots-panel');
    old.railOffset=old.scrollContainer?.scrollTop;
    old.controller.leave?.();old.header?.close();
    if(!back)old.url=location.href;
    old.scroll=scrollY;old.title=document.title;old.lang=root.lang;
    old.dark=root.classList.contains('dark');old.width=innerWidth;
    if(!back)history.pushState(null,'',view.url);
    const changedURL=location.href!==view.url;
    current=view;
    old.styles.forEach(link=>link.media='not all');
    view.styles.forEach(link=>link.media='all');
    old.body.replaceWith(view.body);
    document.title=view.title;root.lang=view.lang;
    if(!view.controller)start(view);
    else {
      view.header?.theme();
      view.controller.resume?.({themeChanged:view.dark!==root.classList.contains('dark'),resized:view.width!==innerWidth});
      if(changedURL)view.controller.history?.();
    }
    // Mode changes share a search. Other navigation restores the saved view.
    if(modeQuery!==undefined){
      const input=view.body.querySelector('#query');
      if(input.value!==modeQuery){
        input.value=modeQuery;
        input.dispatchEvent(new Event('input'));
        view.scroll=0;
      }
    }
    view.url=location.href;
    if(view.scrollContainer)view.scrollContainer.scrollTop=view.railOffset;
    window.scrollTo({top:view.scroll,behavior:'instant'});
    if(modeFocused)view.body.querySelector('#icon-modes [aria-current]')?.focus({preventScroll:true});
    if(focused)document.querySelector('#top .links [aria-current=true]')?.focus({preventScroll:true});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(modeQuery===undefined)moveSelection(previous);
      view.body.querySelector('main').animate([{opacity:.87},{opacity:1}],{duration:120,easing:'ease-out'});
    }
  }
  async function visit(name,back=false,modeQuery,saved){
    const ticket=++serial;
    function selectCollection(){
      if(saved===undefined)return;
      current.header?.close();
      current.controller.saved?.(saved);
      if(saved){
        window.scrollTo({top:0,behavior:'instant'});
        current.body.querySelector('.saved-bar [aria-current]')?.focus({preventScroll:true});
      }
    }
    if(current.name===name){
      selectCollection();
      if(back){current.controller.history?.();current.url=location.href}
      return;
    }
    try{
      const view=await prepare(name);
      if(ticket!==serial)return;
      show(view,back,modeQuery);
      selectCollection();
    }catch(error){
      if(ticket!==serial)return;
      console.warn('正在重新打开页面',error);
      if(back||current.name===name)location.reload();
      else location.assign(urls[name]);
    }
  }
  function navigate(event){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href]');
    if(!link||link.hasAttribute('download')||link.target)return;
    const url=new URL(link.href);
    if(url.hash)return;
    const name=target(url);
    if(!name)return;
    const collection=name==='icons'||name==='product-ui';
    const saved=collection&&url.search==='?category=saved';
    if(url.search&&!saved)return;
    event.preventDefault();
    if(saved||collection&&link.matches('#saved,[data-leave-saved],#top .links a,#bubble .pop-row')){
      visit(name,false,undefined,saved);return;
    }
    visit(name,false,link.closest('#icon-modes')?current.body.querySelector('#query').value:undefined);
  }
  function fail(error){
    console.error('图标资源加载失败',error);
    root.removeAttribute('data-starting');
    const retry=document.createElement('button');
    retry.className='raised';retry.textContent='加载失败，点击重试';
    retry.onclick=()=>location.reload();
    document.querySelector('main').replaceChildren(retry);
  }
  const first=makeView(initial,document);
  document.currentScript.remove();
  const header=Promise.all(shared.map(load)).then(()=>{
    document.getElementById('top').innerHTML=IconSite.navigation(initial);
  });
  Promise.all([header,...files[initial].map(load)]).then(()=>{
    current=first;views.set(initial,first);
    root.removeAttribute('data-starting');
    IconSite.replaceURL=url=>{history.replaceState(history.state,'',url);current.url=location.href};
    start(first);
    window.addEventListener('popstate',()=>{
      const name=target(new URL(location.href));
      if(name)visit(name,true);
    });
    // File previews cannot fetch neighbouring HTML files. Keep their regular links.
    if(!/^https?:$/.test(location.protocol))return;
    history.scrollRestoration='manual';
    document.addEventListener('click',event=>{
      if(event.target.closest('#top .links [aria-current=true]'))serial++;
    },true);
    document.addEventListener('click',navigate);
    const warm=()=>Object.keys(urls).forEach(name=>{if(!views.has(name))prepare(name).catch(()=>{})});
    if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:500});
    else setTimeout(warm,60);
  }).catch(fail);
})();
