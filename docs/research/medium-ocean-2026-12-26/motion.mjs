// The cheaper ways in motion (dev only): the camera stands still at the line-up, and a few rows of the picture are laid under one another, one for each picture drawn, for the whole light and for each way.
//   node docs/research/medium-ocean-2026-12-26/motion.mjs <build> <folder> --address=<file> [--ways=filter,baked,all] [--seconds=5] [--rows=325,430,640] [--port=9790]
// How to read a slice (time runs down): a ripple that moves draws an even slanted line, a flicker dots, a crawl a comb that has nothing to do with the water, a pulse level bands. Also told: how much the ripples' contrast at each
// row swings about its own mean over the time (a pulse), and the share of points that stand out from the picture before and after by more than 40 of 255. `above-*.png`: the same water from 30 m straight above, where a tile that repeats shows.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { complaints, go, hold, inPage, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIR, FOLDER] = argv.filter((a) => !a.startsWith('--'));
mkdirSync(resolve(FOLDER), { recursive: true });
const names = ['', ...(flags.ways ?? 'filter,baked,all').split(',').map((w) => w.replaceAll('+', ','))], rows = (flags.rows ?? '325,430,640').split(',').map(Number), pictures = Math.round(Number(flags.seconds ?? 5) * 30);
const server = await serve(DIR);
const page = await openMenu(server, { preset: 'medium', address: `${readFileSync(flags.address, 'utf8').trim()}&mediumLight=on` }, { port: Number(flags.port ?? 9790) });
const save = (file, url) => writeFileSync(join(resolve(FOLDER), file), Buffer.from(url.split(',')[1], 'base64'));
let told;
try {
  await go(page, 'ride', { waves: flags.waves ?? 'Medium' });
  await hold(page);
  await inPage(page, 'await H.step(); return H.until(Math.ceil(H.at() / 60) + 4);');
  await inPage(page, `H.view = H.camera(); H.way = (w) => { D.setLightThrift(w); H.pixels(H.view); H.pixels(H.view); return H.pixels(H.view); };
    H.names = ${JSON.stringify(names)}; H.rows = ${JSON.stringify(rows)}; H.kept = H.names.map(() => H.rows.map(() => [])); return true;`);
  for (let k = 0; k < pictures; k += 1) {
    await inPage(page, `await H.step(); await H.step(); const gl = D.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; H.wide = w;
      H.names.forEach((name, n) => { const px = H.way(name); H.rows.forEach((y, r) => { const at = (h - 1 - y) * w * 4; H.kept[n][r].push(px.slice(at, at + w * 4)); }); }); return true;`);
  }
  told = await inPage(page, `const out = {}; H.names.forEach((name, n) => { out[name || 'whole'] = Object.fromEntries(H.rows.map((y, r) => {
    const run = H.kept[n][r], spread = run.map((row) => { let s = 0, q = 0, c = 0; for (let i = 1; i < row.length; i += 4) { s += row[i]; q += row[i] * row[i]; c += 1; } return Math.sqrt(q / c - (s / c) ** 2); });
    const mean = spread.reduce((a, b) => a + b, 0) / spread.length, swing = Math.sqrt(spread.reduce((a, b) => a + (b - mean) ** 2, 0) / spread.length) / mean;
    let spikes = 0, change = 0; for (let k = 1; k < run.length - 1; k += 1) for (let i = 1; i < run[k].length; i += 4) { const a = run[k][i] - run[k - 1][i], b = run[k][i] - run[k + 1][i]; change += Math.abs(a); if (a > 40 && b > 40) spikes += 1; }
    const points = (run.length - 2) * run[0].length / 4; return ['row ' + y, { contrast: +mean.toFixed(1), swing: +(100 * swing).toFixed(1) + ' %', change: +(change / points).toFixed(2), spikes: +(100 * spikes / points).toFixed(2) + ' %' }];
  })); }); return out;`);
  for (const [name, by] of Object.entries(told)) for (const [row, d] of Object.entries(by)) console.log(`${name.padEnd(8)} ${row.padEnd(8)} contrast ${String(d.contrast).padStart(5)}, swings ${d.swing.padStart(6)}, changes ${String(d.change).padStart(5)} a picture, stands out ${d.spikes}`);
  for (const [r, y] of rows.entries()) save(`slice-${y}.png`, await inPage(page, `const wide = 420, gap = 8, tall = H.kept[0][0].length, c = document.createElement('canvas'); c.width = H.names.length * (wide + gap) - gap; c.height = tall * 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
    H.names.forEach((_, n) => { const one = document.createElement('canvas'); one.width = H.wide; one.height = tall; const d = new ImageData(H.wide, tall); H.kept[n][${r}].forEach((row, k) => d.data.set(row, k * H.wide * 4)); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; one.getContext('2d').putImageData(d, 0, 0); g.drawImage(one, 510, 0, wide, tall, n * (wide + gap), 0, wide, tall * 2); });
    return c.toDataURL();`));
  // From straight above, wide enough for several of the baked map's tiles (5.3 m).
  await inPage(page, "const from = H.view; H.view = from.clone(); H.view.position.set(from.position.x, from.position.y + 30, from.position.z); H.view.rotation.set(-Math.PI / 2, 0, 0); H.view.updateMatrixWorld(true); return true;");
  for (const name of names) save(`above-${name ? name.replaceAll(',', '-') : 'whole'}.png`, await inPage(page, `H.way(${JSON.stringify(name)}); return H.shot(H.view);`));
  console.log('said', JSON.stringify(await complaints(page)).slice(0, 600));
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); writeFileSync(join(resolve(FOLDER), 'motion.json'), `${JSON.stringify(told ?? {}, null, 1)}\n`); }
process.exit(0);
