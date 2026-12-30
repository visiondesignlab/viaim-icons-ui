// viaim local catalogue. All preview and download paths share the same drawing options.
IconSite.pages.icons = function initLibrary(){
'use strict';
const body=document.body;
const $=id=>body.isConnected?document.getElementById(id):body.querySelector('#'+id);
const {categories,collections,keywords}=buildBrowseCatalog(allIcons);
const index=new Map(allIcons.map(icon=>[icon.id,icon]));
const groupIndex=new Map([...categories,...collections].map(g=>[g.id,g]));
const english=['viaim','Common actions','Arrows','Interface & layout','Files & storage','File types','Text & editing','Audio & playback','Devices','Communication','People','Time & tasks','Languages & books','Images & design','System & security','Shapes & signs','Maps & travel','Work & life','Recording','Meetings','AI tools','Translation','Listening devices','Playback','Mobile navigation','Documents','Note editing'];
[...groupIndex.values()].forEach((g,i)=>g.en=english[i]);
const fresh={id:'new',icon:'circle-plus',name:'本次新增',en:'New icons',ids:allIcons.filter(icon=>icon.dev320.added).map(icon=>icon.id)};
groupIndex.set(fresh.id,fresh);
const searchIcons=createIconSearch(allIcons,{categories,keywords});
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('viaim:'+key))??fallback}catch{return fallback}};
function remember(key,value){try{localStorage.setItem('viaim:'+key,JSON.stringify(value))}catch{}}
const saved=IconSite.bookmarks.icons;
for(const id of saved)if(!index.has(id))saved.delete(id);
const colors=['mixed','#5393FF','#8B5CF6','#EC4899','#F97316','#22C55E','#64748B','#2E3036'];
const looks=['line','duo'];
const shapeStops=[0,33,67,100];
const shapes=[[100,100,100,'round'],[72,80,100,'round'],[36,50,80,'butt'],[0,20,60,'butt']];
const bounded=(n,min,max,step=1)=>Math.min(max,Math.max(min,Math.round(+n/step)*step));
const params={size:[16,64,4,[16,24,32,48]],stroke:[.25,3,.25,[1.5,1.75,2,2.5]]};
const cfg={size:32,stroke:1.75,variant:'line',appearance:'color',color:null,style:'line',lang:'zh',axis:[...shapes[0]],point:0,motion:true,...read('settings',{})};
const validHex=c=>/^#[\da-f]{6}$/i.test(c);
const language=(zh,en)=>cfg.lang==='zh'?zh:en;
const tr=language;
const mobile=matchMedia('(max-width:1023px)');
let active='',query='',expanded=false,selecting=false,detail=null,visible=[],mixed=new Map(),lastCols=0,showAxes=false;
const persist=()=>remember('settings',cfg);
const {ui,siteName,brandMark}=IconSite;
function nameOf(icon){return tr(icon.name,icon.id)}
const labelOf=group=>tr(group.name,group.en);
const variant=()=>cfg.style==='line'?cfg.variant:cfg.style;
const swatch=()=>cfg.color||(cfg.style==='line'?colors[6]:'mixed');
function actualColor(id){
  let c=swatch()==='mixed'?(mixed.get(id)||colors[mixedIndex(id)+1]):swatch();
  if(cfg.style==='layered'&&cfg.appearance==='soft'){
    c='#'+c.match(/\w\w/g).map(pair=>Math.round(parseInt(pair,16)*.76+48).toString(16).padStart(2,'0')).join('');
  }
  return c;
}
function opts(id){
  const [r,c,s,cap]=cfg.axis;
  return {color:actualColor(id),size:cfg.size,stroke:cfg.stroke,duration:900,
    shape:{roundness:r/100,curve:.5+c/200,spacing:1+(100-s)/400,cap}};
}
let syncLegacy=false;
function fromURL(){
  const q=new URLSearchParams(location.search);
  const style=q.get('style');
  if(q.get('view')==='dev320-24'&&q.has('icon'))Object.assign(cfg,{size:24,stroke:2,color:'#343731',axis:[...shapes[0]],point:0,variant:'line'});
  if(style==='duotone'||style==='bulk')cfg.style='bulk';
  else if(style==='layered')cfg.style=style;
  else if(looks.includes(style)||style==='solid'||style==='filled'){
    cfg.style='line';
    cfg.variant=style==='duo'?'duo':'line';
  }
  // Never let an old face preset override the visible line-style selector.
  if(q.has('variant'))cfg.variant=q.get('variant')==='duo'?'duo':'line';
  if(!looks.includes(cfg.variant))cfg.variant='line';
  if(!['line','bulk','layered'].includes(cfg.style))cfg.style='line';
  if(['solid','filled'].includes(style)||['solid','filled'].includes(q.get('variant'))
     ||!looks.includes(read('settings',{}).variant??'line'))syncLegacy=true;
  if(q.get('tone')==='soft'||q.get('tone')==='color')cfg.appearance=q.get('tone');
  if(q.get('color')==='mixed'||validHex(q.get('color')))cfg.color=q.get('color');
  for(const key in params)if(q.has(key)&&Number.isFinite(+q.get(key))) cfg[key]=bounded(+q.get(key),...params[key]);
  if(q.has('look')){
    const [r,c,s,cap]=q.get('look').split(',');
    if([r,c,s].every(x=>Number.isFinite(+x)))cfg.axis=[...[r,c,s].map(x=>bounded(x,0,100)),cap==='butt'?'butt':'round'];
    cfg.point=bounded(+q.get('point')||0,0,100);
  }
  active=groupIndex.has(q.get('category'))||q.get('category')==='saved'?q.get('category'):'';
  expanded=collections.some(g=>g.id===active);
  query=q.get('q')||'';
  detail=index.get(q.get('icon'))||null;
  if(syncLegacy){sync();syncLegacy=false;}
}
function makeURL(full=false){
  const dest=new URL(location.href),q=new URLSearchParams();
  q.set('style',cfg.style==='bulk'?'duotone':cfg.style);
  if(active)q.set('category',active);
  if(query.trim())q.set('q',query.trim());
  if(cfg.style==='line'&&(full||cfg.variant!=='line'))q.set('variant',cfg.variant);
  if(cfg.style==='layered'&&(full||cfg.appearance!=='color'))q.set('tone',cfg.appearance);
  if(full||cfg.size!==32)q.set('size',cfg.size);
  if(full||cfg.stroke!==1.75)q.set('stroke',cfg.stroke);
  if(full||cfg.color)q.set('color',swatch());
  if(full||cfg.point!==0||cfg.axis.join()!==shapes[0].join()){q.set('look',cfg.axis.join());q.set('point',cfg.point)}
  if(detail)q.set('icon',detail.id);
  dest.search=q;return dest;
}
function sync(){persist();try{IconSite.replaceURL(makeURL())}catch{}}
let toastTimer;
function notify(msg){
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').classList.add('visible');
  toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2100);
}
async function copy(value){
  try{await navigator.clipboard.writeText(value);notify(tr('已复制','Copied'))}
  catch{const area=document.createElement('textarea');area.value=value;document.body.append(area);area.select();
    const ok=document.execCommand('copy');area.remove();notify(ok?tr('已复制','Copied'):tr('浏览器未授予复制权限','Clipboard unavailable'))}
}
const bubble=$('bubble'),hint=$('hint');
let anchor=null,alignment=null,tipTimer,tipTarget,returnTile;
function hideHint(){clearTimeout(tipTimer);hint.hidden=true;tipTarget=null}
function place(box,el,side){
  const a=el.getBoundingClientRect();
  const roomDown=innerHeight-a.bottom-26,roomUp=a.top-26;
  const alignUp=box===hint?a.top>52:roomDown<box.offsetHeight&&roomUp>roomDown;
  const width=box.offsetWidth,center=a.left+a.width/2;
  const left=bounded(side==='right'?a.right-width:side==='left'?a.left:center-width/2,16,innerWidth-width-16);
  box.style.left=left+'px';
  box.style.setProperty('--peg',bounded(center-left,14,width-14)+'px');
  box.classList.toggle('above',alignUp);
  if(box===bubble)box.querySelector('.inside').style.maxHeight=Math.max(30,(alignUp?roomUp:roomDown)-26)+'px';
  const offset=box.classList.contains('presets')?12:9;
  box.style.top=(alignUp?a.top-box.offsetHeight-offset:a.bottom+offset)+'px';
}
function closePop(restore=false){
  if(!anchor)return;
  anchor.setAttribute('aria-expanded','false');
  if(restore&&anchor.isConnected)anchor.focus({preventScroll:true});
  anchor=null;bubble.hidden=true;bubble.replaceChildren();
}
function listbox(host,selector){
  host.id='browse-options';host.setAttribute('role','listbox');
  host.setAttribute('aria-label',anchor.getAttribute('aria-label')||anchor.textContent);
  anchor.setAttribute('aria-controls',host.id);
  for(const row of host.querySelectorAll(selector)){
    row.setAttribute('role','option');
    row.setAttribute('aria-selected',row.matches('[aria-pressed=true],[aria-current=true]'));
  }
}
function pop(el,type,content,side='right'){
  const same=anchor===el;
  closePop();hideHint();
  if(same)return false;
  anchor=el;alignment=side;el.setAttribute('aria-expanded','true');el.setAttribute('aria-controls','bubble');
  bubble.className=type;bubble.innerHTML=`<div class="inside">${content}</div>`;
  bubble.setAttribute('role','dialog');bubble.setAttribute('aria-label',el.getAttribute('aria-label')||el.textContent);
  if(type==='presets')listbox(bubble.querySelector('.keys'),'button');
  else if(type==='categories')setupCategoryMenu();
  else if(bubble.querySelector('[data-task="zh"],[data-format]'))listbox(bubble.querySelector('.inside'),'button,a');
  bubble.hidden=false;place(bubble,el,side);
  const first=bubble.querySelector('button[aria-current=true],button[aria-pressed=true]')||bubble.querySelector('button,a,input');
  if(first){first.focus({preventScroll:true});first.scrollIntoView({block:'nearest'})}
  return true;
}
body.addEventListener('pointerdown',e=>{
  hideHint();
  if(anchor&&!anchor.contains(e.target)&&!bubble.contains(e.target))closePop();
},true);
body.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||anchor||detail)return;
  const target=e.target.closest('[data-tip]');
  if(!target||tipTarget===target)return;
  hideHint();tipTarget=target;
  tipTimer=setTimeout(()=>{
    if(!target.isConnected||!target.matches(':hover'))return;
    hint.textContent=target.dataset.tip;hint.hidden=false;place(hint,target);
  },420);
});
body.addEventListener('pointerout',e=>{if(tipTarget&&!tipTarget.contains(e.relatedTarget))hideHint()});
bubble.addEventListener('keydown',e=>{
  const list=[...bubble.querySelectorAll('button:not(:disabled),a[href],input')].filter(n=>n.offsetWidth>0);
  if(!list.length)return;
  const i=list.indexOf(document.activeElement);
  if(e.key==='Tab'){
    if(i<0||(e.shiftKey?i===0:i===list.length-1)){e.preventDefault();closePop(true)}
    return;
  }
  if(e.target.tagName==='INPUT')return;
  const choices=list.filter(n=>n.tagName!=='INPUT'),j=choices.indexOf(e.target);
  const change={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];
  if(change||['Home','End'].includes(e.key)){
    e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?choices.length-1:(j+change+choices.length)%choices.length;
    choices[next]?.focus();
  }
});
addEventListener('scroll',()=>{hideHint();if(anchor){const r=anchor.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)closePop();else place(bubble,anchor,alignment)}},{passive:true});
const navButton=(id,icon,label,extra='')=>`<button id="${id}" class="round-control ${extra}" data-tip="${label}" aria-label="${label}">${ui(icon)}</button>`;
const menuRow=(id,icon,label,extra='')=>`<button class="pop-row" data-task="${id}">${ui(icon)}${label}${extra}</button>`;
const docs=()=>tr('文档','Docs');
const lab=()=>tr('圆角实验室','Corner lab');
function footer(){
  const column=(title,items)=>`<nav><h3>${title}</h3>${items.map(([text,url])=>`<a href="${url}" ${url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''} ${url.endsWith('.zip')?'download':''}>${text}</a>`).join('')}</nav>`;
  $('foot').innerHTML=`<div class="frame">
    <div class="info"><a class="wordmark" href="?style=line">${brandMark}${siteName}</a>
      <p>${tr('viaim 业务与通用图标，支持分层、双色和线性三种样式。','Product and interface icons for viaim in layered, two-tone and line styles.')}</p><small>viaim · 3.2.0</small></div>
    <div class="end-nav">
      ${column(tr('图标库','Library'),[[tr('全部图标','All icons'),'?style=line'],[tr('业务图标','Product icons'),'?category=business&style=line'],[tr('我的收藏','Saved icons'),'?category=saved'],[docs(),'docs.html']])}
      ${column(tr('项目','Project'),[[tr('工作台','Studio'),'studio.html'],[lab(),'corner-lab.html'],[tr('产品界面','Product UI'),'product-ui.html'],[tr('来源映射','Source map'),'design/dev320/映射清单.csv'],[tr('全部 SVG','All SVGs'),'review/viaim-dev320-24px.zip']])}
      ${column(tr('许可信息','Licenses'),[['Kubai Skill','vendor/kubai/LICENSE'],['Kubai Icons','vendor/kubai/LICENSE-ICONS'],['Geist','vendor/geist/LICENSE'],['Inter','vendor/inter/LICENSE.txt'],['fflate','vendor/fflate/LICENSE']])}
      ${column(tr('图标合集','Icon sets'),collections.slice(0,5).map(group=>[labelOf(group),'?category='+group.id+'&style=line']))}
    </div></div>`;
}

