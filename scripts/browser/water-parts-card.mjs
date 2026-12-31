// How often the sea's water is stepped in two parts, on the card, over many waves (dev only; the page: scripts/water-parts-card.ts):
//   node scripts/browser/water-parts-card.mjs --address address.txt --sizes big --seeds 7232,1,2 --seconds 300 [--spot pool] [--tier] [--one] [--save 2] [--full] [--inside] [--port 9690] --out rows.jsonl
// `--address`: a file with the game's switches, or the switches. `--one`: `?waterSteps=one` behind them. `--save n`: up to n states a sea, each from up to 5 s before a stretch of two parts, into the folder of `--out`.
// `--inside`: what the friction comes to inside each step, too. `--port`: Chrome's own (one between 9500 and 9900 by chance).
//   --apart: instead of counting, the sea four times side by side from shortly before each such stretch, up to `--save` a sea after the first `--skip`, each `--length` s long (24; scripts/water-apart-card.ts).
import { spawn, execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Page, sleep } from './cdp.mjs';

const option = (name, none) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? none : process.argv[at + 1]; };
const has = (name) => process.argv.includes(`--${name}`);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), out = resolve(option('out', 'water-parts.jsonl')), work = mkdtempSync(join(tmpdir(), 'water-parts-'));
const asked = option('address', ''), address = (existsSync(asked) ? readFileSync(asked, 'utf8') : asked).trim().replace(/^\?/, '');
execFileSync('npx', ['rolldown', 'scripts/water-parts-card.ts', '-o', join(work, 'page.js'), '--format', 'esm'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, '');
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://x');
  if (request.method === 'POST' && url.pathname === '/state') {
    const parts = []; request.on('data', (part) => parts.push(part)).on('end', () => { writeFileSync(join(dirname(out), url.searchParams.get('name').replace(/[^\w.-]/g, '')), Buffer.concat(parts)); response.end('kept'); });
  } else if (url.pathname === '/page.js') { response.setHeader('content-type', 'text/javascript'); response.end(readFileSync(join(work, 'page.js'))); }
  else { response.setHeader('content-type', 'text/html'); response.end('<!doctype html><title>water</title><script type="module" src="/page.js"></script>'); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const page0 = `http://127.0.0.1:${server.address().port}/?${address}${has('one') ? '&waterSteps=one' : ''}`, port = Number(option('port', 9500 + Math.floor(Math.random() * 400)));
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, 'profile')}`, '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--mute-audio', page0], { stdio: 'ignore' });
const end = (code) => { chrome.kill(); server.close(); setTimeout(() => { rmSync(work, { recursive: true, force: true }); process.exit(code); }, 800); };
for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, () => end(1));
try {
  let target;
  for (let k = 0; k < 200 && !target; k += 1) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page' && t.url.startsWith('http://127.0.0.1')); } catch { /* not up yet */ } }
  if (!target) throw new Error('Chrome did not open the page');
  const page = await Page.connect(target.webSocketDebuggerUrl);
  await page.send('Runtime.enable');
  await page.waitFor('typeof waterRun === "function"', 60000);
  const seas = option('sizes', 'big').split(',').flatMap((size) => option('seeds', '7232').split(',').map((seed) => ({
    spot: option('spot', 'canyon'), size, seed: Number(seed), seconds: Number(option('seconds', 60)), ...(option('tide') ? { tide: option('tide') } : {}), ...(option('wind') ? { wind: option('wind') } : {}),
    ...(has('tier') ? { tier: true } : {}), ...(has('full') ? { full: true } : {}), ...(has('inside') ? { inside: true } : {}), ...(option('save') ? { save: Number(option('save')) } : {}), ...(option('skip') ? { skip: Number(option('skip')) } : {}), ...(option('length') ? { length: Number(option('length')) } : {}),
  })));
  await page.eval(`(() => { globalThis.waterState = 'runs'; waterRun(${JSON.stringify(seas)}, ${has('apart')}).then((t) => { waterState = t; }, (e) => { waterState = 'FAILED: ' + (e?.stack ?? e); }); return 1; })()`);
  let taken = 0;
  for (;;) {
    await sleep(2000);
    const { state, rows } = await page.eval(`({ state: waterState, rows: waterRows.slice(${taken}) })`);
    taken += rows.length;
    if (rows.length) appendFileSync(out, `${rows.join('\n')}\n`);
    if (state !== 'runs') { console.log(state); end(state === 'done' ? 0 : 1); break; }
  }
} catch (error) { console.error(error); end(1); }
