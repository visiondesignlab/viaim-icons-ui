IconSite.pages.studio = function initStudio(){
const body=document.body;
const $=id=>body.isConnected?document.getElementById(id):body.querySelector('#'+id);
const commonGroups={'浏览与组织':['search','filter','arrow-up-down','folder','bookmark','calendar'],'界面操作':['plus','arrow-left','chevron-right','x','check','settings','more-horizontal'],'编辑与交付':['pencil','copy','share','link','download','upload','trash'],'播放控制':['play','pause','stop']};
for(const icon of COMMON)icon.category ||= Object.keys(commonGroups).find(key=>commonGroups[key].includes(icon.id));
const state={icon:BUSINESS[0],filter:'全部',variant:'line',size:24,stroke:2,color:'#343731',duration:900,format:'动态 SVG'};
$('play').className='raised';
$('play').innerHTML=IconSite.ui('play',18);
$('save').className='btn export-action';
state.color=recommendedInk();
function refreshSlide(el){el.style.setProperty('--p',(el.value-el.min)/(el.max-el.min)*100+'%')}
const viewPreset = new URLSearchParams(location.search).get('view');
if(viewPreset==='dev320-24'){
  Object.assign(state,{size:24});
} else if(viewPreset==='business-recommended-24'){
  Object.assign(state,{filter:'viaim 业务',size:24});
} else if(viewPreset==='business-line-24'){
  Object.assign(state,{filter:'viaim 业务',variant:'line',size:24,color:'#FF3B0F'});
}
const catalog=viewPreset==='dev320-24' ? allIcons.filter(icon=>icon.sourceRows?.length) : allIcons;
const searchIcons=createIconSearch(catalog,buildBrowseCatalog(catalog));
const initialId=new URLSearchParams(location.search).get('icon');
const initialIcon=catalog.find(icon=>icon.id===initialId);
if(initialIcon){state.icon=initialIcon;}
const variants={layered:'分层动态',bulk:'双色面性',line:'线性',duo:'线性双色'};
const initialStyle=new URLSearchParams(location.search).get('style');
if(Object.hasOwn(variants,initialStyle))state.variant=initialStyle;
const colorOptions=['#FF3B0F','#343731','#546CC3','#19755C'];
let selectionDrawing;
function button(text,pressed,click){
  const el=document.createElement('button');el.type='button';el.textContent=text;
  el.setAttribute('aria-pressed',pressed);el.onclick=click;return el;
}
function choices(host,items,current,set){
  host.replaceChildren(...items.map(([key,label])=>button(label,key===current,()=>set(key))));
}
function recommendedInk(){return document.documentElement.classList.contains('dark')?'#E1E3DB':'#343731';}
function changeStyle(key,controls){
  const url=new URL(location.href);url.searchParams.set('style',key);IconSite.replaceURL(url);
  state.variant=key;
  renderInspector();renderGallery();
  $(controls).querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
}
function play(drawing=selectionDrawing,duration=state.duration,explicit=false){
  if(!drawing || (!explicit && matchMedia('(prefers-reduced-motion:reduce)').matches))return;
  cancelAnimationFrame(drawing.frame);
  const start=performance.now();
  function tick(now){
    if(!drawing.svg.isConnected)return;
    const t=Math.min(1,(now-start)/duration);drawing.pose(t);
    if(t<1)drawing.frame=requestAnimationFrame(tick);
  }
  drawing.frame=requestAnimationFrame(tick);
}
function preview(){
  if(selectionDrawing)cancelAnimationFrame(selectionDrawing.frame);
  selectionDrawing=drawOnce($('large'),state.icon,state.variant,state);
  selectionDrawing.svg.setAttribute('width',state.size);selectionDrawing.svg.setAttribute('height',state.size);
  $('sizeValue').value=state.size+' px';$('strokeValue').value=state.stroke+' px';$('speedValue').value=state.duration+' ms';
  for(const id of ['size','stroke','speed'])refreshSlide($(id));
  $('notice').textContent='';
}
function renderSources(icon){
  const rows=icon.sourceRows || [];
  const details=$('sources');
  details.hidden=!rows.length;
  if(!rows.length)return;
  details.querySelector('summary').textContent='3.2.0 来源 · '+rows.length+' 条';
  const host=$('sourceRows');
  host.replaceChildren();
  for(const row of rows){
    const entry=document.createElement('div');
    const title=document.createElement('strong');
    title.textContent=row.label;
    const code=document.createElement('code');code.textContent=row.id;
    const meta=document.createElement('small');
    meta.textContent=[row.source,row.target,row.module,row.evidence].filter(Boolean).join(' · ');
    entry.append(title,code,meta);
    if(row.keys.length>1){
      const related=document.createElement('div');related.className='choices related';
      for(const key of row.keys){
        const candidate=allIcons.find(x=>x.id===key);
        if(candidate)related.append(button(candidate.name,candidate===icon,()=>selectIcon(candidate)));
      }
      entry.append(related);
    }
    host.append(entry);
  }
}
function renderInspector(){
  const icon=state.icon;
  $('name').textContent=icon.name;$('stageId').textContent=icon.id;$('category').textContent=icon.category;
  $('kind').textContent=isCommonIcon(icon)?'通用操作':'viaim 业务';
  $('usage').textContent=icon.use || icon.sourceRows?.find(r=>r.source==='本地资源')?.label || '适用于'+icon.category+'中的「'+icon.name+'」操作。';
  renderSources(icon);
  const family=state.variant==='duo'?'line':state.variant;
  $('variants').replaceChildren(...['line','bulk','layered'].map(id=>{
    const el=button(variants[id],family===id,()=>changeStyle(id,'variants'));
    const sample=document.createElement('span');
    const {svg}=drawOnce(sample,icon,id,state);
    svg.setAttribute('width',32);svg.setAttribute('height',32);
    el.prepend(sample);return el;
  }));
  $('strokeRow').hidden=family!=='line';
  $('lineColorRow').hidden=family!=='line';
  $('layerPenRow').hidden=family!=='layered';
  $('layerPenRow').querySelector('b').textContent=layeredOutlineWidth+' px';
  $('galleryStroke').closest('.gallery-field').hidden=family!=='line';
  choices($('lineColors'),[['line','单色'],['duo','双色线']],state.variant,key=>changeStyle(key,'lineColors'));
  $('size').value=state.size;$('speed').value=state.duration;$('stroke').value=state.stroke;$('color').value=state.color;
  $('colors').replaceChildren(...colorOptions.map(value=>{
    const el=button('',state.color.toUpperCase()===value,()=>{state.color=value;renderInspector();renderGallery();});
    el.className='swatch';el.style.setProperty('--swatch',value);el.setAttribute('aria-label','颜色 '+value);return el;
  }));
  choices($('formats'),['动态 SVG','SVG','PNG','React','Vue'].map(s=>[s,s]),state.format,v=>{state.format=v;renderInspector();});
  $('save').innerHTML=IconSite.ui('download')+'下载 '+state.format;preview();
}
function selectIcon(icon){
  const previous=body.querySelector('.tile[aria-pressed=true]');
  previous?.setAttribute('aria-pressed','false');
  state.icon=icon;
  body.querySelector('.tile[data-icon="'+icon.id+'"]')?.setAttribute('aria-pressed','true');
  renderInspector();
  document.querySelector('[data-icon="'+icon.id+'"]')?.focus({preventScroll:true});
  const url=new URL(location.href);url.searchParams.set('icon',icon.id);IconSite.replaceURL(url);
  if(matchMedia('(max-width:800px)').matches){
    $('return-gallery').focus({preventScroll:true});
    $('inspector').scrollIntoView({block:'start'});
  }
}
$('return-gallery').onclick=()=>{
  const target=document.querySelector('.tile[aria-pressed=true]')||$('query');
  target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
};
let galleryObserver;
function renderGallery(){
  galleryObserver?.disconnect();
  const draws=new WeakMap();
  galleryObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      draws.get(entry.target)?.();
      galleryObserver.unobserve(entry.target);
    }
  },{rootMargin:'240px'});
  const query=$('query').value.trim().toLowerCase();
  const commonCount=catalog.filter(isCommonIcon).length;
  const categories=[['全部',catalog.length],['viaim 业务',catalog.length-commonCount],['通用操作',commonCount]];
  $('clear-query').hidden=!query;
  document.querySelector('.query-box kbd').hidden=!!query;
  const controls=categories.map(([key,n])=>[key,key+' '+n]);
  choices($('filters'),controls,state.filter,key=>{
    state.filter=key;
    $('query').value='';
    const url=new URL(location.href);
    url.searchParams.delete('q');
    if(url.href!==location.href)IconSite.replaceURL(url);
    renderGallery();$('filters').querySelector('[aria-pressed=true]').focus();
  });
  const host=$('results');host.replaceChildren();
  // Populate the whole first screen before the first paint, then draw upcoming rows on demand.
  const cardWidth=parseFloat(getComputedStyle(host).getPropertyValue('--card'));
  const cols=Math.max(1,Math.floor((host.clientWidth+10)/(cardWidth+10)));
  let immediate=cols*Math.ceil((innerHeight+120)/(gallerySize+76));
  const showCommon=state.filter==='通用操作';
  const icons=query?searchIcons(query):catalog.filter(icon=>state.filter==='全部'||showCommon===isCommonIcon(icon));
  if(!icons.length){host.textContent='没有匹配的图标。试试「录音」、search 或「编辑」。';return;}
  for(const label of ['viaim 业务图标','通用操作图标']){
    const group=icons.filter(icon=>isCommonIcon(icon)===(label==='通用操作图标'));
    if(!group.length)continue;
    const heading=document.createElement('div');heading.className='section-title';
    heading.innerHTML='<h2>'+label+'</h2><small>'+group.length+'</small>';
    const tiles=document.createElement('div');tiles.className='tiles';
    host.append(heading,tiles);
    for(const icon of group){
      const selected=icon===state.icon;
      const tile=button('',selected,()=>selectIcon(icon));tile.className='tile';tile.dataset.icon=icon.id;
      const pic=document.createElement('span');pic.className='pic';
      const name=document.createElement('b');name.textContent=icon.name;
      const id=document.createElement('code');for(const token of icon.id.match(/[^+-]+[+-]?/g) || [icon.id]){
        if(id.childNodes.length)id.append(document.createElement('wbr'));
        id.append(document.createTextNode(token));
      }
      tile.append(pic,name,id);tiles.append(tile);
      const variant=state.variant;
      const color=state.color;
      tile.dataset.variant=variant;
      let drawing;
      const draw=()=>drawing ||= drawOnce(pic,icon,variant,{...state,color});
      draws.set(tile,draw);
      if(immediate-- > 0)draw();else galleryObserver.observe(tile);
      tile.addEventListener('pointerenter',()=>{play(draw());});
      tile.addEventListener('focus',()=>{play(draw());});
    }
  }
}
function downloadBlob(blob,filename){
  const a=document.createElement('a');const url=URL.createObjectURL(blob);
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
async function rasterize(svg,size){
  const image=new Image();const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try{image.src=url;await image.decode();const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
    canvas.getContext('2d').drawImage(image,0,0,size,size);
    return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG 导出失败')),'image/png'));
  }finally{URL.revokeObjectURL(url);}
}
async function save(){
  const {icon,variant,format,size}=state;
  const options={...state};$('save').disabled=true;
  try{
    const moving=['动态 SVG','React','Vue'].includes(format);
    const svg=assetSvg(icon,variant,options,moving);
    let ext='svg',blob=new Blob([svg],{type:'image/svg+xml'});
    if(format==='PNG'){ext='png';blob=await rasterize(svg,size);}
    if(format==='React'||format==='Vue'){
      const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg).replaceAll("'",'%27');
      const snippet=format==='React'?'import React from "react";\n\nconst image = '+JSON.stringify(url)+';\nexport default function ViaimIcon({ size = '+size+', alt = "'+icon.name+'", ...props }) {\n  return <img src={image} width={size} height={size} alt={alt} {...props} />;\n}\n':
        '<script setup>\ndefineProps({size:{type:Number,default:'+size+'},alt:{type:String,default:"'+icon.name+'"}});\nconst image = '+JSON.stringify(url)+';\n</'+'script>\n<template><img :src="image" :width="size" :height="size" :alt="alt" /></template>\n';
      ext=format==='React'?'jsx':'vue';blob=new Blob([snippet],{type:'text/plain;charset=utf-8'});
    }
    downloadBlob(blob,'viaim-'+icon.id+'-'+variant+(moving?'-motion':'')+'-'+size+'.'+ext);
    $('notice').textContent='已生成 '+format+' · '+size+' px';
  }catch(err){$('notice').textContent='导出失败：'+err.message;console.error(err);}
  finally{$('save').disabled=false;}
}
let syncGalleryStroke;
let closeGalleryField;
let repositionGalleryField;
let strokeFrame;
function galleryField({id,label,min,max,step,presets,initial,apply}){
  const host=document.createElement('div');
  host.className='gallery-field';
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='gallery-trigger';
  const valueLabel=document.createElement('strong');
  trigger.append(label,valueLabel);trigger.insertAdjacentHTML('beforeend',IconSite.ui('chevron-down'));
  const panel=document.createElement('div');
  panel.className='gallery-popover';panel.id=id;panel.hidden=true;
  panel.setAttribute('role','group');panel.setAttribute('aria-label',label+'设置');
  trigger.setAttribute('aria-controls',id);trigger.setAttribute('aria-expanded','false');
  const buttons=document.createElement('div');buttons.className='choices';
  const adjust=document.createElement('div');adjust.className='gallery-adjust';
  const range=document.createElement('input');range.type='range';range.className='slide';
  Object.assign(range,{min,max,step});range.setAttribute('aria-label',label+'滑杆');
  const field=document.createElement('input');field.type='text';field.inputMode='decimal';
  field.setAttribute('aria-label',label+'像素值');
  const unit=document.createElement('span');unit.textContent='px';
  adjust.append(range,field,unit);panel.append(buttons,adjust);host.append(trigger,IconSite.wrapPopover(panel));
  $('galleryFields').append(host);
  let value=initial;
  function sync(next){
    value=next;valueLabel.textContent=next+' px';range.value=next;refreshSlide(range);field.value=next;
    for(const b of buttons.children)b.setAttribute('aria-pressed',Number(b.textContent)===next);
  }
  function commit(raw){
    const parsed=Number(raw);
    if(String(raw).trim()===''||!Number.isFinite(parsed)){sync(value);return;}
    const next=Math.max(min,Math.min(max,Math.round(parsed/step)*step));
    if(next!==value)apply(next);
    sync(next);
  }
  for(const preset of presets)buttons.append(button(String(preset),false,()=>commit(preset)));
  sync(initial);
  range.oninput=()=>commit(range.value);
  field.onchange=()=>commit(field.value);
  field.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();commit(field.value);}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();commit(value+(e.key==='ArrowUp'?step:-step));
    }
  };
  function close(restoreFocus=false){
    panel.hidden=true;trigger.setAttribute('aria-expanded','false');
    closeGalleryField=null;repositionGalleryField=null;
    if(restoreFocus)trigger.focus({preventScroll:true});
  }
  function position(){
    IconSite.placePopover(trigger,panel,300);
  }
  trigger.onclick=()=>{
    if(!panel.hidden){close();return;}
    closeGalleryField?.();
    panel.hidden=false;trigger.setAttribute('aria-expanded','true');position();
    closeGalleryField=close;repositionGalleryField=position;
  };
  host.addEventListener('keydown',e=>{
    const keys=[...buttons.children];
    if(e.target===trigger&&['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();if(panel.hidden)trigger.click();
      (e.key==='ArrowUp'?keys.at(-1):keys[0]).focus();return;
    }
    if(keys.includes(e.target)){
      const i=keys.indexOf(e.target),n=keys.length;
      const dest={Home:0,End:n-1,ArrowUp:(i+n-1)%n,ArrowLeft:(i+n-1)%n,ArrowDown:(i+1)%n,ArrowRight:(i+1)%n}[e.key];
      if(dest!=null){e.preventDefault();keys[dest].focus();}
    }
    if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close(true);}
  });
  host.addEventListener('focusout',e=>{if(!panel.hidden&&e.relatedTarget&&!host.contains(e.relatedTarget))close();});
  return sync;
}
const sizePreference='viaim.gallerySize';
let gallerySize=48;
try {
  const saved=Number(localStorage.getItem(sizePreference));
  if(saved>=16&&saved<=64&&saved%4===0)gallerySize=saved;
} catch {}
function setGallerySize(size){
  const results=$('results');
  results.style.setProperty('--gallery-size',size+'px');
  results.dataset.density=size>=56?'spacious':size>=36?'comfortable':'compact';
}
setGallerySize(gallerySize);
galleryField({id:'gallerySize',label:'预览尺寸',min:16,max:64,step:4,presets:[16,24,32,48],initial:gallerySize,apply:size=>{
  setGallerySize(size);
  try {localStorage.setItem(sizePreference,size);} catch {}
}});
syncGalleryStroke=galleryField({id:'galleryStroke',label:'线宽',min:.5,max:3,step:.25,presets:[1,1.5,2,2.5],initial:state.stroke,apply:stroke=>{
  state.stroke=stroke;$('stroke').value=stroke;preview();
  cancelAnimationFrame(strokeFrame);strokeFrame=requestAnimationFrame(()=>{strokeFrame=0;renderGallery()});
}});
body.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.gallery-field'))closeGalleryField?.();
});
window.addEventListener('resize',()=>repositionGalleryField?.());
window.addEventListener('scroll',()=>repositionGalleryField?.(),{passive:true});
$('save').onclick=save;$('play').onclick=()=>play(selectionDrawing,state.duration,true);
$('stage').addEventListener('pointerenter',()=>play());
function updateSearch(){
  const url=new URL(location.href);
  const value=$('query').value.trim();
  if(value)url.searchParams.set('q',value);
  else url.searchParams.delete('q');
  if(url.href!==location.href)IconSite.replaceURL(url);
  renderGallery();
}
$('query').oninput=e=>{if(!e.isComposing)updateSearch()};
$('query').oncompositionend=updateSearch;
$('query').onkeydown=e=>{
  if(e.key==='Escape'&&!e.isComposing){
    e.preventDefault();$('query').value='';updateSearch();
  }
};
for(const [key,id] of [['size','size'],['stroke','stroke'],['duration','speed']]){
  $(id).oninput=()=>{state[key]=Number($(id).value);if(key==='stroke')syncGalleryStroke(state.stroke);preview();};
  $(id).onchange=()=>{renderGallery();play();};
}
$('color').oninput=()=>{if(/^#[a-f\d]{6}$/i.test($('color').value)){
  state.color=$('color').value.toUpperCase();preview();renderGallery();
  for(const el of $('colors').children)el.setAttribute('aria-pressed',el.getAttribute('aria-label').endsWith(state.color));
}};
$('color').onblur=()=>{$('color').value=state.color;};
$('clear-query').onclick=()=>{$('query').value='';updateSearch();$('query').focus()};
body.addEventListener('icon-theme',e=>{
  if(state.color===(e.detail?'#343731':'#E1E3DB'))state.color=recommendedInk();
  renderInspector();renderGallery();
});
body.addEventListener('keydown',event=>{if(event.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){event.preventDefault();$('query').focus();}});
$('query').value=new URLSearchParams(location.search).get('q') || '';
renderInspector();renderGallery();
return {
  history(){
    const params=new URLSearchParams(location.search);
    $('query').value=params.get('q')||'';
    state.icon=catalog.find(icon=>icon.id===params.get('icon'))||initialIcon||catalog[0];
    renderInspector();renderGallery();
  },
  leave(){
    closeGalleryField?.();
    if(strokeFrame){cancelAnimationFrame(strokeFrame);strokeFrame=0;renderGallery()}
  },
  resume({themeChanged}){
    IconSite.iconModes(true);
    if(themeChanged)body.dispatchEvent(new CustomEvent('icon-theme',{detail:document.documentElement.classList.contains('dark')}));
  }
};
};
