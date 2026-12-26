// Shared by bench.mjs and price.mjs (dev only): the presets' values, the night rides held still, and a plain file server.
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, rmdirSync, statSync, utimesSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

export const PRESET_VALUES = {
  low: { beachDetail: 'low', renderScale: 0.75, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard', caustics: false, sprayMist: false, oceanView: 'near', foam: 'simple', waterLook: 'classic', particles: 'low' },
  medium: { beachDetail: 'medium', renderScale: 1, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'medium' },
  high: { beachDetail: 'high', renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high' },
};

/** The wave every sample rides: the menu draws its number from chance (`App.seed`), 1 to 9999. */
export const WAVE = 7232;
/**
 * In the page: chance the same each time, and the same wave whatever the game makes before its menu. three.js names every object
 * with four calls of `Math.random`, so one mesh more at the start gave another wave, and two builds were held against each other
 * on two seas. Until the first click every call answers with a number that means `WAVE` (all different, for the names); then a fixed run.
 */
export const CHANCE = `(() => {
  let a = 0x5eed, names = 0, menu = true;
  addEventListener('pointerdown', () => { menu = false; }, { capture: true, once: true });
  addEventListener('click', () => { menu = false; }, { capture: true, once: true });
  Math.random = () => {
    if (menu) return (${WAVE} - 1 + 0.1) / 9999 + (names++ % 300000) / 4294967296;
    a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();`;

const processes = () => { try { return execFileSync('ps', ['-axo', 'pid=,ppid=,command='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').map((line) => line.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean).map(([, pid, parent, command]) => ({ pid: +pid, parent: +parent, command })); } catch { return []; } };

/** One quiet machine for everybody: a folder that only one script can make. Waits its turn; a lock nobody renewed for 4 minutes is dead. */
const LOCK = '/tmp/breakline-quiet.lock';
export function takeTurn(who = 'a measurement') {
  const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  for (let waited = 0; ; waited += 1) {
    try { mkdirSync(LOCK); break; } catch { /* taken */ }
    try { if (Date.now() - statSync(LOCK).mtimeMs > 240000) { rmdirSync(LOCK); continue; } } catch { continue; }
    if (waited === 0) console.log(`${who} waits for a quiet machine`);
    nap(1000);
  }
  const alone = processes().filter((p) => p.parent === 1 && /--headless/.test(p.command) && !/--type=/.test(p.command));
  if (alone.length) console.log(`WARNING: a browser whose tool is gone still plays beside this measurement: ${alone.map((p) => `${p.pid} (${p.command.match(/--remote-debugging-port=\d+/)?.[0] ?? 'no port'})`).join(', ')}`);
  const renew = setInterval(() => { try { const now = new Date(); utimesSync(LOCK, now, now); } catch { /* gone */ } }, 30000);
  renew.unref();
  let mine = true;
  const give = () => { if (!mine) return; mine = false; clearInterval(renew); try { rmdirSync(LOCK); } catch { /* gone */ } };
  process.on('exit', give);
  // A tool that is stopped takes its own browser with it, or that would go on playing beside everybody's measurements.
  const stop = () => { for (const p of processes()) if (p.parent === process.pid && /--headless/.test(p.command)) { try { process.kill(p.pid); } catch { /* gone */ } } give(); process.exit(1); };
  for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, stop);
  return give;
}

/** The night rides (breakline-night) stand still until `release` (or this script's end, or `minutes`, whatever happens to it). */
export function holdRides(minutes = 25, give = takeTurn()) {
  let held = [];
  try {
    held = execFileSync('ps', ['-axo', 'pid=,command='], { encoding: 'utf8' }).split('\n')
      .filter((line) => /breakline-night\/bundles\//.test(line)).map((line) => Number(line.trim().split(/\s+/)[0])).filter(Boolean);
  } catch { /* none */ }
  const signal = (name) => { for (const pid of held) { try { process.kill(pid, name); } catch { /* finished */ } } };
  if (held.length) {
    signal('SIGSTOP');
    spawn('/bin/sh', ['-c', `sleep ${Math.round(60 * minutes)}; kill -CONT ${held.join(' ')} 2>/dev/null`], { detached: true, stdio: 'ignore' }).unref();
  }
  const count = held.length;
  const release = () => { if (held.length) { signal('SIGCONT'); held = []; } give(); };
  for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, () => { release(); process.exit(1); });
  process.on('exit', release);
  return { count, release };
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
/** Serves a built game's folder on a free port; `from(dir)` changes the folder; `also`: a folder looked in second. */
export async function serve(dir, also) {
  let root = resolve(dir);
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let file = join(root, path === '/' ? 'index.html' : path);
    if (also && !existsSync(file)) file = join(resolve(also), path);
    if (!(file.startsWith(root) || (also && file.startsWith(resolve(also)))) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}/`, from: (next) => { root = resolve(next); }, close: () => server.close() };
}

export const HEADLESS = ['--headless=new', '--force-device-scale-factor=2', '--hide-scrollbars'];

/** The saved settings an arm asks for: a preset, or a preset with some of its values changed (Custom). */
export function settingsOf(arm) {
  const preset = arm.preset ?? 'medium';
  return { graphics: { ...PRESET_VALUES[preset], ...(arm.graphics ?? {}), preset: arm.graphics && Object.keys(arm.graphics).length ? 'custom' : preset, glow: false, glowAntialias: 2, ...(arm.toggles ?? {}) },
    detected: { preset, water: 'accurate', lowPerformance: false, adapter: 'x' }, gameplay: { showTelemetry: false, ...(arm.gameplay ?? {}) },
    seen: { rideHints: true, lowPerformanceNotice: true }, ...(arm.surfer ? { surfer: arm.surfer } : {}) };
}
