// Vision Lab viewport, scoped to the active product reader.
IconSite.productViewer = (()=>{
const icon=IconSite.ui;
const button = (action, label, glyph) => `<button type="button" class="round-control" data-viewer-action="${action}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function createViewport(host, {onBackdrop = () => {}} = {}) {
  host.innerHTML = `<div class="asset-viewer">
    <div class="asset-viewport" tabindex="0" aria-label="图片预览，可放大后拖拽查看"><div class="asset-viewer-frame"></div><div class="asset-viewer-status" role="status"></div></div>
    <div class="asset-viewer-toolbar" aria-label="预览工具">
      <div class="asset-zoom-controls">${button('zoom-out','缩小','minus')}<span class="asset-zoom-value" title="相对适应窗口的比例">100%</span>${button('zoom-in','放大','plus')}<button type="button" class="plain" data-viewer-action="fit">适应窗口</button></div>
    </div></div>`;
  const root = host.firstElementChild, viewport = root.querySelector('.asset-viewport');
  const frame = root.querySelector('.asset-viewer-frame'), status = root.querySelector('.asset-viewer-status');
  const zoomOut = root.querySelector('[data-viewer-action="zoom-out"]'), zoomIn = root.querySelector('[data-viewer-action="zoom-in"]');
  let width = 0, height = 0, fit = 1, zoom = 1, x = 0, y = 0, pointer = null, suppressClick = false;
  const touches = new Map();
  let pinch = null;
  function bounds() { return {x: Math.max(0, (width * fit * zoom - viewport.clientWidth + 48) / 2), y: Math.max(0, (height * fit * zoom - viewport.clientHeight + 48) / 2)}; }
  function update() {
    if (!width || !height) return;
    fit = Math.min((viewport.clientWidth - 48) / width, (viewport.clientHeight - 48) / height, 1);
    fit = Math.max(.01, fit);
    const limit = bounds(); x = clamp(x, -limit.x, limit.x); y = clamp(y, -limit.y, limit.y);
    frame.style.width = `${width * fit}px`; frame.style.height = `${height * fit}px`;
    frame.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${zoom})`;
    root.querySelector('.asset-zoom-value').textContent = `${Math.round(zoom * 100)}%`;
    zoomOut.disabled = zoom <= .25; zoomIn.disabled = zoom >= 8;
    viewport.classList.toggle('can-pan', limit.x > 0 || limit.y > 0);
  }
  function setZoom(value, anchor) {
    const next = clamp(value, .25, 8), ratio = next / zoom;
    x = anchor ? anchor.x - (anchor.x - x) * ratio : x * ratio;
    y = anchor ? anchor.y - (anchor.y - y) * ratio : y * ratio;
    zoom = next; update();
  }
  function reset() { zoom = 1; x = y = 0; update(); }
  zoomOut.onclick = () => setZoom(zoom / 1.25);
  zoomIn.onclick = () => setZoom(zoom * 1.25);
  root.querySelector('[data-viewer-action="fit"]').onclick = reset;
  function shortcut(event) {
    if (event.target.matches('input') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (['+', '=', '-', '0'].includes(event.key)) {
      event.preventDefault(); event.stopPropagation();
      if (event.key === '0') reset(); else setZoom(zoom * (event.key === '-' ? .8 : 1.25));
    }
  }
  viewport.addEventListener('wheel', event => {
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    setZoom(zoom * Math.exp(-clamp(event.deltaY, -100, 100) * .002), {x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2});
  }, {passive: false});
  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    suppressClick = false;
    if (event.pointerType === 'touch') {
      touches.set(event.pointerId, {x:event.clientX,y:event.clientY});
      viewport.setPointerCapture(event.pointerId);
      if (touches.size === 2) {
        const [a,b] = [...touches.values()], rect = viewport.getBoundingClientRect();
        pinch = {distance:Math.hypot(a.x-b.x,a.y-b.y),zoom,x,y,anchor:{x:(a.x+b.x)/2-rect.left-rect.width/2,y:(a.y+b.y)/2-rect.top-rect.height/2}};
        pointer = null; suppressClick = true; event.preventDefault(); return;
      }
    }
    if (!viewport.classList.contains('can-pan')) return;
    pointer = {id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, moved: false, background: event.target === viewport};
    viewport.setPointerCapture(event.pointerId); viewport.classList.add('is-dragging'); event.preventDefault();
  });
  viewport.addEventListener('pointermove', event => {
    if (touches.has(event.pointerId)) touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (pinch && touches.size === 2) {
      const [a,b] = [...touches.values()], rect = viewport.getBoundingClientRect();
      const next = clamp(pinch.zoom * Math.hypot(a.x-b.x,a.y-b.y) / Math.max(1,pinch.distance),.25,8), ratio = next / pinch.zoom;
      x = (a.x+b.x)/2-rect.left-rect.width/2 - (pinch.anchor.x-pinch.x)*ratio;
      y = (a.y+b.y)/2-rect.top-rect.height/2 - (pinch.anchor.y-pinch.y)*ratio;
      zoom = next; update(); return;
    }
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.startX, dy = event.clientY - pointer.startY;
    if (Math.hypot(dx, dy) > 3) pointer.moved = true;
    x = pointer.x + dx; y = pointer.y + dy; update();
  });
  function endDrag(event) {
    touches.delete(event.pointerId);
    if (pinch) {
      pinch = null; suppressClick = true;
      const remaining = [...touches.entries()][0];
      if (remaining) pointer = {id:remaining[0],startX:remaining[1].x,startY:remaining[1].y,x,y,moved:true,background:false};
    }
    if (!pointer || pointer.id !== event.pointerId) return;
    suppressClick = pointer.moved || !pointer.background;
    pointer = null; viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('lostpointercapture', endDrag);
  viewport.addEventListener('click', event => {
    if (!suppressClick && event.target === viewport) onBackdrop();
    suppressClick = false;
  });
  const observer = new ResizeObserver(update); observer.observe(viewport);
  return {
    root, viewport, frame, status, shortcut,
    get scale() { return fit * zoom; },
    setContent(content, w, h) { frame.replaceChildren(content); width = w; height = h; reset(); },
    destroy() { observer.disconnect(); },
  };
}

return createViewport;
})();
