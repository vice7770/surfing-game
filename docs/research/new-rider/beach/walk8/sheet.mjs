// Photographs the walk's picture page off-screen (no dev server): node sheet.mjs <folder of the bundle> <out.jpg> "<query>" [<out.jpg> "<query>" ...]
// Query: surfers=new&bodies=surfer1,surfer4&gaits=smooth&scene=events|startstop|blend|arm&views=side,front,his%20camera&pace=0.45
import { writeFileSync } from 'node:fs';
const W = new URL('../../../../../', import.meta.url).pathname;
const { launch, sleep } = await import(W + 'scripts/browser/cdp.mjs');
const { HEADLESS, serve } = await import(W + 'docs/research/m1-30fps-2026-12-25/lib.mjs');
const [dir, ...rest] = process.argv.slice(2);
const server = await serve(dir, W + 'public');
const at = `${server.origin}docs/research/new-rider/beach/walk5/walk-sheet.html`;
const page = await launch({ url: `${server.origin}nothing`, width: 1000, height: 700, port: 9481, args: ['--mute-audio', ...HEADLESS] });
try {
  for (let i = 0; i < rest.length; i += 2) {
    await page.eval(`location.href = ${JSON.stringify(`${at}?${rest[i + 1]}`)}; true`).catch(() => {});
    await sleep(800);
    await page.waitFor(`document.title === 'done' || document.title.startsWith('error')`, 600000);
    const title = await page.eval('document.title');
    if (title !== 'done') { console.log(rest[i + 1], title); continue; }
    const url = await page.eval('window.sheet');
    writeFileSync(rest[i], Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', rest[i]);
  }
} finally { await page.close(); server.close(); }
process.exit(0);
