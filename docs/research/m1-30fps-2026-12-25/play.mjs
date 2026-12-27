// Plays the joined version at a chosen level (dev only): serves the finished build and a small start page that sets the level and opens the game.
//   node docs/research/m1-30fps-2026-12-25/play.mjs [--dir=dist] [--port=4330] [--open] [--new='steadyMedium=on&snapshotPace=once&foamPace=picture']
// `--title=`, `--without=`: the page's title, and the words of the box that takes the parts of `--new` out again.
// `--new`: for a build that brings the owner's switches along itself (since 26 December, 17:47 UTC). An address with any word of its own is played as written, WITHOUT those switches, so they are read from the build's page and go into the address too.
// While somebody plays from here, our tests, measurements and night rides on this Mac stand still (rest.mjs), so that the game shows its real speed.
// The level is saved for this address only (127.0.0.1:4330), so the settings of the game elsewhere stay as they are.
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRESET_VALUES, TYPES } from './lib.mjs';
import { SPEAK, played } from './rest.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), flags = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const ROOT = resolve(flags.dir ?? join(HERE, '../../../dist')), PORT = Number(flags.port ?? 4330);
if (!existsSync(join(ROOT, 'index.html'))) { console.log(`No finished build in ${ROOT}. Make one first: npx vite build`); process.exit(1); }

const address = (name) => readFileSync(join(HERE, name), 'utf8').trim();
/** What the green ocean's box adds: `--ocean=…`, as the build knows it. */
const OCEAN = process.argv.find((a) => a.startsWith('--ocean='))?.slice(8) ?? 'mediumLight=on&lightThrift=filter,baked';
const NEW = flags.new === undefined ? undefined : process.argv.find((a) => a.startsWith('--new=')).slice(6);
const OWN = `?${(/name="breakline-switches"\s+content="([^"]*)"/.exec(readFileSync(join(ROOT, 'index.html'), 'utf8'))?.[1] ?? '').trim().split(/\s+/).join('&')}`;
const LEVELS = [
  ['Medium, 30 FPS', 'What this work is about.', 'medium', 30],
  ['Low, 60 FPS', 'Keeps its speed on this Mac in Medium waves.', 'low', 60],
  ['Low, 30 FPS', 'For a weaker computer.', 'low', 30],
  ['Medium, 60 FPS', 'Too much for this Mac. To compare.', 'medium', 60],
  ['Auto', 'The game tries by itself what this computer holds. Stay in the menu for about 30 seconds; Settings then says what it chose.', 'auto'],
];
const page = () => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Breakline, all new parts</title>
<style>body{font:17px/1.5 system-ui;max-width:640px;margin:48px auto;padding:0 20px;background:#0e2230;color:#eef4f7}button{display:block;width:100%;text-align:left;margin:10px 0;padding:14px 18px;font:inherit;border:0;border-radius:10px;background:#1f6f8f;color:#fff;cursor:pointer}button:hover{background:#2a88ad}small{display:block;opacity:.8}label{display:block;margin:8px 0}</style>
<h1>${flags.title ?? 'Breakline, all new parts'}</h1><p>Pick a level. The game opens with it. Then choose the Canyon, and Medium waves to compare with the numbers.</p>
<div id="levels"></div>
<p><small>While you play from here, all tests on this Mac rest, so the numbers are the game's own.</small></p>
<label><input type="checkbox" id="numbers" checked> Show the FPS and the speed (the small arrow opens all numbers)</label>
${NEW === undefined ? `<label><input type="checkbox" id="long"> At 30: one longer step of the sea for each picture (not decided yet; half the work, the waves a few cm different)</label>` : /\bmediumLight=on\b/.test(OWN) ? '' : '<label><input type="checkbox" id="ocean"> On Medium: the deep green ocean of High (first form: slower, and not decided yet)</label>'}
<label><input type="checkbox" id="before"> ${NEW === undefined ? 'Without the new parts: the version of 25 December' : (flags.without ?? 'Without the new parts, to compare')}</label>
<script>
const levels = ${JSON.stringify(LEVELS)}, values = ${JSON.stringify(PRESET_VALUES)}, all = ${JSON.stringify(NEW === undefined ? address('address-all.txt') : `${OWN}&${NEW}`)}, before = ${JSON.stringify(NEW === undefined ? address('address-owner.txt') : OWN)};
for (const [title, note, preset, limit] of levels) {
  const button = document.createElement('button'); button.innerHTML = title + '<small>' + note + '</small>';
  button.onclick = () => {
    const key = 'breakline.settings.v1'; let saved = {}; try { saved = JSON.parse(localStorage.getItem(key) ?? '{}'); } catch { /* none yet */ }
    const on = (id) => document.getElementById(id)?.checked === true, auto = preset === 'auto';
    const graphics = { ...values[auto ? 'medium' : preset], ...(auto ? {} : { frameLimit: limit }), preset: auto || limit === values[preset].frameLimit ? preset : 'custom', glow: false, glowAntialias: 2 };
    const detected = auto ? undefined : { preset, water: 'accurate', lowPerformance: false, adapter: 'x' };
    localStorage.setItem(key, JSON.stringify({ ...saved, graphics, detected, gameplay: { ...saved.gameplay, showTelemetry: on('numbers') } }));
    location.href = '/' + (on('before') ? before : all) + (auto ? '&autoThirty=on' : '') + (on('long') ? '&seaStep=long' : '') + (on('ocean') && preset !== 'low' ? ${JSON.stringify(`&${OCEAN}`)} : '');
  };
  document.getElementById('levels').append(button);
}
</script>
${SPEAK}`;

const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  if (path === '/play') { response.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' }).end(page()); return; }
  if (path === '/playing') { played(); response.writeHead(204).end(); return; }
  if (path === '/' || path === '/index.html') { response.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' }).end(readFileSync(join(ROOT, 'index.html'), 'utf8').replace(/<\/body>/, () => `${SPEAK}\n</body>`)); return; }
  const file = join(ROOT, path);
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'content-type': TYPES[file.slice(file.lastIndexOf('.'))] ?? 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'no-cache' });
  createReadStream(file).pipe(response);
});
server.on('error', (error) => { console.log(error.code === 'EADDRINUSE' ? `Port ${PORT} is taken. Perhaps it runs already: http://127.0.0.1:${PORT}/play` : error.message); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => {
  const link = `http://127.0.0.1:${PORT}/play`;
  console.log(`Open ${link}   (Ctrl+C ends it)`);
  if ('open' in flags) spawn('open', [link], { stdio: 'ignore' });
});