function header(){
  const dark=document.documentElement.classList.contains('dark');
  const anim=cfg.motion?tr('关闭悬停动效','Disable hover motion'):tr('开启悬停动效','Enable hover motion');
  const theme=dark?tr('浅色模式','Light mode'):tr('深色模式','Dark mode');
  $('top').innerHTML=`${IconSite.navigation("icons",tr)}<div class="actions">
    ${navButton('language','languages',tr('语言','Language'),'desktop-only')}
    ${navButton('animate',cfg.motion?'play':'pause',anim,'desktop-only')}
    <button id="saved" class="plain desktop-only">${ui('bookmark')}${tr('收藏','Saved')}</button>
    ${navButton('share','link',tr('复制当前视图链接','Copy view link'),'desktop-only')}
    ${navButton('theme',dark?'moon':'sun',theme,'desktop-only sunny')}
    <button id="pack" class="raised" aria-expanded="false" aria-label="${tr('批量下载','Download icons')}" data-tip="${tr('下载当前结果','Download results')}">${ui('download',19)}<span class="split"></span><span class="label"><span class="star">${ui('star',14)}</span><span id="count">${allIcons.length}</span></span></button>
    <button id="more" class="raised round-control" aria-label="${tr('更多','More')}" aria-expanded="false">${ui('dots',18)}</button>
   </div>`;
  $('home').onclick=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();query=$('query').value='';switchCat('')};
  $('share').onclick=()=>copy(makeURL(true).href);
  $('language').onclick=e=>languageMenu(e.currentTarget);
  $('theme').onclick=()=>task('theme');
  $('animate').onclick=()=>task('motion');
  $('saved').onclick=()=>task('saved');
  $('pack').onclick=e=>batchPanel(e.currentTarget,false);
  $('more').onclick=e=>pop(e.currentTarget,'list',menuRow('saved',$('saved').getAttribute('aria-current')==='true'?'bookmark-fill':'bookmark',tr('收藏','Saved'))+menuRow('copy','link',tr('复制当前视图链接','Copy view link'))+menuRow('lang','languages',tr('语言','Language'))+menuRow('motion','play',anim)+menuRow('theme',dark?'moon':'sun',theme)+'<hr>'+IconSite.mobileTools(tr));
  IconSite.iconModes(false,tr);
  document.documentElement.lang=tr('zh-CN','en');
  document.title=tr('图标','Icons')+' · '+siteName;
  updateCounts();
}
function languageMenu(el){
  pop(el,'list',['zh','en'].map(l=>`<button class="pop-row" aria-pressed="${cfg.lang===l}" data-task="${l}">${l==='zh'?'简体中文':'English'}<span>${l===cfg.lang?ui('check'):''}</span></button>`).join(''));
}
function task(id){
  if(id==='saved'){query=$('query').value='';switchCat(active==='saved'?'':'saved')}
  if(id==='theme'){
    IconSite.toggleTheme();header();paint();
  }
  if(id==='motion'){cfg.motion=!cfg.motion;persist();header();notify(cfg.motion?tr('悬停动效已开启','Motion on'):tr('悬停动效已关闭','Motion off'))}
  if(id==='copy')copy(makeURL(true).href);
  if(id==='lang')languageMenu($('more'));
  if(id==='en'||id==='zh'){cfg.lang=id;persist();render()}
}
function categoryTitle(){
  if(query.trim())return tr('全库搜索','Search');
  return active==='saved'?tr('收藏','Saved'):groupIndex.has(active)?labelOf(groupIndex.get(active)):tr('全部','All');
}
function navContent(){
  const glyph=id=>`<span class="nav-glyph" data-glyph="${id}" aria-hidden="true"></span>`;
  const row=(id,title,cls='')=>`<button class="plain ${cls}" data-category="${id}" aria-current="${(query.trim()?'':active)===id}">${glyph(id?groupIndex.get(id).icon:'layout-grid')}<span>${title}</span></button>`;
  return `<div class="nav-list">${row('',tr('全部','All'))}
    ${fresh.ids.length?row(fresh.id,labelOf(fresh)+' · '+fresh.ids.length):''}
    <button class="plain" data-sets aria-expanded="${expanded}">${glyph('layers')}<span>${tr('图标合集','Icon sets')}</span>${ui(expanded?'chevron-down':'chevron-right')}</button>
    ${expanded?collections.map(g=>row(g.id,labelOf(g),'set')).join(''):''}
    <hr>${categories.map(g=>row(g.id,labelOf(g))).join('')}</div>`;
}
function paintNavigation(root=document){
  const dark=document.documentElement.classList.contains('dark');
  for(const host of root.querySelectorAll('.nav-glyph')){
    const id=host.dataset.glyph,button=host.parentElement,options=opts(id);
    // Keep the sidebar legible without changing the artwork or the exported colour.
    options.size=18;
    const ink=rgb(options.color);
    for(let i=1;i<=10;i++){
      const luminance=inkLuminance(options.color);
      if(dark?luminance>=.3:luminance<=.26)break;
      options.color=hex(ink.map(c=>c+((dark?255:0)-c)*i/10));
    }
    preview(button,index.get(id),host,options);
    button.onpointerenter=e=>{if(e.pointerType!=='touch')motion(button)};
    button.onfocus=()=>{if(button.matches(':focus-visible'))motion(button)};
  }
}
function sidebar(){
  $('sidebar').innerHTML=navContent();
  $('library-resources').innerHTML=IconSite.resources(tr);
}
function switchCat(category){
  const trigger=anchor;
  query=$('query').value='';
  closePop();active=category;sidebar();refresh();sync();window.scrollTo({top:0,behavior:'instant'});
  if(trigger?.id==='mobile-nav')$('mobile-nav')?.focus({preventScroll:true});
  else if(!mobile.matches)$('sidebar').querySelector('[aria-current=true]')?.focus({preventScroll:true});
}
function setupCategoryMenu(){
  paintNavigation(bubble);
  listbox(bubble.querySelector('.nav-list'),'[data-category]');
}
function navClick(e){
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-sets')){
    expanded=!expanded;sidebar();paintNavigation($('sidebar'));
    if(anchor){
      bubble.querySelector('.inside').innerHTML=navContent();setupCategoryMenu();place(bubble,anchor,alignment);
    }
    (anchor?bubble:$('sidebar')).querySelector('[data-sets]').focus({preventScroll:true});
  }else if(button.hasAttribute('data-category'))switchCat(button.dataset.category);
}
$('sidebar').onclick=navClick;
bubble.addEventListener('click',e=>{
  if(e.target.closest('.nav-list'))return navClick(e);
  const row=e.target.closest('[data-task]');
  if(row){closePop(true);task(row.dataset.task)}
});


