// The two case actions use the same fingertip. Duration and repetition
// are encoded above the point of contact rather than on a corner badge.
registerGlyphs(({add,plate,line,box,circle,dot})=>{
  add('voice-style',[
    line('M2 11A6 6 0 0 0 14 11M8 17V21M5 21H11'),
    line('M19.5 3V11.5M19.5 16.5V21'),
    plate(box(5,3,6,9,3)),plate(circle(19.5,14,2.5),'mid')
  ],'speak',[2]);
  add('audio-edit',[
    line('M6 4H3V20H6M18 4H21V20H18','mid'),
    line('M8 10V14'),line('M12 6V18'),line('M16 9V15')
  ],'levels',[1,2,3]);
  add('summary-template',[
    plate(box(3,2,18,20,3.5)),
    line('M3 8H21M8.5 8V22','mid'),
    line('M12.5 13H17M12.5 17H15')
  ],'type',[2]);
  add('dual-pairing',[
    line('M6 5Q12 0 18 5'),
    plate(box(2,9,8,12,2.5)),dot(6,17,1),
    plate(box(14,9,8,12,2.5)),dot(18,17,1)
  ],'bounce',[0]);
  const finger='M8 16V12A2 2 0 0 1 12 12V13L17.5 14.25Q20 14.75 19.5 17.5L19 19.25Q18.5 21 16.5 21H10.75Q9 21 8 20L4.5 16.5C3 14.5 5.5 12.5 8 16Z';
  add('gesture-long-press',[
    line('M4 2V6M4 4H18M18 2V6','mid'),
    plate(finger)
  ],'up',[1]);
  add('gesture-double-press',[
    line('M3 5Q10 -1 17 5','mid'),
    line('M6 7Q10 4 14 7'),
    plate(finger)
  ],'down',[2]);
});
