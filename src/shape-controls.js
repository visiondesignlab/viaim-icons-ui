// Line family controls are multiples of the authored 24 px geometry.
function normalizeShape(shape = {}) {
  shape = shape || {};
  const limit = (value,min,max) => Number.isFinite(value) ? Math.max(min,Math.min(max,value)) : 1;
  return {
    roundness:limit(shape.roundness,0,1.5),
    curve:limit(shape.curve,.5,1.5),
    spacing:limit(shape.spacing,.75,1.25),
    cap:shape.cap==='butt' ? 'butt' : 'round'
  };
}

// Bend the interior grid while anchoring the outside keylines. All parts use
// the same continuous map, so a joint belongs to the same point on both paths.
function spaceCoordinate(value, spacing) {
  const distance = value - 12;
  const falloff = Math.max(0, 1 - Math.abs(distance) / 10);
  return value + (spacing - 1) * distance * falloff;
}

function distanceBetween(a, b) {
  return Math.hypot(a[0]-b[0], a[1]-b[1]);
}

// A rounded corner has two straight neighbours meeting at a virtual
// vertex. Leave freehand curves alone, including the tips of lobes.
function cornerVertex(edge,before,after) {
  const [ax,ay]=edge.start, [bx,by]=edge.end;
  const [cx,cy,dx=cx,dy=cy]=edge.controls;
  const ux=cx-ax, uy=cy-ay, vx=dx-bx, vy=dy-by;
  const det=ux*vy-uy*vx;
  if (Math.abs(det)<.0001) return;
  const t=((bx-ax)*vy-(by-ay)*vx)/det;
  if (t<.99 || t>2.5) return;
  // Both handles must follow the adjacent runs within ~8 degrees.
  const along=(x,y,a,b)=>a*x+b*y>=.99*Math.hypot(a,b)*Math.hypot(x,y);
  if (!along(ux,uy,ax-before.start[0],ay-before.start[1]) ||
      !along(vx,vy,bx-after.end[0],by-after.end[1])) return;
  return [ax+ux*t,ay+uy*t];
}

function reshapeCorners(edges, closed, amount) {
  // Measure shared runs before changing either end. Otherwise opposite
  // corners can get unequal radii when both grow into a short straight.
  const spans=edges.map(edge=>distanceBetween(edge.start,edge.end));
  for (let i=0; i<edges.length; i++) {
    const edge=edges[i];
    if (edge.type!=='Q' && edge.type!=='C') continue;
    const before=edges[i-1] || (closed && edges.at(-1));
    const after=edges[i+1] || (closed && edges[0]);
    if (before?.type!=='L' || after?.type!=='L') continue;
    const vertex=cornerVertex(edge,before,after);
    if (!vertex) continue;
    const [x,y]=vertex;
    const [ax,ay]=edge.start;
    const [bx,by]=edge.end;
    // A shorter side may have two corners sharing its available length.
    const startRoom=spans.at(i-1);
    const endRoom=spans[(i+1)%edges.length];
    const startRadius=distanceBetween(edge.start,vertex);
    const endRadius=distanceBetween(edge.end,vertex);
    if (!startRadius || !endRadius) continue;
    // Keep acute points inside the keyline, including while moving.
    const clearance=Math.min(x,y,24-x,24-y);
    const minimum=clearance<1.5 ? .7 : clearance<2 ? .5 : 0;
    const ratio=Math.min(Math.max(amount,minimum),1+startRoom/(2*startRadius),1+endRoom/(2*endRadius));
    edge.start[0]=x+(ax-x)*ratio;
    edge.start[1]=y+(ay-y)*ratio;
    edge.end[0]=x+(bx-x)*ratio;
    edge.end[1]=y+(by-y)*ratio;
    if (edge.type==='C') {
      edge.controls=edge.controls.map((value,i)=>vertex[i%2]+(value-vertex[i%2])*ratio);
    }
  }
}

