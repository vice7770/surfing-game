// rig.mjs <name> <ride name> <holds a,b,…> <graphics> <port> [key=value,…]: rides a stored ride to its holds and stands still; POST /eval on port+1 runs JS in the page, /quit ends it. Pictures: out/.
// The server never reloads the page by itself: changed code is asked for with ?v=… . FILM=1 FROM= TO= films it.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
const N = process.env.N, W = process.env.TREE ?? `${N}/wt/foamsnow`, here = `${N}/foamsnow`;
const [, , name, rideName, holds, graphics, port, edits = ''] = process.argv, PORT = +port, REC = PORT + 1, env = process.env;
process.chdir(W);
const { launch, sleep } = await import(`${W}/scripts/browser/cdp.mjs`);
const ride = JSON.parse(readFileSync(`${N}/surfmenu/rides/${rideName}.ride.json`, 'utf8')), at = holds.split(',').map(Number);
const list = readFileSync(`${W}/index.html`, 'utf8').match(/name="breakline-switches"\s+content="([^"]*)"/)[1].trim().split(/\s+/);
const words = Object.fromEntries(list.map((w) => w.split('=')));
// What the owner's game has now and the stored ride hadn't: into the copy's own settings, or they win over the address.
Object.assign(ride.config, { moodHours: 'on', glintEdge: 'soft', foamWake: 'lies', snapSplash: 'foam', boardSplash: 'engine' });
for (const edit of edits.split(',').filter(Boolean)) { const [k, v] = edit.split('='); if (v === '') { delete words[k]; delete ride.config[k]; } else { words[k] = v; ride.config[k] = v; } }
const address = Object.entries(words).map(([k, v]) => `${k}=${v}`).join('&');
const size = (env.SIZE ?? '1600x900').split('x').map(Number), out = `${here}/${env.INTO ?? 'out'}`; mkdirSync(out, { recursive: true });
const movie = env.FILM ? { name, views: { play: 'play' }, from: +env.FROM, to: +env.TO, every: +(env.EVERY ?? 1), size, scale: 1, encode: env.ENCODE !== '0', bitrate: 24000000, stills: +(env.STILLS ?? 1), quality: 0.92, warm: 8, time: env.TIME ?? 'midday' }
  : { name, views: { play: 'play' }, from: at[0], to: at.at(-1), every: 1000, size, scale: 1, holds: at, warm: +(env.WARM ?? 8), time: env.TIME ?? 'midday' };
const served = { 'ride.json': JSON.stringify(ride), 'movie.json': JSON.stringify(movie), 'sea.json': readFileSync(`${N}/surfmenu/rides/${ride.sea}`) };
let page, quit, server; const over = new Promise((yes) => { quit = yes; });
const say = (line) => appendFileSync(`${here}/out/${name}.log`, `${new Date().toISOString().slice(11, 19)} ${line}\n`);
const receiver = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') return res.end();
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET') return res.end(served[url.pathname.replace('/frame/', '')] ?? '');
  const chunks = []; req.on('data', (c) => chunks.push(c)); req.on('end', async () => {
    const body = Buffer.concat(chunks);
    if (url.pathname === '/upload') writeFileSync(`${out}/${url.searchParams.get('name').replace(/[^a-z0-9._-]/gi, '_')}`, body);
    else if (url.pathname === '/quit') quit();
    else if (url.pathname === '/eval') { try { return res.end(`${await page.eval(body.toString())}\n`); } catch (error) { return res.end(`FAILED ${error.message}\n`); } }
    else { say(body.toString().slice(0, 2500)); if (env.FILM && /"finished":true|"failed"/.test(body.toString())) quit(); }
    res.end('ok');
  });
}).listen(REC);
const timer = setTimeout(() => { say('time is up'); quit(); }, +(env.MINUTES ?? 50) * 60000);
try {
  if (!env.ORIGIN) { const vite = await import(`${W}/node_modules/vite/dist/node/index.js`); server = await vite.createServer({ root: W, server: { port: PORT, strictPort: true, hmr: false }, logLevel: 'error' }); await server.listen(); }
  const origin = env.ORIGIN ?? `http://localhost:${PORT}`;
  page = await launch({ url: `${origin}/package.json`, width: 960, height: 540, port: PORT + 2, args: ['--headless=new', '--mute-audio', '--hide-scrollbars'] });
  await page.send('Page.navigate', { url: `${origin}/package.json` }); await sleep(800);
  const kept = { 'breakline.settings.v1': { graphics: { preset: graphics, bigWaveLight: true }, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, look: true } } };
  await page.eval(`localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(kept)})) localStorage.setItem(k, JSON.stringify(v)); true`);
  await page.send('Page.navigate', { url: `${origin}/?inpage&record&spot=${ride.spot ?? 'canyon'}&graphics=${graphics}&surfMovie=1&receiver=http://localhost:${REC}&${address}` });
  say('page open'); console.log('open');
  await over;
} catch (error) { say(`FAILED ${error.stack}`); console.log(String(error)); } finally { clearTimeout(timer); await page?.close(); await server?.close(); receiver.close(); say('closed'); }
process.exit(0);
