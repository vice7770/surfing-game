// Films one scouted ride (scout.ts) as a film for the menus. The game is rebuilt in the dev server by the page (surfMovie.ts);
// this draws each step of the ride as a picture of 3840 by 2160 (about 5 MB each, 2 GB a film), and packs them (pack.swift) into the film and its still, each
// sharp and small: <out>/sharp/<name>.mp4 and .avif, <out>/<name>.mp4 and .webp. A sheet and three whole pictures are made to look at.
//   node scripts/surf-film/menu.mjs <ride.json> <job.json> <out folder> [--pack: the pictures are there already]
// job: {name, time, bigWaveLight, lead (s before the stand, negative: after it), start (s), seconds (9-13), scale, camera: {…CameraWish}, surfer: {body, outfit, color, board}, address (a file),
//       view: 'play' (the player's own camera instead of a planned one), close: false (the planned camera keeps its own lens and aim), warm (s drawn before the first picture)}
// Needs the camera bundle and the packer: rolldown scripts/surf-film/camera.ts -o dist/scripts/camera.mjs --format esm --platform node
//   swiftc -O scripts/surf-film/pack.swift -o dist/scripts/pack-film
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { launch, sleep } from '../browser/cdp.mjs';

const packOnly = process.argv.includes('--pack'), [rideFile, jobFile, outDir] = process.argv.slice(2).filter((word) => word !== '--pack'), job = JSON.parse(readFileSync(jobFile, 'utf8')), out = resolve(outDir);
const ride = JSON.parse(readFileSync(rideFile, 'utf8')), name = job.name, seconds = job.seconds ?? 12, dir = join(out, `${name}-pictures`);
const view = job.view === 'play' ? 'play' : 'channel';
const PORT = +(process.env.PORT ?? 5187), REC = PORT + 1, [W, H] = job.size ?? [3840, 2160], fade = job.fade ?? 12; // 0.4 s: a longer blend shows two surfers
/** The sharp film: 10 Mbit/s and never over 15 MB; the small one for browsers without it and for small screens: never over 6 MB. */
const SHARP = { megabits: 10, largest: 15e6 }, SMALL = { megabits: 5, largest: 6e6 };
if (!packOnly) { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); }
const lead = job.lead ?? 0.5, from = Math.max(0, Math.round((ride.stand - lead) * 60)), frames = Math.round(seconds * 30), count = frames + fade, to = from + count - 1;
writeFileSync(join(dir, 'wish.json'), JSON.stringify({ name, lead, until: (to / 60) - ride.stand, views: view === 'play' ? { play: true } : { channel: { ...job.camera, close: job.close ?? true } }, warm: job.warm, size: [W, H], scale: job.scale ?? 1.5, every: 1, stills: 1, quality: 1, time: job.time, bigWaveLight: job.bigWaveLight }));
console.log(execFileSync('node', ['dist/scripts/camera.mjs', rideFile, join(dir, 'movie.json'), readFileSync(join(dir, 'wish.json'), 'utf8')]).toString().trim());
const movie = JSON.parse(readFileSync(join(dir, 'movie.json'), 'utf8')); movie.to = movie.from + count - 1;
const there = view === 'play' ? ride.rows.length - movie.from : movie.views.channel.length;
if (there < count) throw new Error(`the ride is too short: ${there} of ${count} pictures`);
writeFileSync(join(dir, 'movie.json'), JSON.stringify(movie));
const served = { 'ride.json': rideFile, 'movie.json': join(dir, 'movie.json'), 'sea.json': join(dirname(resolve(rideFile)), ride.sea) };
let pictures = [], done; const finished = new Promise((yes, no) => { done = { yes, no }; });
const receiver = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') return res.end();
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET') { const file = served[url.pathname.replace('/frame/', '')] ?? pictures[url.pathname.replace('/picture/', '')]; return res.end(file ? readFileSync(file) : ''); }
  const chunks = []; req.on('data', (c) => chunks.push(c)); req.on('end', () => {
    const body = Buffer.concat(chunks);
    if (url.pathname === '/upload') writeFileSync(join(dir, url.searchParams.get('name').replace(/[^a-z0-9._-]/gi, '_')), body);
    else { const line = body.toString(); if (!/"step"/.test(line) && !/"console":"warn"/.test(line)) console.log(line.slice(0, 500)); if (/"finished"/.test(line)) done.yes(); if (/"failed"/.test(line)) done.no(new Error(line)); }
    res.end('ok');
  });
}).listen(REC);
const server = packOnly ? undefined : spawn('node_modules/.bin/vite', ['--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
let page;
try {
  const blank = `http://localhost:${REC}/`, chrome = { width: 960, height: 540, port: +(process.env.DEBUG_PORT ?? PORT + 2), args: ['--headless=new', '--mute-audio', '--hide-scrollbars'] };
  if (packOnly) page = await launch({ url: blank, ...chrome });
  else {
    const origin = `http://localhost:${PORT}`;
    for (let n = 0; n < 100; n += 1) { try { if ((await fetch(`${origin}/package.json`)).ok) break; } catch { await sleep(300); } }
    page = await launch({ url: `${origin}/package.json`, ...chrome });
    await page.send('Page.navigate', { url: `${origin}/package.json` }); await sleep(800);
    const kept = { 'breakline.settings.v1': { surfer: job.surfer, graphics: { preset: 'ultra', bigWaveLight: job.bigWaveLight }, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, lowPerformanceNotice: true } } };
    await page.eval(`localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(kept)})) localStorage.setItem(k, JSON.stringify(v)); true`);
    const address = readFileSync(job.address, 'utf8').trim().slice(1);
    await page.send('Page.navigate', { url: `${origin}/?inpage&record&spot=${ride.spot ?? 'canyon'}&graphics=ultra&surfMovie=1&receiver=http://localhost:${REC}&${address}` });
    page.waitFor(`document.querySelector('#scene canvas')?.width > ${W}`, 600000, 2000).then(() => page.eval(`(() => { const k = document.querySelector('#scene canvas'), g = k.getContext('webgl2'); return [k.width, k.height, g.drawingBufferWidth, g.drawingBufferHeight, g.getContextAttributes().antialias]; })()`)).then((said) => console.log('canvas', said), () => {});
    await Promise.race([finished, sleep(20 * 60000).then(() => { throw new Error('no film in 20 minutes'); })]);
    // An empty page gives the sea's memory back before the packing.
    await page.send('Page.navigate', { url: blank }); await sleep(800);
  }
  pictures = readdirSync(dir).filter((f) => f.startsWith(`${name}.${view}.`)).sort().map((f) => join(dir, f));
  if (pictures.length < count) throw new Error(`${pictures.length} of ${count} pictures`);
  const start = Math.round((job.start ?? 0) * 30); // the file begins here, s into the ride's film: its first picture is the still
  const pack = (file, ...words) => { const said = execFileSync('nice', ['-n', '19', 'dist/scripts/pack-film', dir, file, `count=${frames}`, `fade=${fade}`, `start=${start}`, ...words]).toString().trim(); console.log(said); return statSync(file).size; };
  const film = (file, codec, size, { megabits, largest }) => { for (let rate = Math.min(megabits, 0.99 * largest * 8e-6 / seconds); pack(file, `codec=${codec}`, `size=${size}`, `megabits=${rate}`, 'key=400') > largest;) rate *= 0.97; };
  mkdirSync(join(out, 'sharp'), { recursive: true });
  film(join(out, 'sharp', `${name}.mp4`), 'hevc', `${W}x${H}`, SHARP);
  film(join(out, `${name}.mp4`), 'h264', '1920x1080', SMALL);
  // The sharp still is the sharp film's own first picture, so nothing changes when it starts to move.
  const first = join(dir, 'first.png'); execFileSync('dist/scripts/pack-film', [join(out, 'sharp', `${name}.mp4`), first]);
  console.log(execFileSync('nice', ['-n', '19', process.env.PYTHON ?? 'python3', '-I', '-B', 'scripts/surf-film/still.py', first, join(out, 'sharp', `${name}.avif`), '350000']).toString().trim());
  // Glitter doesn't fit into 78 KB at 1600 wide: then fewer and better pixels.
  const still = await page.eval(`(async () => { const i = await createImageBitmap(await (await fetch('/picture/${fade + start}')).blob()); let b;
    for (const w of [1600, 1280, 1024]) { const k = new OffscreenCanvas(w, w * 9 / 16), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, k.width, k.height);
      for (let q = 0.92; q > 0.25; q -= 0.02) { b = await k.convertToBlob({ type: 'image/webp', quality: q }); if (b.size <= 78000) break; } if (b.size <= 78000) break; }
    const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let j = 0; j < u.length; j += 32768) s += String.fromCharCode(...u.subarray(j, j + 32768)); return btoa(s); })()`, true);
  writeFileSync(join(out, `${name}.webp`), Buffer.from(still, 'base64'));
  // The sheet: 12 pictures of the film.
  const picks = Array.from({ length: 12 }, (_, i) => fade + Math.round((i * (frames - fade - 1)) / 11));
  const sheet = await page.eval(`(async () => { const k = new OffscreenCanvas(1920, 810), x = k.getContext('2d'); let i = 0; for (const one of ${JSON.stringify(picks)}) { x.drawImage(await createImageBitmap(await (await fetch('/picture/' + one)).blob()), (i % 4) * 480, Math.floor(i / 4) * 270, 480, 270); i += 1; }
    const u = new Uint8Array(await (await k.convertToBlob({ type: 'image/jpeg', quality: 0.9 })).arrayBuffer()); let s = ''; for (let j = 0; j < u.length; j += 32768) s += String.fromCharCode(...u.subarray(j, j + 32768)); return btoa(s); })()`);
  writeFileSync(join(out, `${name}-sheet.jpg`), Buffer.from(sheet, 'base64'));
  for (const [n, share] of [[1, 0.2], [2, 0.5], [3, 0.8]]) copyFileSync(pictures[Math.round(fade + share * (frames - fade))], join(out, `${name}-full${n}.jpg`));
  console.log(`made ${name}`);
} finally { await page?.close(); server?.kill(); receiver.close(); }
process.exit(0); // the headless browser leaves handles open that would keep node waiting
