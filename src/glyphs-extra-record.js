// Recording and language tools, drawn on the same 24-unit grid as the gallery.
registerGlyphs(({add,plate,line,bar,box,circle,dot})=>{
  const wave=(x,y,heights,step=4)=>heights.map((h,i)=>line('M'+(x+i*step)+' '+(y-h/2)+'V'+(y+h/2)));
  const star=(x,y,r)=>SvgPath('M0 -6Q1 -1 6 0Q1 1 0 6Q-1 1 -6 0Q-1 -1 0 -6Z')
    .scale(r/6).translate(x,y).round(3).toString();
  const bubble='M2 20V8Q2 2 8 2H16Q22 2 22 8V13Q22 19 16 19H9L4 21.5Q2 22.5 2 20Z';
  const handset='M3.1 4C2.5 4.5 2.35 5.5 2.6 6.8C4.3 14.6 9.5 19.7 17.2 21.4C18.5 21.65 19.5 21.5 20 20.9L21.35 18.6Q22.15 17.2 20.7 16.3L16.8 14.2Q15.7 13.6 14.7 14.6L13.2 16.05Q9.55 14.35 7.95 10.8L9.4 9.3Q10.4 8.3 9.8 7.2L7.7 3.3Q6.8 1.85 5.4 2.65Z';
  add('media-record',[
    line('M6 21H18'),plate(box(2,3,20,14,4)),
    line('M10 7L15 10L10 13Z')
  ],'right',[2]);
  add('flash-call',[line('M20 2L16 6H22L18 10.5'),plate(handset)],'pulse',[0]);
  add('flash-mic',[
    line('M21 4L17.5 9H22L18.5 15'),
    line('M2 11A6 6 0 0 0 14 11M8 17V21M5 21H11'),
    plate(box(5,3,6,9,3))
  ],'speak',[0]);
  add('translation-record',[
    line('M2 19L7 5L12 19M4 14H10','mid'),
    bar(15,10,14,1),bar(18.5,6,18,-2),bar(22,9,15,1.5)
  ],'levels',[1,2,3]);
  add('assistant-record',[
    plate(bubble),line('M12 6V10M8 10A4 4 0 0 0 16 10M12 14V15')
  ],'pulse',[1]);
  add('transcript-optimize',[
    line('M3 5H10M3 12H9M3 19H20'),plate(star(17,8.5,5))
  ],'swing',[1]);
  add('microphone-access',[
    plate('M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5Z'),
    line('M12 7V10.5M8.5 11A3.5 3.5 0 0 0 15.5 11M12 14.5V17')
  ],'speak',[1]);
  const slider=()=>[line('M3 19H12M18 19H21'),plate(circle(15,19,3))];
  add('record-settings',[
    bar(4,6,10,1),bar(8,4,12,-2.5),bar(12,3,13,-1),bar(16,6,10,2),bar(20,6,10,-1),...slider()
  ],'levels',[0,1,2,3,4]);
  add('ai-settings',[...slider(),plate(star(12,7.5,5.25),'mid')],'swing',[2]);
  add('smart-title',[
    line('M3 8V5H12V8M7.5 5V20M4.5 20H10.5'),plate(star(18,12,4.25))
  ],'bounce',[1]);
  add('ai-play',[
    plate('M3 5Q3 1 6.5 3L20.5 10Q24 12 20.5 14L6.5 21Q3 23 3 19Z'),
    {...line('M10.25 8.5Q11.25 11 14 12Q11.25 13 10.25 15.5Q9.25 13 6.75 12Q9.25 11 10.25 8.5Z'),bulkPath:star(10.5,12,4.5)}
  ],'pulse',[1]);
  add('audio-convert',[
    line('M5 3H19L16 6M19 21H5L8 18','mid'),
    bar(4,10,14,1),bar(8,10,14,-1),bar(12,8,16,.5),bar(16,10,14,-1),bar(20,10,14,1)
  ],'levels',[1,2,3,4,5]);
  add('audio-group',[
    line('M6 21H18'),plate(box(3,3,18,14,4)),...wave(8,10,[3,6,3])
  ],'levels',[2,3,4]);
  add('split-speaker',[
    line('M5.75 16.25L3 19L5.75 21.75M3 19H21M18.25 16.25L21 19L18.25 21.75'),
    line('M6.5 13Q8 11.5 12 11.5Q16 11.5 17.5 13'),
    plate(circle(12,5.25,2.75))
  ],'speak',[1,2]);
  const retry='M4 6A10 10 0 1 1 4 18M4 2V6H7.25';
  add('retry-speaker',[
    line(retry),line('M8 16Q9 14.75 12.5 14.75Q16 14.75 17 16'),
    plate(circle(12.5,9,2.5))
  ],'tilt',[0]);
  add('language-detect',[
    line('M3 8V5Q3 3 5 3H8M16 3H19Q21 3 21 5V8M3 16V19Q3 21 5 21H8M16 21H19Q21 21 21 19V16','mid'),
    line('M8 17L12 7L16 17M9.5 14H14.5')
  ],'pulse',[0]);
  add('ai-extract',[
    line('M3 3H21M6 8H18','mid'),line('M12 13V20M7.5 16L12 20.5L16.5 16')
  ],'down',[1]);
  add('regenerate',[line(retry),plate(star(12.5,12,5))],'tilt',[0]);
  add('regenerate-reply',[
    plate(bubble),line('M8 9A4.5 4.5 0 1 1 9 14M8 6V9H11')
  ],'pulse',[1]);
  add('long-audio',[
    line('M3 17V20H21V17','mid'),
    bar(4,7,11,1),bar(8,4,14,-1.5),bar(12,6,12,2),bar(16,3,15,-2),bar(20,7,11,1)
  ],'levels',[1,2,3,4,5]);
  add('multi-language',[
    plate('M4.5 15.5A9 9 0 1 1 10 20L4 21Z'),
    line('M3.5 11H21M12.3 2.3C7.3 7 7.3 15.5 12.3 20.3C17.3 15.5 17.3 7 12.3 2.3Z')
  ],'swing');
  add('audio-search',[
    line('M16.5 16.5L21.5 21.5'),plate(circle(10.5,10.5,8)),...wave(7,10.5,[3,7,3],3.5)
  ],'levels',[2,3,4]);
  add('todo-follow',[
    plate('M5 20V6Q5 3 8 3H16Q19 3 19 6V20Q19 22 17 21L12 18L7 21Q5 22 5 20Z'),
    line('M8.5 10.5L11 13L15.5 8.5')
  ],'draw',[1]);
  add('ai-expand',[
    line('M3 4H13M3 10H17','mid'),line('M3 18H20M17 15L20 18L17 21')
  ],'right',[1]);
  add('ai-shorten',[
    line('M3 4H21M3 10H17','mid'),line('M4 18H14M7 15L4 18L7 21')
  ],'left',[1]);
  add('voice-to-text',[
    line('M4 15H20M4 20H14','mid'),
    bar(4,6,8,1),bar(8,4,10,-1),bar(12,3,11,-2),bar(16,5,9,1.5),bar(20,6,8,1)
  ],'levels',[1,2,3,4,5]);
  add('realtime-qa',[
    line('M14 8A4 4 0 1 1 20 11.5Q18 12.5 18 15','mid'),dot(18,19.5,1.4,'mid'),...wave(2.5,12,[4,11,6],3.5)
  ],'levels',[2,3,4]);
  add('todo-board',[
    plate(box(2.5,3,19,18,4)),line('M8 8V16M12 8V11M16 8V14')
  ],'speak',[1]);
  add('summary-translate',[
    plate(box(3,2,18,20,3.5)),line('M7.5 14L12 6L16.5 14M9 12.5H15M9 18H15')
  ],'pulse',[1]);
});
