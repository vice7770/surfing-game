// What a new player downloads until the menu, the walk and the ride (dev only): the server counts, so the workers' own files are in it too.
//   node docs/research/m1-30fps-2026-12-25/files.mjs <arms.json> <arm> [--place=walk|ride|both] [--dir=dist] [--out=<file.json>]
// "small": the same files packed with brotli (level 5, what a server can do as it sends), for those that are not packed already.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS, TYPES, settingsOf, takeTurn } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [ARMS, NAME] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((a) => a.name === NAME);
const root = resolve(flags.dir ?? arm.dir ?? 'dist');
const asked = [];
let stage = 'menu';
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { response.writeHead(404); response.end(); return; }
  const body = readFileSync(file);
  if (!asked.some((one) => one.path === path)) asked.push({ stage, path, bytes: body.length });
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' });
  response.end(body);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const ORIGIN = `http://127.0.0.1:${server.address().port}/`;
const PACKED = new Set(['.jpg', '.png', '.webp', '.avif', '.mp3', '.m4a', '.ogg', '.woff2', '.ktx2']);
const small = ({ path, bytes }) => (PACKED.has(extname(path)) ? bytes
  : brotliCompressSync(readFileSync(existsSync(join(root, path)) && !statSync(join(root, path)).isDirectory() ? join(root, path) : join(root, path, 'index.html')), { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length);
takeTurn('a count of the files'); // one browser at a time; the night rides may work beside it
const page = await launch({ url: `${ORIGIN}build.json`, width: 1440, height: 810, port: 9478, args: ['--mute-audio', ...HEADLESS] });
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 180000);
try {
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(arm.saved ?? settingsOf(arm)))}); location.href = ${JSON.stringify(`${ORIGIN}${arm.address}`)}; true`).catch(() => {});
  await sleep(1200);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 180000); await sleep(4000);
  const places = flags.place === 'walk' ? ['walk'] : flags.place === 'ride' ? ['ride'] : ['walk', 'ride'];
  for (const place of places) {
    stage = place;
    await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(400);
    await page.click('.spot-card', 'Canyon'); await sleep(200); await page.click('.segmented button', 'Medium'); await sleep(200);
    await page.click(place === 'walk' ? 'button' : '.button-primary', place === 'walk' ? 'Walk the beach' : 'Paddle out');
    await onScreen(place === 'walk' ? 'beach' : 'ride'); await page.waitFor(`!document.querySelector('.is-scene-pending')`, 180000); await sleep(12000);
    if (place !== places.at(-1)) { stage = 'menu again'; await page.eval(`location.href = ${JSON.stringify(`${ORIGIN}${arm.address}`)}; true`).catch(() => {}); await sleep(1500); await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 180000); await sleep(1500); }
  }
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); }
const MB = (n) => (n / 1e6).toFixed(1);
let sum = 0, packed = 0;
for (const one of asked) one.small = small(one);
for (const name of [...new Set(asked.map((one) => one.stage))]) {
  const here = asked.filter((one) => one.stage === name), a = here.reduce((n, one) => n + one.bytes, 0), b = here.reduce((n, one) => n + one.small, 0);
  sum += a; packed += b;
  console.log(`${name}: ${here.length} new files, ${MB(a)} MB (small ${MB(b)}); until here ${MB(sum)} MB (small ${MB(packed)}): at 50 Mbit/s ${(sum * 8 / 50e6).toFixed(1)} s, at 10 Mbit/s ${(sum * 8 / 10e6).toFixed(0)} s`);
  for (const one of [...here].sort((x, y) => y.bytes - x.bytes).slice(0, 9)) console.log(`   ${MB(one.bytes).padStart(5)} MB (small ${MB(one.small)})  ${one.path}`);
}
if (flags.out) writeFileSync(flags.out, `${JSON.stringify(asked)}\n`);
process.exit(0);
