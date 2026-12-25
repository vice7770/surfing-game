// Draws strips and films of recorded rides in one headless Chrome of its own, from one file (no server), and stops it again.
//   ./node_modules/.bin/rolldown docs/research/new-rider/human-movement/tools/strip-page.ts -o dist/scripts/strip-page.js --format iife --platform browser
//   IN=<rides.json> SPECS=<specs.json> OUT=<folder> node docs/research/new-rider/human-movement/tools/make-strips.mjs
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { IN, SPECS, OUT } = process.env;
// The window's port: a free one of Chrome's own choosing, unless one is given (`CDP`), so that two runs never meet in one window.
let port = Number(process.env.CDP ?? 0);
mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'bl-strip-'));
const model = readFileSync('public/assets/surfers/surfer1.glb').toString('base64');
// The suit's weave goes in as data too (a file's texture can't be read by a page that is itself a file).
const weave = readFileSync('src/scene/character/stretch-fabric.webp').toString('base64');
const script = readFileSync('dist/scripts/strip-page.js', 'utf8').replace(/new URL\("\.\/stretch-fabric\.webp", [^)]*\)\.href/, () => `"data:image/webp;base64,${weave}"`);
const safe = (s) => s.replaceAll('</script', '<\\/script');
const specs = JSON.parse(readFileSync(SPECS, 'utf8'));
const data = JSON.parse(readFileSync(IN, 'utf8'));
const wanted = specs.flatMap((s) => s.parts ?? [s, ...(s.rows ?? []).map((row) => ({ script: s.script, wave: s.wave, ...row }))]);
data.rides = data.rides.filter((r) => wanted.some((s) => s.script === r.script && s.wave === r.wave));
// The traced clips a row asks for, forearms and hands from their own tables (`hands-<pose>.json`, POSES.md "Hands"), the fit's where they weren't read.
const read = (name) => JSON.parse(readFileSync(`docs/research/new-rider/human-movement/poses/${name}.json`, 'utf8'));
const poses = Object.fromEntries(specs.flatMap((s) => (s.rows ?? []).filter((row) => row.pose)).map(({ pose }) => {
  const clip = read(pose);
  if (!existsSync(`docs/research/new-rider/human-movement/poses/hands-${pose}.json`)) return [pose, clip];
  const hands = read(`hands-${pose}`);
  for (const picture of clip.pictures) {
    const own = hands.pictures.find((h) => Math.abs(h.t - picture.t) < 1e-3);
    for (const [part, side] of [['front', 'Left'], ['rear', 'Right']]) if (own?.[part]) ['ForeArm', 'Hand'].forEach((bone, i) => { picture.turns[clip.bones.indexOf(side + bone)] = own[part].turns[i]; });
  }
  return [pose, clip];
}));
writeFileSync(join(profile, 'page.html'), `<!doctype html><meta charset="utf-8"><script>window.RIDES=${JSON.stringify(data)};window.POSES=${JSON.stringify(poses)};window.MODEL="data:model/gltf-binary;base64,${model}"</script><script>${safe(script)}</script>`);
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${join(profile, 'chrome')}`, '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', '--use-angle=metal', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
try {
  let target;
  for (let i = 0; i < 100 && !target; i += 1) { await sleep(150); try {
    // The port it took stands in its folder.
    port ||= Number(readFileSync(join(profile, 'chrome', 'DevToolsActivePort'), 'utf8').split('\n')[0]);
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((e) => e.type === 'page');
  } catch { /* not yet */ } }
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
  for (let i = 0; i < 100 && !(await evaluate('!!window.ready')); i += 1) await sleep(200);
  for (const spec of specs) {
    if (spec.parts) {
      // A film (`strip-page.ts`), as an mp4.
      const url = await evaluate(`window.film(${JSON.stringify(spec)})`);
      writeFileSync(join(OUT, `${spec.name}.mp4`), Buffer.from(url.split(',')[1], 'base64'));
      console.log(`${spec.name}.mp4`);
      continue;
    }
    const url = await evaluate(`window.strip(${JSON.stringify(spec)})`);
    writeFileSync(join(OUT, `${spec.name}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(spec.name);
  }
} finally {
  // Chrome still writes to its folder while it closes.
  const closed = new Promise((done) => { chrome.once('exit', done); });
  chrome.kill();
  await Promise.race([closed, sleep(5000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
}
