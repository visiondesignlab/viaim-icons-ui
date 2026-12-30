registerGlyphs(({add, plate, line, dot, solid, box, circle}) => {
  // Letter size, alignment and directional controls.
  const capital = 'M2.5 20 8 4 13.5 20M4.55 14H11.45';
  add('a-arrow-down', [
    line(capital),
    line('M19 5V18M16 15 19 18 22 15', 'mid')
  ], 'down', [1]);
  add('a-arrow-up', [
    line(capital),
    line('M19 19V6M16 9 19 6 22 9', 'mid')
  ], 'up', [1]);

  add('alarm-clock', [
    plate(circle(12,13,7.5)),
    line('M3 6 6 3M18 3 21 6M7.5 19 6 21M16.5 19 18 21'),
    line('M12 9V13L14.5 14.5')
  ], 'swing');
  add('align-left', [
    line('M3 4H21M3 14H21'),
    line('M3 9H15M3 19H13', 'mid')
  ], 'left');
  add('antenna', [
    line('M12 11V21'),
    dot(12,10,2),
    line('M8.11 6.11A5.5 5.5 0 0 0 8.11 13.89M15.89 6.11A5.5 5.5 0 0 1 15.89 13.89'),
    line('M5.28 3.28A9.5 9.5 0 0 0 5.28 16.72M18.72 3.28A9.5 9.5 0 0 1 18.72 16.72', 'mid')
  ], 'wave', [3]);
  add('archive', [
    plate('M4 8H20V17.5Q20 21 16.5 21H7.5Q4 21 4 17.5Z'),
    plate(box(2.5,3,19,5,1.8), 'mid'),
    line('M9.5 13H14.5')
  ], 'up', [1]);

  add('arrow-down', [line('M12 3.5V20.5', 'mid'), line('M5 13.5 12 20.5 19 13.5')], 'down');
  add('arrow-down-to-line', [
    line('M12 3V15M6.5 9.5 12 15 17.5 9.5'),
    line('M4 20H20', 'mid')
  ], 'down', [0]);
  add('arrow-left', [line('M20.5 12H3.5', 'mid'), line('M10.5 5 3.5 12 10.5 19')], 'left');
  add('arrow-left-right', [
    line('M20.5 7H3.5M8 2.5 3.5 7 8 11.5'),
    line('M3.5 17H20.5M16 12.5 20.5 17 16 21.5', 'mid')
  ], 'left', [0]);
  add('arrow-right', [line('M3.5 12H20.5', 'mid'), line('M13.5 5 20.5 12 13.5 19')], 'right');
  add('arrow-up', [line('M12 20.5V3.5', 'mid'), line('M5 10.5 12 3.5 19 10.5')], 'up');
  add('arrow-up-down', [
    line('M7 20.5V3.5M2.5 8 7 3.5 11.5 8'),
    line('M17 3.5V20.5M12.5 16 17 20.5 21.5 16', 'mid')
  ], 'up', [0]);
  add('arrow-up-left', [line('M19 19 5 5', 'mid'), line('M5 15V5H15')], 'up');
  add('arrow-up-right', [line('M5 19 19 5', 'mid'), line('M9 5H19V15')], 'up');
  add('at-sign', [
    line('M15.5 8.5V14C15.5 17.8 21.5 16.3 21.5 11.6A9.5 9.5 0 1 0 15.8 20.7', 'mid'),
    plate(circle(11.8,11.8,3.7))
  ], 'tilt');
  add('audio-waveform', [
    line('M3 10V14', 'mid'),
    line('M7.5 6.5V17.5'),
    line('M12 3.5V20.5'),
    line('M16.5 6.5V17.5'),
    line('M21 10V14', 'mid')
  ], 'levels');

  add('badge', [
    plate('M10 3.3Q12 1.5 14 3.3L15 4.1L17.1 4.3Q19.4 4.5 19.7 6.9L19.9 9L20.7 10Q22.5 12 20.7 14L19.9 15L19.7 17.1Q19.4 19.5 17.1 19.7L15 19.9L14 20.7Q12 22.5 10 20.7L9 19.9L6.9 19.7Q4.5 19.5 4.3 17.1L4.1 15L3.3 14Q1.5 12 3.3 10L4.1 9L4.3 6.9Q4.5 4.5 6.9 4.3L9 4.1Z')
  ], 'tilt');
  add('battery', [
    plate(box(2,6,16,12,3)),
    line('M21.5 10V14'),
    line('M6 10V14M10 10V14M14 10V14')
  ], 'pulse', [2]);
  add('bell', [
    plate('M5.5 10A6.5 6.5 0 0 1 18.5 10C18.5 13.5 20.5 14.3 20.5 16Q20.5 17.5 18 17.5H6Q3.5 17.5 3.5 16C3.5 14.3 5.5 13.5 5.5 10Z'),
    line('M10 21Q12 22.75 14 21')
  ], 'swing');
  add('binoculars', [
    line('M2.6 15.15 4.8 6.3Q5.4 4 7.6 4Q10 4 10 6.5V16M14 16V6.5Q14 4 16.4 4Q18.6 4 19.2 6.3L21.4 15.15M10 9H14', 'mid'),
    plate(circle(6.25,16,3.75)),
    plate(circle(17.75,16,3.75))
  ], 'pulse');
  add('bluetooth', [
    line('M5 6 17.5 16.5 10.5 21.5V2.5L17.5 7.5 5 18')
  ], 'tilt');
  add('bold', [
    plate('M6 3.5H13C19.4 3.5 19.6 11.5 13 11.5C20.9 11.5 20.9 20.5 13.7 20.5H6Z'),
    line('M6 11.5H13')
  ], 'pulse');

  // Bound volumes share a common spine and a recessed page edge.
  const cover = 'M4 19V6Q4 2 8 2H18Q20 2 20 4V20Q20 22 18 22H7Q4 22 4 19Z';
  const pages = 'M4 19Q4.25 17 7 17H20';
  function book(id, mark) {
    const layers = [plate(cover), line(pages, 'mid')];
    if (mark) layers.push(mark);
    add(id, layers, 'tilt');
  }
  book('book');
  book('book-a', line('M8 13L11.65 6Q12 5.25 12.35 6L16 13M9.25 11H14.75', 'ink', 1.6));
  add('book-a+ar', [
    plate(cover), line(pages, 'mid'),
    line('M8 6.5V7.5Q8 9.5 10 9.5H14Q16 9.5 16 7.5V6.5', 'ink', 1.6),
    dot(12,13,1)
  ], 'tilt');
  book('book-a+ja', line('M7.75 6H16.5Q16 8 14.5 9.25M11.5 9Q11.5 11.75 9 13.25', 'ink', 1.6));
  book('book-a+ko', line('M7.5 6.3H11.2Q11.2 10 7.8 12M14.5 5.9V13M14.5 9H16.7', 'ink', 1.6));
  book('book-a+th', line('M9 13V10.7Q9 9.4 10.5 9L8.5 7.8Q9.8 5.8 12.1 5.8Q15.4 5.8 15.4 9V13', 'ink', 1.6));
  book('book-a+zh', line('M8 7.5H16V11.5H8ZM12 5.5V13.5', 'ink', 1.6));
  add('book-open-text', [
    plate('M12 6Q8.5 3 3.8 4.3Q2.5 4.6 2.5 6V18Q2.5 19.5 4 19Q8.5 18 12 20Q15.5 18 20 19Q21.5 19.5 21.5 18V6Q21.5 4.6 20.2 4.3Q15.5 3 12 6Z'),
    line('M12 6V20'),
    line('M6 9H8M6 13H8M16 9H18M16 13H18')
  ], 'tilt');
  add('book-stack', [
    plate('M20 3.5H6.5A4.25 4.25 0 0 0 6.5 12H20Z'),
    plate('M4 12H17.5A4.25 4.25 0 0 1 17.5 20.5H4Z', 'mid'),
    line('M15 8H20'),
    {...line('M4 16H9'), bulkTone:'b'}
  ], 'tilt');
  book('book-text', line('M8 7H16M8 11H13'));
  add('bookmark', [
    plate('M5 6Q5 3 8 3H16Q19 3 19 6V20Q19 21.7 17.6 20.9L12 17.5 6.4 20.9Q5 21.7 5 20Z')
  ], 'down');

  add('bot-message-square', [
    line('M12 3.25V7'),
    dot(12,3.25,1.5),
    plate('M2 20V12Q2 7 7 7H17Q22 7 22 12V14Q22 19 17 19H8L4 21.25Q2 22.35 2 20Z'),
    line('M9 11V15M15 11V15')
  ], 'look', [3]);
  add('brain', [
    plate('M12 5.5C10.45 1.1 5 2.4 5 7C2.35 8.1 1.5 12.4 4 14.5C2.85 20.8 9.75 23.2 12 18.5C14.25 23.2 21.15 20.8 20 14.5C22.5 12.4 21.65 8.1 19 7C19 2.4 13.55 1.1 12 5.5Z'),
    line('M12 5.5V18.5M5 7Q7.2 7 8 9.5M19 7Q16.8 7 16 9.5M4 14.5Q6.2 15.4 8 14M20 14.5Q17.8 15.4 16 14')
  ], 'pulse');
  add('briefcase', [
    line('M8 7V5.5Q8 3 10.5 3H13.5Q16 3 16 5.5V7'),
    plate(box(2,7,20,14,4)),
    line('M2 12Q6 14 10 14M14 14Q18 14 22 12', 'mid'),
    solid(box(10,12,4,4,1))
  ], 'bounce');
  add('broom-sparkles', [
    line('M13.5 10.5 21 3'),
    plate('M3 17Q7 16 8.8 11.6Q10 9 12.5 10.5L15.2 13.2Q16.7 14.7 15 16.9Q10.2 23.7 3 17Z'),
    line('M8.8 11.6 15 16.9', 'mid'),
    line('M5.5 3V8M3 5.5H8')
  ], 'swing');
  add('building', [
    plate(box(4,3,16,18,3)),
    line('M10 21V16.5H14V21'),
    dot(9,7.5), dot(15,7.5), dot(9,12), dot(15,12)
  ], 'pulse', [2,3,4,5]);
  add('calendar', [
    plate(box(3,5,18,16,3.5)),
    line('M3 10H21', 'mid'),
    line('M8 2.5V6.5M16 2.5V6.5'),
    dot(8,15.5), dot(12,15.5), dot(16,15.5)
  ], 'tilt');
  add('camera', [
    plate('M6 7Q7.2 7 8 5.2Q8.5 4 10 4H14Q15.5 4 16 5.2Q16.8 7 18 7Q21.5 7 21.5 10.5V16.5Q21.5 20 18 20H6Q2.5 20 2.5 16.5V10.5Q2.5 7 6 7Z'),
    line(circle(12,13,3.5))
  ], 'pulse', [1]);
  add('car', [
    line('M4 11 6 5.8Q6.6 4 8.6 4H15.4Q17.4 4 18 5.8L20 11'),
    plate(box(3,10.5,18,8,3)),
    line('M6 18.5V21M18 18.5V21'),
    line('M6.5 14.5H8M16 14.5H17.5')
  ], 'right');
  add('chart-bar-increasing', [
    line('M3 3V19Q3 21 5 21H21', 'mid'),
    line('M7.5 6H11.5M7.5 11H16M7.5 16H20.5')
  ], 'right', [1]);
  add('check', [line('M3.5 12 9 17.5', 'mid'), line('M9 17.5 20.5 6')], 'bounce');
  add('checkbox', [plate(box(3.5,3.5,17,17,2.5))], 'pulse');

  add('chevron-down', [line('M5 8.5 12 15.5 19 8.5')], 'down');
  add('chevron-left', [line('M15.5 5 8.5 12 15.5 19')], 'left');
  add('chevron-right', [line('M8.5 5 15.5 12 8.5 19')], 'right');
  add('chevron-up', [line('M5 15.5 12 8.5 19 15.5')], 'up');
  add('chevrons-up-down', [
    line('M6.5 9 12 3.5 17.5 9'),
    line('M6.5 15 12 20.5 17.5 15', 'mid')
  ], 'pulse');

  // Enclosed controls use the same circle, optically centred at the same size.
  const rim = circle(12,12,9.5);
  add('circle', [plate(rim)], 'pulse');
  add('circle-alert', [plate(rim), line('M12 7V12'), dot(12,16,1.2)], 'pulse', [1,2]);
  add('circle-arrow-down', [plate(rim), line('M12 7.5V16.5M8 12.5 12 16.5 16 12.5')], 'down', [1]);
  const dashes = Array.from({length: 10}, (_, i) => {
    const at = degrees => {
      const angle = degrees * Math.PI / 180;
      return [(12+9.5*Math.cos(angle)).toFixed(3), (12+9.5*Math.sin(angle)).toFixed(3)].join(' ');
    };
    return 'M' + at(36*i-8) + 'A9.5 9.5 0 0 1 ' + at(36*i+8);
  });
  add('circle-dashed', [line(dashes.slice(0,5).join('')), line(dashes.slice(5).join(''), 'mid')], 'spin');
  add('circle-ellipsis', [plate(rim), dot(7,12,1.3), dot(12,12,1.3), dot(17,12,1.3)], 'pulse', [1,2,3]);
  add('circle-help', [
    plate(rim),
    line('M9 9Q9.4 6.5 12.1 6.5C15.2 6.5 16.2 9.7 13.3 11.3Q12 12 12 13'),
    dot(12,17,1.2)
  ], 'tilt', [1,2]);
  add('circle-minus', [plate(rim), line('M7.5 12H16.5')], 'pulse', [1]);
  add('circle-pause', [plate(rim), line('M9 8V16M15 8V16')], 'pulse', [1]);
  add('circle-plus', [plate(rim), line('M7.5 12H16.5M12 7.5V16.5')], 'tilt', [1]);
  add('circle-stop', [plate(rim), {...line(box(8.5,8.5,7,7,1.5)),bulkPath:box(8,8,8,8,1.75)}], 'pulse', [1]);
  add('circle-x', [plate(rim), line('M8.5 8.5 15.5 15.5M8.5 15.5 15.5 8.5')], 'tilt', [1]);
  add('circle-yuan', [
    plate(rim),
    line('M8.5 6.5L12 10.5L15.5 6.5M8 10.5H16M8 14H16M12 10.5V17.5')
  ], 'pulse', [1]);

  function clipboard(id, marks, motion) {
    add(id, [
      plate('M8 5H7Q4 5 4 8V18Q4 21.5 7.5 21.5H16.5Q20 21.5 20 18V8Q20 5 17 5H16V5.5Q16 7 14.5 7H9.5Q8 7 8 5.5Z'),
      plate(box(8,2,8,5,1.75), 'mid'),
      ...marks
    ], motion, marks.map((_,i) => i+2));
  }
  clipboard('clipboard-check', [line('M8 14 10.6 16.6 16 11.2')], 'pulse');
  clipboard('clipboard-copy', [line('M16 14H8M11 11 8 14 11 17')], 'pulse');
  clipboard('clipboard-list', [
    dot(8,12), dot(8,16.5),
    line('M12 12H16M12 16.5H15')
  ], 'pulse');
  add('clock', [plate(rim), line('M12 6.5V12L15.5 14')], 'spin', [1]);

  const cloudTop = 'M5.75 18C1.25 17.5 1.05 10.3 6.1 9.7A6.4 6.4 0 0 1 18.5 9C23.35 10 23.1 17.45 18.25 18';
  add('cloud', [plate(cloudTop + 'Z')], 'up');
  add('cloud-download', [
    line(cloudTop, 'mid'),
    line('M12 10.5V20M9 17 12 20 15 17')
  ], 'down', [1]);
  add('cloud-upload', [
    line(cloudTop, 'mid'),
    line('M12 20V10.5M9 13.5 12 10.5 15 13.5')
  ], 'up', [1]);
  add('code', [
    line('M7 7 2.5 12 7 17M17 7 21.5 12 17 17'),
    line('M14 4 10 20', 'mid')
  ], 'pulse', [1]);
  add('columns-2', [plate(box(3,3,18,18,4)), line('M12 3V21')], 'tilt');
  add('command', [
    line('M8.5 8.5V5.5A3 3 0 1 0 5.5 8.5H18.5A3 3 0 1 0 15.5 5.5V18.5A3 3 0 1 0 18.5 15.5H5.5A3 3 0 1 0 8.5 18.5Z')
  ], 'tilt');

  // Contact sheet, address book and individual ID card.
  add('contact', [
    plate(box(2,4,20,16,4)),
    dot(8.5,9,2.1),
    line('M6 16Q8.5 13 11 16M15 10H18M15 14H17')
  ], 'tilt');
  add('contact-book', [
    plate(box(5,3,16,18,3.5)),
    line('M2 7H5M2 12H5M2 17H5', 'mid'),
    {...line(circle(13,8.75,2.25)),bulkPath:circle(13,8.75,2.75)},
    line('M9 17C9.75 13.75 16.25 13.75 17 17')
  ], 'tilt');
  add('contact-round', [
    plate(box(4,5,16,16,3.5)),
    line('M9 3V7M15 3V7', 'mid'),
    dot(12,11.5,2.25),
    line('M8 21C8 15.75 16 15.75 16 21')
  ], 'swing');
  add('contrast', [plate(rim), {...line('M12 2.5V21.5M16 8V16'),bulkPath:'M12 2.5A9.5 9.5 0 0 1 12 21.5Z'}], 'tilt');
  add('copy', [
    line('M8 15.5H6Q2.5 15.5 2.5 12V6Q2.5 2.5 6 2.5H12Q15.5 2.5 15.5 6V8', 'mid'),
    plate(box(8,8,13.5,13.5,3.5))
  ], 'tilt');
  add('cpu', [
    line('M9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22'),
    plate(box(5,5,14,14,3)),
    line(box(10,10,4,4,1))
  ], 'pulse', [2]);
  add('crop', [
    line('M2.5 6H15Q18 6 18 9V21.5', 'mid'),
    line('M6 2.5V15Q6 18 9 18H21.5')
  ], 'tilt');
  add('crosshair', [
    plate(circle(12,12,8)),
    line('M12 2.5V7M12 17V21.5M2.5 12H7M17 12H21.5'),
    dot(12,12)
  ], 'pulse', [2]);
  add('crown', [
    plate('M6 16Q4.7 16 4.45 14.65L2.65 6.9Q2.25 5.45 3.6 6.4L8 10 11.2 4Q12 2.55 12.8 4L16 10 20.4 6.4Q21.75 5.45 21.35 6.9L19.55 14.65Q19.3 16 18 16Z'),
    line('M5.5 20H18.5', 'mid')
  ], 'up', [0]);
  add('database', [
    plate('M3.5 6C3.5 1.4 20.5 1.4 20.5 6V18C20.5 22.6 3.5 22.6 3.5 18Z'),
    line('M3.5 6C3.5 10.6 20.5 10.6 20.5 6M3.5 12C3.5 16.6 20.5 16.6 20.5 12')
  ], 'pulse');
  add('desktop', [
    plate(box(2.5,3.5,19,13,3)),
    line('M12 16.5V21M7.5 21H16.5')
  ], 'pulse');
  add('disc', [
    plate(rim),
    line(circle(12,12,2.5)),
    line('M6 11Q6.3 7.7 9.5 6.5M18 13Q17.7 16.3 14.5 17.5', 'mid')
  ], 'spin', [2]);
  add('download', [
    line('M3 15V17Q3 20.5 6.5 20.5H17.5Q21 20.5 21 17V15', 'mid'),
    line('M12 3V15M7 10 12 15 17 10')
  ], 'down', [1]);
  add('ear', [
    line('M5 10C5 5.8 7.8 2.5 12.2 2.5C16.5 2.5 19.5 5.6 19.5 9.5C19.5 13.7 15.8 14.6 15 17.8C14.4 20.1 13 21.5 10.7 21.5Q6.7 21.5 6 17'),
    line('M9 9.5C9 5.3 15.5 5.5 15.5 9.5M9 9.5C9 11.6 12 11.2 12 13.9Q12 15.5 10.5 16', 'mid')
  ], 'pulse', [1]);
  add('equalizer', [
    line('M5 3V6M5 11V21M12 3V13M12 18V21M19 3V6M19 11V21', 'mid'),
    plate(circle(5,8.5,2.5)),
    plate(circle(12,15.5,2.5)),
    plate(circle(19,8.5,2.5))
  ], 'tilt');
  add('eraser', [
    plate('M3.5 12.2 12.2 3.5Q14 1.7 15.8 3.5L20.5 8.2Q22.3 10 20.5 11.8L11.8 20.5H8.2L3.5 15.8Q1.7 14 3.5 12.2Z'),
    line('M7.5 8.2 15.8 16.5M11.8 20.5H21')
  ], 'left');
  add('exclamation-mark', [line('M12 3.5V14'), dot(12,19.5,1.5,'mid')], 'bounce');
});
