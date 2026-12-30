// Hardware and listening controls on the same 24-unit grid as the core set.
registerGlyphs(({add,plate,line,bar,dot,box,circle})=>{
  const shield='M12 2Q16.5 4.25 21 5V10Q21 18.2 12 22Q3 18.2 3 10V5Q7.5 4.25 12 2Z';
  add('bluetooth-access',[
    plate(shield),line('M8 8L16.5 14L11.5 17.25V5.75L16.5 9L8 15')
  ],'pulse',[1]);
  add('earbuds-charge',[
    plate(box(2,4,20,16,5)),line('M2 10H5.5M18.5 10H22','mid'),
    line('M13 8L9 12H15L11 16')
  ],'pulse',[2]);
  // Share the exact ear tip silhouette and seam with the capture control.
  add('earbuds-add',[
    line('M17 11H22M19.5 8.5V13.5'),...glyphs.get('flash-record').parts.slice(0,2)
  ],'speak',[0]);
  add('speaker',[
    plate(box(5,2,14,20,4)),dot(12,7,1.25),line(circle(12,15,3.25))
  ],'pulse',[2]);
  add('device-connect',[
    line('M8 3H6Q2 3 2 7V17Q2 21 6 21H8'),
    line('M16 3H18Q22 3 22 7V17Q22 21 18 21H16'),
    line('M9.5 9L6.5 12L9.5 15M14.5 9L17.5 12L14.5 15M6.5 12H17.5','mid')
  ],'pulse',[2]);
  add('conversation-awareness',[
    line('M3 6Q1 10.5 3 15M21 6Q23 10.5 21 15','mid'),
    plate('M6 10.5Q6 4.5 12 4.5Q18 4.5 18 10.5Q18 16 12.5 16L8 19.5V15Q6 13.5 6 10.5Z'),
    line('M10 10H14')
  ],'pulse',[1,2]);
  add('ear-tip-fit',[
    plate('M3 15C3 8.5 6.3 4 12 4S21 8.5 21 15C21 18.5 17 20 12 20S3 18.5 3 15Z'),
    line('M3 15C3 9 21 9 21 15','mid'),line('M10 15H14')
  ],'tilt');
  add('head-control',[
    line('M3 7Q9 -1.3 19 5M15 5.5L19.5 5.25L19 2','mid'),
    plate('M6.5 21.5V17C2.5 13 5.5 8 10.5 8Q15.5 8 16 12L18 15H16V17Q16 19 14 19H12V21.5Z'),
    dot(11.5,12.5,1)
  ],'swing',[1,2]);
  add('noise-control',[
    line('M5 3H19M5 21H19','mid'),
    bar(4,11,13,1),bar(8,7,17,-2.5),bar(12,10,14,2.5),bar(16,8,16,-2.5),bar(20,11,13,1)
  ],'levels',[1,2,3,4,5]);
  add('spatial-audio',[
    line('M5 10C.25 12.2 1 16 12 16S23.75 12.2 19 10','mid'),
    plate(circle(12,7,3.75)),line('M6 22Q12 19.5 18 22')
  ],'wave',[0]);
  add('firmware-update',[
    line('M9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M19 9H22M2 15H5M19 15H22','mid'),
    plate(box(5,5,14,14,3)),line('M9 12L12 9L15 12M12 9V15')
  ],'pulse',[2]);
  add('voice-control',[
    line('M4.5 6Q.5 12 4.5 18M19.5 6Q23.5 12 19.5 18','mid'),
    line('M8 9Q6 12 8 15M16 9Q18 12 16 15'),
    line('M12 5V19')
  ],'levels',[2]);
  add('stereo',[
    plate('M3 9H5L9 5V19L5 15H3Q2 15 2 14V10Q2 9 3 9Z'),
    plate('M21 9H19L15 5V19L19 15H21Q22 15 22 14V10Q22 9 21 9Z','mid')
  ],'pair');

  const flanks='M5 4.5C1 9 1 15 5 19.5M19 4.5C23 9 23 15 19 19.5';
  add('noise-auto',[
    line(flanks,'mid'),line('M8 17L12 7L16 17M9.25 14H14.75')
  ],'pulse',[1]);
  add('transparency-mode',[
    line('M4.5 7.5C7.5 1 16.5 1 19.5 7.5M4.5 16.5C7.5 23 16.5 23 19.5 16.5','mid'),
    line('M2 12H6Q7 12 8 10C10 5 14 19 16 14Q17 12 18 12H22')
  ],'wave',[1]);
  add('noise-cancellation',[
    plate(shield),bar(8,10,13,1),bar(12,7,16,-2),bar(16,10,13,1)
  ],'levels',[1,2,3]);
  add('wear-detection',[
    line('M3 8V6Q3 3 6 3H8M16 3H18Q21 3 21 6V8M21 16V18Q21 21 18 21H16M8 21H6Q3 21 3 18V16','mid'),
    line('M7 11C7 4.5 17 4.5 17 11C17 14 14 14 14 16Q13 19 10 17.5'),dot(12,11,1.25)
  ],'pulse',[1,2]);

  const location='M21 11.5C21 17 14 22 12 22S3 17 3 11.5A9 9 0 1 1 21 11.5Z';
  add('earbuds-location',[
    plate(location),{...line(circle(11,9.5,2.5)),bulkPath:circle(11,9.5,3)},line('M13.5 9.5V15')
  ],'bounce');
  add('case-location',[
    plate(location),line(box(7,7,10,8,2.75)),line('M7 11H17','mid')
  ],'bounce');
  add('head-nod',[
    line('M16 6L19 3L22 6M16 18L19 21L22 18M19 3V21','mid'),
    plate('M4 20.5V15Q2 13 2 10C2 2 13 2 13 9L15 12H13V15Q13 17 11 17H9V20.5Z'),
    dot(9,9,1)
  ],'down',[1,2]);
  add('head-shake',[
    line('M3 5H21M5.75 2.25L3 5L5.75 7.75M18.25 2.25L21 5L18.25 7.75','mid'),
    plate(box(6,10,12,12,6)),dot(10,15.5,1),dot(14,15.5,1)
  ],'swing',[1,2,3]);
  add('gesture-swipe',[
    line('M3 5H21M6 2L3 5L6 8M18 2L21 5L18 8','mid'),
    plate('M9 16V11A2 2 0 0 1 13 11V14L17 15Q19 15.5 18.5 18L18 21H9L5.5 17Q4 14 7 14.5Z')
  ],'look',[1]);
  add('gesture-pinch',[
    line('M2 9L5 12L2 15M22 9L19 12L22 15','mid'),
    plate(box(9,3,6,18,3))
  ],'pulse',[0]);
});
