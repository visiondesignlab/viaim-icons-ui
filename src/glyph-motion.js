// All three styles use the same part indices. Static and animated downloads
// call the same pose function as the workbench, including the return motion.
function animateGlyph(svg,glyph,variant) {
  const k=variant==='bulk'?2/3:1;
  const groupKey=variant==='layered'?'data-n':'data-l';
  const moving=glyph.moving.map(i=>{
    const node=svg.querySelector('['+groupKey+'="p'+i+'"]');
    const cut=svg.querySelector('[data-cut="'+i+'"]');
    const path=node.querySelector('path');
    return {node,cut,path,d:path.getAttribute('d'),pen:+path.getAttribute('stroke-width')};
  });
  const move=(x,y)=>'translate('+f(x*k)+' '+f(y*k)+')';
  const rotate=(deg,x=12,y=12)=>'rotate('+f(deg)+' '+f(x*k)+' '+f(y*k)+')';
  function pose(t){
    const phase=Math.min(t,1-t)*2;
    const progress=EASE(Math.max(0,phase));
    const swing=Math.sin(phase*Math.PI*2)*Math.sin(phase*Math.PI);
    moving.forEach(({node,cut,path,d,pen},i)=>{
      let transform='', scale=1;
      if(phase>0){
        switch(glyph.motion){
          case 'up': transform=move(0,-progress);break;
          case 'down': transform=move(0,progress);break;
          case 'left': transform=move(-progress,0);break;
          case 'right': transform=move(progress,0);break;
          case 'tilt': transform=rotate(-8*progress);break;
          case 'seek-back': transform=rotate(-10*progress,12,12.5);break;
          case 'seek-forward': transform=rotate(10*progress,12,12.5);break;
          case 'swing': transform=rotate(9*swing);break;
          case 'turn':
            scale=1-.22*Math.abs(Math.sin(Math.PI*progress*2));
            transform=move(12,12)+' rotate('+f(180*progress)+') scale('+f(scale)+') '+move(-12,-12);
            break;
          case 'spin': transform=rotate(60*progress);break;
          case 'wave': transform=move(0,1.1*swing*(i%2?-1:1));break;
          case 'bounce': transform=move(0,-.7*progress+.18*swing);break;
          case 'look': transform=move(1.5*progress,0);break;
          case 'pair': transform=move(0,(i?1:-1)*progress);break;
          case 'liftBuds': transform=move(0,-1.25*progress);break;
          case 'speak': transform=move(0,-.65*progress);break;
          case 'radiate': transform=move((glyph.id==='channel-right'?-1:1)*progress*(i ? .48 : .24),0);break;
          case 'branch': {
            // Keep each end of the fork inside its node as the pair opens.
            const delta=progress*.9;
            if(i)transform=move(0,i===1?-delta:delta);
            else path.setAttribute('d',SvgPath('M7 12H12M17 '+f(7-delta)+'H14Q12 '+f(7-delta)+' 12 '+f(9-delta)+'V'+f(15+delta)+'Q12 '+f(17+delta)+' 14 '+f(17+delta)+'H17').scale(k).round(4).toString());
            break;
          }
          case 'translate': transform=move(0,(i?1:-1)*.7*swing);break;
          case 'levels': {
            const part=glyph.parts[glyph.moving[i]];
            const amount=(part.travel??((i%2?-1:1)*1.25))*progress;
            const [x,y,end]=part.d.match(/[.\d]+/g).map(Number);
            path.setAttribute('d','M'+f(x*k)+' '+f((y-amount)*k)+'V'+f((end+amount)*k));
            break;
          }
          case 'type':
          case 'draw':
            path.setAttribute('pathLength',1);
            // A resting checkmark, connector or underline must stay complete.
            const pull=glyph.motion==='type'?.34:.19;
            path.setAttribute('stroke-dasharray',f(1-pull*Math.sin(Math.PI*progress))+' 2');
            break;
          case 'flag':
            // Flex the free edge of the flag, keeping its hoist on the pole.
            const rise=f(1.55*swing);
            const flap='M5 3Q12 '+f(3+rise)+' 19.5 3Q21 3 20.1 4.4L17.5 8.5L20.1 12.6Q21 14 19.5 14Q12 '+f(14+rise)+' 5 14';
            path.setAttribute('d',SvgPath(flap).scale(k).round(4).toString());
            break;
          case 'pulse':
            scale=1-.075*progress;
            transform=move(12,12)+' scale('+f(scale)+') '+move(-12,-12);
            break;
        }
      }else{
        path.setAttribute('d',d);
        path.removeAttribute('stroke-dasharray');
      }
      if(pen)path.setAttribute('stroke-width',f(pen/f(scale)));
      for(const el of [node,cut]){
        if(!el)continue;
        if(transform)el.setAttribute('transform',transform);
        else el.removeAttribute('transform');
      }
    });
  }
  return pose;
}