// Custom colour surface. The picker, chip and all visible SVGs use the same value.
function swatches(){
  const names=tr(['混合','蓝色','紫色','粉色','橙色','绿色','蓝灰','墨色'],['Mixed','Blue','Violet','Pink','Orange','Green','Slate','Ink']);
  const custom=tr('自定义颜色','Custom color');
  $('swatches').innerHTML=colors.map((c,i)=>`<button data-color="${c}" aria-label="${names[i]}" data-tip="${i?c:names[i]}"><span ${i?'style="background:'+c+'"':'class="mix"'}></span></button>`).join('')+
    `<button id="custom-color" data-tip="${custom}" aria-label="${custom}" aria-expanded="false"><span>${ui('plus',14)}</span></button>`;
  $('swatches').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.color)chooseColor(b.dataset.color);
    else picker(b);
  };
  colorUI();
}
function colorUI(){
  const color=swatch();
  for(const b of $('swatches').children)b.setAttribute('aria-pressed',b.dataset.color===color);
  const custom=!colors.includes(color),b=$('custom-color');
  b.setAttribute('aria-pressed',custom);
  b.firstElementChild.style.background=custom?color:'';
  b.querySelector('svg').style.visibility=custom?'hidden':'visible';
}
function chooseColor(c){cfg.color=c;colorUI();queuePaint()}
function picker(el){
  if(!pop(el,'picker',`<div id="sat"><i></i></div>
    <input class="hue" aria-label="${tr('色相','Hue')}" type="range" min="0" max="360">
    <input class="hex" aria-label="${tr('十六进制颜色','Hex color')}" type="text" maxlength="7" spellcheck="false">`,'left'))return;
  const sat=$('sat'),hue=bubble.querySelector('.hue'),hexBox=bubble.querySelector('.hex');
  let h=0,s=0,v=0;
  function show(hex){
    const [r,g,b]=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255);
    v=Math.max(r,g,b);const d=v-Math.min(r,g,b);s=v?d/v:0;
    if(d)h=(360+60*(v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4))%360;
    hue.value=h;hexBox.value=hex;point();
  }
  function point(){
    sat.style.setProperty('--hue',h);
    sat.firstElementChild.style.left=(100*s)+'%';sat.firstElementChild.style.top=(100*(1-v))+'%';
  }
  function change(){
    const hex='#'+[5,3,1].map(k=>{const n=(k+h/60)%6;
      return Math.round((v-v*s*Math.max(0,Math.min(n,4-n,1)))*255).toString(16).padStart(2,'0')}).join('').toUpperCase();
    point();hexBox.value=hex;hexBox.setAttribute('aria-invalid',false);chooseColor(hex);
  }
  function drag(e){
    const b=sat.getBoundingClientRect();
    s=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));
    v=1-Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));change();
  }
  sat.onpointerdown=e=>{sat.setPointerCapture(e.pointerId);drag(e)};
  sat.onpointermove=e=>{if(sat.hasPointerCapture(e.pointerId))drag(e)};
  hue.oninput=()=>{h=+hue.value;change()};
  hexBox.oninput=()=>{
    const c='#'+hexBox.value.trim().replace(/^#/,'').toUpperCase();hexBox.setAttribute('aria-invalid',!validHex(c));
    if(validHex(c)){show(c);chooseColor(c)}
  };
  hexBox.onkeydown=e=>{if(e.key==='Enter'&&validHex(hexBox.value))closePop(true)};
  show(swatch()==='mixed'?'#FF3B0F':swatch());
}
function segment(group,title,choices,value,dense=false){
  return `<div class="segment ${dense?'dense':''}" role="group" aria-label="${title}" data-group="${group}">${choices.map(([id,text,tip])=>`<button data-value="${id}" aria-pressed="${value===id}" ${tip?'aria-label="'+tip+'" data-tip="'+tip+'"':''}>${text}</button>`).join('')}</div>`;
}
function modes(){
  const samples=[['line',tr('单色','Mono')],['duo',tr('双色线','Dual ink')]];
  $('modes').innerHTML=segment('style',tr('风格','Style'),[['layered',tr('分层','Layered')],['bulk',tr('双色','Two-tone')],['line',tr('线性','Line')]],cfg.style)+
    (cfg.style==='line'?segment('variant',tr('线性配色','Line color'),samples,cfg.variant):
      cfg.style==='layered'?segment('appearance',tr('样式','Look'),[['color',tr('彩色','Color')],['soft',tr('柔和','Soft')]],cfg.appearance):'');
  $('modes').onclick=e=>{
    const button=e.target.closest('button');if(!button)return;
    const prop=button.parentElement.dataset.group,value=button.dataset.value;
    if(cfg[prop]===value)return;
    cfg[prop]=value;sync();modes();colorUI();
    $('modes').querySelector('[data-group="'+prop+'"] [data-value="'+value+'"]').focus({preventScroll:true});
    paint();updateCounts();
  };
  $('engine').hidden=cfg.style!=='line';
  if(cfg.style==='line')axisUI();
  $('select-many').onclick=toggleSelecting;
  $('measure-stroke').hidden=cfg.style!=='line';
}
function percentage(el){el.style.setProperty('--p',(el.value-el.min)/(el.max-el.min)*100+'%')}
function measures(){
  $('measures').replaceChildren();
  for(const key of ['size','stroke']){
    const size=key==='size',label=size?tr('尺寸','Size'):tr('粗细','Stroke'),common=size?tr('常用尺寸','Common icon sizes'):tr('常用粗细','Common stroke widths');
    const [min,max,step,options]=params[key];
    $('measures').insertAdjacentHTML('beforeend',`<div class="measure-box" id="measure-${key}">
      <label for="${key}" data-tip="${label}">${ui(size?'ruler':'stroke-width')}<span>${label}</span></label>
      <input id="${key}" type="text" inputmode="decimal" aria-label="${label}" value="${cfg[key]}">
      <button class="round-control" aria-label="${common}" aria-expanded="false" aria-haspopup="dialog">${ui('chevron-down')}</button></div>`);
    const field=$(key),trigger=field.nextElementSibling;
    function set(value){
      cfg[key]=value===''||!Number.isFinite(+value)?cfg[key]:bounded(value,min,max,step);
      field.value=cfg[key];
      if(anchor===trigger){
        for(const b of bubble.querySelectorAll('button')){b.setAttribute('aria-current',+b.textContent===cfg[key]);b.setAttribute('aria-selected',+b.textContent===cfg[key])}
        const slider=bubble.querySelector('input');slider.value=cfg[key];percentage(slider);
      }
      queuePaint();
    }
    field.onchange=()=>set(field.value.trim());
    field.onfocus=()=>field.select();
    field.onkeydown=e=>{
      if(e.key==='Enter'){set(field.value.trim());field.blur()}
      if(e.key==='Escape'){field.value=cfg[key];field.blur()}
      if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();set(cfg[key]+(e.key==='ArrowUp'?step:-step))}
    };
    trigger.onclick=()=>{
      if(!pop(trigger,'presets',`<div class="preset-row"><div class="keys">${options.map(v=>`<button class="plain" aria-current="${cfg[key]===v}">${v}</button>`).join('')}</div>
        <input class="slide" type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${cfg[key]}"></div>`))return;
      for(const b of bubble.querySelectorAll('button'))b.onclick=()=>set(b.textContent);
      const slider=bubble.querySelector('input');percentage(slider);slider.oninput=()=>set(slider.value);
    };
  }
}
const shapeLabels=()=>tr(['圆润','中性','利落','锐利'],['Round','Neutral','Crisp','Sharp']);
function wavePath(width=208){
  const halfCount=Math.max(2,Math.round((width-16)/9)),half=(width-16)/halfCount;
  let d='M8 6.5';
  for(let i=0;i<halfCount;i++){
    const a=8+i*half,b=8+(i+1)*half,y=i%2?13.5:6.5;
    d+='C'+(a+half*.48*(1-i/halfCount)).toFixed(2)+' '+y+' '+(b-half*.48*(1-(i+1)/halfCount)).toFixed(2)+' '+(20-y)+' '+b.toFixed(2)+' '+(20-y);
  }return d;
}
function engine(){
  const tune=tr('分开调节','Adjust separately'),name=tr('风格引擎','Style engine');
  $('engine').innerHTML=`<div class="line-top"><div class="axis-name">${ui('rocket')}${name}<button class="mini" id="alpha" data-tip="${tr('风格引擎尚处测试阶段','Style engine is in testing')}">alpha</button></div>
    <div class="axis-nav">
      <div class="wave"><svg viewBox="0 0 208 20" preserveAspectRatio="none" height="20" aria-hidden="true"><defs><radialGradient id="wave-light" r="36" cx="8" cy="10" gradientUnits="userSpaceOnUse"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".25"/></radialGradient></defs><path d="${wavePath()}" stroke="url(#wave-light)" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4" fill="none"/></svg>
       <input type="range" id="shape-axis" aria-label="${name}" min="0" max="100" step="1"></div>
      <div class="label"><button id="prev" class="edge-btn" aria-label="${tr('上一个风格','Previous shape')}">${ui('chevron-left')}</button><strong id="shape-name"></strong><button id="next" class="edge-btn" aria-label="${tr('下一个风格','Next shape')}">${ui('chevron-right')}</button></div>
    </div>
    <div class="axis-actions"><button id="apply" class="raised" aria-expanded="false">${tr('应用风格','Apply style')}</button>${navButton('tune','sliders',tune)}</div>
   </div>
   <div class="axis-grid" id="axes" ${showAxes?'':'hidden'}>
    ${tr(['圆角','曲率','间距'],['Corners','Curves','Spacing']).map((title,i)=>`<div class="axis"><span>${title}</span><input class="slide" type="range" min="0" max="100" aria-label="${title}" data-axis="${i}"><input type="text" inputmode="numeric" data-axis="${i}" aria-label="${title} %"></div>`).join('')}
    <div class="axis"><span>${tr('端点','Ends')}</span>${segment('cap',tr('端点','Ends'),['round','butt'].map((cap,i)=>[cap,`<svg width="16" height="16" viewBox="0 0 24 16"><path d="M2 8H16" stroke="currentColor" stroke-width="8" stroke-linecap="${cap}"/></svg>`,i?tr('平头','Flat'):tr('圆头','Round')]),cfg.axis[3],true)}</div>
   </div>`;
  $('alpha').onclick=e=>pop(e.currentTarget,'info','<p>'+e.currentTarget.dataset.tip+'</p>','center');
  $('apply').onclick=e=>{
    if(!pop(e.currentTarget,'info',`<h3>${tr('应用风格','Apply style')}</h3><p>${tr('当前风格已应用到图库和导出文件。复制链接后可在本机恢复预览。','The style is applied to previews and exports. Copy this link to restore the view locally.')}</p><pre></pre>
      ${menuRow('copy','link',tr('复制风格链接','Copy style link'))}
      <button id="copy-options" class="pop-row">${ui('code')}${tr('复制绘制参数','Copy settings')}</button>
      <button id="reset" class="pop-row">${ui('refresh')}${tr('恢复默认风格','Reset style')}</button>`))return;
    const sample={variant:variant(),...opts(visible[0]?.id)};
    sample.color=swatch();
    bubble.querySelector('pre').textContent=JSON.stringify(sample,null,2);
    place(bubble,e.currentTarget,'right');
    $('copy-options').onclick=()=>{closePop(true);copy(JSON.stringify(sample,null,2))};
    $('reset').onclick=()=>{closePop(true);Object.assign(cfg,{size:32,stroke:1.75,color:null,variant:'line',axis:[...shapes[0]],point:0});render();sync()};
  };
  $('tune').setAttribute('aria-expanded',showAxes);
  $('tune').onclick=()=>{showAxes=!showAxes;$('axes').hidden=!showAxes;$('tune').setAttribute('aria-expanded',showAxes);
    if(showAxes&&mobile.matches){
      const overlap=$('axes').getBoundingClientRect().bottom+92-innerHeight;
      if(overlap>0)window.scrollBy(0,overlap);
    }
  };
  $('shape-axis').oninput=e=>moveShape(+e.target.value);
  $('shape-axis').onchange=()=>{const stop=shapeStops.find(v=>Math.abs(v-cfg.point)<3);if(stop!==undefined)moveShape(stop)};
  $('prev').onclick=()=>moveShape(shapeStops.filter(v=>v<cfg.point).pop()??100);
  $('next').onclick=()=>moveShape(shapeStops.find(v=>v>cfg.point)??0);
  for(const control of $('axes').querySelectorAll('input')){
    const commit=()=>{if(control.value&&Number.isFinite(+control.value))cfg.axis[control.dataset.axis]=bounded(control.value,0,100);axisUI();queuePaint()};
    if(control.type==='range')control.oninput=commit;
    else{control.onchange=commit;control.onkeydown=e=>{if(e.key==='Enter')control.blur()}}
  }
  $('axes').onclick=e=>{const b=e.target.closest('[data-value]');if(b){cfg.axis[3]=b.dataset.value;axisUI();queuePaint()}};
  axisUI();
}
function moveShape(value){
  cfg.point=value;
  const i=Math.max(1,shapeStops.findIndex(v=>v>=value));
  const t=(value-shapeStops[i-1])/(shapeStops[i]-shapeStops[i-1]);
  cfg.axis=shapes[i].map((v,j)=>j<3?Math.round(v*t+shapes[i-1][j]*(1-t)):(t<.5?shapes[i-1][j]:v));
  axisUI();queuePaint();
}
function axisUI(){
  $('shape-axis').value=cfg.point;
  const wave=$('shape-axis').parentElement, width=wave.clientWidth||208;
  wave.querySelector('svg').setAttribute('viewBox','0 0 '+width+' 20');
  wave.querySelector('path').setAttribute('d',wavePath(width));
  $('wave-light').setAttribute('cx',8+cfg.point*(width-16)/100);
  const nearest=shapeStops.reduce((n,v,i)=>Math.abs(v-cfg.point)<Math.abs(shapeStops[n]-cfg.point)?i:n,0);
  $('shape-name').textContent=shapeLabels()[nearest];
  $('shape-axis').setAttribute('aria-valuetext',$('shape-name').textContent);
  for(const el of $('axes').querySelectorAll('input')){el.value=cfg.axis[el.dataset.axis];if(el.type==='range')percentage(el)}
  for(const b of $('axes').querySelectorAll('button'))b.setAttribute('aria-pressed',cfg.axis[3]===b.dataset.value);
}


