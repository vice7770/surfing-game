// Medium's cheaper ways to draw the light, each held against the whole light on one held sea (dev only): how far the picture is off, and pictures one after another to look at in motion.
//   node docs/research/medium-ocean-2026-12-26/thrift.mjs <build> <folder> --address=<file> [--ways=filter,level,mirror,all] [--at=177,186] [--waves=Medium] [--film=20] [--port=9790]
// Held: line-up, crest and ride. For each way: points of 1440 x 810 off at all, by more than 2 and 8 of 255, the most and the mean. `--film=20`: at the last place as many pictures 1/30 s apart, each drawn with the whole
// light and with every way, and how much each run of pictures changes from one to the next beside the whole light's own change (a flicker or a crawl shows there), and at single points that stand out from the picture before and after.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { complaints, go, hold, inPage, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIR, FOLDER] = argv.filter((a) => !a.startsWith('--'));
mkdirSync(resolve(FOLDER), { recursive: true });
const ways = (flags.ways ?? 'filter,level,mirror,all').split(',').map((w) => w.replaceAll('+', ',')), seconds = (flags.at ?? '177,186').split(',').map(Number), told = {};
const server = await serve(DIR);
const page = await openMenu(server, { preset: 'medium', address: `${readFileSync(flags.address, 'utf8').trim()}&mediumLight=on` }, { port: Number(flags.port ?? 9790) });
const save = (file, url) => writeFileSync(join(resolve(FOLDER), file), Buffer.from(url.split(',')[1], 'base64'));
// A changed program is drawn twice first: some of its helper pictures are the last picture's.
await page.eval(`(() => { const H = window.__hold, D = window.breaklineDiagnostics; H.way = (w) => { D.setLightThrift(w); H.pixels(H.view); H.pixels(H.view); return H.pixels(H.view); }; return true; })()`);
const compare = async (place) => {
  const rows = await inPage(page, `H.whole = H.way(''); const out = {}; for (const w of ${JSON.stringify(ways)}) out[w] = H.differ(H.whole, H.way(w)); out['whole again'] = H.differ(H.whole, H.way('')); return out;`);
  told[place] = rows;
  for (const [way, d] of Object.entries(rows)) console.log(`${place.padEnd(10)} ${way.padEnd(22)} off at ${(100 * d.any / d.points).toFixed(1).padStart(5)} %, by more than 2: ${(100 * d.over2 / d.points).toFixed(2).padStart(5)} %, 8: ${(100 * d.over8 / d.points).toFixed(2).padStart(5)} %, most ${String(d.most).padStart(3)}, mean ${d.mean}`);
  save(`${place}-whole.png`, await inPage(page, "H.way(''); return H.shot(H.view);"));
  for (const way of ways) save(`${place}-${way.replaceAll(',', '-')}.png`, await inPage(page, `H.way(${JSON.stringify(way)}); return H.shot(H.view);`));
  await inPage(page, "H.way(''); return true;");
};
try {
  await go(page, 'ride', { waves: flags.waves ?? 'Medium' });
  await hold(page);
  await inPage(page, 'await H.step(); return H.until(Math.ceil(H.at() / 60) + 4);');
  await inPage(page, 'H.view = H.camera(); return true;');
  await compare('lineup');
  for (const second of seconds) {
    for (const before of [1.8, 0.8]) await inPage(page, `await H.until(${second - before}); H.lead = H.face(); if (H.lead) H.put(H.lead); return true;`);
    await inPage(page, `await H.until(${second}); H.view = H.camera(); return true;`);
    await compare(`ride-${second}`);
    if (await inPage(page, 'const view = H.lead && H.crest(H.lead, H.view); if (view) H.view = view; return Boolean(view);')) await compare(`crest-${second}`);
  }
  const film = Number(flags.film ?? 0);
  if (film) {
    // Every picture's own camera, as in play: one sea step in two is drawn (30 a second).
    const names = ['', ...ways];
    await inPage(page, `H.runs = {}; for (const w of ${JSON.stringify(names)}) H.runs[w] = [];
      H.moves = (run) => { let sum = 0, spikes = 0, n = 0; for (let k = 1; k < run.length; k += 1) { const a = run[k - 1], b = run[k], c = run[k + 1]; let s = 0; for (let i = 1; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]); s += d; if (c && b[i] - a[i] > 40 && b[i] - c[i] > 40) spikes += 1; } sum += s / (a.length / 4); n += 1; } return { change: +(sum / n).toFixed(3), spikes: Math.round(spikes / Math.max(1, run.length - 2)) }; };
      return true;`);
    for (let k = 0; k < film; k += 1) {
      await inPage(page, `await H.step(); await H.step(); H.view = H.camera(); for (const w of ${JSON.stringify(names)}) H.runs[w].push(H.way(w)); return true;`);
    }
    told.film = await inPage(page, 'return Object.fromEntries(Object.entries(H.runs).map(([w, run]) => [w || "whole", H.moves(run)]));');
    console.log('in motion', JSON.stringify(told.film));
  }
  console.log('said', JSON.stringify(await complaints(page)).slice(0, 600));
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); writeFileSync(join(resolve(FOLDER), 'thrift.json'), `${JSON.stringify(told, null, 1)}\n`); }
process.exit(0);
