// G14: contact sheets of the 8-frame strips (1/30 s apart) cropped to the run-ups, before beside the fix, with each crop's
// share of pixels that change by more than 24 levels frame to frame (water moves too: compare the two rows).
//   node docs/research/foam-edge-g14/scripts/strip-sheet.mjs <stills dir> <time> <out.jpg> <crop name:x0,y0,x1,y1> ... [--arms before,after]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch } from '../../../../scripts/browser/cdp.mjs';
const [DIR, TIME, OUT, ...rest] = process.argv.slice(2);
const crops = rest.filter((a) => a.includes(':')).map((a) => { const [n, r] = a.split(':'); return { name: n, box: r.split(',').map(Number) }; });
const arms = ['before', 'after'];
const files = (arm) => [`${arm}-${TIME}.jpg`, ...Array.from({ length: 8 }, (_, i) => `${arm}-${TIME}-s0${i + 1}.jpg`)].map((f) => `file://${resolve(DIR, f)}`);
writeFileSync(resolve('sheet.html'), '<html><body></body></html>');
const page = await launch({ url: `file://${resolve('sheet.html')}`, width: 400, height: 300, port: 9424, args: ['--allow-file-access-from-files'] });
try {
  const out = await page.eval(`(async () => {
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(src); i.src = src; });
    const crops = ${JSON.stringify(crops)}, arms = ${JSON.stringify(arms)};
    const imgs = {}; for (const a of arms) imgs[a] = await Promise.all(${JSON.stringify(Object.fromEntries(arms.map((a) => [a, files(a)])))}[a].map(load));
    const TW = 300, LABEL = 22, GAP = 6;
    const rowsH = crops.map((c) => Math.round(TW * (c.box[3] - c.box[1]) / (c.box[2] - c.box[0])));
    const W = 90 + 9 * (TW + GAP), H = crops.reduce((t, h, i) => t + LABEL + 2 * (rowsH[i] + GAP), 0) + 10;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.font = '15px sans-serif'; g.fillStyle = '#000';
    const scratch = document.createElement('canvas'), sg = scratch.getContext('2d', { willReadFrequently: true });
    const change = {};
    let y = 4;
    crops.forEach((cr, ci) => {
      const [x0, y0, x1, y1] = cr.box, w = x1 - x0, h = y1 - y0;
      g.fillText(cr.name + ' (crop ' + cr.box.join(',') + '); frames 0-8, 1/30 s apart', 4, y + 15); y += LABEL;
      for (const a of arms) {
        g.fillText(a === 'after' ? 'fix' : a, 4, y + rowsH[ci] / 2);
        let prev = null, sum = 0;
        imgs[a].forEach((im, k) => {
          g.drawImage(im, x0, y0, w, h, 90 + k * (TW + GAP), y, TW, rowsH[ci]);
          scratch.width = w; scratch.height = h; sg.drawImage(im, x0, y0, w, h, 0, 0, w, h);
          const d = sg.getImageData(0, 0, w, h).data;
          if (prev) { let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.max(Math.abs(d[i] - prev[i]), Math.abs(d[i + 1] - prev[i + 1]), Math.abs(d[i + 2] - prev[i + 2])) > 24) n += 1; sum += n / (w * h); }
          prev = d;
        });
        change[cr.name + ' ' + (a === 'after' ? 'fix' : a)] = +(100 * sum / 8).toFixed(2);
        y += rowsH[ci] + GAP;
      }
    });
    return { change, jpg: c.toDataURL('image/jpeg', 0.88) };
  })()`);
  writeFileSync(OUT, Buffer.from(out.jpg.split(',')[1], 'base64'));
  console.log(JSON.stringify(out.change));
} finally { await page.close?.(); }
