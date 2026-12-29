// panels.mjs <worktree> <rides folder> <address file> <out folder> <port> <ride> <from> <to> <every> <name:key=value+key=value> ... :
// the same stored ride (scripts/surf-film) drawn again and again in one page, each time with other switches taken away or added, and the pictures of the same steps kept as <out>/<name>.play.<step>.jpg.
import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs'; import { createServer } from 'node:http';
const [, , W, rides, addressFile, out, port, rideName, from, to, every, ...variants] = process.argv, PORT = +port, REC = PORT + 1;
const { launch, sleep } = await import(`${W}/scripts/browser/cdp.mjs`), ride = JSON.parse(readFileSync(`${rides}/${rideName}.ride.json`, 'utf8')), base = readFileSync(addressFile, 'utf8').trim().replace(/^\?/, '');
const served = { 'ride.json': JSON.stringify(ride), 'sea.json': readFileSync(`${rides}/${ride.sea}`) }; let done = () => {}, page;
const receiver = createServer((q, a) => { a.setHeader('Access-Control-Allow-Origin', '*'); a.setHeader('Access-Control-Allow-Headers', '*'); if (q.method === 'OPTIONS') return a.end();
  const url = new URL(q.url, 'http://x'); if (q.method === 'GET') return a.end(served[url.pathname.replace('/frame/', '')] ?? '');
  const parts = []; q.on('data', (c) => parts.push(c)); q.on('end', () => { const body = Buffer.concat(parts); if (url.pathname === '/upload') writeFileSync(`${out}/${url.searchParams.get('name').replace(/[^a-z0-9._-]/gi, '_')}`, body); else { const said = body.toString(); if (/finished|failed/.test(said)) { console.log(said.slice(0, 260)); done(); } else if (/ready/.test(said)) console.log(said.slice(0, 200)); } a.end('ok'); }); }).listen(REC, '127.0.0.1');
const vite = spawn('node_modules/.bin/vite', ['--port', `${PORT}`, '--strictPort'], { stdio: 'ignore', cwd: W }), origin = `http://localhost:${PORT}`;
const stop = async (code) => { await page?.close(); vite.kill(); receiver.close(); process.exit(code); }; for (const name of ['SIGALRM', 'SIGTERM', 'SIGINT']) process.on(name, () => { console.log(`stopped by ${name}`); void stop(1); });
try {
  for (let n = 0; n < 100; n += 1) { try { if ((await fetch(`${origin}/package.json`)).ok) break; } catch { await sleep(300); } }
  page = await launch({ url: `${origin}/package.json`, width: 960, height: 540, port: PORT + 2, args: ['--headless=new', '--mute-audio', '--hide-scrollbars'] });
  for (const variant of variants) {
    const [name, edits = ''] = variant.split(':'); let address = base;
    for (const edit of edits.split('+').filter(Boolean)) { const [k, v] = edit.split('='), has = new RegExp(`(^|&)${k}=[^&]*`); address = has.test(address) ? address.replace(has, `$1${k}=${v}`) : `${address}&${k}=${v}`; }
    served['movie.json'] = JSON.stringify({ name, views: { play: 'play' }, from: +from, to: +to, every: +every, stills: 1, size: [1600, 900], scale: 1, warm: 6, quality: 0.93, time: 'midday' });
    await page.send('Page.navigate', { url: `${origin}/package.json` }); await sleep(800);
    const kept = { 'breakline.settings.v1': { graphics: { preset: 'high', bigWaveLight: true }, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, look: true } } };
    await page.eval(`localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(kept)})) localStorage.setItem(k, JSON.stringify(v)); true`);
    console.log(name, edits, new Date().toISOString().slice(11, 19)); const over = new Promise((ok) => { done = ok; });
    await page.send('Page.navigate', { url: `${origin}/?inpage&record&spot=${ride.spot ?? 'canyon'}&graphics=high&surfMovie=1&receiver=http://localhost:${REC}&${address}` });
    await Promise.race([over, sleep(240000).then(() => console.log(name, 'took too long'))]);
  }
} catch (error) { console.log('FAILED', error.message); }
await stop(0);
