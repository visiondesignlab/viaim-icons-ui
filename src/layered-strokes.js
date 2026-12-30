// Widths are expressed in the studio's 24-unit output canvas. Kubai clips
// half of an outside outline with a mask, so it needs a double-width pen.
const layeredOutlineWidth = 2;
const layeredDetailWidth = 1;

const nativeRims = new WeakMap();

function normalizeLayeredStrokes(body, nativeMaster) {
  const viewportScale = 24 / body.viewBox.baseVal.width;
  const transforms = new Map([[body, new DOMMatrix().scale(viewportScale)]]);
  function matrixFor(node) {
    if (transforms.has(node)) return transforms.get(node);
    const parent = matrixFor(node.parentElement);
    const local = node.transform?.baseVal.consolidate()?.matrix;
    const matrix = local ? parent.multiply(local) : parent;
    transforms.set(node, matrix);
    return matrix;
  }

  // An open stroke on the background (a microphone stand, flagpole, cable)
  // forms the silhouette too. Test against the actual filled plates in their
  // own coordinates, so lettering and marks inside a plate keep their detail pen.
  const shapes = [...body.querySelectorAll('path,circle,ellipse,line,polyline,polygon,rect')]
    .filter(shape=>!shape.closest('defs') && !shape.hasAttribute('data-under'));
  let exposed=nativeMaster && nativeRims.get(nativeMaster);
  if(nativeMaster && !exposed){
    exposed=new Set();
    // Downloads also render off-DOM. Chrome needs a connected SVG for length
    // measurements of primitives such as a stroked circle.
    const ruler=document.createElementNS(SVG_NS,'svg');
    ruler.style.cssText='position:fixed;left:-9999px;width:24px;height:24px;visibility:hidden';
    document.body.append(ruler);
    const context=document.createElement('canvas').getContext('2d');
    const plates=shapes.filter(p=>p.getAttribute('mask')?.startsWith('url(#ol-'))
      .map(path=>({contour:new Path2D(path.getAttribute('d')),rule:path.getAttribute('fill-rule')||'nonzero',inverse:matrixFor(path).inverse()}));
    shapes.forEach((path,i)=>{
      if(path.getAttribute('mask') || !path.closest('[stroke]') || !path.getTotalLength)return;
      const sample=path.cloneNode(false);
      ruler.replaceChildren(sample);
      const length=sample.getTotalLength();
      if(!length)return;
      const local=matrixFor(path);
      for(let j=0;j<12;j++){
        const point=local.transformPoint(sample.getPointAtLength((j+.5)*length/12));
        if(!plates.some(p=>{
          const localPoint=p.inverse.transformPoint(point);
          return context.isPointInPath(p.contour,localPoint.x,localPoint.y,p.rule);
        })){
          exposed.add(i);
          break;
        }
      }
    });
    ruler.remove();
    nativeRims.set(nativeMaster,exposed);
  }
  for (const [index,shape] of shapes.entries()) {
    const stroke = shape.closest('[stroke]')?.getAttribute('stroke');
    if (!stroke || stroke === 'none') continue;
    const outline = shape.getAttribute('mask')?.startsWith('url(#ol-');
    const rim = exposed?.has(index) || shape.closest('[data-n^="rim"]');
    if(rim)shape.setAttribute('data-rim','');
    const width = outline ? 2 * layeredOutlineWidth : rim ? layeredOutlineWidth : layeredDetailWidth;
    const {a,b,c,d} = matrixFor(shape);
    const sx = Math.hypot(a,b), sy = Math.hypot(c,d);
    if (Math.abs(a*d-b*c) < 1e-8) continue; // An edge-on layer has no visible surface.
    if (Math.abs(sx-sy) < 1e-6 && Math.abs(a*c+b*d) < 1e-6) {
      shape.setAttribute('stroke-width', String(width/sx));
    } else {
      // A scalar correction cannot fix anisotropic motion. Transform the
      // contour into pen space; keep its original mask in the original space.
      let contour = shape.getAttribute('d');
      if (shape.localName === 'circle' || shape.localName === 'ellipse') {
        const x=shape.cx.baseVal.value, y=shape.cy.baseVal.value;
        const rx=(shape.r || shape.rx).baseVal.value, ry=(shape.r || shape.ry).baseVal.value;
        contour = `M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
      }
      if (!contour) throw new Error('Unsupported animated stroke: '+shape.localName);
      const frame=document.createElementNS(SVG_NS,'g');
      const path=document.createElementNS(SVG_NS,'path');
      for (const {name,value} of shape.attributes) {
        if (['transform','mask','clip-path'].includes(name)) frame.setAttribute(name,value);
        else if (!['d','cx','cy','r','rx','ry'].includes(name)) path.setAttribute(name,value);
      }
      const linear=new DOMMatrix([a,b,c,d,0,0]);
      path.setAttribute('d',SvgPath(contour).matrix([a,b,c,d,0,0]).round(5).toString());
      path.setAttribute('transform',linear.inverse().toString());
      path.setAttribute('stroke-width',String(width));
      frame.append(path);
      shape.replaceWith(frame);
    }
  }
}
