var KubaiStyles = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    duoMarkup: () => duoMarkup,
    renderInner: () => renderInner
  });

  // ../../../../../.agents/skills/kubai-icons/packages/core/src/color.js
  var REF = [83, 147, 255];
  var hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
  var rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function tint(src, sel) {
    const s = rgb(src);
    return hex([0, 1, 2].map((i) => {
      const amt = i === 2 ? (s[0] - REF[0]) / (255 - REF[0]) : (s[i] - REF[i]) / (255 - REF[i]);
      return amt >= 0 ? sel[i] + (255 - sel[i]) * amt : sel[i] * (1 + amt);
    }));
  }
  var soften = (h, k) => hex(rgb(h).map((v) => v + (255 - v) * k));
  var usesEdge = (src) => rgb(src)[0] <= REF[0];
  var CSS_FILL = "var(--ki-c,currentColor)";
  var CSS_EDGE = "var(--ki-e,var(--ki-c,currentColor))";
  var CSS_WHITE = "var(--ki-w,#fff)";
  var pct = (n2) => `${+(n2 * 100).toFixed(1)}%`;
  function cssTint(src, base) {
    const s = rgb(src);
    const amt = ((s[0] - REF[0]) / (255 - REF[0]) + (s[1] - REF[1]) / (255 - REF[1])) / 2;
    if (Math.abs(amt) < 5e-3) return base;
    return amt > 0 ? `color-mix(in srgb,${base} ${pct(1 - amt)},#fff)` : `color-mix(in srgb,${base} ${pct(1 + amt)},#000)`;
  }
  function portableShadow(color, opacity) {
    const [r, g, b] = rgb(color).map((v) => +(v / 255).toFixed(4));
    return `<feFlood flood-opacity="0" result="BackgroundImageFix"/><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/><feOffset dy="2"/><feGaussianBlur stdDeviation="2"/><feComposite in2="hardAlpha" operator="out"/><feColorMatrix type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${opacity} 0"/><feBlend in2="BackgroundImageFix" mode="normal" result="shadow"/><feBlend in="SourceGraphic" in2="shadow" mode="normal"/>`;
  }

  // ../../../../../.agents/skills/kubai-icons/packages/core/src/motion.js
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t;
    const sy = (t) => ((ay * t + by) * t + cy) * t;
    const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const e = sx(t) - x;
        if (Math.abs(e) < 1e-5) break;
        const d = dx(t);
        if (Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      return sy(t);
    };
  }
  var EASE = bezier(0.22, 1, 0.36, 1);
  function interp(a, b, t) {
    if (typeof b === "number") return typeof a === "number" ? a + (b - a) * t : b;
    if (Array.isArray(b)) return b.map((v, i) => interp(a ? a[i] : v, v, t));
    if (b && typeof b === "object") {
      const o = {};
      for (const k in b) o[k] = interp(a ? a[k] : void 0, b[k], t);
      return o;
    }
    return b;
  }

  // ../../../../../.agents/skills/kubai-icons/packages/core/src/kit.js
  var CLOCK_MINUTES = 10 * 60 + 8;
  var f = (n2) => +n2.toFixed(3);

  // ../../../../../.agents/skills/kubai-icons/packages/core/src/render.js
  var FONT = "ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif";
  var Node = class {
    constructor(tag, attrs) {
      this.tag = tag;
      this.attrs = attrs;
      this.children = [];
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this.attrs.has(k) ? this.attrs.get(k) : null;
    }
    removeAttribute(k) {
      this.attrs.delete(k);
    }
    get tagName() {
      return this.tag;
    }
  };
  var ATTR = /([:\w-]+)\s*=\s*"([^"]*)"/g;
  var unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  function parse(src) {
    const root = new Node("#root", /* @__PURE__ */ new Map());
    const stack = [root];
    const re = /<(\/?)([\w:-]+)((?:\s+[:\w-]+\s*=\s*"[^"]*")*)\s*(\/?)>|([^<]+)/g;
    let m;
    while (m = re.exec(src)) {
      const top = stack[stack.length - 1];
      if (m[5] !== void 0) {
        const text = m[5];
        if (text.trim()) top.children.push(unesc(text.trim()));
        continue;
      }
      if (m[1]) {
        if (stack.length < 2 || top.tag !== m[2]) throw new Error(`Unbalanced </${m[2]}> in icon markup`);
        stack.pop();
        continue;
      }
      const attrs = /* @__PURE__ */ new Map();
      for (const a of m[3].matchAll(ATTR)) attrs.set(a[1], unesc(a[2]));
      const node = new Node(m[2], attrs);
      top.children.push(node);
      if (!m[4]) stack.push(node);
    }
    if (stack.length !== 1) throw new Error(`Unclosed <${stack[stack.length - 1].tag}> in icon markup`);
    return root;
  }
  function serialize(node) {
    if (typeof node === "string") return esc(node);
    const attrs = [...node.attrs].map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
    if (!node.children.length) return `<${node.tag}${attrs}/>`;
    return `<${node.tag}${attrs}>${node.children.map(serialize).join("")}</${node.tag}>`;
  }
  var walk = (node, fn) => {
    for (const c of node.children) if (typeof c !== "string") {
      fn(c);
      walk(c, fn);
    }
  };
  var walkTone = (node, fn, tone) => {
    for (const c of node.children) {
      if (typeof c === "string") continue;
      const t = c.getAttribute("data-badge") || tone;
      fn(c, t);
      walkTone(c, fn, t);
    }
  };
  var BAND = 1.2;
  function makeU(k) {
    const grads = /* @__PURE__ */ new Map();
    grads.set(`loS-${k}`, [[0, "#93BBFF"], [1, "#7FAEFF"]]);
    grads.set(`upS-${k}`, [[0, "#CCDFFF"], [1, "#ADCBFF"]]);
    const banded = (kind, h) => {
      const o = f(Math.max(0.5, 1 - BAND / h));
      const id = `${kind}-${k}-${Math.round(o * 1e3)}`;
      if (!grads.has(id)) {
        grads.set(id, kind === "lo" ? [[0, "#93BBFF"], [o, "#81B0FF"], [f(o + 1e-4), "#4389FF"], [1, "#97BEFF"]] : [[0, "#CCDFFF"], [o, "#B2CEFF"], [f(o + 1e-4), "#89B5FF"], [1, "#97BEFF"]]);
      }
      return `url(#${id})`;
    };
    const pure = (src) => {
      const id = `pure-${k}-${src.slice(1)}`;
      if (!grads.has(id)) grads.set(id, { pure: src });
      return `url(#${id})`;
    };
    return {
      grads,
      pure,
      lo: (h) => banded("lo", h),
      up: (h) => banded("up", h),
      loS: `url(#loS-${k})`,
      upS: `url(#upS-${k})`,
      sh: `url(#sh-${k})`,
      hi: `url(#hi-${k})`,
      id: (n2) => `${n2}-${k}`
    };
  }
  function painter(paint) {
    if (paint === "template") {
      return {
        css: false,
        template: true,
        tint: (src, edge, tone) => `{t${src}${tone ? `b${tone}` : edge ? "e" : "c"}}`,
        white: "{w}",
        pureTop: (base) => `{p${base}}`
      };
    }
    if (!paint || paint === "css") {
      return {
        css: true,
        tint: (src, edge, tone) => cssTint(src, tone ? `var(--ki-b,${tone})` : edge ? CSS_EDGE : CSS_FILL),
        white: CSS_WHITE,
        pureTop: (base) => `color-mix(in srgb,${base},#fff var(--ki-l,0%))`,
        shadow: cssTint("#8AB6FF", CSS_FILL)
      };
    }
    const c = rgb(paint.c), e = rgb(paint.e || paint.c);
    return {
      css: false,
      tint: (src, edge, tone) => tint(src, tone ? rgb(paint.b || tone) : edge ? e : c),
      white: paint.deep ? tint("#2F6FE0", e) : "#FFFFFF",
      pureTop: (base) => paint.deep ? soften(base, 0.72) : base,
      shadow: tint("#8AB6FF", c)
    };
  }
  function paintAttr(el, attr, value, css) {
    if (!css) {
      el.setAttribute(attr, value);
      return;
    }
    el.removeAttribute(attr);
    const prev = el.getAttribute("style");
    el.setAttribute("style", (prev ? prev + ";" : "") + `${attr}:${value}`);
  }
  var FILTER_REGION = 'x="-22" y="-22" width="66" height="66" filterUnits="userSpaceOnUse"';
  function defsMarkup(k, grads, P) {
    const stop = (o, color) => P.css ? `<stop offset="${o}" style="stop-color:${color}"/>` : `<stop offset="${o}" stop-color="${color}"/>`;
    const g = [...grads].map(([id, stops]) => {
      if (stops.pure) {
        const base = P.tint(stops.pure, usesEdge(stops.pure));
        return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stop(0, P.pureTop(base))}${stop(1, base)}</linearGradient>`;
      }
      return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => stop(o, P.tint(c, false))).join("")}</linearGradient>`;
    }).join("");
    const liveShadow = `<feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feOffset dy="2" result="o"/><feFlood style="flood-color:${P.shadow}" flood-opacity="0.21"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>`;
    return g + `<filter id="sh-${k}" ${FILTER_REGION} color-interpolation-filters="sRGB">` + (P.css ? liveShadow : P.template ? "{s}" : portableShadow(P.shadow, 0.21)) + `</filter><filter id="hi-${k}" ${FILTER_REGION} color-interpolation-filters="sRGB"><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="a"/><feOffset in="a" dy="0.7"/><feGaussianBlur stdDeviation="0.35"/><feComposite in2="a" operator="arithmetic" k2="-1" k3="1"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0"/><feBlend in2="SourceGraphic" mode="overlay"/></filter>`;
  }
  var hasClass = (el, name) => (el.getAttribute("class") || "").split(/\s+/).includes(name);
  var IDENTITY = [1, 0, 0, 1, 0, 0];
  var multiply = (m, n2) => [
    m[0] * n2[0] + m[2] * n2[1],
    m[1] * n2[0] + m[3] * n2[1],
    m[0] * n2[2] + m[2] * n2[3],
    m[1] * n2[2] + m[3] * n2[3],
    m[0] * n2[4] + m[2] * n2[5] + m[4],
    m[1] * n2[4] + m[3] * n2[5] + m[5]
  ];
  function matrixOf(transform2) {
    let m = IDENTITY;
    for (const [, name, body] of (transform2 || "").matchAll(/(\w+)\(([^)]*)\)/g)) {
      const n2 = body.trim().split(/[\s,]+/).map(Number);
      if (name === "translate") m = multiply(m, [1, 0, 0, 1, n2[0], n2[1] || 0]);
      else if (name === "scale") m = multiply(m, [n2[0], 0, 0, n2[1] ?? n2[0], 0, 0]);
      else if (name === "matrix") m = multiply(m, n2);
      else if (name === "rotate") {
        const r = n2[0] * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), x = n2[1] || 0, y = n2[2] || 0;
        m = multiply(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]);
      }
    }
    return m;
  }
  function subpathBoxes(d) {
    const boxes = [];
    let b = null, x = 0, y = 0;
    const add = (px, py) => {
      if (b) {
        b[0] = Math.min(b[0], px);
        b[1] = Math.min(b[1], py);
        b[2] = Math.max(b[2], px);
        b[3] = Math.max(b[3], py);
      }
    };
    for (const [, cmd, body] of d.matchAll(/([MLHVQCA Z])([^MLHVQCAZ]*)/g)) {
      const n2 = (body.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
      if (cmd === "M") {
        b = [n2[0], n2[1], n2[0], n2[1]];
        boxes.push(b);
        [x, y] = n2;
        for (let i = 2; i < n2.length; i += 2) {
          add(n2[i], n2[i + 1]);
          x = n2[i];
          y = n2[i + 1];
        }
      } else if (cmd === "L") for (let i = 0; i < n2.length; i += 2) {
        add(n2[i], n2[i + 1]);
        x = n2[i];
        y = n2[i + 1];
      }
      else if (cmd === "H") for (const v of n2) {
        add(v, y);
        x = v;
      }
      else if (cmd === "V") for (const v of n2) {
        add(x, v);
        y = v;
      }
      else if (cmd === "Q" || cmd === "C") {
        const w = cmd === "Q" ? 4 : 6;
        for (let i = 0; i + w <= n2.length; i += w) {
          for (let j = 0; j < w; j += 2) add(n2[i + j], n2[i + j + 1]);
          x = n2[i + w - 2];
          y = n2[i + w - 1];
        }
      } else if (cmd === "A") for (let i = 0; i + 7 <= n2.length; i += 7) {
        const ex = n2[i + 5], ey = n2[i + 6], mx = (x + ex) / 2, my = (y + ey) / 2;
        add(ex, ey);
        if (n2[i + 3]) {
          add(mx - n2[i], my);
          add(mx + n2[i], my);
          add(mx, my - n2[i + 1]);
          add(mx, my + n2[i + 1]);
        }
        x = ex;
        y = ey;
      }
    }
    return boxes;
  }
  function flatten(d) {
    const rings = [];
    let ring = null, x = 0, y = 0, sx = 0, sy = 0;
    const to = (px, py) => {
      const steps = ring.length ? Math.ceil(Math.hypot(px - x, py - y) / 0.8) : 1;
      for (let k = 1; k < steps; k++) ring.push([x + (px - x) * k / steps, y + (py - y) * k / steps]);
      ring.push([px, py]);
      x = px;
      y = py;
    };
    for (const [, cmd, body] of d.matchAll(/([MLHVQCAZ])([^MLHVQCAZ]*)/g)) {
      const n2 = (body.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
      if (cmd === "M") {
        ring = [];
        rings.push(ring);
        sx = n2[0];
        sy = n2[1];
        to(n2[0], n2[1]);
        for (let i = 2; i + 1 < n2.length; i += 2) to(n2[i], n2[i + 1]);
      } else if (!ring) continue;
      else if (cmd === "L") for (let i = 0; i + 1 < n2.length; i += 2) to(n2[i], n2[i + 1]);
      else if (cmd === "H") for (const v of n2) to(v, y);
      else if (cmd === "V") for (const v of n2) to(x, v);
      else if (cmd === "Q") for (let i = 0; i + 3 < n2.length; i += 4) {
        const x0 = x, y0 = y;
        for (let k = 1; k <= 8; k++) {
          const t = k / 8, u = 1 - t;
          to(u * u * x0 + 2 * u * t * n2[i] + t * t * n2[i + 2], u * u * y0 + 2 * u * t * n2[i + 1] + t * t * n2[i + 3]);
        }
      }
      else if (cmd === "C") for (let i = 0; i + 5 < n2.length; i += 6) {
        const x0 = x, y0 = y;
        for (let k = 1; k <= 12; k++) {
          const t = k / 12, u = 1 - t;
          to(
            u * u * u * x0 + 3 * u * u * t * n2[i] + 3 * u * t * t * n2[i + 2] + t * t * t * n2[i + 4],
            u * u * u * y0 + 3 * u * u * t * n2[i + 1] + 3 * u * t * t * n2[i + 3] + t * t * t * n2[i + 5]
          );
        }
      }
      else if (cmd === "A") for (let i = 0; i + 6 < n2.length; i += 7) {
        arcPoints(x, y, n2[i], n2[i + 1], n2[i + 2], n2[i + 3], n2[i + 4], n2[i + 5], n2[i + 6]).forEach(([px, py]) => to(px, py));
      }
      else if (cmd === "Z") {
        x = sx;
        y = sy;
      }
    }
    return rings.filter((r) => r.length > 1);
  }
  function arcPoints(x1, y1, rx, ry, phi, large, sweep, x2, y2) {
    if (!rx || !ry || x1 === x2 && y1 === y2) return [[x2, y2]];
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    const a = phi * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = c * dx + sn * dy, yp = -sn * dx + c * dy;
    const lam = xp * xp / (rx * rx) + yp * yp / (ry * ry);
    if (lam > 1) {
      rx *= Math.sqrt(lam);
      ry *= Math.sqrt(lam);
    }
    const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp, den = rx * rx * yp * yp + ry * ry * xp * xp;
    const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
    const cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx;
    const cx = c * cxp - sn * cyp + (x1 + x2) / 2, cy = sn * cxp + c * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => {
      const d = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      return d;
    };
    const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
    let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI;
    else if (sweep && dt < 0) dt += 2 * Math.PI;
    const steps = Math.max(4, Math.ceil(Math.abs(dt) / (Math.PI / 16))), out = [];
    for (let j = 1; j <= steps; j++) {
      const t = t1 + dt * j / steps;
      out.push([cx + rx * Math.cos(t) * c - ry * Math.sin(t) * sn, cy + rx * Math.cos(t) * sn + ry * Math.sin(t) * c]);
    }
    return out;
  }
  function insideRings(rings, evenodd, x, y, tol = 0.3) {
    let wind = 0, cross = 0;
    for (const r of rings) {
      for (let i = 0; i < r.length; i++) {
        const [ax, ay] = r[i], [bx, by] = r[(i + 1) % r.length];
        const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
        const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / l2)) : 0;
        if (Math.hypot(x - (ax + t * vx), y - (ay + t * vy)) <= tol) return true;
        if (ay <= y !== by <= y) {
          const xi = ax + (y - ay) / (by - ay) * vx;
          if (xi > x) {
            cross++;
            wind += by > ay ? 1 : -1;
          }
        }
      }
    }
    return evenodd ? cross % 2 === 1 : wind !== 0;
  }
  function outlineHulls(tree) {
    const hulls = [];
    const visit = (node, parent) => {
      for (const el of node.children) {
        if (typeof el === "string") continue;
        const m = multiply(parent, matrixOf(el.getAttribute("transform")));
        if (hasClass(el, "ol")) {
          const d = el.getAttribute("d") || "";
          const pts = subpathBoxes(d).flatMap(([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
          const rings = flatten(d).map((r) => r.map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]));
          hulls.push(pts.length ? {
            box: [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))],
            rings,
            evenodd: el.getAttribute("fill-rule") === "evenodd"
          } : null);
        }
        visit(el, m);
      }
    };
    visit(tree, IDENTITY);
    return hulls;
  }
  var area = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  var within = (a, b) => a[0] >= b[0] - 0.01 && a[1] >= b[1] - 0.01 && a[2] <= b[2] + 0.01 && a[3] <= b[3] + 0.01;
  var inside = (h, o) => within(h.box, o.box) && h.rings.every((r) => r.every(([x, y]) => insideRings(o.rings, o.evenodd, x, y)));
  var innerCache = /* @__PURE__ */ new WeakMap();
  function innerOutlines(def, state) {
    let found = innerCache.get(def);
    if (found) return found;
    const tree = parse(def.svg(makeU("x")));
    const E = {};
    walk(tree, (el) => {
      const n2 = el.getAttribute("data-n");
      if (n2) E[n2] = el;
    });
    const rest = def.target(false, state), hover = def.target(true, state);
    found = null;
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      def.draw(interp(rest, hover, k), E, {});
      const hulls = outlineHulls(tree);
      const inner = new Set(hulls.flatMap((h, i) => h && hulls.some((o, j) => j !== i && o && area(o.box) > area(h.box) && inside(h, o)) ? [i] : []));
      found = found ? new Set([...found].filter((i) => inner.has(i))) : inner;
    }
    innerCache.set(def, found);
    return found;
  }
  var UNDERLAP = 1;
  var paintOf = (el) => el.getAttribute("fill") || /(?:^|;)fill:([^;]+)/.exec(el.getAttribute("style") || "")?.[1];
  var seeThrough = (el) => el.getAttribute("opacity") !== null || el.getAttribute("fill-opacity") !== null || /(?:^|;)(?:fill-)?opacity:/.test(el.getAttribute("style") || "");
  function closeSeams(tree, outlined, names) {
    const parents = /* @__PURE__ */ new Map(), order = [];
    const visit = (node) => {
      for (const c of node.children) if (typeof c !== "string") {
        parents.set(c, node);
        order.push(c);
        visit(c);
      }
    };
    visit(tree);
    const closed = /* @__PURE__ */ new Set();
    let index = 0;
    for (const outline of outlined) {
      const d = outline.getAttribute("d");
      const fill = order.slice(0, order.indexOf(outline)).reverse().find((n2) => n2.getAttribute("d") === d && n2.getAttribute("mask") === null && n2.getAttribute("clip-path") === null && paintOf(n2) && paintOf(n2) !== "none");
      if (!fill || closed.has(fill) || seeThrough(fill)) continue;
      closed.add(fill);
      let top = fill;
      const moves = (g) => g.getAttribute("transform") !== null || g.getAttribute("data-n") !== null;
      while (parents.get(top).tag === "g" && parents.get(top).getAttribute("filter") && !parents.get(top).getAttribute("clip-path") && !moves(parents.get(top))) top = parents.get(top);
      const attrs = /* @__PURE__ */ new Map([["d", d], ["fill", "none"], ["stroke-width", String(UNDERLAP)]]);
      if (outline.getAttribute("stroke-linejoin")) attrs.set("stroke-linejoin", outline.getAttribute("stroke-linejoin"));
      if (fill.getAttribute("transform")) attrs.set("transform", fill.getAttribute("transform"));
      if (names) {
        attrs.set("data-under", String(index));
        fill.setAttribute("data-over", String(index++));
      }
      const under = new Node("path", attrs);
      const paint = paintOf(fill);
      if (fill.getAttribute("fill")) under.setAttribute("stroke", paint);
      else under.setAttribute("style", `stroke:${paint}`);
      const siblings = parents.get(top).children;
      siblings.splice(siblings.indexOf(top), 0, under);
    }
  }
  function renderInner(def, { k = "k", hover = false, progress, state = {}, paint = "css", names = true } = {}) {
    const P = painter(paint);
    const u = makeU(k);
    const tree = parse(def.svg(u));
    const E = {};
    walk(tree, (el) => {
      const n2 = el.getAttribute("data-n");
      if (n2) E[n2] = el;
    });
    const p = typeof progress === "number" ? interp(def.target(false, state), def.target(true, state), progress) : def.target(Boolean(hover), state);
    def.draw(p, E, {});
    const skip = innerOutlines(def, state);
    let outlineIndex = 0;
    const masks = [], outlined = [];
    walkTone(tree, (el, tone) => {
      if (hasClass(el, "ol") && skip.has(outlineIndex++)) {
        el.removeAttribute("class");
        el.removeAttribute("data-t");
        el.setAttribute("fill", "none");
      }
      const cls = el.getAttribute("class");
      if (cls) {
        const list = cls.split(/\s+/);
        if (list.includes("ol")) {
          const id = `ol-${k}-${masks.length}`;
          masks.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="111" height="109"><rect x="-40" y="-40" width="111" height="109" fill="#fff"/><path d="${esc(el.getAttribute("d") || "")}" fill="#000"${el.getAttribute("fill-rule") ? ` fill-rule="${el.getAttribute("fill-rule")}"` : ""}/></mask>`);
          el.setAttribute("mask", `url(#${id})`);
          el.setAttribute("fill", "none");
          el.setAttribute("stroke-width", "2");
          outlined.push(el);
        } else if (list.includes("ln")) {
          el.setAttribute("fill", "none");
          el.setAttribute("stroke-width", "1.6");
          el.setAttribute("stroke-linecap", "round");
        }
        el.removeAttribute("class");
      }
      if (el.tag === "text" && !el.getAttribute("font-family")) el.setAttribute("font-family", FONT);
      const t = el.getAttribute("data-t");
      if (t) {
        const [attr, src] = t.split(":");
        paintAttr(el, attr, P.tint(src, usesEdge(src), tone), P.css);
        el.removeAttribute("data-t");
      }
      const w = el.getAttribute("data-w");
      if (w) {
        paintAttr(el, w, P.white, P.css);
        el.removeAttribute("data-w");
      }
      for (const a of [...el.attrs.keys()]) if (a.startsWith("data-") && !(names && a === "data-n")) el.removeAttribute(a);
    });
    closeSeams(tree, outlined, names);
    return `<defs>${defsMarkup(k, u.grads, P)}${masks.join("")}</defs>${tree.children.map(serialize).join("")}`;
  }

  // ../../../../../.agents/skills/kubai-icons/packages/core/src/duotone.js
  var FIT = { square: 13 / 12 };
  var n = (v) => +v.toFixed(3);
  var LIGHT = "var(--kd-b,color-mix(in srgb,currentColor 40%,#fff))";
  function duoMarkup(def, { colors } = {}) {
    const k = FIT[def.key] || 1, id = "__K__";
    const still = Boolean(colors);
    const layers = still ? def.layers.filter((l) => !/^[ca]\d+$/.test(String(l.n))) : def.layers;
    const paint = (l) => colors ? l.tone === "b" ? colors.b : colors.a : l.tone === "b" ? null : l.part === "badge" ? "var(--ki-b, currentColor)" : "currentColor";
    const defs = [];
    const shape = (s, ink, extra = 0, dash = false) => {
      const fill = ink === null ? ` style="${s.sw ? "stroke" : "fill"}:${LIGHT}"` : "";
      const c = ink ?? "#000";
      if (s.sw) return `<path d="${s.d}" fill="none" stroke="${c}"${fill} stroke-width="${n((s.sw + extra) / k)}" stroke-linecap="round" stroke-linejoin="round"${dash ? ' pathLength="1"' : ""}/>`;
      if (extra) return `<path d="${s.d}" fill="${c}" stroke="${c}" stroke-width="${n(extra / k)}" stroke-linejoin="round"/>`;
      return `<path d="${s.d}" fill="${c}"${fill}/>`;
    };
    const box = 'maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20"><rect x="-2" y="-2" width="20" height="20" fill="#fff"/>';
    const pieces = [];
    const rest = (key) => {
      const p = def.moves?.[key];
      if (still || !p?.rest) return "";
      const v = restOf(p);
      let a = ` transform="${transform(p, v)}"`;
      if (p.rest.a !== void 0) a += ` opacity="${unit(v.a)}"`;
      if (p.rest.w !== void 0) a += ` stroke-dasharray="${unit(v.w)} 2" stroke-opacity="${v.w < 0.01 ? 0 : 1}"`;
      return a;
    };
    const tag = (l, i, svg) => `<g data-l="${l.n ?? i}"${rest(l.n ?? i)}>${svg}</g>`;
    layers.forEach((l, i) => {
      const part = l.part ?? `#${i}`;
      if (l.gap) {
        defs.push(`<mask id="${id}-g${i}" ${box}${tag(l, i, shape(l, "#000", l.gap * 2, true))}</mask>`);
        for (const p of pieces) if (p.part !== part) p.svg = `<g mask="url(#${id}-g${i})">${p.svg}</g>`;
      }
      if (l.clip) defs.push(`<clipPath id="${id}-c${i}" clipPathUnits="userSpaceOnUse"><path d="${l.clip}"/></clipPath>`);
      if (l.cut?.length) defs.push(`<mask id="${id}-x${i}" ${box}${l.cut.map((c) => shape(c, "#000")).join("")}</mask>`);
      const trim = (svg) => {
        if (l.clip) svg = `<g clip-path="url(#${id}-c${i})">${svg}</g>`;
        return l.cut?.length ? `<g mask="url(#${id}-x${i})">${svg}</g>` : svg;
      };
      let piece = shape(l, paint(l), 0, true);
      if (colors?.light !== void 0 && l.tone === "b") {
        piece = piece.replace("<path ", `<path opacity="${colors.light}" `);
        if (pieces.length) defs.push(`<mask id="${id}-o${i}" ${box}${trim(shape(l, "#000"))}</mask>`);
        for (const p of pieces) p.svg = `<g mask="url(#${id}-o${i})">${p.svg}</g>`;
      }
      pieces.push({ part, svg: tag(l, i, trim(piece)) });
    });
    let out = `<g data-l="all"${rest("all")}>${pieces.map((p) => p.svg).join("")}</g>`;
    if (k !== 1) out = `<g transform="translate(8 8) scale(${n(k)}) translate(-8 -8)">${out}</g>`;
    return (defs.length ? `<defs>${defs.join("")}</defs>` : "") + out;
  }
  function bezier2(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t, dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const e = sx(t) - x;
        if (Math.abs(e) < 1e-5) break;
        const d = dx(t);
        if (Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      return sy(t);
    };
  }
  var EASE2 = bezier2(0.34, 1.56, 0.64, 1);
  var EASE_BACK = bezier2(0.33, 1, 0.68, 1);
  var REST = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, a: 1, w: 1 };
  var KEYS = Object.keys(REST);
  var restOf = (p) => ({ ...REST, ...p.rest || {} });
  var unit = (v) => n(Math.min(1, Math.max(0, v)));
  function transform(p, v) {
    const g = (k) => k in v ? v[k] : REST[k];
    const [ox, oy] = p.o || [8, 8];
    const s = g("s");
    return `translate(${n(g("x") + ox)} ${n(g("y") + oy)}) rotate(${n(g("r"))}) scale(${n(s * g("sx"))} ${n(s * g("sy"))}) translate(${-ox} ${-oy})`;
  }
  var motionQuery = null;
  try {
    motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  } catch {
  }
  return __toCommonJS(stdin_exports);
})();
