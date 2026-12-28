// How long a player waits for the first picture, for the main menu and for the ride, with an empty cache and a given line.
//   node scripts/browser/boot-times.mjs <dist> <Mbit/s> <latency ms> <out.json> [--shots=<folder>] [--ride]
// The server packs text as a real host does (gzip). Bytes are what goes over the line; what a worker fetches by itself isn't counted.
// `--ride` also presses Surf and Paddle out, and times the ride from that press. Dev only; the dist needs the files of public/.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

import { launch, sleep } from './cdp.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const HEADLESS = ['--headless=new', '--force-device-scale-factor=2', '--hide-scrollbars'];

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const [DIR, MBIT, LATENCY, OUT] = argv.filter((a) => !a.startsWith('--'));
const root = resolve(DIR), packed = new Map(), TEXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.wasm', '.txt']);
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(root, path === '/' ? 'index.html' : path), kind = extname(file);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
  let body = packed.get(file);
  if (!body) { body = readFileSync(file); if (TEXT.has(kind)) body = gzipSync(body); packed.set(file, body); }
  response.writeHead(200, { 'content-type': TYPES[kind] ?? 'application/octet-stream', 'content-length': body.length, ...(TEXT.has(kind) ? { 'content-encoding': 'gzip' } : {}), 'cache-control': 'max-age=31536000' });
  response.end(body);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const ORIGIN = `http://127.0.0.1:${server.address().port}/`;

const page = await launch({ url: `${ORIGIN}build.json`, width: 1440, height: 810, port: 9481, args: ['--mute-audio', ...HEADLESS] });
const files = new Map(); let t0 = 0;
try {
  await page.send('Network.enable');
  await page.send('Network.emulateNetworkConditions', { offline: false, latency: Number(LATENCY), downloadThroughput: Number(MBIT) * 125000, uploadThroughput: Number(MBIT) * 31250 });
  page.on('Network.requestWillBeSent', (e) => { t0 ||= e.timestamp; files.set(e.requestId, { url: e.request.url.replace(ORIGIN, '/'), at: e.timestamp - t0 }); });
  page.on('Network.loadingFinished', (e) => { const f = files.get(e.requestId); if (f) { f.done = e.timestamp - t0; f.bytes = e.encodedDataLength; } });
  const shot = async (name) => { if (!flags.shots) return; mkdirSync(flags.shots, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(join(flags.shots, `${name}.jpg`), Buffer.from(data, 'base64')); };
  const over = () => { const l = [...files.values()].filter((f) => f.done !== undefined && f.url.startsWith('/')); return { files: l.length, MB: +(l.reduce((s, f) => s + f.bytes, 0) / 1e6).toFixed(2) }; };
  const clock = () => page.eval('performance.now()'), marks = {};
  const mark = async (name) => { marks[name] = { s: +((await clock()) / 1000).toFixed(2), ...over() }; };
  await page.send('Page.navigate', { url: ORIGIN });
  await sleep(300);
  await page.waitFor(`performance.getEntriesByName('first-contentful-paint').length > 0`, 15000);
  marks.firstPaint = { s: +((await page.eval(`performance.getEntriesByName('first-contentful-paint')[0].startTime`)) / 1000).toFixed(2), ...over() };
  await shot('0-first');
  const hidden = `document.getElementById('loading').classList.contains('is-hidden')`;
  await page.waitFor(`document.querySelector('.screen-menu') && ${hidden}`, 40000); await mark('menuShown'); await shot('1-menu-shown');
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 40000); await mark('wavesBehindMenu'); await sleep(1500); await shot('2-menu');
  // The menu shows the pool or the Canyon by chance, and the Canyon needs far more: never set one beside the other.
  const place = [...files.values()].some((f) => f.url.includes('canyon-sand')) ? 'Canyon' : 'Wave Pool';
  if (flags.ride) {
    await page.click('.tile', 'Surf'); await page.waitFor(`document.querySelector('#app')?.dataset.screen === 'surf'`, 60000); await sleep(900); await shot('3-surf');
    await page.click('.spot-card', 'Canyon'); await sleep(300);
    const from = await clock(), before = over(); await page.click('.button-primary', 'Paddle out');
    await page.waitFor(`document.querySelector('#app')?.dataset.screen === 'ride'`, 40000); await page.waitFor(`${hidden} && !document.querySelector('.is-scene-pending')`, 40000);
    const now = over(); marks.rideAfterClick = { s: +(((await clock()) - from) / 1000).toFixed(2), files: now.files - before.files, MB: +(now.MB - before.MB).toFixed(2) }; await sleep(1500); await shot('4-ride');
  }
  const list = [...files.values()].filter((f) => f.bytes && f.url.startsWith('/')).sort((a, b) => b.bytes - a.bytes);
  writeFileSync(OUT, JSON.stringify({ dir: root, line: `${MBIT} Mbit/s, ${LATENCY} ms`, behindTheMenu: place, marks, files: list }, null, 1));
  console.log(`${MBIT} Mbit/s, ${LATENCY} ms, ${place} behind the menu:`, Object.entries(marks).map(([k, m]) => `${k} ${m.s} s (${m.files} files, ${m.MB} MB)`).join(' | '));
} finally { await page.close?.(); server.close(); setTimeout(() => process.exit(0), 500); }
