// Geometry in 24 px, with the front and back parts shared by all three styles.
registerGlyphs(({add, plate, line, dot, solid, box, circle}) => {
  const panel = box(2.5, 4, 19, 16, 3.5);
  const square = box(3, 3, 18, 18, 4);
  const round = circle(12, 12, 9.5);
  const plus = 'M8 12H16M12 8V16';

  // Conversation
  const bubble = 'M5.25 18.5A9.4 9.4 0 1 1 9.1 20.75L4.1 21.5Q3 21.65 3.5 20.7Z';
  const message = 'M3 9Q3 4 8 4H16Q21 4 21 9V13Q21 18 16 18H11L6.25 21Q5 21.8 5 20.35V17.1Q3 15.8 3 13Z';
  add('menu', [
    line('M3 5H21M3 19H21'),
    line('M3 12H17', 'mid')
  ], 'right', [1]);
  add('merge', [
    line('M4 21V18C4 13 12 14 12 9', 'mid'),
    line('M20 21V18C20 13 12 14 12 9V3M7 8L12 3L17 8')
  ], 'up');
  add('message-circle', [plate(bubble), dot(9, 12), dot(15, 12)], 'bounce', [1, 2]);
  add('message-circle-question', [
    plate(bubble),
    line('M9.2 9.1C9.5 5.9 15 5.9 15 9.15C15 11.45 12 11 12 13'),
    dot(12, 16.8)
  ], 'tilt', [1, 2]);
  add('message-square', [plate(message)], 'bounce');
  add('message-square-plus', [
    plate(message),
    line('M8.5 11H15.5M12 7.5V14.5')
  ], 'pulse', [1]);
  add('message-square-text', [
    plate(message),
    line('M8 9H16M8 13H13')
  ], 'draw', [1]);
  add('messages-square', [
    line('M9 7.5V5Q9 2.5 12 2.5H18Q21.5 2.5 21.5 6V15Q21.5 16.25 20.45 15.65L17 13.5', 'mid'),
    plate('M2.5 10.5Q2.5 7.5 5.5 7.5H14Q17 7.5 17 10.5V15Q17 18 14 18H9L4 21.25Q2.5 22.15 2.5 20.5Z')
  ], 'pulse');
  add('mic', [
    plate(box(8, 3, 8, 11, 4)),
    line('M4 10A8 8 0 0 0 20 10M12 18V22M8 22H16')
  ], 'up', [0]);
  add('minus', [line('M3 12H21')], 'pulse');
  add('monitor-smartphone', [
    line('M9.5 16H6Q2.5 16 2.5 12.5V6.5Q2.5 3 6 3H14.5Q18 3 18 5.5', 'mid'),
    line('M8 16V20M5 20H10', 'mid'),
    plate(box(13.5, 9, 8, 12, 2.25))
  ], 'bounce');
  add('moon-star', [
    plate('M10 3C5.7 3.9 2.7 7.55 2.7 12C2.7 17.15 6.85 21.3 12 21.3C16.45 21.3 20.1 18.3 21 14C13 17 7 11 10 3Z'),
    line('M17 3V9M14 6H20')
  ], 'pulse', [1]);
  add('more-horizontal', [dot(4, 12, 2), dot(12, 12, 2, 'mid'), dot(20, 12, 2)], 'wave');

  // Media and navigation
  add('music', [
    line('M9 16V5L21 3V14M9 9L21 7'),
    plate('M9 16Q7.95 15 6.25 15C1.1 15 1.15 21 5.75 21C8 21 9 19.5 9 17.5Z'),
    plate('M21 14Q19.95 13 18.25 13C13.1 13 13.15 19 17.75 19C20 19 21 17.5 21 15.5Z')
  ], 'swing');
  add('music-2', [
    line('M13 16V3L20 6'),
    plate('M13 16C13 20 10.5 21.5 7.5 21.5C2 21.5 2.75 13 9 13Q13 13 13 16Z')
  ], 'swing');
  add('navigation', [
    plate('M11 3.4Q12 1.4 13 3.4L21 20Q21.65 21.6 20 20.85L12 17L4 20.85Q2.35 21.6 3 20Z')
  ], 'tilt');
  add('notebook', [
    plate(box(5, 2.5, 15.5, 19, 3.5)),
    line('M2.5 7H7M2.5 12H7M2.5 17H7'),
    line('M11 8H16')
  ], 'tilt');

  // Inter tabular figures use a 10-unit cap height and common baseline.
  const numbers = [
    'M13.887 7V17H11.924V8.885H11.865L9.551 10.35V8.582L12.031 7Z',
    'M8.491 17V15.584L12.007 12.234Q12.483 11.763 12.804 11.392Q13.125 11.021 13.289 10.668Q13.452 10.315 13.452 9.91Q13.452 9.454 13.245 9.124Q13.037 8.794 12.676 8.615Q12.315 8.436 11.856 8.436Q11.38 8.436 11.023 8.63Q10.667 8.824 10.473 9.183Q10.278 9.542 10.278 10.037H8.413Q8.413 9.07 8.853 8.357Q9.292 7.645 10.075 7.254Q10.857 6.863 11.875 6.863Q12.915 6.863 13.695 7.24Q14.475 7.618 14.909 8.279Q15.342 8.941 15.342 9.793Q15.342 10.357 15.123 10.904Q14.905 11.451 14.352 12.116Q13.799 12.781 12.798 13.719L11.206 15.311V15.379H15.484V17Z',
    'M11.817 17.137Q10.742 17.137 9.907 16.767Q9.073 16.397 8.59 15.741Q8.108 15.086 8.086 14.227H10.069Q10.091 14.612 10.324 14.9Q10.557 15.188 10.945 15.347Q11.333 15.506 11.817 15.506Q12.327 15.506 12.72 15.326Q13.113 15.147 13.335 14.827Q13.557 14.507 13.555 14.09Q13.557 13.663 13.327 13.334Q13.096 13.006 12.664 12.82Q12.232 12.635 11.631 12.635H10.723V11.16H11.631Q12.132 11.16 12.512 10.987Q12.893 10.813 13.108 10.501Q13.323 10.188 13.321 9.773Q13.323 9.373 13.137 9.073Q12.952 8.772 12.617 8.604Q12.283 8.436 11.836 8.436Q11.392 8.436 11.018 8.595Q10.645 8.755 10.418 9.05Q10.191 9.344 10.176 9.744H8.291Q8.308 8.892 8.781 8.244Q9.253 7.596 10.05 7.229Q10.847 6.863 11.846 6.863Q12.864 6.863 13.622 7.238Q14.38 7.613 14.799 8.246Q15.218 8.88 15.215 9.656Q15.22 10.499 14.707 11.065Q14.195 11.631 13.369 11.795V11.873Q14.449 12.017 15.02 12.645Q15.591 13.272 15.586 14.207Q15.589 15.054 15.103 15.717Q14.617 16.38 13.766 16.758Q12.915 17.137 11.817 17.137Z'
  ];
  numbers.forEach((digit, i) => {
    add('number-' + (i + 1), [plate(round), solid(digit)], 'pulse', [1]);
  });
  add('outdent', [
    line('M3 4H21M3 20H21M12 9.5H21M12 14.5H21', 'mid'),
    line('M7 8.5L3.5 12L7 15.5')
  ], 'left', [1]);
  add('panel-top', [plate(square), line('M3 9H21')], 'down', [1]);
  add('paperclip', [
    line('M20.75 10.9L12.4 19.25C6.8 24.85 -0.5 17.05 4.75 11.8L13.1 3.45C16.9 -.35 22 5.05 18.4 8.65L10.35 16.7C8.6 18.45 6.1 15.85 7.75 14.2L15.5 6.45')
  ], 'tilt');
  add('pause', [
    plate(box(4, 4, 5.5, 16, 2)),
    plate(box(14.5, 4, 5.5, 16, 2), 'mid')
  ], 'pulse');
  const pencil = 'M3.25 16.6L16.35 3.5Q18 1.85 19.65 3.5L20.5 4.35Q22.15 6 20.5 7.65L7.4 20.75L3 21Z';
  add('pencil', [plate(pencil), line('M14 6L18 10')], 'tilt');
  add('person-running', [
    dot(16.5, 4.25, 2.1),
    line('M4 11L8 7.5H12.5L16 11.5H21M12.5 7.5L9.25 13.5L14.5 16L16 21'),
    line('M9.25 13.5L6.75 18H3', 'mid')
  ], 'right');
  add('person-walking', [
    dot(14.5, 4.25, 2.1),
    line('M4.5 14L7 10L11.5 8.5L15 12.5L19 13.5M11.5 8.5L10 14L14.5 16.75L15.5 21'),
    line('M10 14L8 18.5L5 21', 'mid')
  ], 'right');
  add('phone', [
    plate('M3 6Q3 3 6 3H8Q9.5 3 10 4.8L10.9 8Q11.2 9.1 10.4 9.9L9 11.3Q10.5 14 13 15L14.5 13.5Q15.2 12.8 16.3 13.1L19.4 14Q21 14.45 21 16V18Q21 21 18 21C10 21 3 14 3 6Z')
  ], 'swing');
  add('phone-vibrate', [
    plate(box(6, 2, 12, 20, 3)),
    line('M2 8V16M22 8V16'),
    line('M10.5 17H13.5')
  ], 'swing');
  add('picture-in-picture', [
    plate(box(2, 4, 20, 16, 3.5)),
    plate(box(10, 10, 8, 6, 1.5), 'mid')
  ], 'pulse', [1]);
  add('pilcrow', [
    plate('M12 4H9A5 5 0 0 0 9 14H12Z'),
    line('M12 4H20M12 14V21M17 4V21')
  ], 'tilt');
  add('pin', [
    plate('M6 3H18L16 6V10L19.5 13.5Q20.6 15 19 15H5Q3.4 15 4.5 13.5L8 10V6Z'),
    line('M12 15V21.5')
  ], 'tilt');
  add('plane', [
    plate('M10 8V5.5Q10 2.9 12 2.9Q14 2.9 14 5.5V8L20.5 12Q21.5 12.6 21.5 13.75V15L14 13.25V17L16.5 19.75V21.5L12 20L7.5 21.5V19.75L10 17V13.25L2.5 15V13.75Q2.5 12.6 3.5 12Z')
  ], 'up');
  add('play', [
    plate('M5 5.45C5 3.1 6.8 2.2 8.8 3.4L19.75 10.1Q22.25 12 19.75 13.9L8.8 20.6C6.8 21.8 5 20.9 5 18.55Z')
  ], 'right');
  add('playback-speed', [
    plate('M2.5 15A9.5 9.5 0 0 1 21.5 15V16Q21.5 19 18.5 19H5.5Q2.5 19 2.5 16Z'),
    line('M12 14.5L16 10.5'),
    dot(12, 14.5, 1.5)
  ], 'tilt', [1, 2]);
  add('playlist', [
    line('M3 4H21M3 10H10M3 16H8'),
    plate('M14 11.5Q14 9.55 15.65 10.6L20.15 13.85Q21.75 15 20.15 16.15L15.65 19.4Q14 20.45 14 18.5Z')
  ], 'right', [1]);
  add('plus', [line('M3 12H21', 'mid'), line('M12 3V21')], 'pulse');
  add('plus-square', [plate(square), line(plus)], 'pulse', [1]);
  add('popcorn', [
    line('M5 9Q2 4 8 5C9 2 15 2 16 5Q22 4 19 9', 'mid'),
    plate('M3.5 9H20.5L18.25 19Q17.8 21.5 15.3 21.5H8.7Q6.2 21.5 5.75 19Z'),
    line('M9 9L10 21.5M15 9L14 21.5')
  ], 'up', [0]);
  add('qr-code', [
    plate(box(3, 3, 6.5, 6.5, 1.5)),
    plate(box(14.5, 3, 6.5, 6.5, 1.5)),
    plate(box(3, 14.5, 6.5, 6.5, 1.5)),
    line('M14 14H18V17H21M14 18V21H17'), dot(21, 21, 1.1)
  ], 'pulse');
  add('quote', [
    line('M10 9.5Q10 15 4 18.5'),
    plate(circle(6.5, 9.5, 3.5)),
    line('M21 9.5Q21 15 15 18.5'),
    plate(circle(17.5, 9.5, 3.5))
  ], 'tilt');
  add('radar', [
    plate(round),
    line('M17.25 12A5.25 5.25 0 1 1 12 6.75'),
    line('M12 12L18.7 5.3')
  ], 'spin', [1, 2]);
  add('radio', [
    line('M4 8L18 2.5'),
    plate(box(2.5, 8, 19, 13, 3.5)),
    plate(circle(9, 14.5, 2.75), 'mid'),
    line('M15.5 12.5H18M15.5 16.5H17')
  ], 'pulse');
  add('record', [plate(round), line(circle(12,12,4))], 'pulse', [1]);
  add('rectangle-horizontal', [plate(box(2.5, 5, 19, 14, 3.5))], 'pulse');
  add('redo', [
    line('M21 10H9Q3 10 3 16V19', 'mid'),
    line('M15.5 4.5L21 10L15.5 15.5')
  ], 'right');
  add('replace', [
    line('M3 8H20L16 4'),
    line('M21 16H4L8 20', 'mid')
  ], 'tilt');
  add('rewind', [
    plate('M10 6.25Q10 4.5 8.65 5.65L3.25 11Q2.5 12 3.25 13L8.65 18.35Q10 19.5 10 17.75Z'),
    plate('M21.5 6.25Q21.5 4.5 20.15 5.65L14.5 11Q13.5 12 14.5 13L20.15 18.35Q21.5 19.5 21.5 17.75Z', 'mid')
  ], 'left');
  add('rotate-ccw', [
    line('M3.5 10A8.75 8.75 0 1 1 3.75 16', 'mid'),
    line('M3.5 6V10H8')
  ], 'tilt');
  add('rotate-cw', [
    line('M20.5 10A8.75 8.75 0 1 0 20.25 16', 'mid'),
    line('M20.5 6V10H16')
  ], 'spin');
  add('route', [
    line('M8.25 5.5H17.5A3.25 3.25 0 0 1 17.5 12H6.5A3.25 3.25 0 0 0 6.5 18.5H15.75'),
    plate(circle(5.5, 5.5, 2.75)),
    plate(circle(18.5, 18.5, 2.75))
  ], 'tilt');
  add('rows', [plate(square), line('M3 9H21M3 15H21')], 'pulse');
  add('save', [
    plate('M3 6.5Q3 3 6.5 3H15Q16.25 3 17.25 4L20 6.75Q21 7.75 21 9V17.5Q21 21 17.5 21H6.5Q3 21 3 17.5Z'),
    line('M8 3V8H15V3M7 21V15Q7 13 9 13H15Q17 13 17 15V21')
  ], 'down');
  add('scan-qr', [
    line('M3 8V6Q3 3 6 3H8M16 3H18Q21 3 21 6V8M21 16V18Q21 21 18 21H16M8 21H6Q3 21 3 18V16'),
    solid(box(6.75, 6.75, 3.75, 3.75, .9) + box(13.5, 6.75, 3.75, 3.75, .9) +
      box(6.75, 13.5, 3.75, 3.75, .9), 'mid'),
    line('M14 14H16.5V16.5')
  ], 'pulse', [1, 2]);
  const lens = circle(10.5, 10.5, 8);
  const handle = 'M16.2 16.2L21 21';
  add('search', [plate(lens), line(handle)], 'tilt');
  add('send', [
    plate('M3.3 9.5L19.5 3.25Q22.25 2.1 21.1 4.85L14.5 20.7Q13.8 22.65 12.8 20.7L9.8 14.2L3.3 11.2Q1.35 10.25 3.3 9.5Z'),
    line('M9.8 14.2L15 9')
  ], 'up');
  add('server', [
    plate(box(2, 2, 20, 8, 3)),
    plate(box(2, 14, 20, 8, 3)),
    dot(7, 6, 1.2), dot(7, 18, 1.2)
  ], 'pulse', [2, 3]);

  // Tools, security and controls
  // Six broad teeth leave space between the inner ring and each root at 24 px.
  const cog = 'M10.5 2.5H13.5Q14.4 2.5 14.65 3.5L15 5L17 6.15L18.5 5.75Q19.45 5.5 20 6.4L21.45 8.9Q22 9.8 21.25 10.5L20 11.5V12.5L21.25 13.5Q22 14.2 21.45 15.1L20 17.6Q19.45 18.5 18.5 18.25L17 17.85L15 19L14.65 20.5Q14.4 21.5 13.5 21.5H10.5Q9.6 21.5 9.35 20.5L9 19L7 17.85L5.5 18.25Q4.55 18.5 4 17.6L2.55 15.1Q2 14.2 2.75 13.5L4 12.5V11.5L2.75 10.5Q2 9.8 2.55 8.9L4 6.4Q4.55 5.5 5.5 5.75L7 6.15L9 5L9.35 3.5Q9.6 2.5 10.5 2.5Z';
  add('settings', [plate(cog), plate(circle(12, 12, 3.25), 'mid')], 'spin');
  add('share', [
    line('M8 10.25L15.5 6.75M8 13.75L15.5 17.25'),
    plate(circle(5.5, 12, 3)),
    plate(circle(18.25, 5.5, 3)),
    plate(circle(18.25, 18.5, 3))
  ], 'tilt');
  const shield = 'M12 2.5L19 5Q20.5 5.5 20.5 7V10C20.5 16 16.8 19.6 12 21.5C7.2 19.6 3.5 16 3.5 10V7Q3.5 5.5 5 5Z';
  add('shield-check', [plate(shield), line('M8.5 11.5L11 14L15.5 9.5')], 'draw', [1]);
  add('shield-user', [
    plate(shield), dot(12, 8.5, 2.1),
    line('M8.75 15Q12 12 15.25 15')
  ], 'pulse', [1, 2]);
  add('shopping-bag', [
    line('M8.5 8V6A3.5 3.5 0 0 1 15.5 6V8'),
    plate('M5.5 8H18.5Q20 8 20.15 9.5L21 18Q21.25 21 18 21H6Q2.75 21 3 18L3.85 9.5Q4 8 5.5 8Z')
  ], 'swing');
  add('shrink', [
    line('M3 3L9 9M3 9H9V3M21 21L15 15M15 21V15H21'),
    line('M21 3L15 9M15 3V9H21M3 21L9 15M3 15H9V21', 'mid')
  ], 'pulse');
  add('sidebar', [plate(panel), line('M9 4V20')], 'right', [1]);
  add('skip-back', [
    line('M3.5 4V20'),
    plate('M20 5.75Q20 3.15 17.8 4.6L8.75 10.6Q6.7 12 8.75 13.4L17.8 19.4Q20 20.85 20 18.25Z')
  ], 'left');
  add('skip-forward', [
    plate('M4 5.75Q4 3.15 6.2 4.6L15.25 10.6Q17.3 12 15.25 13.4L6.2 19.4Q4 20.85 4 18.25Z'),
    line('M20.5 4V20')
  ], 'right');
  add('sliders', [
    line('M3 7H6M12 7H21M3 17H12M18 17H21'),
    plate(circle(9, 7, 3)),
    plate(circle(15, 17, 3))
  ], 'pulse');
  add('smartphone', [
    plate(box(5, 2.5, 14, 19, 3.5)),
    line('M10 17H14')
  ], 'swing');
  add('smartphone-nfc', [
    plate(box(2.5, 2.5, 10.5, 19, 3)),
    line('M6.25 17H9.25'),
    line('M16.5 9Q18.75 12 16.5 15'),
    line('M19.5 6Q23.5 12 19.5 18', 'mid')
  ], 'radiate', [2, 3]);
  add('smile', [
    plate(round),
    dot(8.75, 10), dot(15.25, 10),
    line('M8 14Q12 18.75 16 14')
  ], 'look', [1, 2]);
  add('socket', [
    plate(square),
    line('M8 8V11M16 8V11M12 14V16.5')
  ], 'pulse');
  const flare = 'M10 6Q11 6 11.3 7.25Q12.65 12 16.5 12.8Q18 13 18 14Q18 15 16.5 15.2Q12.65 16 11.3 20.5Q11 21.5 10 21.5Q9 21.5 8.7 20.5Q7.35 16 3.5 15.2Q2 15 2 14Q2 13 3.5 12.8Q7.35 12 8.7 7.25Q9 6 10 6Z';
  add('sparkles', [plate(flare), line('M18.5 2.5V8M15.75 5.25H21.25')], 'pulse', [0]);
  add('speech', [
    plate('M9.5 3C5.5 3 2.5 6 2.5 10Q2.5 13 5 15V20.5H11V17H13Q15 17 15 15V13H16.25Q17.5 13 16.8 11.8L15.25 9Q14.75 3 9.5 3Z'),
    dot(10, 9),
    line('M20.5 6Q23.5 10 20.5 14')
  ], 'speak', [2]);
  add('square', [plate(square)], 'pulse');
  add('square-arrow-up-right', [
    plate(square), line('M8 16L16 8M9 8H16V15')
  ], 'pulse', [1]);
  add('square-pen', [
    line('M10 4H7Q3 4 3 8V17Q3 21 7 21H16Q20 21 20 17V14', 'mid'),
    plate('M9 12L17.5 3.5Q19 2 20.5 3.5Q22 5 20.5 6.5L12 15L8 16Z')
  ], 'tilt');
  add('star', [
    plate('M11 3.4Q12 1.45 13 3.4L15.25 8L20.5 8.7Q22.6 9 21 10.6L17.25 14.25L18.15 19.5Q18.5 21.5 16.6 20.5L12 18.1L7.4 20.5Q5.5 21.5 5.85 19.5L6.75 14.25L3 10.6Q1.4 9 3.5 8.7L8.75 8Z')
  ], 'swing');
  add('stop', [plate(box(4, 4, 16, 16, 3.5))], 'pulse');
  add('strikethrough', [
    line('M18 6C16 1.8 5.5 2.1 6 7C6.5 10 10 10.8 12 12C15 13 18 14 18 17C18 22 7.5 22.2 5.5 18', 'mid'),
    line('M3 12H21')
  ], 'draw', [1]);
  add('sun-moon', [
    plate('M10 4.5A7.5 7.5 0 0 0 10 19.5C5.5 17 5.5 7 10 4.5Z'),
    line('M10 4.5A7.5 7.5 0 0 1 10 19.5'),
    line('M18 4L19 3M21 12H22M18 20L19 21', 'mid')
  ], 'tilt');
  add('sync', [
    line('M3.5 10A8.75 8.75 0 0 1 20.5 10M16 10H20.5V6'),
    line('M20.5 14A8.75 8.75 0 0 1 3.5 14M8 14H3.5V18', 'mid')
  ], 'spin');
  add('table', [plate(panel), line('M2.5 10H21.5M9 10V20M15 10V20')], 'pulse');
  add('tablet', [plate(box(4, 2.5, 16, 19, 3.5)), dot(12, 17.5)], 'tilt');
  add('tablet-smartphone', [
    line('M9 20H6Q2.5 20 2.5 16.5V6.5Q2.5 3 6 3H13Q16 3 16 5.5', 'mid'),
    plate(box(13, 9, 8.5, 12.5, 2.5)),
    dot(17.25, 17.75, 1)
  ], 'pulse');
  add('tag', [
    plate('M3 6Q3 3 6 3H12L20.5 11.5Q22.5 13.5 20.5 15.5L15.5 20.5Q13.5 22.5 11.5 20.5L3 12Z'),
    dot(8, 8, 1.5)
  ], 'swing');
  add('terminal', [
    plate(panel),
    line('M7 9L10 12L7 15'),
    line('M13 15H17')
  ], 'draw', [2]);
  add('text-size', [
    line('M3 8V5H13V8M8 5V19'),
    line('M14 14V12H22V14M18 12V19', 'mid')
  ], 'pulse', [1]);
  add('thumbs-down', [
    plate('M7.5 4H17.75Q22 4 21 8L19.9 12.5Q19.5 14 17.5 14H14L14.4 17.5Q14.8 21 11.5 21L7.5 14Z'),
    plate('M7.5 4V14H5Q2.5 14 2.5 11.5V6.5Q2.5 4 5 4Z', 'mid')
  ], 'down');
  add('thumbs-up', [
    plate('M7.5 20H17.75Q22 20 21 16L19.9 11.5Q19.5 10 17.5 10H14L14.4 6.5Q14.8 3 11.5 3L7.5 10Z'),
    plate('M7.5 20V10H5Q2.5 10 2.5 12.5V17.5Q2.5 20 5 20Z', 'mid')
  ], 'up');
  add('timer', [
    line('M9 2H15M12 2V6M18 8.5L20.5 6'),
    plate(circle(12, 14, 8)),
    line('M12 14L14.5 11.5')
  ], 'tilt', [2]);
  add('toggle', [
    plate(box(2.5, 5, 19, 14, 7)),
    {...line(circle(9.5,12,3)),bulkPath:circle(9.5,12,3.5)}
  ], 'look', [1]);
  add('trash', [
    plate('M5 6H19L18.25 18Q18 22 14.5 22H9.5Q6 22 5.75 18Z'),
    line('M3 6H21M8 6V5Q8 2 11 2H13Q16 2 16 5V6'),
    line('M10 10V18M14 10V18')
  ], 'swing');
  add('triangle-alert', [
    plate('M10 4.2Q12 .75 14 4.2L21.2 17Q23 20.5 19 20.5H5Q1 20.5 2.8 17Z'),
    line('M12 9V12.5'), dot(12, 16.5, 1.15)
  ], 'pulse', [1, 2]);
  add('tv', [
    plate(box(2.5, 3, 19, 14, 3.5)),
    line('M8 21H16M12 17V21')
  ], 'pulse');
  add('type', [
    line('M4 8V4H20V8', 'mid'),
    line('M12 4V20M8 20H16')
  ], 'tilt');
  add('underline', [
    line('M5.5 3V9.5A6.5 6.5 0 0 0 18.5 9.5V3'),
    line('M4 21H20', 'mid')
  ], 'draw', [1]);
  add('undo', [
    line('M3 10H15Q21 10 21 16V19', 'mid'),
    line('M8.5 4.5L3 10L8.5 15.5')
  ], 'left');
  add('unfold-vertical', [
    line('M3 12H21', 'mid'),
    line('M8 7L12 3L16 7'),
    line('M8 17L12 21L16 17')
  ], 'pair', [1, 2]);
  add('unlink', [
    line('M10.5 7.5L14 4A4.25 4.25 0 0 1 20 10L16.5 13.5M7.5 10.5L4 14A4.25 4.25 0 0 0 10 20L13.5 16.5'),
    line('M3 3L6 6M18 18L21 21', 'mid')
  ], 'tilt');
  add('upload', [
    line('M3 15V17Q3 21 7 21H17Q21 21 21 17V15', 'mid'),
    line('M12 15V3M6.5 8.5L12 3L17.5 8.5')
  ], 'up', [1]);
  add('user', [
    plate(circle(12, 7, 4), 'mid'),
    plate('M3.75 20C4.5 16.5 7 15 12 15S19.5 16.5 20.25 20Q20.5 21.5 18.5 21.5H5.5Q3.5 21.5 3.75 20Z')
  ], 'up', [0]);
  add('user-square', [
    plate(square),
    line(circle(12, 9.5, 2.75)),
    line('M7.5 21Q7.5 16 12 16Q16.5 16 16.5 21')
  ], 'pulse');
  add('users', [
    plate(circle(8.5, 7.5, 3.75)),
    line('M2.5 20Q2.5 15 8.5 15Q14.5 15 14.5 20'),
    line('M16 4Q19.5 4.5 19.5 7.5Q19.5 10.5 16 11M17.5 15Q21.5 16 21.5 20', 'mid')
  ], 'bounce');
  add('users-round', [
    plate(circle(6.5, 7, 3.25)),
    plate(circle(17.5, 7, 3.25), 'mid'),
    line('M2.5 20V18Q2.5 14 6.25 14Q10 14 10 18V20'),
    line('M14 20V18Q14 14 17.75 14Q21.5 14 21.5 18V20', 'mid')
  ], 'pulse');
  add('utensils', [
    line('M3 3V9Q3 12 7 12Q11 12 11 9V3M7 3V21'),
    plate('M20 3V14H15Q15 5.5 20 3Z'),
    line('M20 14V21')
  ], 'tilt');
  add('voicemail', [
    plate(circle(6, 12, 4)),
    plate(circle(18, 12, 4)),
    line('M6 16H18')
  ], 'bounce');
  add('volume', [
    plate('M2.5 10Q2.5 8 4.5 8H6.5L11.5 4Q13 2.75 13 5V19Q13 21.25 11.5 20L6.5 16H4.5Q2.5 16 2.5 14Z'),
    line('M16.5 9Q18.75 12 16.5 15'),
    line('M19.5 6Q23.5 12 19.5 18')
  ], 'radiate', [1, 2]);
  add('wand-sparkles', [
    plate('M3.25 17.25L13.5 7L17 10.5L6.75 20.75Q5 22.5 3.25 20.75Q1.5 19 3.25 17.25Z'),
    line('M10 10.5L13.5 14'),
    line('M6 3V7M4 5H8M19.5 2.5V6M17.75 4.25H21.25')
  ], 'pulse', [2]);
  add('watch', [
    line('M7 6L8 2H16L17 6M7 18L8 22H16L17 18'),
    plate(box(4.5, 6, 15, 12, 3.5)),
    line('M12 9.5V12L14.5 13.5')
  ], 'tilt', [2]);
  add('wifi', [
    line('M2.5 8Q12 -.25 21.5 8', 'mid'),
    line('M5.25 11.75Q12 5.75 18.75 11.75', 'mid'),
    line('M8.25 15.5Q12 12.25 15.75 15.5'),
    dot(12, 19, 1.6)
  ], 'wave', [0, 2]);
  add('x', [line('M4 4L20 20'), line('M20 4L4 20', 'mid')], 'tilt');
  add('zap', [
    plate('M13 2.75L4 13Q3.2 14.5 5 14.5H10.5L10 20.5Q10 22 11.25 20.8L20 10.5Q21 9 19.25 9H13.5L14 3.5Q14 2 13 2.75Z')
  ], 'swing');
  add('zoom-in', [plate(lens), line(handle), line('M7 10.5H14M10.5 7V14')], 'pulse', [2]);
  add('zoom-out', [plate(lens), line(handle), line('M7 10.5H14')], 'pulse', [2]);

});
