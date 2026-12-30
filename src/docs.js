IconSite.pages.docs=function initDocs(){
  'use strict';
  const body=document.body, $=id=>body.querySelector('#'+id);
  const {ui}=IconSite,guide=$('guide'),index=$('chapters'),outline=$('outline'),search=$('guide-search');
  const chapters=[...guide.querySelectorAll('section')],title=s=>s.querySelector('h1').textContent;
  const icons=['rocket','search','sliders','download','layout-grid','corner-radius','monitor-smartphone','heart'];
  let current,frame;
  const toggle=$('guide-toggle');
  function expand(open){
    toggle.setAttribute('aria-expanded',open);
    guide.dataset.expanded=open;
  }
  toggle.insertAdjacentHTML('beforeend',ui('chevron-down'));
  toggle.onclick=()=>expand(guide.dataset.expanded!=='true');
  search.insertAdjacentHTML('beforebegin',ui('search',17));
  $('guide-reset').innerHTML=ui('close');
  $('guide-group').insertAdjacentHTML('beforebegin',ui('chevron-right',14));
  $('copy-page').insertAdjacentHTML('afterbegin',ui('link'));
  $('copy-sample').insertAdjacentHTML('afterbegin',ui('copy'));
  for(const code of guide.querySelectorAll('.guide-code')){
    code.insertAdjacentHTML('afterbegin','<div><span>'+(code.textContent.includes('import')?'JSX':'HTML')+'</span><button class="plain">'+ui('copy',15)+'复制代码</button></div>');
    code.querySelector('button').onclick=()=>copy(code.querySelector('code').textContent);
  }
  for(const link of guide.querySelectorAll('.guide-action'))link.insertAdjacentHTML('afterbegin',ui('download'));
  let group;
  const links=chapters.map((section,i)=>{
    if(group!==section.dataset.group){
      group=section.dataset.group;
      index.insertAdjacentHTML('beforeend','<h2>'+group+'</h2>');
    }
    const link=document.createElement('a');
    link.className='plain';link.href='#'+section.id;
    link.innerHTML=ui(icons[i],17)+title(section);
    index.append(link);
    return link;
  });
  const text=chapters.map(s=>s.textContent.toLowerCase());
  function filter(){
    const q=search.value.toLowerCase().trim();
    search.nextElementSibling.hidden=!!q;$('guide-reset').hidden=!q;
    links.forEach((a,i)=>a.hidden=!text[i].includes(q));
    for(const heading of index.querySelectorAll('h2')){
      heading.hidden=!links.some((a,i)=>!a.hidden&&chapters[i].dataset.group===heading.textContent);
    }
    $('guide-empty').hidden=links.some(a=>!a.hidden);
  }
  function clear(){search.value='';filter()}
  search.oninput=()=>{expand(true);filter()};
  search.onfocus=()=>expand(true);
  $('guide-reset').onclick=()=>{clear();search.focus()};
  body.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='/'&&e.target!==search){e.preventDefault();search.focus();search.select()}
    if(e.key==='Escape'&&guide.contains(e.target)){
      clear();expand(false);
      if(toggle.offsetWidth)toggle.focus();else search.blur();
    }
    if(e.target===search&&(e.key==='Enter'||e.key==='ArrowDown')){
      e.preventDefault();
      const first=links.find(l=>!l.hidden);
      if(e.key==='Enter')first?.click();else first?.focus();
    }
  });
  function syncOutline(){
    if(!body.isConnected||!current)return;
    const headings=[...current.querySelectorAll('h2')];
    const found=headings.filter(h=>h.getBoundingClientRect().top<=125).pop()||headings[0];
    for(const link of outline.children)link.setAttribute('aria-current',link.hash==='#'+found.id?'location':'false');
  }
  function navigate(focus=false){
    const anchor=location.hash.slice(1);
    const block=chapters.find(s=>s.id===anchor||[...s.querySelectorAll('h2')].some(h=>h.id===anchor))||chapters[0];
    const pos=chapters.indexOf(block);
    current=block;clear();expand(false);
    chapters.forEach((s,i)=>{
      s.hidden=s!==block;links[i].setAttribute('aria-current',s===block?'page':'false');
    });
    document.title=title(block)+' · 文档 · '+IconSite.siteName;
    $('guide-group').textContent=block.dataset.group;
    outline.innerHTML=[...block.querySelectorAll('h2')].map(h=>'<a href="#'+h.id+'">'+h.textContent+'</a>').join('');
    $('guide-pages').innerHTML=[-1,1].map(dir=>{
      const next=chapters[pos+dir];
      if(!next)return '';
      return '<a class="'+(dir>0?'next':'previous')+'" href="#'+next.id+'"><small>'+(dir<0?'上一篇':'下一篇')+'</small><span>'+(dir<0?ui('arrow-left'):'')+title(next)+(dir>0?ui('arrow-right'):'')+'</span></a>';
    }).join('');
    const target=[...block.querySelectorAll('h2')].find(h=>h.id===anchor)||block.querySelector('h1');
    if(focus){target.tabIndex=-1;target.focus({preventScroll:true})}
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if(!body.isConnected)return;
      if(target.tagName==='H1')window.scrollTo(0,0);
      else target.scrollIntoView({block:'start'});
      syncOutline();
    });
  }
  guide.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(!link||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    if(location.hash!==link.hash){
      history.pushState(null,'',link.hash);
      IconSite.replaceURL(new URL(location.href));
    }
    navigate(true);
  });
  window.addEventListener('scroll',syncOutline,{passive:true});
  let toastTimer;
  async function copy(value){
    const t=$('toast');
    try{await navigator.clipboard.writeText(value);t.textContent='已复制到剪贴板'}
    catch{t.textContent='复制失败，请允许浏览器访问剪贴板'}
    t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2000);
  }
  $('copy-page').onclick=()=>copy(location.href);
  const example=allIcons.find(i=>i.id==='flash-record');
  const options=(size,color)=>({size,color,stroke:2,duration:900});
  let look='line';
  const looks=[...guide.querySelectorAll('[data-look]')];
  function render(){
    const dark=document.documentElement.classList.contains('dark');
    const color=dark?'#99BCFF':'#3064C9';
    const sample=$('sample-icons');
    sample.replaceChildren();
    function figure(container,icon,type,size,label){
      const figure=document.createElement('figure');
      figure.innerHTML='<span></span><figcaption>'+label+'</figcaption>';
      const drawing=drawOnce(figure.firstChild,icon,type,options(size,color));
      drawing.svg.setAttribute('width',size);drawing.svg.setAttribute('height',size);
      container.append(figure);
    }
    for(const n of [16,24,32,48,64])figure(sample,example,look,n,n+' px');
    const box=guide.querySelector('.guide-examples');
    box.replaceChildren();
    for(const b of looks){
      b.setAttribute('aria-pressed',look===b.dataset.look);
      figure(box,allIcons.find(i=>i.id==='meeting-summary'),b.dataset.look,44,b.textContent);
    }
    $('copy-sample').onclick=()=>copy(assetSvg(example,look,options(24,color)));
  }
  for(const b of looks)b.onclick=()=>{look=b.dataset.look;render()};
  body.addEventListener('icon-theme',render);
  render();navigate();
  return {history:()=>navigate(),resume({themeChanged}){if(themeChanged)render();syncOutline()},leave(){cancelAnimationFrame(frame)}};
};
