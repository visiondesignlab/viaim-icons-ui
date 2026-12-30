// The action is part of the main 24-unit silhouette. Exterior strokes come
// first so the monochrome adapter only cuts details inside their own face.
registerGlyphs(({add,plate,line,bar,dot,box,circle})=>{
  add('verification-code',[
    plate(box(2,5,20,14,4)),dot(7,12),dot(12,12),dot(17,12)
  ],'wave',[1,2,3]);
  add('app-upgrade',[
    plate(box(3,3,18,18,5)),line('M8 11L12 8L16 11'),line('M8 16L12 13L16 16')
  ],'up',[1,2]);
  add('feedback-history',[
    plate('M12 3C6.4 3 3 6.2 3 11C3 13.7 4 15.6 6 17L5.5 21L11 19H12C17.6 19 21 15.8 21 11S17.6 3 12 3Z'),
    line('M12 7.5V11L15 12.5')
  ],'pulse',[1]);
  add('data-migration',[
    line('M8 4H6Q2 4 2 8V16Q2 20 6 20H8','mid'),
    line('M16 4H18Q22 4 22 8V16Q22 20 18 20H16','mid'),
    line('M7 12H16M12.5 8.5L16 12L12.5 15.5')
  ],'right',[2]);
  const wave=()=>[line('M2 10V14','mid'),line('M6 5V19'),line('M10 8V16','mid')];
  add('audio-import',[...wave(),line('M22 12H15M18.5 8.5L15 12L18.5 15.5')],'left',[3]);
  add('audio-export',[...wave(),line('M14 12H21M17.5 8.5L21 12L17.5 15.5')],'right',[3]);
  add('transcript-export',[
    line('M3 5H16M3 10H9M3 15H9M3 20H16','mid'),
    line('M13 12.5H21M17.5 9L21 12.5L17.5 16')
  ],'right',[1]);
  const shelf=()=>plate('M3 13H8L10 16H14L16 13H21V17Q21 21 17 21H7Q3 21 3 17Z');
  add('import-from-space',[
    line('M12 11V3M8 7L12 3L16 7'),shelf()
  ],'up',[0]);
  add('add-to-space',[
    line('M8 6H16M12 2V10'),shelf()
  ],'pulse');
  add('import-from-recordings',[
    bar(4,5,8,1),bar(8,4,9,-1),bar(12,3,10,-1.5),bar(16,4,9,-1),bar(20,5,8,1),shelf()
  ],'levels',[0,1,2,3,4]);
  add('shared-uploader',[
    line('M3 21Q3 15 9 15Q15 15 15 21'),line('M19 16V7M16 10L19 7L22 10'),
    plate(circle(9,7.5,3.5))
  ],'up',[1]);
  add('message-center',[
    line('M6 3H18','mid'),
    plate(box(2,7,20,14,3.5)),line('M3 9L10 14Q12 15.5 14 14L21 9')
  ],'bounce',[0]);
  add('keyboard-dismiss',[
    line('M8 19L12 22L16 19'),plate(box(2,3,20,12,3)),
    dot(6,7,1),dot(10,7,1),dot(14,7,1),dot(18,7,1),line('M8 11H16')
  ],'pulse',[0]);
  add('remove-favorite',[
    plate('M12 6.5C8.4 1.3 2.4 4 2.4 9.1C2.4 13.4 6.3 17 11.1 20.1Q12 20.7 12.9 20.1C17.7 17 21.6 13.4 21.6 9.1C21.6 4 15.6 1.3 12 6.5Z'),
    line('M9 12H15')
  ],'draw',[1]);
  add('membership-benefits',[
    plate('M6 4H18Q21 4 21 7V9Q18 12 21 15V17Q21 20 18 20H6Q3 20 3 17V15Q6 12 3 9V7Q3 4 6 4Z'),
    line('M12 8L15.5 12L12 16L8.5 12Z')
  ],'pulse',[1]);
  add('usage-quota',[
    plate(circle(12,12,9)),line('M12 3V12H21')
  ],'tilt');
  add('login-devices',[
    line('M12 18V22M7 22H17'),plate(box(2,2,20,16,4)),
    line(circle(12,7.5,2)),line('M7.5 14.5Q8.5 13 12 13Q15.5 13 16.5 14.5')
  ],'pulse',[2,3]);
  add('space-cover',[
    line('M8 3H16M5 7H19','mid'),plate(box(3,11,18,10,3)),
    line('M4 20L9 15.5Q10 14.5 11.5 15.5L18 21')
  ],'bounce',[0]);
  add('login-mail',[
    line('M12 2V9M8.5 5.5L12 9L15.5 5.5'),
    plate('M2 9L10 14Q12 15.3 14 14L22 9V17Q22 21 18 21H6Q2 21 2 17Z')
  ],'down',[0]);
  add('login-phone',[
    line('M6 7V6Q6 2 10 2H15Q19 2 19 6V18Q19 22 15 22H10Q6 22 6 18V16','mid'),
    line('M2 11H13M10 8L13 11L10 14'),line('M11 18H14')
  ],'right',[1]);
  add('app-connection',[
    line('M9 12H15'),plate(box(2,5,7,14,3),'mid'),plate(box(15,5,7,14,3))
  ],'pulse');
  add('web-guide',[
    plate(box(2,3,20,19,4)),line('M2 8H22'),dot(12,12,1),line('M12 16V18')
  ],'pulse');
  const backPage=()=>line('M7 2H18Q22 2 22 6V17','mid');
  add('copy-code',[
    backPage(),plate(box(2,6,16,16,3.5)),line('M8 11.5L6 14L8 16.5M12 11.5L14 14L12 16.5')
  ],'pulse',[2]);
  add('copy-all',[
    backPage(),plate(box(2,6,16,16,3.5)),line('M6 12H14'),line('M6 16H11')
  ],'type',[2,3]);
  add('template-add',[
    plate(box(2,4,20,16,4)),line('M8 4V20'),line('M12 12H18M15 9V15')
  ],'pulse',[2]);
  add('collaboration-group',[
    line('M12 5L5 18H19Z','mid'),
    plate(circle(12,5,3)),plate(circle(5,18,3)),plate(circle(19,18,3))
  ],'pulse');
  add('space-capacity',[
    plate('M6.5 15Q2 15 2 11Q2 7.5 6 7A6 6 0 0 1 17.7 7Q22 7.3 22 11Q22 15 17.5 15Z'),
    line('M6 20H12.5'),line('M16.5 20H18','mid')
  ],'speak',[0]);
  add('share-passkey',[
    line('M11 13L19 5M16 8L19 11M19 5L22 8'),
    plate(circle(7.5,16.5,5))
  ],'tilt');

  // A second sheet is visible above every batch action. The gesture stays
  // centred inside the front sheet, including its animated end position.
  const stack=()=>[line('M6 3H18','mid'),plate(box(3,7,18,14,4))];
  add('batch-add',[...stack(),line('M8.5 14H15.5M12 10.5V17.5')],'pulse',[2]);
  add('batch-download',[...stack(),line('M12 10.5V17M8.5 14L12 17.5L15.5 14')],'pulse',[2]);
  add('batch-restore',[...stack(),line('M11 11L8 14L11 17M8 14H13Q16 14 16 17')],'pulse',[2]);
  add('batch-export',[...stack(),line('M9 17L15 11M10 11H15V16')],'pulse',[2]);
  add('batch-delete',[...stack(),line('M9 11L15 17M9 17L15 11')],'pulse',[2]);
});
