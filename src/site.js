// Shared catalogue identity, navigation and controls.
const IconSite=(()=>{
let unique=0;
const navPaths={
  eye:'M2.5 12Q2.5 11.3 3.2 10.35C5.5 7.2 8.5 5.5 12 5.5S18.5 7.2 20.8 10.35Q22.2 12 20.8 13.65C18.5 16.8 15.5 18.5 12 18.5S5.5 16.8 3.2 13.65Q2.5 12.7 2.5 12Z M9.25 12A2.75 2.75 0 1 0 14.75 12A2.75 2.75 0 1 0 9.25 12Z',
  'corner-radius':'M3 4H9C16 4 20 8 20 15V21 M3 9V10 M3 14V15 M3 19V20H4 M8 20H9 M13 20H14',
  'monitor-smartphone':'M9.5 16H6Q2.5 16 2.5 12.5V6.5Q2.5 3 6 3H14.5Q18 3 18 5.5 M8 16V20M5 20H10 M13.5 11.25Q13.5 9 15.75 9H19.25Q21.5 9 21.5 11.25V18.75Q21.5 21 19.25 21H15.75Q13.5 21 13.5 18.75Z'
};
function ui(name,size=16){
  const view=name.startsWith('chevron')?'-4 -4 32 32':'0 0 24 24';
  const art=controlArt[name]||`<path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${navPaths[name]||'M4 10a8 8 0 1 1 1 7M4 4v6h6'}"/>`;
  return `<svg${name==='bookmark-fill'?' class="saved-mark"':''} width="${size}" height="${size}" viewBox="${view}" fill="none" aria-hidden="true">${art.replaceAll('__K__','viaimUI'+(++unique))}</svg>`;
}
const siteName='viaim 设计工具';
const brandMark='<img src="svg/viaim-symbol.svg" width="24" height="24" alt="">';
const zh=text=>text;
function navigation(page,tr=zh){
  const current=id=>(page==='studio'?'icons':page)===id?' aria-current="true"':'';
  return `<a class="wordmark" href="index.html?style=line" aria-label="${siteName}">${brandMark}<b>${siteName}</b><span class="mini">beta</span></a>
    <nav class="links" aria-label="${tr('主导航','Main navigation')}">
      <a href="index.html" id="home" class="plain"${current('icons')}>${ui('layout-grid')}${tr('图标','Icons')}</a>
      <a href="docs.html" id="docs" class="plain"${current('docs')}>${ui('file-text')}${tr('文档','Docs')}</a>
      <a href="corner-lab.html" class="plain desktop-only"${current('corner-lab')}>${ui('corner-radius')}${tr('圆角实验室','Corner lab')}</a>
      <a href="product-ui.html" class="plain desktop-only" id="product-ui-link"${current('product-ui')}>${ui('monitor-smartphone')}${tr('产品界面','Product UI')}</a>
      <a href="https://design.viaim.cn/" class="plain desktop-only platform-link" target="_blank" rel="noopener noreferrer">${tr('设计平台','Design platform')}${ui('external',14)}</a>
    </nav>`;
}
// The search field and view switch have one origin, above the two different grids.
function mountIconBar(){
  document.querySelector('.mast').insertAdjacentHTML('beforeend',`<div class="frame lookup mode-row">
    <label class="query-box">${ui('search',18)}
      <input type="text" id="query" autocomplete="off" spellcheck="false">
      <kbd>/</kbd><button id="clear-query" type="button" hidden>${ui('close')}</button>
    </label>
    <nav id="icon-modes" class="segment"></nav>
  </div>`);
}
function iconModes(studio,tr){
  if(!tr){
    let en=false;
    try{en=JSON.parse(localStorage.getItem('viaim:settings'))?.lang==='en'}catch{}
    tr=en?(_,text)=>text:zh;
  }
  const input=document.getElementById('query'),modes=document.getElementById('icon-modes');
  input.placeholder=tr('按名称、形状或含义搜索','Search by name, shape or meaning');
  input.setAttribute('aria-label',input.placeholder);
  document.getElementById('clear-query').setAttribute('aria-label',tr('清空','Clear search'));
  modes.setAttribute('aria-label',tr('图标模式','Icon view'));
  const mode=(id,label,href,current,glyph)=>`<a href="${href}" id="${id}"${current?' aria-current="page"':''}>${ui(glyph,16)}${label}</a>`;
  modes.innerHTML=mode('browse-link',tr('浏览','Browse'),'index.html',!studio,'layout-grid')+
    mode('studio-link',tr('工作台','Studio'),'studio.html',studio,'sliders');
}
function resources(tr=zh,cls='plain'){
  const entry=(icon,title,path)=>`<a href="https://icons.kubai.design/zh/${path}" target="_blank" rel="noopener noreferrer" class="${cls} resource-link">${ui(icon,17)}${title}${ui('external',14)}</a>`;
  return entry('code','Skill','skill/')+entry('heart',tr('鸣谢 Kubai Icons','Thanks to Kubai Icons'),'icons/?style=line');
}
// Small screens hide tool links from the header. Show them only in More.
function mobileTools(tr=zh){
  return `<a class="pop-row" href="corner-lab.html">${ui('corner-radius')}${tr('圆角实验室','Corner lab')}</a>
    <a class="pop-row" href="product-ui.html">${ui('monitor-smartphone')}${tr('产品界面','Product UI')}</a>
    <a class="pop-row platform-link" href="https://design.viaim.cn/" target="_blank" rel="noopener noreferrer">${ui('external')}${tr('设计平台','Design platform')}</a><hr>${resources(tr,'pop-row')}`;
}
// A single bookmark entry for both catalogues. User files never leave this tab.
function readSet(key){
  try{
    const ids=JSON.parse(localStorage.getItem('viaim:'+key));
    if(Array.isArray(ids))return new Set(ids);
  }catch{}
  return new Set();
}
const bookmarks={icons:readSet('bookmarks'),screens:readSet('screen-bookmarks'),uploads:new Set()};
// The two catalogues can also be open in separate tabs. Only sync public ids.
window.addEventListener('storage',event=>{
  for(const [name,key] of [['icons','bookmarks'],['screens','screen-bookmarks']]){
    if(event.key!==null&&event.key!=='viaim:'+key)continue;
    bookmarks[name].clear();
    for(const id of readSet(key))bookmarks[name].add(id);
    window.dispatchEvent(new CustomEvent('bookmarks-changed',{detail:name}));
  }
});
function savedBar(body,page,visible,tr=zh){
  let bar=body.querySelector('.saved-bar');
  if(!visible){if(bar)bar.hidden=true;return}
  const icons=page==='icons';
  if(!bar){
    bar=document.createElement('nav');
    bar.className='frame saved-bar';
    if(icons)body.querySelector('.mode-row').prepend(bar);
    else body.querySelector('.mast').after(bar);
  }
  bar.hidden=false;
  bar.setAttribute('aria-label',tr('收藏分类','Saved collections'));
  const link=(name,file,label,count,glyph)=>
    `<a data-saved-kind="${name}" href="${file}.html?category=saved"${name===page?' aria-current="page"':''}>${ui(glyph)}${label}<span>${count}</span></a>`;
  const counts=[bookmarks.icons.size,bookmarks.screens.size+bookmarks.uploads.size];
  const key=tr('收藏','Saved')+counts.join('-');
  if(bar.dataset.key===key)return;
  bar.dataset.key=key;
  bar.innerHTML=`<div class="segment saved-tabs">
    ${link('icons','index',tr('图标','Icons'),counts[0],'layout-grid')}
    ${link('product-ui','product-ui',tr('产品界面','Product UI'),counts[1],'monitor-smartphone')}
    </div><a class="plain" href="${icons?'index':'product-ui'}.html" data-leave-saved>${ui('arrow-left')}${icons?tr('全部图标','All icons'):tr('全部界面','All screens')}</a>`;
}
// Position the pointer on a non-scrolling wrapper, including inside native dialogs.
function wrapPopover(panel){
  const frame=document.createElement('div');
  frame.className='menu-frame';
  panel.classList.add('menu-surface');
  frame.append(panel);
  return frame;
}
function placePopover(trigger,panel,width,align='right'){
  const box=trigger.getBoundingClientRect(),frame=panel.parentElement;
  width=Math.min(innerWidth-24,width);
  frame.style.width=width+'px';
  const x=align==='right'?box.right-width:box.left;
  const left=Math.max(12,Math.min(x,innerWidth-12-width));
  const below=innerHeight-box.bottom-22,above=box.top-22;
  const flip=below<Math.min(420,panel.scrollHeight+2)&&above>below;
  frame.classList.toggle('above',flip);
  frame.style.setProperty('--peg',Math.max(15,Math.min(width-15,box.left+box.width/2-left))+'px');
  Object.assign(frame.style,{left:left+'px',maxHeight:Math.min(420,Math.max(48,flip?above:below))+'px',
    top:flip?'auto':box.bottom+10+'px',bottom:flip?innerHeight-box.top+10+'px':'auto'});
}
function toggleTheme(){
  const root=document.documentElement;
  // Change every surface and its text in the same frame, including mounted popovers.
  root.classList.add('switching-theme');
  const dark=root.classList.toggle('dark');
  try{localStorage.setItem('viaim:theme',dark?'dark':'light')}catch{}
  document.querySelector('meta[name=theme-color]').content=dark?'#0a0a0a':'#ffffff';
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('switching-theme')));
  return dark;
}
function mount(page){
  const body=document.body;
  const savedPath=page==='product-ui'?'product-ui.html':'index.html';
  const el=id=>body.querySelector('#'+id);
  const bubble=el('bubble'),root=document.documentElement;
  const dark=()=>root.classList.contains('dark');
  const button=(id,icon,title,extra='')=>`<button class="round-control ${extra}" id="${id}" title="${title}" aria-label="${title}">${ui(icon)}</button>`;
  const svgDownload=page==='product-ui'?'':
    `<a id="pack" class="raised" href="review/viaim-dev320-24px.zip" download title="下载全量 SVG" aria-label="下载全量 SVG">${ui('download',19)}<span class="split"></span><span class="label"><span class="star">${ui('star',14)}</span>SVG</span></a>`;
  el('top').innerHTML=navigation(page)+`<div class="actions">
    <a class="plain desktop-only" href="${savedPath}?category=saved" id="saved">${ui('bookmark')}收藏</a>
    ${button('share','link','复制当前视图链接','desktop-only')}
    ${button('theme','sun','深色模式','sunny')}
    ${svgDownload}
    <button id="more" class="raised round-control" aria-label="更多" aria-expanded="false">${ui('dots',18)}</button></div>`;
  if(page==='studio')iconModes(true);
  let opener;
  function close(restore=false){
    if(!opener)return;
    opener.setAttribute('aria-expanded','false');
    if(restore)opener.focus({preventScroll:true});
    opener=null;bubble.hidden=true;
  }
  function open(btn){
    if(opener===btn){close(true);return}
    close();opener=btn;
    bubble.className='list';
    const content=`<a href="${el('saved').href}" class="pop-row">${el('saved').innerHTML}</a><hr>${mobileTools()}`;
    bubble.innerHTML=`<div class="inside">${content}</div>`;
    btn.setAttribute('aria-expanded','true');bubble.hidden=false;
    const r=btn.getBoundingClientRect();
    const left=Math.max(12,Math.min(innerWidth-bubble.offsetWidth-12,r.left));
    Object.assign(bubble.style,{top:r.bottom+9+'px',left:left+'px',maxHeight:'calc(100dvh - '+(r.bottom+40)+'px)'});
    bubble.style.setProperty('--peg',r.left+r.width/2-left+'px');
    bubble.querySelector('a').focus({preventScroll:true});
  }
  for(const btn of [el('more')]){
    btn.onclick=()=>open(btn);
    btn.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();open(btn)}};
  }
  bubble.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();close(true);return}
    const links=[...bubble.querySelectorAll('a')],i=links.indexOf(document.activeElement);
    const next={Home:0,End:links.length-1,ArrowDown:(i+1)%links.length,ArrowUp:(i+links.length-1)%links.length}[e.key];
    if(next!==undefined){e.preventDefault();links[next].focus()}
  };
  for(const type of ['pointerdown','focusin'])body.addEventListener(type,e=>{if(opener&&!opener.contains(e.target)&&!bubble.contains(e.target))close()});
  window.addEventListener('resize',()=>close());
  function theme(){
    const btn=el('theme');btn.innerHTML=ui(dark()?'moon':'sun');
    btn.title=dark()?'浅色模式':'深色模式';btn.setAttribute('aria-label',btn.title);
    btn.setAttribute('aria-pressed',String(dark()));
    document.querySelector('meta[name=theme-color]').content=dark()?'#0a0a0a':'#ffffff';
  }
  theme();
  el('theme').onclick=()=>{
    toggleTheme();theme();
    body.dispatchEvent(new CustomEvent('icon-theme',{detail:dark()}));
  };
  el('share').onclick=async()=>{
    const toast=el('toast');
    try{await navigator.clipboard.writeText(location.href);toast.textContent='已复制链接'}
    catch{toast.textContent='请从地址栏复制链接'}
    toast.classList.add('visible');setTimeout(()=>toast.classList.remove('visible'),1800);
  };
  if(el('reset'))el('reset').innerHTML=ui('undo')+'重置';
  return {close,theme};
}
return {ui,siteName,brandMark,bookmarks,savedBar,wrapPopover,placePopover,navigation,mountIconBar,iconModes,resources,mobileTools,mount,toggleTheme,pages:{}};
})();
