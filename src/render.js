let sequence = 0;
runtime.palette = {colors:[],edges:[]};

function glyphPalette(color) {
  const [r,g,b]=rgb(color);
  const paper=(r*.21+g*.72+b*.07)>188 ? [28,30,32] : [255,255,255];
  const mix=amount=>hex([r,g,b].map((v,i)=>v+(paper[i]-v)*amount));
  return {ink:color,secondary:mix(.535),back:mix(.36),
    wash:mix(.95),middle:mix(.745),rear:mix(.565)};
}

function lineDrawing(glyph,variant,stroke,palette,shape,uid) {
  const layers=glyph.parts.map((p,i)=>({
    key:'p'+i, part:i, d:p.d, k:p.kind==='plate'?'shell':p.kind,
    cap:shape?.cap, lit:p.tone!=='ink', sc:p.width?Math.max(2/p.width,stroke/(p.maxWidth||Infinity)):1
  }));
  // A flat pen stops at the vertex. Keep the shared joint of two
  // differently coloured strokes complete, without rounding their free ends.
  if(shape?.cap==='butt' && glyph.id==='check'){
    const [a,b]=SvgPath(layers[0].d).abs().segments;
    const part=SvgPath(layers[1].d).abs();
    part.segments[0][0]='L';
    part.segments.unshift(['M',b[1]+.04*(a[1]-b[1]),b[2]+.04*(a[2]-b[2])]);
    layers[1].d=part.round(4).toString();
  }
  if(shape?.cap==='butt' && glyph.id==='time-marker'){
    const pole=SvgPath(layers[1].d).abs();
    pole.segments[0][2]-=stroke/2;
    layers[1].d=pole.round(4).toString();
  }
  // Preserve z-order even in two-colour mode. Sorting by colour would
  // move a foreground plate behind the element it is meant to cover.
  const group=document.createElementNS(SVG_NS,'g');
  const snap={o:layers};
  const markup=KubaiLine.lineMarkup({w:{2:snap}},{s:stroke,variant:'outline',colors:{dark:palette.ink}});
  group.innerHTML=markup.replaceAll('__K__',uid);
  if(shape?.roundness<=.3){
    for(const path of group.querySelectorAll('path[stroke-linejoin]')){
      path.setAttribute('stroke-linejoin','miter');
      path.setAttribute('stroke-miterlimit','1.5');
    }
  }
  if(variant==='duo'){
    const allSame=layers.every(p=>p.lit===layers[0].lit);
    layers.forEach((p,i)=>{
      if(allSame?i!==0:!p.lit)return;
      const path=group.querySelector('[data-l="p'+i+'"] path');
      path.setAttribute(p.k==='solid'?'fill':'stroke',palette.back);
    });
  }
  return group.innerHTML;
}

function gradient(id,colors,diagonal=false) {
  const direction=diagonal?'gradientUnits="userSpaceOnUse" x1="4" y1="3" x2="20" y2="21"':'x1="0" y1="0" x2="0" y2="1"';
  const stops=colors.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('');
  return '<linearGradient id="'+id+'" '+direction+'>'+stops+'</linearGradient>';
}

