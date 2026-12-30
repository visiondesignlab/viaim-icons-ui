// Each symbol has one 24-unit drawing. Style adapters preserve its part order,
// anchor points and openings, including when the same part is animated.
const glyphs = new Map();
const layeredOutlineWidth = 2;

function registerGlyphs(define) {
  function add(id, parts, motion='pulse', moving) {
    if (glyphs.has(id)) throw Error('Duplicate glyph: '+id);
    if (!parts.length || parts.some(p=>!p.d)) throw Error('Missing paths: '+id);
    const indices = moving ?? parts.map((_,i)=>i);
    if (indices.some(i=>!parts[i])) throw Error('Invalid motion target: '+id);
    glyphs.set(id,{id,parts,motion,moving:indices});
  }
  const plate = (d,tone='light') => ({kind:'plate',d,tone,width:2});
  const line = (d,tone='ink',width=2) => ({kind:'line',d,tone,width});
  // Signed travel at each end of a waveform bar. Keep the stroke constant
  // and move the endpoints within the space available to that particular bar.
  const bar = (x,top,bottom,travel,tone='ink') => ({
    ...line('M'+x+' '+top+'V'+bottom,tone),travel
  });
  const solid = (d,tone='ink') => ({kind:'solid',d,tone});
  const dot = (x,y,r=1.2,tone='ink') => solid(circ(x,y,r),tone);
  const box = (x,y,w,h,r=3) => rr(x,y,w,h,Math.min(w/2,h/2,r));
  define({add,plate,line,bar,dot,solid,box,circle:circ});
}
