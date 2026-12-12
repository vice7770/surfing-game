// G14: two stills, pixel by pixel: how many pixels differ by more than THRESH in any channel, overall and by band of
// rows, and a mask (the second image, differing pixels in red) for the eye.
//   node imgdiff.mjs A.jpg B.jpg mask.png [thresh]
import { writeFileSync, writeFileSync as w } from 'node:fs';
import { resolve } from 'node:path';
import { launch } from '../../../../scripts/browser/cdp.mjs';
const [A, B, MASK] = process.argv.slice(2, 5).map((p) => resolve(p));
const T = Number(process.argv[5] ?? 24);
w(resolve('diff.html'), '<html><body></body></html>');
const page = await launch({ url: `file://${resolve('diff.html')}`, width: 400, height: 300, port: 9424, args: ['--allow-file-access-from-files'] });
try {
  const out = await page.eval(`(async () => {
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const [a, b] = await Promise.all([load('file://${A}'), load('file://${B}')]);
    const W = a.width, H = a.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.drawImage(a, 0, 0); const pa = g.getImageData(0, 0, W, H).data;
    g.drawImage(b, 0, 0); const img = g.getImageData(0, 0, W, H); const pb = img.data;
    let n = 0; const rows = new Array(8).fill(0);
    for (let i = 0; i < W * H; i += 1) {
      const d = Math.max(Math.abs(pa[4*i] - pb[4*i]), Math.abs(pa[4*i+1] - pb[4*i+1]), Math.abs(pa[4*i+2] - pb[4*i+2]));
      if (d > ${T}) { n += 1; rows[Math.floor((Math.floor(i / W) / H) * 8)] += 1; pb[4*i] = 255; pb[4*i+1] = 0; pb[4*i+2] = 0; }
    }
    g.putImageData(img, 0, 0);
    return { W, H, differ: n, share: n / (W * H), byEighthOfRows: rows, mask: c.toDataURL('image/png') };
  })()`);
  writeFileSync(MASK, Buffer.from(out.mask.split(',')[1], 'base64'));
  delete out.mask;
  console.log(JSON.stringify(out));
} finally { await page.close?.(); }