// Small flat accents for uninterrupted surfaces. They sit inside the same
// perimeter, without an extra tile or a detached status symbol.
const surfaceMarks = {
  badge: {d:circ(12,12,4.2)},
  bookmark: {d:'M9 7.75H15',width:2.2},
  checkbox: {d:rr(6.25,6.25,11.5,11.5,2.5)},
  circle: {d:circ(12,12,6.5)},
  cloud: {d:'M8.5 10.5Q9.8 7.5 12.25 7.5',width:2.35},
  filter: {d:'M9.6 13.2H14.4V18.6L9.6 21.5Z'},
  heart: {d:'M6.3 10Q6.6 7.3 9 7.4',width:2.3},
  'message-square': {d:'M7 10.5H14',width:2.3},
  navigation: {d:'M12 3L20.5 20.6L12 16.5Z'},
  phone: {d:'M3.5 8.75L9.3 6.7L10.2 8.9L8.7 11.7Z M13 15.3L15.2 13.7L17.25 14.2L15.3 20.9Z'},
  plane: {d:'M12 5V17',width:2.7},
  play: {d:'M9.25 8.85Q9.25 7.65 10.3 8.2L15.75 11.35Q16.85 12 15.75 12.65L10.3 15.8Q9.25 16.35 9.25 15.15Z'},
  'rectangle-horizontal': {d:rr(6,8,12,8,1.8)},
  square: {d:rr(6.25,6.25,11.5,11.5,2)},
  star: {d:'M12 7.4L13.6 10.5L17 11L14.5 13.4L15.1 16.7L12 15.1L8.9 16.7L9.5 13.4L7 11L10.4 10.5Z'},
  stop: {d:rr(7,7,10,10,2.25)},
  zap: {d:'M4.3 14.1L19.5 9.5L10.3 21.5L10.9 14.1Z'}
};

// Map the same anchors to the Kubai 16-unit surface grid. Never add a badge,
// tile or second object to distinguish a drawing from its line version.
function bulkDrawing(glyph,palette,uid) {
  const {parts}=glyph;
  const hasFace=parts.some(p=>p.kind==='plate');
  const hasLightFace=parts.some(p=>p.kind==='plate' && p.tone==='light');
  const tones=parts.map(p=>{
    if(p.kind==='plate')return p.tone==='mid' && hasLightFace?'a':'b';
    if(hasFace)return 'a';
    return p.tone==='ink'?'a':'b';
  });
  if(parts.length>1 && tones.every(t=>t===tones[0])) {
    tones[0]=tones[0]==='a'?'b':'a';
  }
  // Fine secondary lines need more contrast than large faces at 24 px.
  const secondary=hasFace?palette.secondary:palette.back;
  parts.forEach((p,i)=>{ if(p.bulkTone)tones[i]=p.bulkTone; });
  const layers=parts.map((p,i)=>({
    n:'p'+i,d:SvgPath(p.bulkPath || p.d).scale(2/3).round(4).toString(),tone:tones[i],
    sw:p.bulkPath ? 0 : p.kind==='line'?p.width*2/3:0
  }));
  const colors={a:palette.ink,b:secondary};
  let defs='';
  const mark=parts.length===1 && surfaceMarks[glyph.id];
  if(mark){
    layers[0].tone='b';
    layers.push({n:'accent',tone:'a',d:SvgPath(mark.d).scale(2/3).round(4).toString(),
      sw:mark.width?mark.width*2/3:0});
  }else if(parts.length===1){
    // Keep both limbs of a directional sign distinct with a hard colour stop.
    const id=uid+'-split';
    const upright=['chevron-right','chevron-left'].includes(glyph.id);
    const axis=upright ? 'x2="0" y2="16"' : 'x2="16" y2="0"';
    defs='<defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" '+axis+'>'+
      '<stop offset=".5" stop-color="'+secondary+'"/>'+
      '<stop offset=".5" stop-color="'+palette.ink+'"/></linearGradient></defs>';
    colors.a=colors.b='url(#'+id+')';
  }
  const group=document.createElementNS(SVG_NS,'g');
  group.innerHTML=KubaiStyles.duoMarkup({key:'custom',layers},{colors});
  if(mark){
    const plate=group.querySelector('[data-l="p0"]');
    plate.append(group.querySelector('[data-l="accent"]'));
  }
  // Match a face to its keyline without adding a dark outline. Its fold,
  // lid or clasp terminates inside the edge at every display scale.
  parts.forEach((part,i)=>{
    if(part.kind!=='plate')return;
    const face=group.querySelector('[data-l="p'+i+'"] path');
    face.setAttribute('stroke',face.getAttribute('fill'));
    face.setAttribute('stroke-width',1);
    face.setAttribute('stroke-linejoin','round');
  });
  return defs+'<g transform="scale(1.5)">'+group.innerHTML+'</g>';
}

