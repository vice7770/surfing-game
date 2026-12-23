// The film of three (`film-page.ts`): our surfer in the clip's traced poses, ours new and ours today, from `scenes.json`, as one mp4. No server: one headless
// Chrome of its own, stopped again. Run from the repository's root:
//   RIDES=<rides.json, or name=file,name=file> ADDRESS=<switches file> OUT=<film.mp4> nice -n 10 node docs/research/new-rider/human-movement/tools/make-film.mjs
// RIDES: rides recorded by `record-rides.ts` (big swell, seed 1). The film's own rides (`film-scripts.ts`) are recorded beside OUT the first
// time, about ten minutes, which is the only use of ADDRESS (the switches RIDES were recorded with). SCENES=<other scenes.json>.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'rolldown';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { RIDES, OUT, ADDRESS } = process.env;
if (!RIDES || !OUT) throw new Error('set RIDES and OUT (see the head of this file)');
const port = Number(process.env.CDP ?? 9483);
const started = Date.now();
mkdirSync(dirname(OUT), { recursive: true });

const scenes = JSON.parse(readFileSync(process.env.SCENES ?? here('scenes.json'), 'utf8')).scenes.filter((s) => !s.wait);
// Named by the riders' text, so a changed rider is recorded again.
const own = join(dirname(OUT), `ride-film-${createHash('sha1').update(readFileSync(here('film-scripts.ts'))).digest('hex').slice(0, 8)}.json`);
if (scenes.some((s) => s.ride.rides === 'film') && !existsSync(own)) {
  // `record-rides.ts` as it is, with `film-scripts.ts` standing in for its riders.
  const file = 'dist/scripts/film-record.mjs';
  await build({ input: here('record-rides.ts'), platform: 'node', resolve: { alias: { './scripts': here('film-scripts.ts') } }, output: { file, format: 'esm' } });
  if (!ADDRESS) throw new Error('set ADDRESS to record the film\'s own ride');
  const waves = Math.max(...scenes.filter((s) => s.ride.rides === 'film').map((s) => s.ride.wave));
  const run = spawnSync(process.execPath, ['--max-old-space-size=3200', file], { stdio: 'inherit', env: { ...process.env, SWELL: 'big', SEED: '1', PERIODS: String(waves), WAVES: String(waves), OUT: own } });
  if (run.status !== 0) throw new Error('recording the film\'s rides failed');
}

if (process.env.RECORD_ONLY) process.exit(0);

await build({ input: here('film-page.ts'), platform: 'browser', output: { file: 'dist/scripts/film-page.js', format: 'iife' } });
const rides = {};
// RIDES is one file (the scenes' `main`) or several by name: `name=file,name=file`.
const files = RIDES.includes('=') ? RIDES.split(',').map((one) => one.split('=')) : [['main', RIDES]];
for (const [name, file] of [...files, ['film', own]]) {
  const wanted = scenes.filter((s) => s.ride.rides === name);
  if (!wanted.length) continue;
  const all = JSON.parse(readFileSync(file, 'utf8'));
  const kept = all.rides.filter((r) => wanted.some((s) => s.ride.script === r.script && s.ride.wave === r.wave));
  if (wanted.some((s) => !kept.some((r) => s.ride.script === r.script && s.ride.wave === r.wave))) throw new Error(`a scene's ride is not in ${file}`);
  rides[name] = { search: all.search, rides: kept };
}
// The traced clips, forearms and hands from their own tables (`hands-<pose>.json`, as `make-strips.mjs` puts them together).
const read = (name) => JSON.parse(readFileSync(here(`../poses/${name}.json`), 'utf8'));
const poses = Object.fromEntries(scenes.filter((s) => s.clip).map(({ clip: { pose } }) => {
  const clip = read(pose);
  const hands = read(`hands-${pose}`);
  for (const picture of clip.pictures) {
    const own = hands.pictures.find((h) => Math.abs(h.t - picture.t) < 1e-3);
    for (const [part, side] of [['front', 'Left'], ['rear', 'Right']]) if (own?.[part]) ['ForeArm', 'Hand'].forEach((bone, i) => { picture.turns[clip.bones.indexOf(side + bone)] = own[part].turns[i]; });
  }
  return [pose, clip];
}));

const profile = mkdtempSync(join(tmpdir(), 'bl-film-'));
const model = readFileSync('public/assets/surfers/surfer1.glb').toString('base64');
// The suit's weave goes in as data too (a file's texture can't be read by a page that is itself a file).
const weave = readFileSync('src/scene/character/stretch-fabric.webp').toString('base64');
const script = readFileSync('dist/scripts/film-page.js', 'utf8').replace(/new URL\("\.\/stretch-fabric\.webp", [^)]*\)\.href/, () => `"data:image/webp;base64,${weave}"`);
const safe = (s) => s.replaceAll('</script', '<\\/script');
writeFileSync(join(profile, 'page.html'), `<!doctype html><meta charset="utf-8"><script>window.RIDES=${safe(JSON.stringify(rides))};window.POSES=${safe(JSON.stringify(poses))};window.MODEL="data:model/gltf-binary;base64,${model}"</script><script>${safe(script)}</script>`);
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${join(profile, 'chrome')}`, '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', '--use-angle=metal', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
try {
  let target;
  for (let i = 0; i < 200 && !target; i += 1) { await sleep(150); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((e) => e.type === 'page'); } catch { /* not yet */ } }
  if (!target) throw new Error('headless Chrome did not start');
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { socket.addEventListener('open', res, { once: true }); socket.addEventListener('error', rej, { once: true }); });
  let id = 0;
  const waiting = new Map();
  socket.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') console.log('page:', m.params.exceptionDetails?.exception?.description?.slice(0, 400));
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
  });
  const send = (method, params = {}) => new Promise((resolve) => { id += 1; waiting.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: `file://${join(profile, 'page.html')}` });
  const evaluate = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  for (let i = 0; i < 200 && !(await evaluate('!!window.ready')); i += 1) await sleep(200);
  const url = await evaluate(`window.film(${JSON.stringify(scenes)})`);
  writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64'));
  // Where each scene and each of its three passes begins, s of the film.
  for (const s of await evaluate('window.TIMES')) console.log(`${s.title}: ${s.from.toFixed(2)} to ${s.to.toFixed(2)} s, passes at ${s.passes.map((p) => p.toFixed(2)).join(', ')}; furthest wrist step today ${(s.most[0] * 100).toFixed(1)} cm, new ${(s.most[1] * 100).toFixed(1)} cm (at ride ${s.when[0].toFixed(2)} and ${s.when[1].toFixed(2)} s)`);
  console.log(`${OUT} in ${((Date.now() - started) / 1000).toFixed(0)} s`);
} finally {
  chrome.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true });
}
