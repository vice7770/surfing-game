// What a page's frame shows of the menus' films, from their beginning to their end:
//   [COUNT=14] node docs/style/tools/film-crops.mjs <films folder> <out.jpg, outside the repository> <port> <frame's width> <height> <object-position x, %> [<x>…]
// One row for each film and place, with COUNT pictures (10). Before new films go in, look at two frames:
//   690 1080 100   behind "Your surfer": the right 36 % of the film. No surfer may be in it.
//   300 810 44     the strip beside Settings, Logbook, Surf School: the surfer should be in it, and whole, most of the time.
import { writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { serveDist } from '../../../scripts/browser/dist-server.mjs';
const [films, out, port, w, h, ...places] = process.argv.slice(2), dir = `${out}-page`; mkdirSync(dir, { recursive: true });
const names = readdirSync(films).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4));
for (const n of names) copyFileSync(`${films}/${n}.mp4`, `${dir}/${n}.mp4`);
const tileH = 200, tileW = Math.round(tileH * Number(w) / Number(h)), count = Number(process.env.COUNT ?? 10);
writeFileSync(`${dir}/index.html`, `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:12px;background:#e9e9e6;font:500 15px/1.2 -apple-system,sans-serif;width:${count * (tileW + 6) + 150}px}div{display:flex;gap:6px;margin-bottom:6px;align-items:center}b{width:130px}canvas{display:block}</style><body>`);
const { origin } = await serveDist(dir, {}), page = await launch({ url: origin, width: 1280, height: 720, port: Number(port), args: ['--headless=new', '--hide-scrollbars', '--mute-audio'] });
try {
  await page.waitFor('document.body', 8000);
  const said = await page.eval(`(async () => {
    const names = ${JSON.stringify(names)}, places = ${JSON.stringify(places.map(Number))}, W = ${Number(w)}, H = ${Number(h)}, lengths = {};
    for (const name of names) {
      const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = URL.createObjectURL(await (await fetch(name + '.mp4')).blob()); await new Promise((go, no) => { v.onloadeddata = go; v.onerror = () => no(new Error(name)); });
      lengths[name] = [v.duration, v.videoWidth, v.videoHeight];
      const rows = places.map((x) => { const row = document.createElement('div'); row.innerHTML = '<b>' + name + '<br>x ' + x + ' %</b>'; document.body.append(row); return row; });
      for (let i = 0; i < ${count}; i++) {
        const at = v.duration * (i + .5) / ${count}; await new Promise((go) => { v.onseeked = go; v.currentTime = at; }); if (Math.abs(v.currentTime - at) > .1) throw new Error(name + ': no way to second ' + at + ', it is at ' + v.currentTime);
        // object-fit: cover, object-position: x% 58.5%
        const s = Math.max(W / v.videoWidth, H / v.videoHeight), cw = W / s, ch = H / s;
        places.forEach((x, n) => { const c = document.createElement('canvas'); c.width = ${tileW}; c.height = ${tileH}; c.getContext('2d').drawImage(v, (v.videoWidth - cw) * x / 100, (v.videoHeight - ch) * .585, cw, ch, 0, 0, c.width, c.height); rows[n].append(c); });
      }
    }
    return lengths;
  })()`);
  console.log(JSON.stringify(said));
  const size = await page.eval('({ x: document.body.offsetWidth, y: document.body.offsetHeight })');
  await page.send('Emulation.setDeviceMetricsOverride', { width: size.x, height: size.y, deviceScaleFactor: 1, mobile: false }); await sleep(400);
  const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 84 }); writeFileSync(out, Buffer.from(data, 'base64')); console.log(size);
} catch (error) { console.log('FAILED', error.message); } finally { await page.close(); process.exit(0); }
