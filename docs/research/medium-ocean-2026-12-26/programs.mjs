// Every program's text the running game hands to the card, held against another build's (dev only): "byte for byte" is asked here, not of pictures.
//   node docs/research/medium-ocean-2026-12-26/programs.mjs <build A> <build B> <out.json> --address=<file> [--add=&mediumLight=on] [--presets=low,high,ultra,medium] [--places=canyon-ride,canyon-walk,...] [--drawn] [--port=9790]
// Build A plays the address in the file, build B the same with `--add`. For each preset one page a build: the menu, then each place for `--seconds` (8) with the surfer put standing on a wave.
// `--drawn`: only the programs the last pictures are drawn with, so the menu's sea before the spot doesn't count (another beach after the Canyon's menu).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { complaints, go, inPage, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [A, B, OUT] = argv.filter((a) => !a.startsWith('--'));
const address = readFileSync(flags.address, 'utf8').trim();
const SPOTS = { canyon: 'Canyon', reef: 'Reef', beach: 'Beach', pool: 'Wave Pool', padang: 'Padang Padang', point: 'Point' };
const told = [];
const texts = async (dir, preset, place, extra) => {
  const [spot, kind] = place.split('-'), server = await serve(dir);
  const page = await openMenu(server, { preset, address: address + extra }, { port: Number(flags.port ?? 9790) });
  try {
    if (spot !== 'menu') {
      await go(page, kind, { spot: SPOTS[spot] });
      await sleep(3000);
      if (kind === 'ride') await inPage(page, "for (let n = 0; n < 40; n += 1) { const f = H.face(); if (f) { H.put(f); break; } await new Promise((done) => setTimeout(done, 500)); } return true;");
    }
    await sleep(1000 * Number(flags.seconds ?? 8));
    return { texts: flags.drawn ? await inPage(page, 'return H.drawn();') : await page.eval('[...window.__hold.texts]'), all: await page.eval('[...window.__hold.texts]'), said: await complaints(page) };
  } finally { await page.close(); server.close(); }
};
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);
for (const preset of (flags.presets ?? 'low,high').split(',')) for (const place of (flags.places ?? 'canyon-ride').split(',')) {
  const [a, b] = [await texts(A, preset, place, ''), await texts(B, preset, place, flags.add ?? '')];
  const [x, y] = [a, b].map(({ texts: list }) => new Map(list.map((text) => [hash(text), text])));
  // Drawn in one and not in the other may be a splash that was there or not: what counts is a text the other never made.
  const [xs, ys] = [a, b].map(({ all }) => new Set(all.map(hash)));
  const only = (p, q) => [...p].filter(([key]) => !q.has(key)).map(([key, text]) => ({ key, length: text.length, first: text.match(/#define SHADER_NAME (\S+)/)?.[1] ?? '', mood: /moodSun/.test(text) }));
  const row = { preset, place, a: x.size, b: y.size, onlyA: only(x, ys), onlyB: only(y, xs), said: [a.said, b.said] };
  told.push(row);
  console.log(`${preset} ${place}: ${x.size} and ${y.size} texts, only in the first ${row.onlyA.length}, only in the second ${row.onlyB.length}${row.onlyA.length + row.onlyB.length ? ` ${JSON.stringify([row.onlyA, row.onlyB]).slice(0, 900)}` : ''}; said ${JSON.stringify(row.said).slice(0, 400)}`);
  writeFileSync(OUT, `${JSON.stringify(told, null, 1)}\n`);
}
process.exit(0);
