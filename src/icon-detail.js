// Keep the picked ink intact, including when it is almost black on a dark canvas.
// The local contrast surface belongs to the preview only, never to exported SVGs.
function inkLuminance(color) {
  const channels = color === 'mixed' ? [] : color.match(/[0-9a-f]{2}/gi);
  return channels.reduce((sum, byte, i) => {
    const c = parseInt(byte,16) / 255;
    const linear = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    return sum + linear * [.2126,.7152,.0722][i];
  }, 0);
}
function setPreviewContrast(host, color) {
  const luminance = inkLuminance(color);
  const dim = color !== 'mixed' && luminance < .10;
  host.toggleAttribute('data-dim-ink', dim);
  if (dim) {
    // The lightest necessary neutral for a 3:1 edge against the selected ink.
    const gray = Math.ceil(255 * (1.055 * (3 * (luminance + .05) - .05) ** (1 / 2.4) - .055));
    host.style.setProperty('--preview-matte', 'rgb(' + gray + ' ' + gray + ' ' + gray + ')');
  } else host.style.removeProperty('--preview-matte');
}

(() => {
  const files = {
    svg: ['svg', 'image/svg+xml'],
    animated: ['svg', 'image/svg+xml'],
    png: ['png', 'image/png'],
    react: ['jsx', 'text/javascript'],
    vue: ['vue', 'text/plain']
  };

  function componentSource(icon, size, svg, format) {
    const encoded = JSON.stringify('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const alt = JSON.stringify(icon.name);
    if (format === 'react') {
      return [
        'import React from "react";',
        '',
        'export default function ViaimIcon({',
        '  size = ' + size + ', alt = ' + alt + ', ...props',
        '}) {',
        '  return <img src={image} width={size} height={size}',
        '    alt={alt} {...props} />;',
        '}',
        '',
        'const image = ' + encoded + ';'
      ].join('\n');
    }
    return [
      '<template>',
      '  <img :src="image" :width="size" :height="size" :alt="alt" />',
      '</template>',
      '',
      '<script setup>',
      'defineProps({',
      '  size: { type: Number, default: ' + size + ' },',
      '  alt: { type: String, default: ' + alt + ' }',
      '});',
      'const image = ' + encoded + ';',
      '</script>'
    ].join('\n');
  }

  async function toPng(svg, size) {
    const image = new Image();
    const url = URL.createObjectURL(new Blob([svg], {type: files.svg[1]}));
    try {
      image.src = url;
      await image.decode();
      const surface = document.createElement('canvas');
      surface.width = surface.height = size;
      surface.getContext('2d').drawImage(image, 0, 0, size, size);
      return await new Promise((resolve, reject) => {
        surface.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')), 'image/png');
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function sourceFor(icon, variant, opts, format) {
    const animated = ['react', 'vue', 'animated', 'solid', 'svelte'].includes(format);
    const svg = assetSvg(icon, variant, opts, animated);
    if (format === 'vue' || format === 'react') return componentSource(icon, opts.size, svg, format);
    if (format === 'swift') {
      return [
        'import SwiftUI', '',
        '// Add the downloaded static SVG to Assets.xcassets.',
        'Image("viaim-' + icon.id + '-' + variant + '-' + opts.size + '")',
        '    .renderingMode(.original)',
        '    .resizable().scaledToFit()',
        '    .frame(width: ' + opts.size + ', height: ' + opts.size + ')'
      ].join('\n');
    }
    if (format === 'svelte' || format === 'solid') {
      const image = JSON.stringify('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
      const alt = JSON.stringify(icon.name);
      if (format === 'svelte') return [
        '<script>',
        '  export let size = ' + opts.size + ';',
        '  export let alt = ' + alt + ';',
        '  const image = ' + image + ';',
        '</script>', '',
        '<img src={image} width={size} height={size} {alt} />'
      ].join('\n');
      return [
        'export default function ViaimIcon(props) {',
        '  const size = () => props.size ?? ' + opts.size + ';',
        '  return <img src={image} width={size()} height={size()}',
        '    alt={props.alt ?? ' + alt + '} />;',
        '}', '',
        'const image = ' + image + ';'
      ].join('\n');
    }
    if (format === 'html') return '<img width="' + opts.size + '" height="' + opts.size +
      '" alt="' + icon.name.replaceAll('&','&amp;').replaceAll('"','&quot;') +
      '"\n  src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '" />';
    if (format === 'js') return [
      'const icon = new Image(' + opts.size + ', ' + opts.size + ');',
      'icon.alt = ' + JSON.stringify(icon.name) + ';',
      'icon.src = "data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '";',
      'document.body.append(icon);'
    ].join('\n');
    return svg;
  }

  // The same payload and sizing rules are used for individual and batch downloads.
  window.iconFile = async function iconFile(icon, variant, opts, format) {
    const [extension, type] = files[format];
    const source = sourceFor(icon, variant, opts, format);
    const blob = format === 'png' ? await toPng(source, opts.size) : new Blob([source], {type});
    const motion = format === 'animated' ? '-motion' : '';
    return {blob, filename: 'viaim-' + icon.id + '-' + variant + motion + '-' + opts.size + '.' + extension};
  };

  function saveFile({blob, filename}) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  }

  async function copyText(scope, value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const previous = document.activeElement;
      const field = document.createElement('textarea');
      field.style.cssText = 'position:fixed;left:-10000px;top:0';
      field.value = value;
      scope.append(field);
      field.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
      } finally {
        field.remove();
        previous?.focus({preventScroll: true});
      }
    }
  }

  // File actions stay in the dialog's own top layer, outside the scrolling content.
  function downloadMenu(dialog, trigger, labels, onChoose, signal) {
    const list = document.createElement('div');
    list.id = 'vd-formats';
    list.className = 'vd-formats';
    list.role = 'listbox';
    list.setAttribute('aria-label', trigger.getAttribute('aria-label'));
    list.hidden = true;
    dialog.append(IconSite.wrapPopover(list));
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-controls', list.id);
    trigger.setAttribute('aria-expanded', 'false');
    let current = 0;
    function close(restore = false) {
      list.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (restore) trigger.focus({preventScroll:true});
    }
    function position() {
      if (list.hidden) return;
      IconSite.placePopover(trigger, list, 174);
    }
    function focus(index) {
      current = (index + list.children.length) % list.children.length;
      const item = list.children[current];
      item.focus({preventScroll:true});
      item.scrollIntoView({block:'nearest'});
    }
    for (const [format, label] of Object.entries(labels)) {
      const item = document.createElement('button');
      item.type = 'button';
      item.tabIndex = -1;
      item.role = 'option';
      item.textContent = label;
      item.setAttribute('aria-selected','false');
      item.onclick = () => {
        close(true);
        onChoose(format);
      };
      list.append(item);
    }
    function open(index) {
      list.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      position();
      focus(index);
    }
    trigger.onclick = () => list.hidden ? open(0) : close(true);
    trigger.onkeydown = event => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      open(event.key === 'ArrowUp' ? -1 : 0);
    };
    list.onkeydown = event => {
      const positions = {Home:0, End:-1, ArrowUp:current - 1, ArrowDown:current + 1};
      if (Object.hasOwn(positions, event.key)) {
        event.preventDefault();
        focus(positions[event.key]);
      } else if (event.key === 'Tab') {
        close(true);
      }
    };
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !list.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    }, {capture:true, signal});
    dialog.addEventListener('pointerdown', event => {
      if (!list.hidden && !trigger.contains(event.target) && !list.contains(event.target)) close();
    }, {signal});
    dialog.addEventListener('focusin', event => {
      if (!list.hidden && !trigger.contains(event.target) && !list.contains(event.target)) close();
    }, {signal});
    dialog.querySelector('.vd-scroll').addEventListener('scroll', position, {signal, passive:true});
    window.addEventListener('resize', position, {signal});
  }

  // Keep long embedded assets as plain text, so highlighting never parses their data.
  function codePreview(host, source) {
    const fragment = document.createDocumentFragment();
    const token = /("[^"\n]*"|\b(?:import|from|export|default|function|return|const|new)\b|\b\d+\b|\b[A-Z]\w*\b)/g;
    const preview = source.replace(/(<svg [^>]+>)(<metadata>[\s\S]*?<\/metadata>)/, '$1\n$2\n')
      .replace(/(<metadata>)[\s\S]*?(<\/metadata>)/, '$1…$2')
      .replaceAll('><', '>\n<');
    for (const piece of preview.split(token)) {
      if (!piece) continue;
      let tone;
      if (piece[0] === '"') tone = 'string';
      else if (/^\d+$/.test(piece)) tone = 'number';
      else if (/^[A-Z]\w*$/.test(piece)) tone = 'type';
      else if (/^[a-z]+$/.test(piece)) tone = 'keyword';
      if (!tone) fragment.append(piece);
      else {
        const span = document.createElement('span');
        span.className = 'vd-' + tone;
        span.textContent = piece;
        fragment.append(span);
      }
    }
    host.replaceChildren(fragment);
    host.parentElement.scrollTop = host.parentElement.scrollLeft = 0;
  }

  let closeCurrent;
  window.closeIconDetail = ({silent = false} = {}) => closeCurrent?.(silent);
  window.showIconDetail = function showIconDetail(icon, api) {
    closeCurrent?.(true);
    const tr = (zh, en) => api.lang === 'en' ? en : zh;
    const {ui} = api;
    const catalog = api.catalog || (typeof buildBrowseCatalog === 'function' && buildBrowseCatalog(api.icons));
    const category = catalog?.categories?.find(group => group.ids.includes(icon.id));
    const humanName = entry => tr(entry.name, entry.id.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase()));
    const dialog = document.createElement('dialog');
    dialog.className = 'v-detail';
    dialog.setAttribute('aria-labelledby', 'vd-name');
    const controller = new AbortController();
    const {signal} = controller;
    const initial = {size:api.size, stroke:api.stroke, color:api.color, duration:api.duration, shape:api.shape};
    const opts = {...initial};
    let variant = api.variant;
    let currentLine = ['bulk', 'layered'].includes(variant) ? 'line' : variant;
    let language = 'react';
    let source;
    let drawing;
    let frame;
    let noticeTimer;
    let startY;

    const tools = {
      close: tr('关闭', 'Close'), settings:tr('参数设置', 'Settings'),
      play:tr('播放动效','Play animation'), download:tr('下载','Download'),
      copyName:tr('复制英文名','Copy name'), copyHex:tr('复制色值','Copy color'),
      copyCode:tr('复制代码','Copy code'), save:tr('加入收藏','Save icon')
    };
    const iconButton = (name, label, id) => '<button type="button" class="vd-icon" id="vd-' + id +
      '" title="' + label + '" aria-label="' + label + '">' + ui(name) + '</button>';
    dialog.innerHTML = `
      <div class="vd-grip" aria-hidden="true"></div>
      ${iconButton('close',tools.close,'close')}
      <div class="vd-scroll" tabindex="-1" autofocus>
        <div class="vd-grid">
          <div class="vd-preview">
            <button type="button" id="vd-stage" aria-label="${tools.play}" title="${tools.play}">
              <span id="vd-art"></span>
              <span class="vd-play">${ui('play',14)}</span>
            </button>
            <div id="vd-samples" aria-label="${tr('尺寸预览','Size previews')}"></div>
          </div>
          <div class="vd-body">
            <div class="vd-name-row"><h2 id="vd-name"></h2><span id="vd-category"></span></div>
            <div class="vd-meta">
              <div class="vd-field"><span id="vd-id"></span>${iconButton('copy',tools.copyName,'copy-name')}</div>
              <div class="vd-field">
                <button type="button" id="vd-swatch" aria-label="${tr('选择颜色','Choose color')}"></button>
                <input id="vd-color" aria-label="${tr('十六进制颜色','Hex color')}" maxlength="7" spellcheck="false" autocomplete="off">
                ${iconButton('copy',tools.copyHex,'copy-hex')}
              </div>
              ${iconButton('bookmark',tools.save,'save')}
            </div>
            <div class="vd-actions">
              <div class="vd-copy">
                <button type="button" id="vd-copy-svg">${ui('copy',18)}<span>${tr('复制 SVG','Copy SVG')}</span></button>
                ${iconButton('chevron-down',tools.download,'download')}
              </div>
              <div class="vd-segments" id="vd-styles" role="group" aria-label="${tr('图标样式','Icon style')}"></div>
              ${iconButton('sliders',tools.settings,'settings')}
            </div>
            <div id="vd-options" hidden>
              <div class="vd-segments" id="vd-lines" role="group" aria-label="${tr('线性样式','Line style')}"></div>
              <div id="vd-controls"></div>
              <div class="vd-palette"><div id="vd-colors"></div>
                <button id="vd-reset" type="button">${tr('重置','Reset')}</button>
              </div>
              <div id="vd-related" hidden></div>
            </div>
            <div class="vd-code-area">
              <div class="vd-tab-rail">
                ${iconButton('chevron-left',tr('向前浏览代码格式','Previous formats'),'before')}
                <div class="vd-segments" id="vd-tabs" role="tablist" aria-label="${tr('代码格式','Code format')}"></div>
                ${iconButton('chevron-right',tr('向后浏览代码格式','More formats'),'after')}
              </div>
              <div class="vd-code">
                <pre id="vd-panel" role="tabpanel" tabindex="0"><code></code></pre>
                ${iconButton('copy',tools.copyCode,'copy-code')}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="vd-feedback" role="status"></div>`;
    const get = name => dialog.querySelector('#vd-' + name);
    const scroll = dialog.querySelector('.vd-scroll');
    const focused = document.activeElement;
    const originalOverflow = document.documentElement.style.overflow;
    document.body.append(dialog);
    function close(silent = false) {
      if (signal.aborted) return;
      controller.abort();
      clearTimeout(noticeTimer);
      cancelAnimationFrame(frame);
      dialog.close();
      dialog.remove();
      document.documentElement.style.overflow = originalOverflow;
      closeCurrent = undefined;
      if (focused?.isConnected) focused.focus({preventScroll:true});
      if (!silent) api.close();
    }
    closeCurrent = close;
    get('close').onclick = () => close();
    dialog.oncancel = e => { e.preventDefault(); close(); };
    dialog.onclose = () => close();
    dialog.onpointerdown = e => {
      if (e.target === dialog) close();
    };
    const grip = dialog.querySelector('.vd-grip');
    grip.onpointerdown = e => {
      startY = e.clientY;
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointerup = e => { if (e.clientY - startY > 48) close(); };
    get('name').textContent = humanName(icon);
    get('id').textContent = get('id').title = icon.id;
    const business = (category?.id || icon.libraryGroup) === 'business';
    get('category').textContent = tr(category?.name || icon.category || (business ? 'viaim 业务' : '通用操作'),
      category?.en || (business ? 'viaim' : category?.id.replace(/^./, c => c.toUpperCase()) || 'General'));

    function feedback(text) {
      if (signal.aborted) return;
      clearTimeout(noticeTimer);
      get('feedback').textContent = text;
      noticeTimer = setTimeout(() => get('feedback').textContent = '', 1800);
    }
    async function copy(text) {
      try {
        await copyText(dialog, text);
        feedback(tr('已复制', 'Copied'));
      } catch {
        feedback(tr('复制失败，请检查剪贴板权限','Check clipboard permissions'));
      }
    }
    get('copy-name').onclick = () => copy(icon.id);
    get('copy-hex').onclick = () => copy(opts.color);
    get('copy-code').onclick = () => copy(source);
    get('copy-svg').onclick = () => {
      copy(assetSvg(icon, variant, opts));
      play();
    };
    const labels = {svg:'SVG', animated:tr('动态 SVG','Animated SVG'), png:'PNG', react:'React', vue:'Vue'};
    downloadMenu(dialog, get('download'), Object.fromEntries(Object.entries(labels).map(([key, label]) =>
      [key, tools.download + ' ' + label])), async format => {
      try {
        saveFile(await window.iconFile(icon, variant, {...opts}, format));
        feedback(tr('已下载 ', 'Downloaded ') + labels[format]);
      } catch {
        feedback(tr('导出失败，请重试', 'Export failed. Try again.'));
      }
    }, signal);

    function savedState() {
      const saved = api.saved(icon.id);
      const button = get('save');
      button.innerHTML = ui(saved ? 'bookmark-fill' : 'bookmark');
      button.setAttribute('aria-pressed', saved);
      button.title = saved ? tr('取消收藏','Unsave icon') : tools.save;
      button.setAttribute('aria-label', button.title);
    }
    get('save').onclick = () => {
      api.toggle(icon.id);
      savedState();
      feedback(api.saved(icon.id) ? tr('已收藏','Saved') : tr('已移出收藏','Removed from saved'));
    };
    savedState();

    function preview(host, entry, size) {
      const result = drawOnce(host, entry, variant, opts);
      result.svg.setAttribute('width', size);
      result.svg.setAttribute('height', size);
      return result;
    }
    function play() {
      cancelAnimationFrame(frame);
      const started = performance.now();
      function tick(now) {
        if (!dialog.open) return;
        const t = Math.max(0, Math.min(1, (now - started) / opts.duration));
        drawing.pose(t);
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    get('stage').onclick = play;
    get('stage').onpointerenter = event => {
      if (event.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    };

    function button(host, text, action) {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = text;
      element.onclick = action;
      host.append(element);
      return element;
    }
    const samples = [16,24,32,48].map(size => {
      const item = button(get('samples'), '', () => { opts.size = size; render(); });
      item.title = size + ' px';
      item.setAttribute('aria-label', item.title);
      const container = document.createElement('span');
      item.append(container, String(size));
      return {size, item, container};
    });

    function segments(host, choices, activate) {
      for (const [key, label] of Object.entries(choices)) {
        const item = button(host, label, () => activate(key));
        item.dataset.key = key;
      }
    }
    function select(host, key) {
      for (const item of host.children) item.setAttribute('aria-pressed', item.dataset.key === key);
    }
    segments(get('styles'), {layered:tr('分层','Layered'),bulk:tr('双色','Duo'),line:tr('线性','Line')}, key => {
      variant = key === 'line' ? currentLine : key;
      render();
    });
    segments(get('lines'), {
      line:tr('单色','Mono'), duo:tr('双色线','Dual ink')
    }, key => {
      currentLine = variant = key;
      render();
    });
    function showSettings(show) {
      get('options').hidden = !show;
      get('settings').setAttribute('aria-expanded',show);
      get('swatch').setAttribute('aria-expanded',show);
    }
    for (const id of ['settings','swatch']) {
      get(id).setAttribute('aria-controls','vd-options');
      get(id).onclick = () => showSettings(get('options').hidden);
    }
    showSettings(false);

    const controls = [];
    function slider(key, label, min, max, step, unit) {
      const row = document.createElement('label');
      row.className = 'vd-slider';
      const range = document.createElement('input');
      range.type = 'range';
      range.className = 'slide';
      Object.assign(range, {min, max, step});
      range.setAttribute('aria-label', label);
      const value = document.createElement('output');
      row.append(label, range, value);
      get('controls').append(row);
      range.oninput = () => {
        opts[key] = +range.value;
        render();
      };
      if (key === 'duration') range.onchange = play;
      controls.push(() => {
        row.hidden = key === 'stroke' && get('lines').hidden;
        range.value = opts[key];
        range.style.setProperty('--p', (range.valueAsNumber - min) * 100 / (max - min) + '%');
        value.textContent = opts[key] + ' ' + unit;
        range.setAttribute('aria-valuetext', value.textContent);
      });
    }
    slider('size',tr('尺寸','Size'),16,64,1,'px');
    slider('stroke',tr('线宽','Stroke'),.25,3,.25,'px');
    slider('duration',tr('时长','Duration'),400,1800,50,'ms');
    const colors = ['#2563EB','#7C3AED','#DB2777','#FF3B0F','#16A34A','#64748B','#23262B','#FFFFFF'];
    const swatches = colors.map(color => {
      const item = button(get('colors'), '', () => {
        opts.color = color;
        render();
      });
      item.style.backgroundColor = color;
      item.setAttribute('aria-label', color);
      return {color, item};
    });
    const hex = get('color');
    hex.onfocus = () => hex.select();
    hex.oninput = () => {
      if (/^#?[a-f0-9]{6}$/i.test(hex.value)) {
        opts.color = '#' + hex.value.replace('#','').toUpperCase();
        render();
      }
    };
    hex.onblur = () => { hex.value = opts.color; };
    hex.onkeydown = e => { if (e.key === 'Enter') hex.blur(); };
    get('reset').onclick = () => {
      Object.assign(opts, initial);
      variant = api.variant;
      currentLine = ['bulk','layered'].includes(variant) ? 'line' : variant;
      render();
    };

    const tabs = get('tabs');
    const languages = {react:'React', vue:'Vue', svelte:'Svelte', solid:'Solid', html:'HTML', js:'JS', swift:'Swift', svg:'SVG', animated:labels.animated};
    for (const [key,label] of Object.entries(languages)) {
      const item = button(tabs, label, () => {
        language = key;
        item.scrollIntoView({block:'nearest',inline:'nearest'});
        renderCode();
      });
      item.role = 'tab';
      item.id = 'vd-tab-' + key;
      item.dataset.key = key;
      item.setAttribute('aria-controls','vd-panel');
    }
    function updateTabArrows(){
      const left = tabs.scrollLeft > 1;
      const right = tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 1;
      get('before').hidden = !left;
      get('after').hidden = !right;
      tabs.classList.toggle('left-fade',left);
      tabs.classList.toggle('right-fade',right);
    }
    const tabObserver = new ResizeObserver(updateTabArrows);
    tabObserver.observe(tabs);
    signal.addEventListener('abort',()=>tabObserver.disconnect(),{once:true});
    tabs.onscroll = updateTabArrows;
    get('before').onclick = ()=>tabs.scrollBy({left:-tabs.clientWidth*.65});
    get('after').onclick = ()=>tabs.scrollBy({left:tabs.clientWidth*.65});
    tabs.onkeydown = event => {
      const items = [...tabs.children];
      const index = items.indexOf(event.target);
      const positions = {Home:0, End:items.length - 1, ArrowLeft:index - 1, ArrowRight:index + 1};
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      const next = items[(positions[event.key] + items.length) % items.length];
      next.focus();
      next.click();
    };
    function renderCode() {
      for (const item of tabs.children) {
        const active = item.dataset.key === language;
        item.tabIndex = active ? 0 : -1;
        item.setAttribute('aria-selected', active);
      }
      get('panel').setAttribute('aria-labelledby','vd-tab-' + language);
      source = sourceFor(icon, variant, opts, language);
      codePreview(get('panel').firstElementChild, source);
    }

    // Prioritize the same family, then nearby tools in the same workflow.
    const siblings = category?.ids || api.icons.filter(entry => entry.category === icon.category).map(entry => entry.id);
    const groups = (catalog?.collections || []).filter(group => group.ids.includes(icon.id));
    const family = icon.id.split(/[-+]/)[0];
    const position = siblings.indexOf(icon.id);
    const related = api.icons.filter(entry => entry.id !== icon.id).map(entry => {
      const index = siblings.indexOf(entry.id);
      const locality = index < 0 ? 0 : 1 / Math.max(1, Math.abs(index - position));
      const overlap = groups.filter(group => group.ids.includes(entry.id)).length;
      const score = (entry.id.split(/[-+]/)[0] === family ? 10 : 0) + locality + overlap;
      return {entry, score};
    }).filter(item => item.score).sort((a,b) => b.score - a.score).slice(0,6).map(item => item.entry);
    if (related.length) {
      const section = get('related');
      section.hidden = false;
      const label = document.createElement('span');
      label.textContent = tr('相关图标','Related');
      section.append(label);
      for (const entry of related) {
        const item = button(section, '', () => {
          // Keep the same history entry while replacing the inspected icon.
          close(true);
          api.open(entry);
        });
        item.title = humanName(entry);
        item.setAttribute('aria-label', item.title);
      }
    }

    function render() {
      cancelAnimationFrame(frame);
      const line = !['bulk','layered'].includes(variant);
      select(get('styles'), line ? 'line' : variant);
      select(get('lines'), currentLine);
      get('lines').hidden = !line;
      for (const update of controls) update();
      if (document.activeElement !== hex) hex.value = opts.color;
      get('swatch').style.setProperty('--vd-color', opts.color);
      for (const {color,item} of swatches) item.setAttribute('aria-pressed', color === opts.color.toUpperCase());
      const [red,green,blue] = opts.color.match(/[0-9a-f]{2}/gi).map(c=>parseInt(c,16));
      dialog.dataset.light = red * .21 + green * .72 + blue * .07 > 188;
      setPreviewContrast(dialog, opts.color);
      drawing = preview(get('art'), icon, 168);
      for (const {size,item,container} of samples) {
        item.setAttribute('aria-pressed', size === opts.size);
        preview(container, icon, size);
      }
      related.forEach((entry,i) => preview(get('related').children[i + 1], entry, 24));
      renderCode();
    }

    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    render();
    updateTabArrows();
    scroll.focus({preventScroll:true});
  };
})();
