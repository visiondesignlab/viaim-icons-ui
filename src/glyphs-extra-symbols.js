// System functions recovered by intent. A single drawing carries the entire
// action: no corner overlays, attached status dots or state-specific variants.
registerGlyphs(({add,plate,line,bar,dot,solid,box,circle})=>{
  const flip=d=>SvgPath(d).matrix([-1,0,0,1,24,0]).round(3).toString();
  const monitor=()=>[line('M12 18V22M7 22H17'),plate(box(2,2,20,16,4))];
  const star='M12 5Q13.25 8.75 17 10Q13.25 11.25 12 15Q10.75 11.25 7 10Q10.75 8.75 12 5Z';
  add('desktop-agent',[...monitor(),{...line('M12 5.75Q13.25 8.75 16.25 10Q13.25 11.25 12 14.25Q10.75 11.25 7.75 10Q10.75 8.75 12 5.75Z'),bulkPath:star}],'pulse',[2]);
  add('desktop-download',[...monitor(),line('M12 7V13M9 10L12 13L15 10')],'speak',[2]);
  add('side-button',[
    line('M2 12H7M4 9L7 12L4 15','mid'),
    plate(box(12,2,9,20,3.5)),line('M16 10V14')
  ],'right',[0]);
  add('smart-capture',[
    line('M3 8V6Q3 3 6 3H8M16 3H18Q21 3 21 6V8M21 16V18Q21 21 18 21H16M8 21H6Q3 21 3 18V16','mid'),
    line('M7.5 10V14'),line('M12 7V17'),line('M16.5 9.5V14.5')
  ],'levels',[1,2,3]);
  add('schedule-pause',[
    line('M8 2V5M16 2V5'),plate(box(3,4,18,18,4)),
    line('M3 9H21','mid'),line('M10 13.5V17.5M14 13.5V17.5')
  ],'speak',[3]);
  add('listening-translate',[
    line('M2.5 9A6.5 6.5 0 1 1 14.6 12.3C13.6 14 12.3 14.2 11.5 17Q10.4 21.5 7 21.5Q3.7 21.5 3 18'),
    line('M6.5 10Q6.5 6.6 9.25 6.6Q11.75 6.6 11.75 9Q11.75 10.75 9 12.5','mid'),
    line('M19 5.2Q22.8 9 19 12.8')
  ],'radiate',[2]);
  add('mcp-connector',[
    plate('M3 7Q3 5 5 5H9A3 3 0 1 1 15 5H19Q21 5 21 7V10A3 3 0 1 0 21 16V19Q21 21 19 21H15A3 3 0 1 0 9 21H5Q3 21 3 19V16A3 3 0 1 0 3 10Z'),
    dot(12,11.5,1.45)
  ],'tilt');
  // The transport controls share an upright numeral, independent of direction.
  const back='M5.07 5.57A9.8 9.8 0 1 1 2.2 12.5M5.07 2V5.57H8.64';
  for(const [id,arrow] of [['replay-15',back],['forward-15',flip(back)]]){
    add(id,[
      line(arrow,'mid'),
      line('M7 11.5L9 10V16.5M17 10H13.25L13 13H15C17.75 13 17.5 16.75 15 16.75Q13.8 16.75 13 16')
    ],id==='replay-15'?'seek-back':'seek-forward',[0]);
  }
  add('video-player',[
    plate(box(2,4,20,16,4.5)),
    {...line('M9.5 8.5L15.5 12L9.5 15.5Z'),bulkPath:'M9.25 8.75Q9.25 7.3 10.55 8.08L16.1 11.25Q17.4 12 16.1 12.75L10.55 15.92Q9.25 16.7 9.25 15.25Z'}
  ],'right',[1]);
  add('vocal-mic',[
    plate('M10.15 8.4L3.1 17.4Q2.25 18.55 3.1 19.4L4.6 20.9Q5.45 21.75 6.6 20.9L15.6 13.85Z','mid'),
    plate(circle(15.5,8.5,6)),line('M11.25 4.25L19.75 12.75')
  ],'tilt');
  const bubble='M2 8Q2 3 7 3H17Q22 3 22 8V13Q22 18 17 18H12L6.5 21.5Q5.5 22 5.5 21V17.8Q2 17 2 13Z';
  add('voice-message',[
    plate(bubble),bar(6,9,12,1),bar(10,7,14,-1.5),bar(14,9,12,2),bar(18,10,11,1)
  ],'levels',[1,2,3,4]);
  add('quote-message',[
    plate(bubble),solid(box(6.75,7.5,4,4,1.25)+box(13.25,7.5,4,4,1.25)),
    line('M9.75 10.5Q9.75 12.5 7.75 13.5M16.25 10.5Q16.25 12.5 14.25 13.5')
  ],'speak',[1,2]);
  add('notification-broadcast',[
    line('M4 4.5Q1.5 6.8 2 10.5M20 4.5Q22.5 6.8 22 10.5','mid'),
    line('M10 21Q12 22.8 14 21'),
    plate('M7 9A5 5 0 0 1 17 9Q17 12 19 15Q20 17 17.5 17H6.5Q4 17 5 15Q7 12 7 9Z')
  ],'swing',[2]);
  add('meeting-group',[
    line('M4.5 6A2.75 2.75 0 0 0 4.5 11.5M19.5 6A2.75 2.75 0 0 1 19.5 11.5M2 19V17.5Q2 15.5 4 15M22 19V17.5Q22 15.5 20 15','mid'),
    plate(circle(12,7.5,3.5)),
    plate('M6 20Q6 15 12 15Q18 15 18 20Z')
  ],'speak',[1]);
  for(const [id,cross] of [['invite-member','M18.5 7.5V14.5'],['remove-member','']]){
    add(id,[
      line('M15 11H22'+cross),plate(circle(8,7,4)),
      plate('M2 20Q2 14.5 8 14.5Q14 14.5 14 20Q14 21 13 21H3Q2 21 2 20Z')
    ],'speak',[0]);
  }
  add('applause',[
    line('M12 2.5V4M17 3.5L16.25 5M21 7L19.25 7.75','mid'),
    line('M19 11.5Q23.5 15.5 19 20','mid'),
    plate('M3.75 15.5L2.75 8Q2.5 6 4 5.75Q5.5 5.5 6 7L8 12L9 9.5Q9.75 7.5 11.5 9.25L15.25 13Q18 16.5 14.5 20Q11.5 23 8 20.5Z')
  ],'speak',[0]);
  add('idea',[
    line('M10 22H14'),
    plate('M8 18V16Q8 15 6.7 13.5C3 9 6 2 12 2S21 9 17.3 13.5Q16 15 16 16V18Z'),
    line('M12 18V12L9.5 9.5M12 12L14.5 9.5')
  ],'pulse',[2]);

  add('insert-link',[
    line('M9 5H15M12 2V8'),line('M8 11H7A5 5 0 0 0 7 21H9M16 11H17A5 5 0 0 1 17 21H15','mid'),
    line('M8 16H16')
  ],'pulse',[0]);
  add('text-selection',[
    line('M4 7V17M20 7V17M8.5 8H15.5M8.5 12H15.5M8.5 16H15.5','mid'),
    plate(circle(4,5,2)),plate(circle(20,19,2))
  ],'speak',[1]);
  add('presentation',[
    line('M12 15V19M7 22L12 19L17 22M2 3H22'),
    plate('M3 3H21V12Q21 15 18 15H6Q3 15 3 12Z'),
    line('M7 11L10.5 8L13.5 10L17 7')
  ],'draw',[2]);
  add('folder-create',[
    plate('M2 7Q2 4 5 4H8Q9.5 4 10.5 5.5Q11.5 7 13 7H19Q22 7 22 10V17Q22 21 18 21H6Q2 21 2 17Z'),
    line('M8.5 14H15.5M12 10.5V17.5')
  ],'pulse',[1]);
  add('restore-file',[
    line('M3 6H21M9 6V4Q9 2.5 11 2.5H13Q15 2.5 15 4V6'),
    plate('M4.5 6H19.5L18.5 18Q18.2 21.5 15 21.5H9Q5.8 21.5 5.5 18Z'),
    line('M12 17.75V10.5M9 13.5L12 10.5L15 13.5')
  ],'speak',[2]);
  // Keep the action centred in the sky. Neither the landscape nor the outline
  // is cut back to make space for a badge.
  const photo=()=>[plate(box(2,2,20,20,4)),line('M3 19L7 15Q8 14 9.5 15.5L12 18L14.5 15.5Q16 14 17 15L21 19','mid')];
  add('image-add',[...photo(),line('M9 9H15M12 6V12')],'pulse',[2]);
  add('image-download',[...photo(),line('M12 6V12M9 9L12 12L15 9')],'pulse',[2]);
  add('place-search',[
    plate('M12 22Q3 15 3 11A9 9 0 0 1 21 11Q21 15 12 22Z'),
    line(circle(11,9.5,3)+'M13.15 11.65L15 13.5')
  ],'speak',[1]);
  add('wallet',[
    plate('M4 12V8Q4 5.5 7 5L15.5 3Q18 2.5 18 5V12Z','mid'),
    plate(box(3,8,18,13,3.5)),line('M21 12H16.5A2.5 2.5 0 0 0 16.5 17H21')
  ],'speak',[0]);
  add('quick-actions',[
    line('M5 17H19M8 21H16','mid'),
    plate(box(2,3,20,10,3.5)),line('M7 8H10M14 8H17')
  ],'bounce',[1,2]);
});
