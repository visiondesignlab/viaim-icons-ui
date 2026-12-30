// Product symbols share one set of landmarks at 24 px. Rounded ends retain
// their optical overshoot, while straight edges rest on whole pixels.
registerGlyphs(({add,plate,line,box,circle})=>{
  const mirror = d=>SvgPath(d).matrix([-1,0,0,1,24,0]).round(3).toString();
  // The silicone sleeve has a curved joint, not a second keyline.
  // For a two-colour face it is a complete patch up to the outside edge.
  const bud = 'M6.4 4.15C7.45 2.3 9.6 2.05 11.3 3C12.65 3.75 13 5.35 13 7.5V19.25A2.25 2.25 0 0 1 8.5 19.25V12.25C5.9 13.3 3.45 12.4 2.65 10C1.85 7.55 3.15 5.2 6.4 4.15Z';
  const seam = 'M6.4 4.15Q6.2 6.85 8.5 12.25';
  const cap = 'M6.4 3.35Q6.15 6.6 8.8 12.95C5.8 14.1 2.85 13.1 1.94 10.24C.96 7.25 2.65 4.32 6.4 3.35Z';
  function ear(orient=d=>d) {
    return [plate(orient(bud)),{...line(orient(seam),'mid'),bulkPath:orient(cap)}];
  }
  add('flash-record',[
    ...ear(),line('M17 8V12'),line('M21.5 6V14')
  ],'levels',[2,3]);
  for(const side of ['left','right']) {
    const orient = d=>side==='left'?d:mirror(d);
    const centred = d=>orient(SvgPath(d).translate(4,0).round(3).toString());
    add('earbud-'+side,ear(centred),'swing');
    add('channel-'+side,[
      ...ear(orient),
      line(orient('M17 8Q18.5 10.5 17 13')),
      line(orient('M20.25 5.5Q23.25 10.5 20.25 15.5'))
    ],'radiate',[2,3]);
  }
  const smallBud = 'M5.2 4.45C7.4 2.85 10 4.15 10 7V18.25A2 2 0 0 1 6 18.25V12C3.8 12 2.25 10.55 2.25 8.5C2.25 6.55 3.35 5.45 5.2 4.45Z';
  add('earbuds',[plate(smallBud),plate(mirror(smallBud),'mid')],'pair');
  add('channel-pair',[
    line('M5 5C1.4 8.7 1.4 15.3 5 19','mid'),
    line('M19 5C22.6 8.7 22.6 15.3 19 19','mid'),
    line('M8 9V15'),line('M12 6V18'),line('M16 9V15')
  ],'levels',[2,3,4]);
  // Extend each earbud behind the front lip for the entire lift.
  add('device-case',[
    plate('M4 11V7A3 3 0 0 1 10 7V11Z','mid'),
    plate('M14 11V7A3 3 0 0 1 20 7V11Z','mid'),
    plate('M5 9H19Q22 9 22 12V15Q22 21 16 21H8Q2 21 2 15V12Q2 9 5 9Z'),
    line('M10 15H14')
  ],'liftBuds',[0,1]);

  add('field-record',[
    plate('M8 6.75A4 4 0 0 1 16 6.75V10A4 4 0 0 1 8 10Z'),
    line('M4 10A8 8 0 0 0 20 10M12 18V22M8 22H16'),
    line('M11.5 8H12.5')
  ],'speak',[0,2]);
  add('call-record',[
    plate('M3.1 4C2.5 4.5 2.35 5.5 2.6 6.8C4.3 14.6 9.5 19.7 17.2 21.4C18.5 21.65 19.5 21.5 20 20.9L21.35 18.6Q22.15 17.2 20.7 16.3L16.8 14.2Q15.7 13.6 14.7 14.6L13.2 16.05Q9.55 14.35 7.95 10.8L9.4 9.3Q10.4 8.3 9.8 7.2L7.7 3.3Q6.8 1.85 5.4 2.65Z'),
    line('M14 5.5V8.5'),line('M18 3V11'),line('M22 5.5V8.5')
  ],'levels',[1,2,3]);
  add('time-marker',[
    plate('M5 3H19.5Q21 3 20.1 4.4L17.5 8.5L20.1 12.6Q21 14 19.5 14H5'),
    line('M5 3V21M2.5 21H7.5')
  ],'flag',[0]);
  add('live-transcript',[
    plate(box(3,4,18,16,4)),line('M7 10H17'),line('M7 14H13')
  ],'type',[2]);
  add('face-translate',[
    line('M8 2.5V5M2.5 5H14M11.5 5C10.7 10.8 7.2 14 2.5 16.5M5 8.5Q6.75 12 10 13.6','mid'),
    line('M11.5 21L16.25 8.5Q16.75 7.4 17.25 8.5L22 21M13.4 16H20')
  ],'translate');
  add('speaker-identify',[
    plate(circle(9,7,4)),
    plate('M2 21Q2 15 9 15Q16 15 16 21Z','mid'),
    line('M17 6.5V9.5'),line('M21 4.5V11.5')
  ],'levels',[2,3]);
  add('speech-rate',[
    plate('M3 11.5Q3 9 5.5 9H7L11.5 5.3Q13 4 13 6V18Q13 20 11.5 18.7L7 15H5.5Q3 15 3 12.5Z'),
    line('M17 8L21 12L17 16')
  ],'right',[1]);
  add('meeting-summary',[
    plate(box(4,2,16,20,3.5)),line('M8 8H16M8 12H16'),line('M8 16H12.5')
  ],'type',[2]);
  add('action-items',[
    plate('M9 5H7Q4 5 4 8V19Q4 22 7 22H17Q20 22 20 19V8Q20 5 17 5H15'),
    plate(box(8,2,8,5,1.75),'mid'),line('M8 14L10.75 16.75L16 11.5')
  ],'draw',[2]);
  add('record-space',[
    plate(box(3,4,18,16,4)),line('M3 12H7L9.5 15H14.5L17 12H21'),
    line('M9 8H15')
  ],'down',[2]);
  add('mind-map',[
    line('M7 12H12M17 7H14Q12 7 12 9V15Q12 17 14 17H17'),
    plate(box(2,9,6,6,1.8),'mid'),
    plate(box(16,4,6,6,1.8)),plate(box(16,14,6,6,1.8))
  ],'branch',[0,2,3]);
  add('git-branch',[
    line('M6 8V16M9 18Q18 18 18 7'),
    plate(circle(6,6,3),'mid'),plate(circle(6,18,3)),plate(circle(18,6,3))
  ],'up',[3]);
  add('assistant',[
    plate('M2 11C2 5.75 6.25 3 12 3C17.75 3 22 5.75 22 11C22 16.25 17.8 19 12 19H10L6 21.2Q5 21.75 5 20.6V17Q2 15.2 2 11Z'),
    line('M9 9V13M15 9V13')
  ],'look',[1]);
});