function stylePath(d, shape) {
  const {roundness,curve,spacing}=shape;
  if (roundness===1 && curve===1 && spacing===1) return d;
  // Work with absolute coordinates. H/V become straight edges and S is
  // expanded so that later edits never change an implicit reflected handle.
  const source=SvgPath(d).abs().unshort();
  // Move a circular landmark as a unit. Warping individual control
  // points would turn dots, lenses and dials into rounded rectangles.
  const [start,a,b,end]=source.segments;
  if(source.segments.length===4 && a[0]==='A' && b[0]==='A' && end[0]==='Z'
     && a[1]===a[2] && a[1]===b[1] && start[2]===a[7]){
    if(spacing===1)return d;
    const x=(start[1]+a[6])/2, y=start[2];
    const dx=spaceCoordinate(x,spacing)-x, dy=spaceCoordinate(y,spacing)-y;
    return source.translate(dx,dy).round(4).toString();
  }
  if (spacing!==1) source.unarc();
  const output=[];
  const edges=[];
  let first, last;
  function finish(closed) {
    if (!first) return;
    if (closed && distanceBetween(first,last)>.00001) {
      edges.push({type:'L',start:last,end:first});
    } else if (closed && edges.length) {
      edges.at(-1).end=first;
    }
    if (roundness!==1) reshapeCorners(edges,closed,roundness);
    output.push(['M',...first]);
    for (const {type,start,end,controls} of edges) {
      // Handle length controls curvature independently of the corner radius.
      if ((type==='Q' || type==='C') && roundness===0 && start[0]===end[0] && start[1]===end[1]) {
        continue;
      } else if (type==='Q' && curve!==1) {
        const k=2/3+(1-curve)*.48;
        const [x,y]=controls;
        output.push(['C',
          start[0]+(x-start[0])*k,start[1]+(y-start[1])*k,
          end[0]+(x-end[0])*k,end[1]+(y-end[1])*k,...end]);
      } else if (type==='C' && curve!==1) {
        const k=1+(1-curve)*.24;
        const [x,y,u,v]=controls;
        output.push(['C',
          start[0]+(x-start[0])*k,start[1]+(y-start[1])*k,
          end[0]+(u-end[0])*k,end[1]+(v-end[1])*k,...end]);
      } else {
        output.push([type,...(controls || []),...end]);
      }
    }
    if (closed) output.push(['Z']);
    first=null;
    edges.length=0;
  }
  for (const segment of source.segments) {
    let [type,...params]=segment;
    if (type==='M') {
      finish(false);
      first=last=params;
    } else if (type==='Z') {
      finish(true);
    } else {
      if (type==='H') { params.push(last[1]); type='L'; }
      if (type==='V') { params.unshift(last[0]); type='L'; }
      const end=params.slice(-2);
      edges.push({type,start:last,end,controls:params.slice(0,-2)});
      last=end;
    }
  }
  finish(false);
  if (spacing!==1) {
    for (const segment of output) {
      for (let i=1; i<segment.length; i++) {
        segment[i]=spaceCoordinate(segment[i],spacing);
      }
    }
  }
  source.segments=output;
  return source.round(4).toString();
}

// Sharper corners, expanded gaps and wide pens need extra room at the
// peak of a swing. Set the geometry in slightly, leaving pen widths and
// the 24-unit viewBox unchanged throughout the motion.
function fitPath(d,shape) {
  if (!(shape.stroke>1.9)) return d;
  const strength=Math.min(1,Math.max(Math.abs(shape.roundness-1),
    2*Math.abs(shape.curve-1),4*Math.abs(shape.spacing-1)));
  const inset=.07*(shape.stroke-1.9)*strength;
  if (!inset)return d;
  return SvgPath(d).scale(1-inset).translate(12*inset,12*inset).round(4).toString();
}

function styleGlyph(glyph,shape) {
  if (!shape || (shape.roundness===1 && shape.curve===1 && shape.spacing===1)) return glyph;
  const parts=glyph.parts.map(part=>{
    // The file suffixes have calibrated letterspacing, and outlined
    // numbers are type rather than contours. Respect both at every size.
    const keep=part.maxWidth || (part.kind==='solid' && !part.d.includes('A'));
    return {...part,d:fitPath(keep?part.d:stylePath(part.d,shape),shape)};
  });
  return {...glyph,parts};
}

// These three motions redraw a path, while all the others only move the
// original groups. Apply the same geometry to those newly drawn frames.
function styleMotion(svg,glyph,shape,pose) {
  if (!['branch','flag','levels'].includes(glyph.motion)) return pose;
  const indices=glyph.motion==='levels' ? glyph.moving : [glyph.moving[0]];
  const paths=indices.map(i=>svg.querySelector('[data-l="p'+i+'"] path'));
  return t=>{
    pose(t);
    if (t<=0 || t>=1) return;
    for (const path of paths) path.setAttribute('d',fitPath(stylePath(path.getAttribute('d'),shape),shape));
  };
}
