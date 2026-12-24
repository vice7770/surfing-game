// Draws sheets of fitted clips (`pose-fit.ts`) in one headless Chrome of its own, from one file (no server), and stops it again.
//   ./node_modules/.bin/rolldown docs/research/new-rider/human-movement/tools/pose-sheet-page.ts -o dist/scripts/pose-sheet-page.js --format iife --platform browser
//   IN=<fit.json>[,<another>] SPECS=<specs.json> OUT=<folder> node docs/research/new-rider/human-movement/tools/make-pose-sheets.mjs
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { IN, SPECS, OUT } = process.env;
// A free port from the system: with a fixed one this script once steered another test's Chrome that already had it.
const port = await new Promise((resolve) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port: p } = s.address(); s.close(() => resolve(p)); }); });
mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'bl-sheet-'));
const model = readFileSync('public/assets/surfers/surfer1.glb').toString('base64');
// The suit's weave goes in as data too (a file's texture can't be read by a page that is itself a file).
const weave = readFileSync('src/scene/character/stretch-fabric.webp').toString('base64');
const script = readFileSync('dist/scripts/pose-sheet-page.js', 'utf8').replace(/new URL\("\.\/stretch-fabric\.webp", [^)]*\)\.href/, () => `"data:image/webp;base64,${weave}"`);
const safe = (s) => s.replaceAll('</script', '<\\/script');
const specs = JSON.parse(readFileSync(SPECS, 'utf8'));
const data = IN.split(',').map((f) => JSON.parse(readFileSync(f, 'utf8')));
writeFileSync(join(profile, 'page.html'), `<!doctype html><meta charset="utf-8"><script>window.FITS=${JSON.stringify(data)};window.MODEL="data:model/gltf-binary;base64,${model}"</script><script>${safe(script)}</script>`);
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  `--remote-debugging-port=${port}`, `--user-data-dir=${join(profile, 'chrome')}`, '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--mute-audio', '--use-angle=metal', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
try {
  let target;
  for (let i = 0; i < 100 && !target; i += 1) { await sleep(150); try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((e) => e.type === 'page'); } catch { /* not yet */ } }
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
    const url = await evaluate(`window.sheet(${JSON.stringify(spec)})`);
    writeFileSync(join(OUT, `${spec.name}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(spec.name);
  }
} finally {
  chrome.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