function layeredDrawing(glyph,palette,uid) {
  // One centred contour for each plate. Its fill and pen are on the same
  // path, so neither the animated face nor an underlay can halve the width.
  // The plate supplies the depth. Fading the pen instead would make
  // a lower edge or a secondary limb look thinner than its neighbour.
  const master={
    svg(u) {
      return glyph.parts.map((p,i)=>{
        const fill=p.tone==='mid'?u.loS:u.upS;
        let paint;
        if(p.kind==='plate')paint='fill="'+fill+'" stroke="'+palette.ink+'" stroke-width="'+layeredOutlineWidth+'"';
        if(p.kind==='line')paint='fill="none" stroke="'+palette.ink+'" stroke-width="'+p.width+'"';
        if(p.kind==='solid')paint='fill="'+palette.ink+'"';
        return '<g data-n="p'+i+'"><path d="'+p.d+'" '+paint+' stroke-linecap="round" stroke-linejoin="round"/></g>';
      }).join('');
    },
    target(){return {};},
    draw(){}
  };
  const markup=KubaiStyles.renderInner(master,{k:uid,paint:{c:palette.ink,e:palette.ink},names:true});
  const contours=markup.slice(markup.indexOf('</defs>')+7);
  const paints=[
    ['upS-'+uid,[[0,palette.wash],[1,palette.middle]]],
    ['loS-'+uid,[[0,palette.middle],[1,palette.rear]]]
  ];
  const defs=paints.filter(([id])=>contours.includes('url(#'+id+')')).map(args=>gradient(...args));
  return '<defs>'+defs.join('')+'</defs>'+contours;
}

function makeDrawing(host,icon,variant,opts) {
  const source=glyphs.get(icon.id);
  if(!source)throw new Error('Missing artwork for '+icon.id);
  const stroke=Number.isFinite(opts.stroke)?Math.max(.25,Math.min(3,opts.stroke)):2;
  const useShape=variant!=='bulk' && variant!=='layered' && typeof styleGlyph==='function';
  const shape=useShape?{...normalizeShape(opts.shape),stroke}:null;
  const glyph=shape?styleGlyph(source,shape):source;
  const uid='v'+(++sequence);
  const palette=glyphPalette(opts.color);
  let markup;
  if(variant==='bulk')markup=bulkDrawing(glyph,palette,uid);
  else if(variant==='layered')markup=layeredDrawing(glyph,palette,uid);
  else markup=lineDrawing(glyph,variant,stroke,palette,shape,uid);
  host.innerHTML='<svg xmlns="'+SVG_NS+'" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+markup+'</svg>';
  const svg=host.firstElementChild;
  if(variant==='line' || variant==='duo')clipCoveredStrokes(svg,glyph,uid);
  let pose=animateGlyph(svg,source,variant);
  if(glyph!==source)pose=styleMotion(svg,source,shape,pose);
  return {svg,pose};
}

// A foreground plate hides only the paths behind it. Use a real transparent
// opening so the single-colour outline also works on coloured backgrounds.
function clipCoveredStrokes(svg,glyph,uid) {
  let defs;
  for(let i=1;i<glyph.parts.length;i++){
    const part=glyph.parts[i];
    if(part.kind!=='plate')continue;
    const front=svg.querySelector('[data-l="p'+i+'"]');
    const parent=front.parentNode;
    if(!defs)defs=svg.insertBefore(document.createElementNS(SVG_NS,'defs'),svg.firstChild);
    const clip=document.createElementNS(SVG_NS,'clipPath');
    clip.id=uid+'-cut'+i;
    const path=document.createElementNS(SVG_NS,'path');
    path.setAttribute('clip-rule','evenodd');
    path.setAttribute('d','M-60 -60H84V84H-60Z'+part.d);
    path.setAttribute('data-cut',i);
    clip.append(path);
    defs.append(clip);
    const under=document.createElementNS(SVG_NS,'g');
    under.setAttribute('clip-path','url(#'+clip.id+')');
    while(parent.firstChild!==front)under.append(parent.firstChild);
    parent.insertBefore(under,front);
  }
}

