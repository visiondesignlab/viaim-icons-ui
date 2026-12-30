IconSite.pages['corner-lab'] = function initLab(){
  const body=document.body;
  const get = id => body.querySelector('#'+id);
  const controls = ['base', 'angle', 'strength', 'concave'].map(get);
  const presets = [30, 45, 60, 90, 120, 135, 150];
  const names = ['直角基准', '固定半径', '补偿圆角'];
  const inks = ['var(--muted)', 'var(--fg)', 'var(--focus)'];
  const fills = ['var(--subtle)', 'var(--subtle)', 'var(--subtle)'];
  const fmt = n => Number(n.toFixed(2)).toString();
  const halfAngle = degrees => degrees * Math.PI / 360;
  const modeNames = { tangent: '等切距', arc: '等弧长', chord: '等弦长' };
  const defaultMode = 'tangent';
  let mode = defaultMode;
  let alignment = 'tip';

  function measures(angle, r) {
    const a = halfAngle(angle);
    return {
      radius: r,
      tangent: r / Math.tan(a),
      chord: 2 * r * Math.cos(a),
      arc: r * (Math.PI - 2 * a),
      setback: r * (1 / Math.sin(a) - 1)
    };
  }

  function radius(base, angle, k, method = mode) {
    const ratio = measures(90, 1)[method] / measures(angle, 1)[method];
    return base * Math.pow(ratio, k);
  }
  let guides = true;
  let copyText = '';

  // The wedge points right. Both tangent points lie r / tan(θ/2) along the rays.
  function wedge(angle, r, x, y, edgeLength, scale) {
    const a = halfAngle(angle);
    const t = r / Math.tan(a);
    const point = (distance, sign) =>
      [x - distance * Math.cos(a), y + sign * distance * Math.sin(a)].join(' ');
    const upper = point(t * scale, -1);
    const lower = point(t * scale, 1);
    const arc = 'M ' + upper + ' A ' + [r * scale, r * scale, 0, 0, 1, lower].join(' ');
    return {
      shape: arc + ' L ' + point(edgeLength, 1) + ' L ' + point(edgeLength, -1) + ' Z',
      original: 'M ' + upper + ' L ' + x + ' ' + y + ' L ' + lower,
      arc, upper, lower, t
    };
  }

  function draw(index, angle, r, scale) {
    const a = halfAngle(angle);
    const length = Math.min(144 / Math.cos(a), 61 / Math.sin(a));
    const x = 110 + length * Math.cos(a) / 2;
    const w = wedge(angle, r, x, 80, length, scale);
    const dots = [w.upper, w.lower].map(point => {
      const [cx, cy] = point.split(' ');
      return '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="var(--bg)"/>';
    }).join('');
    const construction = guides ? '<path d="' + w.original + '" fill="none" stroke-dasharray="3 3"/>' + dots : '';
    return '<article class="specimen"><div class="drawing"><div class="stage-meta"><span>' +
      names[index] + '</span><span>' + angle +
      '°</span></div><svg viewBox="0 0 220 160" aria-hidden="true"><g stroke="' + inks[index] +
      '" stroke-width="1.3"><path d="' + w.shape + '" fill="' + fills[index] +
      '"/><path d="' + w.arc + '" fill="none" stroke-width="2.5"/>' + construction +
      '</g></svg></div><div class="measure"><span>R ' + fmt(r) + ' px</span><span>切距 ' +
      fmt(w.t) + ' px</span></div></article>';
  }

  function icon(angle, r, color) {
    const a = halfAngle(angle);
    const length = Math.min(17 / Math.cos(a), 10 / Math.sin(a));
    const w = wedge(angle, r, 12 + length * Math.cos(a) / 2, 12, length, 1);
    return '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="' +
      color + '" d="' + w.shape + '"/></svg>';
  }

  const trials = [
    { name: '星标', points: [[12, 1.5], [15, 8.4], [22.5, 9], [16.8, 14], [18.6, 21.5], [12, 17.5], [5.4, 21.5], [7.2, 14], [1.5, 9], [9, 8.4]], focus: 1, feature: '顶部与右侧星尖间的缺口' },
    { name: '皇冠', points: [[2, 6], [7.6, 11], [12, 3], [16.4, 11], [22, 6], [19.7, 20], [4.3, 20]], focus: 1, feature: '左侧冠齿缺口' },
    { name: '文件夹', points: [[2, 5], [8.5, 5], [11.5, 8], [22, 8], [22, 20], [2, 20]], focus: 2, feature: '页签与上沿的连接处' },
    { name: '对话框', points: [[2.5, 3.5], [21.5, 3.5], [21.5, 16.5], [10.5, 16.5], [5, 21.5], [5, 16.5], [2.5, 16.5]], focus: 3, feature: '尾尖与底边的连接处' },
    { name: '右箭头', points: [[2, 8.5], [12, 8.5], [12, 3], [22, 12], [12, 21], [12, 15.5], [2, 15.5]], focus: 1, feature: '箭杆与箭头的上侧凹角' },
    { name: '加号', points: [[9, 2], [15, 2], [15, 9], [22, 9], [22, 15], [15, 15], [15, 22], [9, 22], [9, 15], [2, 15], [2, 9], [9, 9]], focus: 2, feature: '右上直角缺口' },
    { name: '房屋', points: [[2, 10], [12, 2], [22, 10], [20, 10], [20, 21], [14.5, 21], [14.5, 14], [9.5, 14], [9.5, 21], [4, 21], [4, 10]], focus: 6, feature: '门洞右上角' },
    { name: '指针', points: [[4, 2], [21, 13], [14.4, 14], [18, 20.5], [14.5, 22.3], [10.6, 15.8], [5.2, 20]], focus: 2, feature: '右侧箭尾缺口' },
    { name: '播放', points: [[5, 3], [21, 12], [5, 21]], focus: 1, feature: '朝右的尖端' },
    { name: '书签', points: [[5, 3], [19, 3], [19, 21], [12, 16], [5, 21]], focus: 3, feature: '底部 V 形缺口' },
    { name: '标签', points: [[3, 3], [12, 3], [22, 13], [13, 22], [3, 12]], focus: 1, feature: '上边转向斜边的肩角', hole: [6.8, 6.8, 1.35] },
    { name: '闪电', points: [[14.8, 1], [4, 13.5], [10.4, 13.5], [8.9, 23], [20.4, 9.4], [13.5, 9.4]], focus: 3, feature: '下端尖角' },
    { name: '趋势线', strokes: [[[3, 18], [9, 10], [14, 14], [21, 5]]], focus: 0, feature: '第一个折点' },
    { name: '心电波形', strokes: [[[2, 13], [7, 13], [10, 3], [14, 21], [17, 11], [22, 11]]], focus: 1, feature: '波峰' },
    { name: '勾选', strokes: [[[3, 12], [9, 18], [21, 5]]], focus: 0, feature: '底部折点' },
    { name: '阶梯', strokes: [[[3, 20], [3, 15], [9, 15], [9, 9], [15, 9], [15, 4], [21, 4]]], focus: 1, feature: '第二个转折' },
    { name: '双箭头', strokes: [[[4, 5], [11, 12], [4, 19]], [[13, 5], [20, 12], [13, 19]]], focus: 0, feature: '左箭尖' },
    { name: '扫描框', strokes: [[[3, 9], [3, 3], [9, 3]], [[15, 3], [21, 3], [21, 9]], [[21, 15], [21, 21], [15, 21]], [[9, 21], [3, 21], [3, 15]]], focus: 0, feature: '左上转角' }
  ];
  get('copy').insertAdjacentHTML('afterbegin',IconSite.ui('copy'));
  const defaultTrial = trials.findIndex(trial => trial.name === '闪电');
  let activeTrial = defaultTrial;
  const firstOpenTrial = trials.findIndex(trial => trial.strokes);
  let closedTrial = defaultTrial;
  let openTrial = firstOpenTrial;

  // Round both inward and outward turns. Adjacent tangencies must fit the shared edge.
  function roundedContour(points, closed, base, strength, method) {
    const signedArea = closed ? points.reduce((sum, [x, y], i) => {
      const [nx, ny] = points[(i + 1) % points.length];
      return sum + x * ny - y * nx;
    }, 0) : 1;
    const vertices = closed ? points : points.slice(1, -1);
    const corners = vertices.map(([x, y], index) => {
      const i = closed ? index : index + 1;
      const prev = points[(i + points.length - 1) % points.length];
      const next = points[(i + 1) % points.length];
      const length = Math.hypot(next[0] - x, next[1] - y);
      const back = Math.hypot(prev[0] - x, prev[1] - y);
      const u = [(prev[0] - x) / back, (prev[1] - y) / back];
      const v = [(next[0] - x) / length, (next[1] - y) / length];
      const cross = v[0] * u[1] - v[1] * u[0];
      const a = Math.atan2(Math.abs(cross), u[0] * v[0] + u[1] * v[1]);
      const angle = a * 180 / Math.PI;
      const kind = cross * signedArea > 0 ? 'convex' : 'concave';
      const requested = method === 'fixed' ? base : radius(base, angle, kind === 'concave' ? 1 : strength.convex, method);
      const tangentFactor = 1 / Math.tan(a / 2);
      return { x, y, u, v, kind, angle, length, requested, t: requested * tangentFactor,
        fixedT: base * tangentFactor, sweep: Number(cross > 0) };
    });

    // Reserve shared-edge space independently of both sliders. Keep the fixed-radius
    // allocation, then distribute spare length by the maximum possible expansion.
    const caps = corners.map(() => Infinity);
    if (!closed && corners.length) {
      const first = corners[0];
      const last = corners[corners.length - 1];
      caps[0] = Math.hypot(first.x - points[0][0], first.y - points[0][1]);
      caps[caps.length - 1] = Math.min(caps.at(-1), last.length);
    }
    corners.forEach((c, i) => {
      if (!closed && i === corners.length - 1) return;
      const j = (i + 1) % corners.length;
      const next = corners[j];
      const total = c.fixedT + next.fixedT;
      const extraA = Math.max(0, base - c.fixedT);
      const extraB = Math.max(0, base - next.fixedT);
      if (total + extraA + extraB <= c.length) return;
      const fixedScale = Math.min(1, c.length / total);
      const spare = Math.max(0, c.length - total);
      const shareA = c.fixedT * fixedScale + (spare ? spare * extraA / (extraA + extraB) : 0);
      caps[i] = Math.min(caps[i], shareA);
      caps[j] = Math.min(caps[j], c.length - shareA);
    });
    const arcs = corners.map((c, i) => {
      const fit = Math.min(1, caps[i] / c.t);
      // Vary the full drawable inset after fitting, so a short edge cannot mask slider travel.
      const insetAmount = c.kind === 'concave' && method !== 'fixed' ? strength.concave : 1;
      const scale = fit * insetAmount;
      const pointAlong = dir => [c.x + dir[0] * c.t * scale, c.y + dir[1] * c.t * scale].join(' ');
      const r = c.requested * scale;
      return { vertex: [c.x, c.y], kind: c.kind, angle: c.angle, r, limited: fit < 1 - 1e-9 && scale > 0, start: pointAlong(c.u),
        arc: r > 0 ? 'A ' + [r, r, 0, 0, c.sweep, pointAlong(c.v)].join(' ') : '' };
    });
    const parts = arcs.map((a, i) => (!i && closed ? 'M ' : 'L ') + a.start + ' ' + a.arc);
    if (closed) parts.push('Z');
    else {
      parts.unshift('M ' + points[0].join(' '));
      parts.push('L ' + points.at(-1).join(' '));
    }
    return { path: parts.join(' '), arcs };
  }

  function roundedIcon(trial, base, strength, method) {
    const contours = (trial.strokes || [trial.points]).map(points =>
      roundedContour(points, !trial.strokes, base, strength, method));
    const arcs = contours.flatMap(c => c.arcs);
    let path = contours.map(c => c.path).join(' ');
    if (trial.hole) {
      const [x, y, r] = trial.hole;
      path += ' M ' + (x - r) + ' ' + y + ' a ' + [r, r, 0, 1, 0, 2 * r, 0].join(' ') +
        ' a ' + [r, r, 0, 1, 0, -2 * r, 0].join(' ') + ' Z';
    }
    return { path, strokes: trial.strokes, arcs, focus: arcs[trial.focus], limited: arcs.some(a => a.limited) };
  }

  const initialParams = new URLSearchParams(location.search);
  const initialStyle = initialParams.get('style') === 'fill' ? 'fill' : 'line';
  let trialStyle = initialStyle;
  const capButtons = Array.from(get('cap-controls').querySelectorAll('[data-cap]'));
  const initialCap = capButtons.find(button => button.dataset.cap === initialParams.get('cap'))?.dataset.cap || 'round';
  let lineCap = initialCap;
  const lineWidth = get('line-width');
  const capRadius = get('cap-radius');
  function updateLineWidth() {
    const value = Number(lineWidth.value);
    const label = fmt(value) + ' px';
    get('icon-tests').style.setProperty('--trial-stroke', String(value));
    lineWidth.style.setProperty('--pct', (value - lineWidth.min) / (lineWidth.max - lineWidth.min) * 100 + '%');
    lineWidth.setAttribute('aria-valuetext', label);
    get('line-width-value').value = fmt(value);
    get('status').textContent = '';
  }
  lineWidth.addEventListener('input', () => { updateLineWidth(); render(); });

  // Local +x is the outward tangent. Round only the two outer corners of the cap.
  function capOutline(half, radius) {
    const side = half - radius;
    return 'M -0.002 ' + -half + ' H ' + side + ' A ' + radius + ' ' + radius +
      ' 0 0 1 ' + half + ' ' + -side + ' V ' + side + ' A ' + radius + ' ' + radius +
      ' 0 0 1 ' + side + ' ' + half + ' H -0.002 Z';
  }

  function radiusPx() {
    return Number(lineWidth.value) * Number(capRadius.value) / 200;
  }

  function paintContour(shape, annotated, cap = lineCap) {
    const stroke = cap === 'custom' ? 'butt' : cap;
    const body = '<path d="' + shape.path + '" ' + trialPaint(annotated, stroke) + ' fill-rule="evenodd"/>';
    if (cap !== 'custom' || !shape.strokes) return body;
    const outline = capOutline(Number(lineWidth.value) / 2, radiusPx());
    const tips = shape.strokes.flatMap(points => [
      [points[0], points[1]], [points.at(-1), points.at(-2)]
    ]).map(([[x, y], [px, py]]) => {
      const angle = Math.atan2(y - py, x - px) * 180 / Math.PI;
      return '<path d="' + outline + '" transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')"/>';
    }).join('');
    return body + '<g class="custom-caps" fill="' + (annotated ? 'var(--faint)' : 'var(--fg)') + '">' + tips + '</g>';
  }

  function renderCapControl() {
    const flat = lineCap === 'butt';
    const label = flat ? '平头' : fmt(radiusPx()) + ' px · ' + capRadius.value + '%';
    capRadius.disabled = flat;
    capRadius.setAttribute('aria-valuetext', label);
    capRadius.style.setProperty('--pct', capRadius.value + '%');
    get('cap-radius-value').value = label;
    const profile = { path: 'M -6 0 H 0', strokes: [[[-6, 0], [0, 0]]] };
    get('cap-profile').innerHTML = paintContour(profile, false) +
      '<path d="M 0 -2.5 v .45 M 0 2.05 v .45" stroke="var(--muted)" stroke-width=".09"/>';
  }
  capRadius.addEventListener('input', () => {
    const amount = Number(capRadius.value);
    lineCap = amount === 0 ? 'square' : amount === 100 ? 'round' : 'custom';
    render();
  });

  function trialPaint(annotated, cap = lineCap) {
    if (trials[activeTrial].strokes || trialStyle === 'line') {
      return 'fill="none" stroke="' + (annotated ? 'var(--faint)' : 'var(--fg)') + '" class="trial-stroke" stroke-linejoin="round" stroke-linecap="' + cap + '"';
    }
    return annotated ? 'fill="var(--subtle)" stroke="var(--muted)" stroke-width=".18"' : 'fill="var(--fg)"';
  }

  function trialSvg(shape, size, cap = lineCap) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true">' +
      paintContour(shape, false, cap) + '</svg>';
  }

  function renderTrials(base, strength) {
    const open = Boolean(trials[activeTrial].strokes);
    const style = open ? 'line' : trialStyle;
    document.querySelectorAll('[data-style]').forEach(button => {
      button.disabled = open && button.dataset.style === 'fill';
      button.setAttribute('aria-pressed', String(button.dataset.style === style));
    });
    document.querySelectorAll('[data-path-type]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.pathType === (open ? 'open' : 'closed'))));
    get('line-controls').hidden = style !== 'line';
    get('cap-controls').hidden = !open;
    if (open) renderCapControl();
    get('icon-tests').classList.toggle('is-line', style === 'line');

    trials.forEach((trial, index) => {
      const row = get('trial-rows').children[index];
      row.hidden = Boolean(trial.strokes) !== open;
      if (row.hidden) return;
      row.setAttribute('aria-current', String(index === activeTrial));
      const current = roundedIcon(trial, base, strength, mode);
      row.firstElementChild.innerHTML = trialSvg(current, 18);
      if (index !== activeTrial) return;
      const fixed = roundedIcon(trial, base, strength, 'fixed');
      get('trial-limit').hidden = !current.limited;
      get('actual-icon').innerHTML = trialSvg(current, 24);
      if (open) {
        capButtons.forEach(button => {
          const cap = button.dataset.cap;
          button.setAttribute('aria-pressed', String(cap === lineCap));
          button.querySelector('.cap-example').innerHTML = trialSvg(current, 22, cap);
        });
      }
      const feature = current.focus;
      const marks = current.arcs.map(c => {
        const label = (c.kind === 'convex' ? '凸圆角' : '凹圆角') + ' · R ' + fmt(c.r) + ' px';
        if (c.r === 0) {
          const [x, y] = c.vertex;
          return '<circle class="sharp-inset" cx="' + x + '" cy="' + y + '" r=".28"><title>' + label + '</title></circle>';
        }
        return '<path class="corner-mark ' + c.kind + '" d="M ' + c.start + ' ' + c.arc + '"><title>' + label + '</title></path>';
      }).join('');
      const insets = current.arcs.filter(c => c.kind === 'concave');
      const insetLabels = insets.map((c, i) => {
        const label = trial.name === '闪电' ? ['左下凹角', '右上凹角'][i] : '凹角' + (insets.length > 1 ? ' ' + (i + 1) : '');
        return label + ' ' + fmt(c.r) + ' px';
      });
      get('inset-radii').textContent = insetLabels.length ? insetLabels.join(' · ') : '该图标没有凹角';
      const ends = (trial.strokes || []).map(points => {
        const [sx, sy] = points[0];
        const [ex, ey] = points.at(-1);
        return '<g stroke="var(--fg)" stroke-width=".24"><circle cx="' + sx + '" cy="' + sy +
          '" r=".48" fill="var(--bg)"/><circle cx="' + ex + '" cy="' + ey + '" r=".48" fill="var(--fg)"/></g>';
      }).join('');
      const overlay = '<svg width="128" height="128" viewBox="0 0 24 24" role="img" aria-label="红色凸圆角、蓝色凹圆角">' +
        paintContour(current, true) +
        '<path d="' + fixed.path + '" fill="none" stroke="var(--muted)" stroke-width=".18" stroke-dasharray=".45 .4"/>' +
        marks + ends + '</svg>';
      get('trial-zoom').innerHTML = [[trialSvg(fixed, 128), '固定半径'], [trialSvg(current, 128), modeNames[mode]],
        [overlay, '圆角标注']].map(([svg, label]) => '<figure class="sample-tile">' + svg + '<figcaption>' + label + '</figcaption></figure>').join('');
      const convexCount = current.arcs.filter(c => c.kind === 'convex').length;
      get('corner-legend').innerHTML = '<span><i class="corner-key convex"></i>凸圆角 × ' + convexCount +
        '</span><span><i class="corner-key concave"></i>凹圆角 × ' + (current.arcs.length - convexCount) +
        '</span><span>┄ 固定半径轮廓</span>' + (open ? '<span>○ 起点　● 终点</span>' : '');
      get('trial-name').textContent = trial.name + ' · ' + trial.feature;
      get('trial-description').textContent = (open ? '空心点为起点，实心点为终点。' : '') +
        '当前' + (feature.kind === 'convex' ? '凸角' : '凹角') + '夹角为 ' + fmt(feature.angle) +
        '°，半径由 ' + fmt(fixed.focus.r) + ' px 调整为 ' + fmt(feature.r) + ' px。';
    });
  }

  trials.forEach((trial, i) => {
    const row = document.createElement('button');
    row.className = 'plain';
    row.setAttribute('aria-label',trial.name);
    row.title=trial.name;
    row.innerHTML = '<span class="nav-glyph" aria-hidden="true"></span><span>' + trial.name + '</span>';
    row.addEventListener('click', () => {
      activeTrial = i;
      if (trial.strokes) openTrial = i;
      else closedTrial = i;
      render();
    });
    get('trial-rows').append(row);
  });

  function drawOverlay(base, angle, corrected) {
    const curves = [[angle, corrected], [90, base]].map(([degrees, r]) => {
      const m = measures(degrees, r);
      const x = alignment === 'tip' ? 0 : m.setback;
      const tangentX = x - m.tangent * Math.cos(halfAngle(degrees));
      return { degrees, r, x, tangentX, front: x - m.setback, height: m.chord / 2 };
    });
    const left = Math.min(...curves.map(c => c.tangentX));
    const right = Math.max(...curves.map(c => alignment === 'tip' ? c.x : c.front));
    const scale = Math.min(170 / (right - left), 108 / Math.max(...curves.map(c => c.height * 2)));
    const center = (right + left) / 2;
    get('overlay').innerHTML = curves.map((c, i) => {
      const x = 110 + (c.x - center) * scale;
      const w = wedge(c.degrees, c.r, x, 71, 0, scale);
      const guide = guides && alignment === 'tip'
        ? '<path d="' + w.original + '" opacity=".34" stroke-width="1" stroke-dasharray="2 3"/>'
        : '';
      const stroke = i === 0 ? 'var(--focus)' : 'var(--fg)';
      const style = i === 0 ? 'stroke-width="3.5"' : 'stroke-width="1.7" stroke-dasharray="4 3"';
      return '<g fill="none" stroke="' + stroke + '">' + guide + '<path d="' +
        w.arc + '" ' + style + '/></g>';
    }).join('');
  }

  function compare(base, angle, r) {
    const reference = measures(90, base);
    const fixed = measures(angle, base);
    const corrected = measures(angle, r);
    const labels = { radius: '半径', tangent: '沿边切距', chord: '两切点弦长', arc: '圆弧长度', setback: '尖端退让' };
    get('metrics').innerHTML = Object.entries(labels).map(([key, label]) => {
      const change = Math.round((corrected[key] / reference[key] - 1) * 1000) / 10;
      const delta = change > 0 ? '+' + change : String(change);
      return '<tr><th scope="row">' + label + '</th><td>' + fmt(reference[key]) +
        '</td><td>' + fmt(fixed[key]) + '</td><td>' + fmt(corrected[key]) +
        '</td><td>' + delta + '%</td></tr>';
    }).join('');
    const changeText = (value, ref) => {
      const percent = Math.abs(value / ref - 1) * 100;
      if (percent < 0.05) return '与直角相同';
      return '比直角' + (value > ref ? '多 ' : '少 ') + Number(percent.toFixed(1)) + '%';
    };
    get('reading').textContent = angle === 90
      ? '两个内角均为 90°，半径、切点和圆弧轮廓完全重合。'
      : angle + '° 圆弧转过 ' + (180 - angle) + '°，直角圆弧转过 90°。当前弧长' +
        changeText(corrected.arc, reference.arc) + '，尖端退让' +
        changeText(corrected.setback, reference.setback) + '。';
    drawOverlay(base, angle, r);
  }

  for (const angle of presets) {
    const button = document.createElement('button');
    button.className = 'sample';
    button.setAttribute('aria-label', '选取 ' + angle + ' 度内角');
    button.addEventListener('click', () => {
      get('angle').value = angle;
      render();
    });
    get('samples').append(button);
  }

  function render() {
    const [base, angle, strength, concave] = controls.map(input => Number(input.value));
    const k = strength / 100;
    const r = radius(base, angle, k);
    controls.forEach(input => {
      const percent = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.setProperty('--pct', percent + '%');
      get(input.id + '-val').value = fmt(Number(input.value));
    });
    // Use one magnification across all three diagrams and leave room beyond both tangencies.
    const a = halfAngle(angle);
    const length = Math.min(144 / Math.cos(a), 61 / Math.sin(a));
    const scale = Math.min(12, 0.88 * length * Math.tan(a) / Math.max(r, base));
    get('result').value = fmt(r);
    document.querySelectorAll('[data-mode]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    document.querySelectorAll('[data-align]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.align === alignment)));
    get('current-pair').innerHTML = [[90, base], [angle, base], [angle, r]].map(([deg, value], i) =>
      '<figure>' + icon(deg, value, inks[1]) + '<figcaption>' + names[i] + ' · ' +
      deg + '°</figcaption></figure>').join('');
    renderTrials(base, { convex: k, concave: concave / 100 });
    compare(base, angle, r);
    get('specimens').innerHTML = [draw(0, 90, base, scale), draw(1, angle, base, scale),
      draw(2, angle, r, scale)].join('');
    get('guides').setAttribute('aria-pressed', String(guides));
    document.body.classList.toggle('guide-off', !guides);
    [...get('samples').children].forEach((button, index) => {
      const deg = presets[index];
      button.setAttribute('aria-pressed', String(deg === angle));
      button.innerHTML = '<span class="sample-icons">' + icon(deg, base, inks[1]) +
        icon(deg, radius(base, deg, k), inks[1]) + '</span><span class="sample-label">' + deg + '°</span>';
    });
    copyText = '直角基准 ' + fmt(base) + ' px，内角 ' + angle + '°，' + modeNames[mode] + '，凸角强度 ' + strength + '%，凹角圆润度 ' + concave +
      '%，目标凸角半径 ' + fmt(r) + ' px，切距 ' + fmt(r / Math.tan(a)) + ' px。';
    get('status').textContent = '';
  }

  capButtons.forEach(button => {
    button.addEventListener('click', () => {
      lineCap = button.dataset.cap;
      capRadius.value = lineCap === 'round' ? 100 : 0;
      render();
    });
  });
  document.querySelectorAll('[data-path-type]').forEach(button =>
    button.addEventListener('click', () => {
      activeTrial = button.dataset.pathType === 'open' ? openTrial : closedTrial;
      render();
    }));
  document.querySelectorAll('[data-style]').forEach(button => {
    button.addEventListener('click', () => { trialStyle = button.dataset.style; render(); });
  });
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => { mode = button.dataset.mode; render(); });
  });
  document.querySelectorAll('[data-align]').forEach(button => {
    button.addEventListener('click', () => { alignment = button.dataset.align; render(); });
  });
  controls.forEach(input => input.addEventListener('input', render));
  // The sliders define the limits, step and precision for their paired value fields.
  for (const field of document.querySelectorAll('.axis [data-range]')) {
    const slider = get(field.dataset.range);
    const sync = () => slider.dispatchEvent(new Event('input', { bubbles: true }));
    field.addEventListener('focus', () => field.select());
    field.addEventListener('change', () => {
      const raw = field.value.trim().replace(/[，,。]/g, '.');
      if (raw && Number.isFinite(Number(raw))) slider.value = String(Number(raw));
      sync();
    });
    field.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        field.value = slider.value;
        field.blur();
      } else if (event.key === 'Enter') {
        field.blur();
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        if (event.key === 'ArrowUp') slider.stepUp();
        else slider.stepDown();
        sync();
        field.select();
      }
    });
  }
  get('guides').addEventListener('click', () => { guides = !guides; render(); });
  function restoreInitialSettings() {
    for (const input of [...controls, lineWidth]) {
      const raw = initialParams.get(input.id);
      const value = raw === null || raw.trim() === '' ? NaN : Number(raw);
      input.value = Number.isFinite(value) && value >= Number(input.min) && value <= Number(input.max)
        ? String(value) : input.defaultValue;
    }
    guides = true;
    const requestedTrial = trials.findIndex(trial => trial.name === initialParams.get('icon'));
    activeTrial = requestedTrial >= 0 ? requestedTrial : defaultTrial;
    openTrial = trials[activeTrial].strokes ? activeTrial : firstOpenTrial;
    closedTrial = trials[activeTrial].strokes ? defaultTrial : activeTrial;
    trialStyle = initialStyle;
    lineCap = initialCap;
    capRadius.value = lineCap === 'round' ? 100 : 0;
    updateLineWidth();
    const requestedMode = initialParams.get('mode');
    mode = Object.hasOwn(modeNames, requestedMode) ? requestedMode : defaultMode;
    alignment = 'tip';
    render();
  }
  get('reset').addEventListener('click', restoreInitialSettings);
  get('copy').addEventListener('click', async () => {
    const selectedCap = capButtons.find(button => button.dataset.cap === lineCap);
    const capName = trials[activeTrial].strokes ? (selectedCap?.textContent.trim() || '圆角方头 ' + fmt(radiusPx()) + ' px') : '';
    const parameters = copyText + (!get('line-controls').hidden ? ' 线宽 ' + lineWidth.value + ' px。' : '') + (capName ? ' 线帽：' + capName + '。' : '');
    try {
      await navigator.clipboard.writeText(parameters);
      const toast = get('toast');
      toast.textContent = '参数已复制';
      toast.classList.add('visible');
      clearTimeout(toast.timer);
      toast.timer = setTimeout(()=>toast.classList.remove('visible'),1600);
    } catch {
      get('status').textContent = parameters;
      const range = document.createRange();
      range.selectNodeContents(get('status'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
    }
  });
  restoreInitialSettings();
};
