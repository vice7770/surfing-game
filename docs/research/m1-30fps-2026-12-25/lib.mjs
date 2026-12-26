// Shared by bench.mjs and price.mjs (dev only): the presets' values, the night rides held still, and a plain file server.
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, rmdirSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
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
export function takeTurn(who = 'a measurement', wait = true) {
  const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  // First come, first served: a ticket for each that waits. A list of rides took the machine again a moment after it gave it back, and nobody else came in.
  const queue = `${LOCK}.queue`, ticket = `${String(Date.now()).padStart(15, '0')}-${process.pid}`;
  const renewed = () => { try { mkdirSync(queue, { recursive: true }); writeFileSync(`${queue}/${ticket}`, ''); } catch { /* without a ticket it is as before */ } };
  const leave = () => { try { unlinkSync(`${queue}/${ticket}`); } catch { /* gone */ } };
  const first = () => { try { return !readdirSync(queue).some((other) => other < ticket && Date.now() - statSync(`${queue}/${other}`).mtimeMs < 15000); } catch { return true; } };
  process.on('exit', leave);
  for (let waited = 0; ; waited += 1) {
    if (wait) renewed();
    if (!wait || first()) try { mkdirSync(LOCK); leave(); break; } catch { /* taken */ }
    try { if (Date.now() - statSync(LOCK).mtimeMs > 240000) { rmdirSync(LOCK); continue; } } catch { /* free: the next in the row takes it */ }
    if (!wait) return undefined;
    if (waited === 0) console.log(`${who} waits for a quiet machine`);
    nap(500);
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

/** In the page: one and the same sum on the processor, ms, best of 8. On a quiet M1 with the game running 13.3; `BUSY_SUM` and more: something else had the machine. */
export const FIXED_SUM = `(() => { let best = Infinity; for (let k = 0; k < 8; k += 1) { const from = performance.now(); let x = 1; for (let i = 0; i < 1500000; i += 1) x = (x * 1103515245 + 12345) & 0x7fffffff; window.__sum = x; best = Math.min(best, performance.now() - from); } return +best.toFixed(1); })()`;
export const BUSY_SUM = 16;

/** The night rides (breakline-night), and any other long work whose command carries the word `--may-pause`, stand still until `release` (or this script's end, or `minutes`, whatever happens to it). */
export function holdRides(minutes = 25, give = takeTurn()) {
  let held = [];
  try {
    held = execFileSync('ps', ['-axo', 'pid=,command='], { encoding: 'utf8' }).split('\n')
      .filter((line) => /breakline-night\/bundles\/|--may-pause|scratchpad\/(longstep|once)\//.test(line) && !/\/bin\/(zsh|sh|bash)/.test(line)).map((line) => Number(line.trim().split(/\s+/)[0])).filter(Boolean);
  } catch { /* none */ }
  const signal = (name) => { for (const pid of held) { try { process.kill(pid, name); } catch { /* finished */ } } };
  let waker;
  if (held.length) {
    signal('SIGSTOP');
    // Wakes them when this script is gone, however it ended, or hangs. It ends with `release`: left behind (until 26 December, 05:40) it woke the
    // rides 3 to 25 minutes later, in the middle of the next measurement.
    waker = spawn('/bin/sh', ['-c', `n=0; while [ $n -lt ${Math.round(20 * Math.max(10, minutes))} ] && kill -0 ${process.pid} 2>/dev/null; do sleep 3; n=$((n+1)); done; kill -CONT ${held.join(' ')} 2>/dev/null`], { detached: true, stdio: 'ignore' });
    waker.unref();
  }
  const count = held.length;
  const release = () => { if (held.length) { try { process.kill(-waker.pid); } catch { /* it has ended */ } signal('SIGCONT'); held = []; } give(); };
  for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, () => { release(); process.exit(1); });
  process.on('exit', release);
  /** How many of the rides run although they should stand still: asked during a measurement, which is thrown away when any does. */
  const awake = () => { try { return held.length ? execFileSync('ps', ['-o', 'stat=', '-p', held.join(',')], { encoding: 'utf8' }).split('\n').filter((s) => s.trim() && !s.includes('T')).length : 0; } catch { return 0; } };
  return { count, release, awake };
}

export const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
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