function drawOnce(host,icon,variant,opts) {
  const drawing=makeDrawing(host,icon,variant,opts);
  drawing.pose(0);
  return drawing;
}

function asStandalone(svg,size,name) {
  const clone=svg.cloneNode(true);
  clone.setAttribute('xmlns',SVG_NS);
  clone.setAttribute('width',size);
  clone.setAttribute('height',size);
  clone.removeAttribute('aria-hidden');
  clone.setAttribute('role','img');
  clone.setAttribute('aria-label',name);
  clone.removeAttribute('style');
  return clone;
}
const MIT_NOTICE = "MIT License\n\nCopyright (c) 2026 Kubai087 and the Kubai Icons contributors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n";
function assetSvg(icon,variant,opts,animated=false) {
  const drawing=drawOnce(document.createElement('div'),icon,variant,opts);
  const root=asStandalone(drawing.svg,opts.size,icon.name);
  if(animated){
    // Reuse identical frame subtrees, including gradients, using a local definition table.
    // Each frame gets its own mask identifiers so motion cannot affect a neighbouring frame.
    const frames=Math.max(16,Math.round(opts.duration/1000*32));
    const defs=document.createElementNS(SVG_NS,'defs');
    const prefix='viaim_'+icon.id.replaceAll('+','_')+'_'+variant+'_'+crypto.getRandomValues(new Uint32Array(1))[0]+'_';
    const rules=[];
    const shapes=new Map();
    root.replaceChildren(defs);
    for(let i=0;i<frames;i++){
      drawing.pose(i/(frames-1));
      const shot=asStandalone(drawing.svg,opts.size,icon.name);
      let frame=shot.innerHTML;
      const ids=[...shot.querySelectorAll('[id]')].map(node=>node.id);
      for(const id of ids) frame=frame.replaceAll('id="'+id+'"','id="'+prefix+'f'+i+'-'+id+'"').replaceAll('url(#'+id+')','url(#'+prefix+'f'+i+'-'+id+')');
      const g=document.createElementNS(SVG_NS,'g');
      g.innerHTML=frame;
      // Consecutive frames often share the same body paths.
      for(const el of [...g.children]){
        if(el.localName==='defs' || el.querySelector('[id]') || el.outerHTML.includes('url(#'))continue;
        const markup=el.outerHTML;
        if(!shapes.has(markup)){
          const key=prefix+'shape'+shapes.size;
          shapes.set(markup,key);
          const copy=el.cloneNode(true);copy.id=key;defs.append(copy);
        }
        const use=document.createElementNS(SVG_NS,'use');
        use.setAttribute('href','#'+shapes.get(markup));el.replaceWith(use);
      }
      // Use shared time boundaries. Independent negative offsets leave gaps
      // when the browser rounds adjacent delays to the same millisecond.
      const name=prefix+'frame'+i;
      const from=(100*i/frames).toFixed(7);
      const to=(100*(i+1)/frames).toFixed(7);
      rules.push('@keyframes '+name+'{'+from+'%{visibility:visible}'+to+'%{visibility:hidden}}.'+
        name+'{display:inline;visibility:hidden;animation:'+name+' '+opts.duration+'ms steps(1,end) infinite}');
      g.setAttribute('class',name);
      g.setAttribute('display',i===0?'inline':'none');
      root.append(g);
    }
    const style=document.createElementNS(SVG_NS,'style');
    style.textContent='@media(prefers-reduced-motion:no-preference){'+rules.join('')+'}';
    root.prepend(style);
  }
  if(icon.data){const meta=document.createElementNS(SVG_NS,'metadata');meta.textContent=MIT_NOTICE;root.prepend(meta);}
  root.querySelectorAll('*').forEach(el=>[...el.attributes].filter(a=>a.name.startsWith('data-')).forEach(a=>el.removeAttribute(a.name)));
  return new XMLSerializer().serializeToString(root);
}