// Grid and collection
function updateCounts(){
  $('count').textContent=visible.length;
  const multi=$('select-many');
  multi.setAttribute('aria-pressed',selecting);
  multi.hidden=!visible.length&&!selecting;
  multi.innerHTML=ui(selecting?'check':'circle-check')+(selecting?tr('完成','Done'):tr('多选','Select'));
  const current=!query.trim()&&active==='saved';
  IconSite.savedBar(body,'icons',current,tr);
  const savedButton=$('saved');
  if(savedButton.getAttribute('aria-current')!==String(current)){
    savedButton.setAttribute('aria-current',current);
    savedButton.innerHTML=ui(current?'bookmark-fill':'bookmark')+tr('收藏','Saved');
  }
  $('pack').disabled=!visible.length;
}
function getColumns(){
  const width=$('results').clientWidth;
  const cols=Math.max(4,Math.floor((width+10)/(74+1.5*cfg.size)));
  return width<4*(cfg.size+12)+30?Math.max(2,Math.floor((width+10)/(cfg.size+22))):cols;
}
function layout(){
  const grid=$('results'),cols=getColumns();
  if(cols!==lastCols){
    const before=grid.getBoundingClientRect();
    const above=Math.max(0,(mobile.matches?116:260)-before.top);
    const row=above*lastCols/(before.width+10);
    grid.style.setProperty('--cols',cols);
    if(lastCols&&row>0){
      const next=Math.floor(Math.floor(row)*lastCols/cols)+row%1;
      window.scrollBy(0,next*(before.width+10)/cols-above);
    }
    lastCols=cols;
  }
}
function mixedIndex(id){
  let hash=2166136261;
  for(const c of id)hash=Math.imul(hash^c.charCodeAt(0),16777619);
  return (hash>>>0)%5;
}
function setMixed(){
  mixed.clear();
  visible.forEach(({id},i)=>{
    let n=mixedIndex(id);
    const left=i%lastCols?mixed.get(visible[i-1]?.id):null,above=mixed.get(visible[i-lastCols]?.id);
    while([left,above].includes(colors[n+1]))n=(n+1)%5;
    mixed.set(id,colors[n+1]);
  });
}
function mark(cell){
  const id=cell.dataset.name,vis=saved.has(id),[tile,save]=cell.children;
  if(selecting||detail?.id===id)tile.setAttribute('aria-pressed',detail?.id===id||vis);
  else tile.removeAttribute('aria-pressed');
  save.setAttribute('aria-pressed',vis);save.tabIndex=-1;
  save.innerHTML=ui(selecting?(vis?'circle-check':'circle'):(vis?'bookmark-fill':'bookmark'),selecting?16:14);
  save.setAttribute('aria-label',(vis?tr('移出收藏','Remove'):tr('加入收藏','Save'))+' '+nameOf(index.get(id)));
  save.dataset.tip=vis?tr('移出收藏','Remove'):tr('加入收藏','Save');
}
function preview(cell,icon,host=cell.querySelector('.pic'),options=opts(icon.id)){
  const signature=JSON.stringify([variant(),options]);
  if(cell.signature===signature)return;
  cancelAnimationFrame(cell.frame);
  const drawing=drawOnce(host,icon,variant(),options);
  drawing.svg.setAttribute('width',options.size);drawing.svg.setAttribute('height',options.size);
  cell.drawing=drawing;cell.signature=signature;
}
function motion(cell){
  if(!cfg.motion||matchMedia('(prefers-reduced-motion: reduce)').matches||detail)return;
  cancelAnimationFrame(cell.frame);
  const start=performance.now();
  function tick(t){
    if(!cell.isConnected||!cell.drawing)return;
    const p=Math.max(0,Math.min(1,(t-start)/900));
    cell.drawing.pose(p);
    if(p<1)cell.frame=requestAnimationFrame(tick);
  }
  cell.frame=requestAnimationFrame(tick);
}
let repaint=0,delayed=0;
const nearViewport=new IntersectionObserver(entries=>{
  if(!body.isConnected)return;
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting||!target.isConnected)continue;
    preview(target,index.get(target.dataset.name));
    nearViewport.unobserve(target);
  }
},{rootMargin:'260px 0px'});
function stopPainting(){
  clearTimeout(delayed);
  nearViewport.disconnect();
}
function queuePaint(){
  if(repaint)return;
  repaint=requestAnimationFrame(()=>{repaint=0;sync();paint(true)});
}
function paint(live=false){
  const grid=$('results');
  stopPainting();layout();
  if(!mixed.size)setMixed();
  paintNavigation();
  const color=swatch();
  const brightness=color==='mixed'?128:color.match(/\w\w/g).map(v=>parseInt(v,16)).reduce((sum,x,i)=>sum+x*[.21,.72,.07][i],0);
  grid.classList.toggle('on-dark',brightness>208&&!document.documentElement.classList.contains('dark'));
  setPreviewContrast(grid, color);
  const box=grid.getBoundingClientRect(),step=(box.width+10)/lastCols;
  // Draw the visible rows now. Fill the rest in short batches that yield to navigation.
  const cells=Array.from(grid.children);
  const first=visible.length<125?0:Math.min(visible.length,Math.max(0,Math.floor(-box.top/step)-1)*lastCols);
  const end=visible.length<125?visible.length:Math.min(visible.length,Math.max(1,Math.ceil((innerHeight-box.top)/step)+1)*lastCols);
  for(let i=first;i<end;i++)preview(cells[i],visible[i]);
  if(!first&&end===visible.length){grid.setAttribute('aria-busy','false');return}
  const rest=[];
  for(let i=0;i<cells.length;i++){
    if(i>=first&&i<end)continue;
    rest.push(i);nearViewport.observe(cells[i]);
  }
  grid.setAttribute('aria-busy','true');
  let cursor=0;
  function fill(){
    if(!body.isConnected)return;
    const deadline=performance.now()+6;
    do{
      const i=rest[cursor++];
      preview(cells[i],visible[i]);
      nearViewport.unobserve(cells[i]);
    }while(cursor<rest.length && performance.now()<deadline);
    if(cursor<rest.length)delayed=setTimeout(fill,12);
    else grid.setAttribute('aria-busy','false');
  }
  delayed=setTimeout(fill,live?130:35);
}
function openIcon(icon,push=true){
  hideHint();closePop();
  if(push||!returnTile)returnTile=icon.id;
  detail=icon;
  if(push)try{history.pushState({preview:true},'',makeURL())}catch{}
  const cell=document.querySelector('.cell[data-name="'+icon.id+'"]');
  if(cell)mark(cell);
  window.showIconDetail(icon,{...opts(icon.id),variant:variant(),lang:cfg.lang,ui,notify,
    icons:allIcons,catalog:{categories,collections,keywords},saved:id=>saved.has(id),toggle,
    close:()=>{
      detail=null;
      if(active==='saved')refresh();
      if(cell)mark(cell);
      if(history.state?.preview)history.back();else{sync();restoreTile()}
    },
    open:next=>{if(cell)cell.firstElementChild.removeAttribute('aria-pressed');detail=next;sync();openIcon(next,false)}
  });
}
function refresh(){
  const searching=!!query.trim(),group=groupIndex.get(active),grid=$('results');
  visible=searching?searchIcons(query):group?group.ids.map(id=>index.get(id)):active==='saved'?[...saved].map(id=>index.get(id)):allIcons;
  mixed.clear();
  $('clear-query').hidden=!query;
  document.querySelector('.lookup kbd').hidden=!!query;
  const heading=$('set-name');
  const nested=group===fresh||collections.includes(group);
  if(searching){
    heading.innerHTML='<span role="status"></span>';
    heading.firstChild.textContent=tr('全库搜索 · '+visible.length+' 个图标','All icons · '+visible.length+' results');
  }else if(nested){
    heading.innerHTML=`<button class="raised">${ui('arrow-left')}${tr('全部图标','All icons')}</button><strong>${categoryTitle()}</strong><span>${visible.length} ${tr('个图标','icons')}</span>`;
    heading.firstElementChild.onclick=()=>switchCat('');
  }else{
    heading.innerHTML=`<strong>${active?categoryTitle():tr('全部图标','All icons')}</strong><span>${visible.length}</span>`;
  }
  $('empty').hidden=visible.length>0;
  if(!visible.length){
    $('empty').innerHTML=ui(!searching&&active==='saved'?'bookmark':'search',36)+
      (!searching&&active==='saved'&&!saved.size?tr('还没有收藏图标','No saved icons'):tr('没有找到匹配的图标','No matching icons'))+
      `<button class="raised">${tr('查看全部图标','Show all icons')}</button>`;
    $('empty').querySelector('button').onclick=()=>$('home').click();
  }
  grid.classList.toggle('selecting',selecting);
  const fragment=document.createDocumentFragment();
  for(const icon of visible){
    const cell=document.createElement('div');cell.className='cell';cell.dataset.name=icon.id;
    cell.innerHTML=`<button class="tile" data-icon="${icon.id}" data-tip="${icon.id}"><span class="pic"></span><span class="name-badge"></span></button><button class="save-cell"></button>`;
    const tile=cell.firstElementChild;
    tile.querySelector('.name-badge').textContent=nameOf(icon);
    tile.setAttribute('aria-label',nameOf(icon)+' · '+icon.id);
    tile.onclick=()=>selecting?toggle(icon.id):openIcon(icon);
    tile.onpointerenter=e=>{if(e.pointerType!=='touch')motion(cell)};
    tile.onfocus=()=>{if(tile.matches(':focus-visible'))motion(cell)};
    cell.lastElementChild.onclick=()=>toggle(icon.id);
    mark(cell);fragment.append(cell);
  }
  grid.replaceChildren(fragment);paint();
  updateCounts();dock();
}
function toggle(id){
  if(saved.has(id))saved.delete(id);else saved.add(id);
  remember('bookmarks',[...saved]);
  if(active==='saved'&&!detail)return refresh();
  const cell=document.querySelector('.cell[data-name="'+id+'"]');if(cell)mark(cell);
  dock();
}
function toggleSelecting(){
  selecting=!selecting;$('results').classList.toggle('selecting',selecting);
  for(const cell of $('results').children)mark(cell);
  updateCounts();dock();
}
function dock(){
  const bar=$('dock');bar.replaceChildren();
  if(!saved.size&&!selecting&&!mobile.matches)return;
  bar.innerHTML=`<div class="dockbar">
    <button id="mobile-nav" class="plain mobile-only" aria-expanded="false"><span>${categoryTitle()}</span><em>${visible.length}</em>${ui('chevron-up')}</button>
    ${(selecting||saved.size)&&mobile.matches?'<span class="sep"></span>':''}
    ${selecting?`<button id="select-all" class="plain">${tr('全选','All')}</button>`:''}
    ${saved.size?`<button id="saved-list" class="plain">${ui('bookmark-fill')}${saved.size}</button><button class="btn" id="download-saved" aria-expanded="false">${ui('download')}${tr('下载','Export')}</button>`:''}
    ${selecting||saved.size?navButton('exit-many','close',selecting?tr('完成多选','Done'):tr('管理收藏','Manage collection')):''}
  </div>`;
  $('mobile-nav').onclick=e=>pop(e.currentTarget,'categories',navContent(),'center');
  if(selecting)$('select-all').onclick=()=>{
    const all=visible.every(icon=>saved.has(icon.id));
    visible.forEach(({id})=>{if(all)saved.delete(id);else saved.add(id)});
    remember('bookmarks',[...saved]);refresh();
  };
  if($('exit-many'))$('exit-many').onclick=e=>{
    if(selecting){toggleSelecting();$('select-many').focus({preventScroll:true});return;}
    if(pop(e.currentTarget,'list',`<button id="clear-saved" class="pop-row">${ui('trash')}${tr('清空图标收藏','Clear saved icons')}</button><button id="hide-dock" class="pop-row">${ui('close')}${tr('收起工具栏','Hide toolbar')}</button>`)){
      $('clear-saved').onclick=()=>{closePop();saved.clear();remember('bookmarks',[]);refresh()};
      $('hide-dock').onclick=()=>{closePop();bar.querySelectorAll(':scope .dockbar > :not(.mobile-only)').forEach(n=>n.remove());if(!mobile.matches)bar.replaceChildren()};
    }
  };
  if(saved.size){$('saved-list').onclick=()=>task('saved');$('download-saved').onclick=e=>batchPanel(e.currentTarget,true)}
}
let downloading=false;
function batchPanel(el,selection){
  const icons=selection?[...saved].map(id=>index.get(id)):visible;
  if(!icons.length||downloading)return;
  const choices={svg:'SVG',animated:tr('动态 SVG','Animated SVG'),png:'PNG',react:'React',vue:'Vue'};
  if(!pop(el,'list',`<h3>${selection?tr('下载收藏','Saved icons'):tr('下载当前结果','Download results')} · ${icons.length}</h3>`+
    Object.entries(choices).map(([id,text])=>`<button data-format="${id}" class="pop-row">${ui('download')}${text}<span>ZIP</span></button>`).join('')+
    `<hr><a class="pop-row" download href="review/viaim-dev320-24px.zip">${ui('folder')}${tr('全量三种样式','All styles')}<span>24 px</span></a>`))return;
  for(const b of bubble.querySelectorAll('button'))b.onclick=()=>{closePop(true);batch(icons,b.dataset.format)};
}
async function batch(icons,format){
  if(downloading)return;downloading=true;
  const style=variant(),items=icons.map(icon=>[icon,opts(icon.id)]);
  const files={};const progress=tr('打包中','Preparing');
  try{
    for(const [i,[icon,options]] of items.entries()){
      if(i%8===0){notify(progress+' '+i+' / '+items.length);await new Promise(resolve=>setTimeout(resolve,0))}
      const {filename,blob}=await window.iconFile(icon,style,options,format);
      files[filename]=new Uint8Array(await blob.arrayBuffer());
    }
    files['LICENSE.txt']=fflate.strToU8(MIT_NOTICE);
    const zipped=fflate.zipSync(files,{level:4});
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([zipped],{type:'application/zip'}));
    a.download='viaim-'+style+'-'+items.length+'-'+format+'.zip';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);notify(tr('已打包 ','Packaged ')+items.length+tr(' 个图标',' icons'));
  }catch(error){console.error(error);notify(tr('下载失败，请重试','Could not export icons'))}
  finally{downloading=false}
}
function render(){
  closePop();hideHint();header();footer();sidebar();swatches();measures();engine();modes();$('query').value=query;refresh();
  if(detail)openIcon(detail,false);
}
function runQuery(){
  if(query===$('query').value)return;
  const wasSearching=!!query.trim();
  query=$('query').value;
  if(!!query.trim()!==wasSearching)sidebar();
  window.scrollTo(0,0);
  refresh();sync();
}
$('query').oninput=e=>{if(!e.isComposing)runQuery()};
$('query').oncompositionend=runQuery;
$('clear-query').onclick=e=>{e.preventDefault();$('query').value='';$('query').dispatchEvent(new Event('input'));$('query').focus()};
body.addEventListener('keydown',e=>{
  if(detail||e.isComposing)return;
  if(e.key==='Escape'){
    if(anchor){e.preventDefault();closePop(true)}
    else if(query)$('clear-query').click();
    else if(selecting)toggleSelecting();
    else $('query').blur();
    return;
  }
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&e.target.tagName!=='INPUT'){
    e.preventDefault();closePop();$('query').focus();$('query').select();return;
  }
  const group=e.target.closest('.segment');
  if(group&&['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
    const keys=[...group.children],i=keys.indexOf(e.target),n=keys.length;
    const b=keys[e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowLeft'?-1:1)+n)%n];e.preventDefault();b.focus();b.click();
  }
});
window.addEventListener('resize',()=>{if(body.isConnected){closePop();hideHint();layout();axisUI()}});
mobile.addEventListener('change',()=>{if(body.isConnected)dock()});
function restoreTile(){
  if(returnTile)document.querySelector('.tile[data-icon="'+returnTile+'"]')?.focus({preventScroll:true});
}
let bookmarksChanged=false;
window.addEventListener('bookmarks-changed',event=>{
  if(event.detail==='icons'){
    for(const id of saved)if(!index.has(id))saved.delete(id);
    if(body.isConnected)refresh();else bookmarksChanged=true;
  }else if(body.isConnected)updateCounts();
});
fromURL();render();
return {
  saved(on){
    if(!on&&active!=='saved')return;
    window.closeIconDetail({silent:true});detail=null;
    switchCat(on?'saved':'');
  },
  history(){
    window.closeIconDetail({silent:true});fromURL();render();if(!detail)restoreTile();
  },
  leave(){
    closePop();hideHint();
    if(repaint){cancelAnimationFrame(repaint);repaint=0;sync()}
    stopPainting();
    window.closeIconDetail({silent:true});
  },
  resume({themeChanged,resized}){
    if(themeChanged)header();
    if(bookmarksChanged){bookmarksChanged=false;refresh()}else updateCounts();
    if(resized){layout();axisUI();dock()}
    if(detail)openIcon(detail,false);
    if(themeChanged||resized||$('results').getAttribute('aria-busy')==='true')paint(true);
  }
};
};
