// Checks the final rendered pixels, including contours omitted from an SVG.
// Run from the studio root with the same Playwright setup as export.cjs.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

async function check() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve('studio.html')).href+'?style=layered');
    await page.waitForSelector('#layerPenRow b');
    assert.equal(await page.locator('#layerPenRow b').innerText(),'2 px');
    const result = await page.evaluate(async () => {
      const scale = 6;
      const dimension = 24 * scale;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = dimension;
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-200px;top:0;width:24px;height:24px';
      document.body.append(host);
      const issues = [];
      let frames = 0, measurements = 0;

      // Count long, connected runs where the pale plate itself touches open
      // background. Ignore isolated antialiasing pixels at sharp tangencies.
      function longestBareEdge(pixels) {
        const count = dimension * dimension;
        const mask = new Uint8Array(count);
        const offsets = [-1, 1, -dimension, dimension];
        // Negative space inside a closed shape is not the outer silhouette.
        const outside = new Uint8Array(count);
        const flood = [];
        function visit(p) {
          if (!outside[p] && pixels[4*p+3] < 48) {outside[p] = 1; flood.push(p);}
        }
        for (let n = 0; n < dimension; n++) {
          visit(n); visit(count - 1 - n); visit(n*dimension); visit((n+1)*dimension - 1);
        }
        for (let n = 0; n < flood.length; n++) {
          const p = flood[n];
          if (p % dimension > 0) visit(p-1);
          if (p % dimension < dimension-1) visit(p+1);
          if (p >= dimension) visit(p-dimension);
          if (p < count-dimension) visit(p+dimension);
        }
        for (let p = dimension + 1; p < count - dimension - 1; p++) {
          if (pixels[4*p+3] <= 125 || pixels[4*p+1] <= 129) continue;
          if (offsets.some(d => outside[p+d])) mask[p] = 1;
        }
        let longest = 0;
        for (let p = 0; p < count; p++) {
          if (!mask[p]) continue;
          mask[p] = 0;
          const queue = [p];
          let left = dimension, right = 0, top = dimension, bottom = 0;
          for (let i = 0; i < queue.length; i++) {
            const q = queue[i], x = q % dimension, y = Math.floor(q/dimension);
            left = Math.min(left,x); right = Math.max(right,x);
            top = Math.min(top,y); bottom = Math.max(bottom,y);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const next = q + dx + dy*dimension;
              if (mask[next]) { mask[next] = 0; queue.push(next); }
            }
          }
          longest = Math.max(longest,right-left+1,bottom-top+1);
        }
        return longest / scale;
      }

      // Measure straight sections from background to coloured face. This catches
      // the missing robot sides and the thin bottom of the briefcase directly.
      function rimAt(pixels, x, y, dx, dy) {
        let ink = 0;
        for (let i = 0; i < dimension; i++, x += dx, y += dy) {
          const offset = (dimension*y+x)*4;
          if (pixels[offset+3] < 128) continue;
          if (pixels[offset+1] > 80) break;
          ink++;
        }
        return ink / scale;
      }

      for (const icon of allIcons) {
        const drawing = drawOnce(host,icon,'layered',{stroke:2,color:'#343731'});
        const svg = drawing.svg;
        svg.setAttribute('width','24');
        svg.setAttribute('height','24');
        // Inspect the screen width after all motion transforms. Lettering
        // and other intentionally small internal details use their own pen.
        const strokes = icon.data.parts.flatMap((part,i) => {
          if (part.kind === 'solid' || part.width < 2) return [];
          return [svg.querySelector('[data-n="p'+i+'"] path')];
        });
        for (const t of [0,.04,.09,.12,.19,.26,.37,.46,.5,.62,.75,.87,1]) {
          drawing.pose(t);
          for (const p of strokes) {
            const matrix = p.getScreenCTM();
            const pen = Number(p.getAttribute('stroke-width'));
            const x = Math.hypot(matrix.a,matrix.b)*pen;
            const y = Math.hypot(matrix.c,matrix.d)*pen;
            if (!(Math.abs(x-2)<.002 && Math.abs(y-2)<.002)) issues.push({icon:icon.id,t,x,y});
            measurements++;
          }
        }
        for (const t of [0,.19,.5]) {
          drawing.pose(t);
          const svg = asStandalone(drawing.svg,dimension,icon.name);
          const source = new XMLSerializer().serializeToString(svg);
          const image = new Image();
          image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
          await image.decode();
          ctx.clearRect(0,0,dimension,dimension);
          ctx.drawImage(image,0,0);
          const pixels = ctx.getImageData(0,0,dimension,dimension).data;
          const bare = longestBareEdge(pixels);
          if (bare >= 1.5) issues.push({icon:icon.id,t,bare});
          let probes = [];
          if (icon.id === 'bot-message-square') probes = [[0,77,1,0],[dimension-1,77,-1,0]];
          if (icon.id === 'briefcase') probes = [[54,dimension-1,0,-1]];
          for (const probe of probes) {
            const width = rimAt(pixels,...probe);
            if (Math.abs(width-2) > .26) issues.push({icon:icon.id,t,width});
          }
          frames++;
        }
      }
      host.remove();
      return {frames,measurements,issues};
    });
    assert.deepEqual(result.issues,[]);
    console.log(result.frames + ' rendered frames and '+result.measurements+' stroke measurements passed.');
  } finally {
    await browser.close();
  }
}

check().catch(error => {console.error(error);process.exitCode=1;});
