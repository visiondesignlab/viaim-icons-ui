registerGlyphs(({add, plate, line, dot, box, circle}) => {
  add('expand', [
    line('M3 9V3H9M3 3L9 9M15 21H21V15M15 15L21 21'),
    line('M15 3H21V9M21 3L15 9M9 21H3V15M3 21L9 15', 'mid')
  ], 'pulse');

  add('export', [
    line('M11 4H7Q3 4 3 8V17Q3 21 7 21H16Q20 21 20 17V13', 'mid'),
    line('M11 13L21 3M14.5 3H21V9.5')
  ], 'tilt');

  // One cap height and two aligned baselines keep 1 px letter strokes
  // legible on a 24 px canvas. Wider diagonals need a bit more room.
  const letters = {
    A: 'M0 5L1.5 0L3 5M.6 3H2.4',
    C: 'M3 .55Q2.54 0 1.6 0Q0 0 0 2V3Q0 5 1.6 5Q2.54 5 3 4.45',
    D: 'M0 0V5H1Q3 5 3 2.7V2.3Q3 0 1 0Z',
    F: 'M3 0H0V5M0 2.35H2.4',
    G: 'M3 .6Q2.5 0 1.6 0Q0 0 0 2V3Q0 5 1.6 5Q2.5 5 3 4.45V2.75H1.8',
    I: 'M0 0H3M1.5 0V5M0 5H3',
    J: 'M.8 0H3V3.4Q3 5 1.5 5Q.3 5 0 3.85',
    L: 'M0 0V5H3',
    M: 'M0 5V0L1.5 2.5L3 0V5',
    O: 'M0 1.8Q0 0 1.5 0Q3 0 3 1.8V3.2Q3 5 1.5 5Q0 5 0 3.2Z',
    P: 'M0 5V0H1.5Q3 0 3 1.45Q3 2.9 1.5 2.9H0',
    S: 'M2.9 .55Q2.4 0 1.5 0Q.1 0 .1 1.2Q.1 2 1.5 2.45Q3 2.95 3 3.8Q3 5 1.45 5Q.5 5 0 4.45',
    T: 'M0 0H3M1.5 0V5',
    V: 'M0 0L1.5 5L3 0',
    W: 'M0 0L.55 5L1.5 2L2.45 5L3 0',
    X: 'M0 0L3 5M3 0L0 5',
    3: 'M.15 .5Q.6 0 1.45 0Q3 0 3 1.25Q3 2.4 1.4 2.4Q3 2.4 3 3.65Q3 5 1.45 5Q.55 5 0 4.45',
    4: 'M2.35 5V0L0 3.45H3'
  };

  function extension(text) {
    // A four-letter extension only has 16 pixels. Align the strokes
    // to half pixels and give adjacent verticals one whole empty pixel.
    const pen = 1;
    const widths = {
      DOCX: [3,2,2,2], FLAC: [2,2,3,2],
      WMA: [5,3,3], WAV: [5,3,3], M4A: [5,3,3],
      MD: [5,4], IMG: [2,4,3], MP3: [5,3,3]
    }[text] || [3,3,3];
    const total = widths.reduce((sum, width) => sum + width) + (text.length-1)*2;
    let left = 12-total/2;
    const paths = Array.from(text, (character,i) => {
      const path = SvgPath(letters[character]).scale(widths[i]/3,1).translate(left,12.5);
      left += widths[i]+2;
      return path.round(3).toString();
    });
    return {...line(paths.join(''),'ink',pen),maxWidth:1.18};
  }

  const formatPage = 'M6 2H15Q16 2 17 3L21 7Q22 8 22 9V18Q22 22 18 22H6Q2 22 2 18V6Q2 2 6 2Z';
  const formats = {
    'export-format-docx': 'DOCX', 'export-format-jpeg': 'JPG',
    'export-format-markdown': 'MD', 'export-format-pdf': 'PDF', 'export-format-txt': 'TXT',
    'format-aac': 'AAC', 'format-csv': 'CSV', 'format-document': 'DOC',
    'format-excel': 'XLS', 'format-flac': 'FLAC', 'format-m4a': 'M4A',
    'format-md': 'MD', 'format-mp3': 'MP3', 'format-pdf': 'PDF', 'format-photo': 'IMG',
    'format-ppt': 'PPT', 'format-txt': 'TXT', 'format-wav': 'WAV',
    'format-wma': 'WMA', 'format-word': 'DOCX'
  };
  for (const [id, label] of Object.entries(formats)) {
    const exporting = id.startsWith('export-');
    const header = exporting
      ? line('M12 9V3M9.25 5.75L12 3L14.75 5.75')
      : line('M16 2.5V6Q16 8 18 8H21.5', 'mid');
    const page = exporting
      ? line('M5.5 4Q2 4 2 7.5V18Q2 22 6 22H18Q22 22 22 18V7.5Q22 4 18.5 4', 'mid')
      : plate(formatPage);
    add(id, [page, header, extension(label)], exporting ? 'up' : 'bounce', exporting ? [1] : undefined);
  }

  add('eye', [
    plate('M2.5 12Q2.5 11.3 3.2 10.35C5.5 7.2 8.5 5.5 12 5.5S18.5 7.2 20.8 10.35Q22.2 12 20.8 13.65C18.5 16.8 15.5 18.5 12 18.5S5.5 16.8 3.2 13.65Q2.5 12.7 2.5 12Z'),
    line(circle(12,12,2.75))
  ], 'right', [1]);

  const sheet = 'M7 2H14Q15 2 16 3L20 7Q21 8 21 9V18Q21 22 17 22H7Q3 22 3 18V6Q3 2 7 2Z';
  const fold = 'M15 2.5V6Q15 8 17 8H20.5';
  function documentIcon(id, detail, motion = 'pulse') {
    const parts = [plate(sheet), line(fold, 'mid')];
    if (detail) parts.push(detail);
    add(id, parts, motion, detail ? [2] : undefined);
  }
  documentIcon('file');
  documentIcon('file-audio', line('M8 13V15M12 11V17M16 13V15'), 'wave');
  add('file-image', [
    plate(sheet), line(fold, 'mid'), dot(8.7,10,1.25),
    line('M8 17L11.8 13.2Q12.8 12.2 13.8 13.2L16 15.4')
  ], 'pulse', [2]);
  documentIcon('file-search', line(circle(10.5,12.4,3.05) + 'M12.65 14.55L15.6 17.5'), 'right');
  documentIcon('file-spreadsheet', line(box(7,11.5,10,6.5,1.25) + 'M7 14.75H17M11 11.5V18', 'ink', 1.75));
  documentIcon('file-text', line('M8 12H16M8 16.5H13'), 'draw');
  documentIcon('file-type', line('M8 13V11.5H16V13M12 11.5V17.5'));
  documentIcon('file-up', line('M12 18V11.5M8.5 15L12 11.5L15.5 15'), 'up');
  add('file-output', [
    line('M15 7Q15 6.5 14.25 5.75L11.25 2.75Q10.5 2 10 2H6Q2 2 2 6V18Q2 22 6 22H11Q15 22 15 18', 'mid'),
    line('M10 2V5Q10 7 12 7H15', 'mid'),
    line('M8 13H21M18 10L21 13L18 16')
  ], 'right', [2]);
  add('files', [
    line('M7 17H6Q3 17 3 14V6Q3 3 6 3H13Q16 3 16 6V7', 'mid'),
    plate(box(7,7,14,14,3))
  ], 'tilt');

  add('filter', [
    plate('M4 4H20Q22.7 4 21 6.3L14 14V18.3Q14 19.1 13.3 19.5L10 21V14L3 6.3Q1.3 4 4 4Z')
  ], 'down');
  add('flask', [
    plate('M9 3H15V9L20.2 17.1Q22.6 21 18 21H6Q1.4 21 3.8 17.1L9 9Z'),
    line('M7 3H17M6 14H18', 'mid')
  ], 'swing');
  const viewfinder = 'M3 8V6Q3 3 6 3H8M16 3H18Q21 3 21 6V8M21 16V18Q21 21 18 21H16M8 21H6Q3 21 3 18V16';
  add('focus', [line(viewfinder), plate(circle(12,12,3.5))], 'pulse', [1]);
  add('fold-vertical', [
    line('M3 12H21', 'mid'),
    line('M8 3L12 7L16 3'),
    line('M8 21L12 17L16 21')
  ], 'pair', [2,1]);

  const folder = 'M2.5 8Q2.5 4 6.5 4H9Q10.3 4 11.2 5L12.8 7H17.5Q21.5 7 21.5 11V16Q21.5 20 17.5 20H6.5Q2.5 20 2.5 16Z';
  add('folder', [plate(folder), line('M3 11H21', 'mid')], 'tilt');
  add('folder-bookmark', [
    plate(folder),
    line('M12.5 7V15.5L15 13.75L17.5 15.5V7')
  ], 'pulse');
  add('folders', [
    line('M6 17Q2.5 17 2.5 13.5V6.5Q2.5 3 6 3H10L12.5 5.5H16.5Q19 5.5 19 8', 'mid'),
    plate('M6 11Q6 8 9 8H12L14 10H18.5Q21.5 10 21.5 13V18Q21.5 21 18.5 21H9Q6 21 6 18Z')
  ], 'tilt');

  add('gamepad', [
    plate('M8 4H16Q20 4 20.75 9L22 17C22.25 20.5 19.75 21 17.75 19L15.5 16.5H8.5L6.25 19C4.25 21 1.75 20.5 2 17L3.25 9Q4 4 8 4Z'),
    line('M6.5 10.5H10.5M8.5 8.5V12.5'), dot(14.5,12,1.1), dot(17,9,1.1)
  ], 'swing');
  add('gauge', [
    plate('M3 17C.9 10.5 5.3 5 12 5S23.1 10.5 21 17Q20.4 19 18.3 19H5.7Q3.6 19 3 17Z'),
    line('M12 15L16 10'), dot(12,15,1.5)
  ], 'tilt', [1,2]);
  add('gift', [
    line('M12 9C5.5 9 4.4 6.7 5.5 4.4C6.8 1.5 10.7 2.4 12 9C13.3 2.4 17.2 1.5 18.5 4.4C19.6 6.7 18.5 9 12 9', 'mid'),
    plate('M4 13H20V18Q20 21 17 21H7Q4 21 4 18Z'),
    plate(box(2.5,9,19,4,1.5), 'mid'), line('M12 9V21')
  ], 'bounce');
  add('gift-card', [
    plate(box(2.5,5,19,14,3.5)),
    line('M3 12H21M10 5V19'),
    line('M14 9H17', 'mid')
  ], 'swing');
  add('glasses', [
    line('M2.5 13L5 6Q5.6 4.5 7 4.5M21.5 13L19 6Q18.4 4.5 17 4.5M10 14Q12 12.5 14 14', 'mid'),
    plate(circle(6.3,15,3.8)), plate(circle(17.7,15,3.8))
  ], 'tilt');
  add('globe', [
    plate(circle(12,12,9.5)),
    line('M2.5 12H21.5', 'mid'),
    line('M12 2.5C6.5 7 6.5 17 12 21.5C17.5 17 17.5 7 12 2.5Z', 'mid')
  ], 'swing');
  add('grip-vertical', [
    dot(8.5,5.5,1.55), dot(15.5,5.5,1.55,'mid'), dot(8.5,12.5,1.55), dot(15.5,12.5,1.55,'mid'),
    dot(8.5,19.5,1.55), dot(15.5,19.5,1.55,'mid')
  ], 'right');

  add('hammer', [
    plate('M10.2 10.4L3.4 17.2Q1.7 19 3.5 20.7Q5.2 22.3 6.8 20.6L13.6 13.8Z'),
    plate('M6 6.2Q11 1.1 16.1 6.2L21 11Q22 12 21 13L18.6 15.4Q17.6 16.4 16.6 15.4L10 8.8Q8.7 7.5 6 6.2Z', 'mid')
  ], 'swing');
  add('hand', [
    plate('M6 13V6.8C6 4.4 9.5 4.4 9.5 6.8V4.3C9.5 1.9 13 1.9 13 4.3V5.3C13 2.9 16.5 2.9 16.5 5.3V8.3C16.5 5.9 20 5.9 20 8.3V14C20 19 17 21.5 12.4 21.5C9 21.5 7 20.3 5.2 17.4L2.8 13.4C1.4 11 4.3 9.8 6 13Z'),
    line('M9.5 6.8V10M13 5.3V10M16.5 8.3V11')
  ], 'swing');
  add('hand-tap', [
    line('M4 8A5.75 5.75 0 0 1 15.5 8', 'mid'),
    plate('M8 15V8.5C8 6 11.5 6 11.5 8.5V12L17.3 13.2Q20.6 13.9 20 17.2L19.7 18.5Q19 21 16.3 21H11Q8.7 21 7.4 19.6L4.3 16C2.6 14.1 5.3 12.2 8 15Z')
  ], 'down', [1]);
  add('hard-drive', [
    line('M2.5 14L5.2 6.3Q6 4 8.5 4H15.5Q18 4 18.8 6.3L21.5 14','mid'),
    plate(box(2.5,12,19,8,3)), dot(7,16), line('M13 16H17')
  ], 'pulse', [2]);

  add('heading', [
    line('M5 4V20M19 4V20'), line('M5 12H19', 'mid')
  ], 'pulse');
  const headingDigits = [
    'M16.5 13L19 11V20',
    'M15.5 13.5C15.5 10.1 21 10.1 21 13.5Q21 15 19.2 16.6L15.5 20H21',
    'M15.7 11.8C17.2 10.5 20.8 10.4 20.8 13.2Q20.8 15.4 18 15.4Q21 15.4 21 17.6C21 20.3 17.3 20.8 15.6 19.2',
    'M20 20V11L15.4 17H21.5'
  ];
  headingDigits.forEach((digit, i) => {
    add('heading-' + (i+1), [
      line('M3 4V20M11 4V20M3 12H11'), line(digit, 'mid', 1.8)
    ], 'up', [1]);
  });

  const band = 'M3 14V12C3 6.6 6.9 3 12 3S21 6.6 21 12V14';
  add('headphones', [
    line(band, 'mid'), plate(box(3,12,5,8.5,2.5)), plate(box(16,12,5,8.5,2.5))
  ], 'swing');
  add('headset', [
    line(band, 'mid'), plate(box(3,11,5,7,2.5)), plate(box(16,11,5,7,2.5)),
    line('M19.5 17.8Q19 21 15.5 21H12'), dot(12,21,1.3)
  ], 'tilt');
  add('heart', [
    plate('M12 6.5C8.4 1.3 2.4 4 2.4 9.1C2.4 13.4 6.3 17 11.1 20.1Q12 20.7 12.9 20.1C17.7 17 21.6 13.4 21.6 9.1C21.6 4 15.6 1.3 12 6.5Z')
  ], 'pulse');
  add('history', [
    line('M3 4V9H8M3.3 9A9.2 9.2 0 1 1 3.7 16'),
    line('M12 7V12L15.5 14', 'mid')
  ], 'tilt', [1]);
  add('home', [
    plate('M3 11Q3 9 4.7 7.7L9.7 3.8Q12 2 14.3 3.8L19.3 7.7Q21 9 21 11V17Q21 21 17 21H7Q3 21 3 17Z'),
    line('M9 21V16Q9 14 11 14H13Q15 14 15 16V21')
  ], 'bounce');
  add('hourglass', [
    plate('M5 3H19V5C19 9.5 15.5 10 14.5 12C15.5 14 19 14.5 19 19V21H5V19C5 14.5 8.5 14 9.5 12C8.5 10 5 9.5 5 5Z'),
    line('M4 3H20M4 21H20'), line('M10 7H14', 'mid')
  ], 'turn');
  add('image', [
    plate(box(2.5,4,19,16,3.5)),
    line('M3.5 18.5L8 14Q9 13 10 14L11.5 15.5L16 11Q17 10 18 11L21.5 14.5'),
    dot(8,9,1.5)
  ], 'pulse', [2]);
  add('images', [
    line('M7 17H6Q2 17 2 13V6Q2 2 6 2H13Q17 2 17 6V7', 'mid'),
    plate(box(7,7,15,15,3.5)), line('M9 21L16 14Q17 13 18 14L21.5 17.5'),
    dot(11,11.5)
  ], 'tilt');

  const lip = 'M3 13H7.3Q8.2 13 8.65 14L9.2 15Q9.7 16 10.8 16H13.2Q14.3 16 14.8 15L15.35 14Q15.8 13 16.7 13H21';
  add('inbox', [
    plate('M3 13L5.2 6.5Q6 4 8.5 4H15.5Q18 4 18.8 6.5L21 13V16Q21 20 17 20H7Q3 20 3 16Z'),
    line(lip)
  ], 'down');
  add('inbox-arrow-down', [
    line('M5 8L3 13V17Q3 21 7 21H17Q21 21 21 17V13L19 8', 'mid'),
    line(lip, 'mid'), line('M12 3V11M8.5 7.5L12 11L15.5 7.5')
  ], 'down', [2]);
  add('indent', [
    line('M3 4H21M3 20H21M12 9.5H21M12 14.5H21', 'mid'),
    line('M3.5 8.5L7 12L3.5 15.5')
  ], 'right', [1]);
  add('info', [
    plate(circle(12,12,9.5)), dot(12,7.5,1.2), line('M12 12V17')
  ], 'pulse', [1]);
  add('italic', [
    line('M10 4H19M5 20H14', 'mid'), line('M14.5 4L9.5 20')
  ], 'tilt');

  add('languages', [
    plate('M7 3H17Q21.5 3 21.5 7.5V13.5Q21.5 18 17 18H13L8 21.5V18H7Q2.5 18 2.5 13.5V7.5Q2.5 3 7 3Z'),
    line('M8 14L12 6.5L16 14M9.25 12H14.75')
  ], 'swing');
  add('laptop', [
    plate('M4 16V8Q4 4 8 4H16Q20 4 20 8V16Z'),
    plate('M2.5 16H21.5Q21.5 20 17.5 20H6.5Q2.5 20 2.5 16Z','mid')
  ], 'tilt');
  const diamond = 'M3.5 7Q1.5 8 3.5 9L10.4 12.5Q12 13.3 13.6 12.5L20.5 9Q22.5 8 20.5 7L13.6 3.5Q12 2.7 10.4 3.5Z';
  add('layers', [
    line('M3 16.5L10.4 20.2Q12 21 13.6 20.2L21 16.5', 'mid'),
    line('M3 12.5L10.4 16.2Q12 17 13.6 16.2L21 12.5', 'mid'),
    plate(diamond)
  ], 'up', [2]);
  add('layout-grid', [
    plate(box(3,3,7,7,2)), plate(box(14,3,7,7,2), 'mid'),
    plate(box(3,14,7,7,2), 'mid'), plate(box(14,14,7,7,2))
  ], 'pulse');
  add('layout-template', [
    plate(box(3,3,18,6,2)), plate(box(3,13,6,8,2), 'mid'), plate(box(13,13,8,8,2))
  ], 'pulse');
  add('library', [
    plate(box(2.5,4,4.25,16,1.5)), plate(box(10,4,4.25,16,1.5), 'mid'),
    line('M18 5L21.5 20')
  ], 'up', [1]);

  add('link', [
    line('M14 7H17A5 5 0 0 1 17 17H14M10 17H7A5 5 0 0 1 7 7H10'),
    line('M8.5 12H15.5','mid')
  ], 'pulse', [1]);
  add('link-2', [
    line('M10.8 7.5L14.3 4A4.05 4.05 0 1 1 20 9.7L16.5 13.2'),
    line('M13.2 16.5L9.7 20A4.05 4.05 0 1 1 4 14.3L7.5 10.8', 'mid'),
    line('M9 15L15 9')
  ], 'pulse', [2]);

  const listRows = 'M9 5H21M9 12H21M9 19H21';
  add('list', [
    line(listRows), dot(3.5,5,1.25,'mid'), dot(3.5,12,1.25,'mid'), dot(3.5,19,1.25,'mid')
  ], 'draw', [0]);
  add('list-checks', [
    line('M11 7H21M11 17H21','mid'),
    line('M2.5 7L4.5 9L7.5 5M2.5 17L4.5 19L7.5 15')
  ], 'draw', [1]);
  add('list-ordered', [
    line('M10 7H21M10 17H21'),
    line('M3 5L5 4V10M2.8 15.5C2.8 13.5 6.4 13.5 6.4 15.5Q6.4 16.4 5.5 17.3L2.8 20H6.5','mid',1.6)
  ], 'draw', [0]);
  add('live', [
    line('M5 5.5A9.5 9.5 0 0 0 5 18.5M19 5.5A9.5 9.5 0 0 1 19 18.5','mid'),
    line('M8 8.5A5.2 5.2 0 0 0 8 15.5M16 8.5A5.2 5.2 0 0 1 16 15.5'),
    dot(12,12,1.85)
  ], 'pulse', [0,1]);
  const lockBody = box(4,10,16,11,3.5);
  const shackle = 'M7 10V8A5 5 0 0 1 17 8V10';
  add('lock', [line(shackle, 'mid'), plate(lockBody)], 'bounce');
  add('lock-keyhole', [
    line(shackle, 'mid'), plate(lockBody), dot(12,14.5,1.6), line('M12 15V17.5')
  ], 'pulse', [2,3]);
  add('log-out', [
    line('M13 7V6Q13 3 10 3H6Q3 3 3 6V18Q3 21 6 21H10Q13 21 13 18V17','mid'),
    line('M9 12H21M17.5 8.5L21 12L17.5 15.5')
  ], 'right', [1]);

  add('mail', [
    plate(box(2.5,4.5,19,15,3.5)),
    line('M3 6.5L10.3 12.2Q12 13.5 13.7 12.2L21 6.5')
  ], 'swing');
  add('map', [
    plate('M3 7.5Q3 6 4.4 5.3L9 3L15 6L19.5 3.75Q21 3 21 4.9V16.5Q21 18 19.6 18.7L15 21L9 18L4.5 20.25Q3 21 3 19.1Z'),
    line('M9 3V18M15 6V21', 'mid')
  ], 'swing');
  add('map-pin', [
    plate('M4.5 10C4.5 .1 19.5 .1 19.5 10C19.5 14.5 15.6 18.6 12.9 21Q12 21.8 11.1 21C8.4 18.6 4.5 14.5 4.5 10Z'),
    line(circle(12,10,2.6))
  ], 'bounce');
  add('map-pinned', [
    line('M5.5 14H5Q4 14 3.5 15.5L2 20Q1.5 22 4 22H20Q22.5 22 22 20L20.5 15.5Q20 14 19 14H18.5', 'mid'),
    plate('M6.5 8A5.5 5.5 0 0 1 17.5 8C17.5 11 14.5 14 12 16C9.5 14 6.5 11 6.5 8Z'),
    dot(12,8,1.55)
  ], 'up', [1,2]);
  add('maximize', [line(viewfinder)], 'pulse');
  add('memory-stick', [
    line('M5 15V19M10 15V19M14 15V19M19 15V19', 'mid'),
    plate(box(2.5,5,19,10,2.5)),
    line('M7 9V11M12 9V11M17 9V11')
  ], 'up');
});
