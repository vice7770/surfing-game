// Shared by bench.mjs and price.mjs (dev only): the presets' values, the night rides held still, and a plain file server.
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

export const PRESET_VALUES = {
  low: { beachDetail: 'low', renderScale: 0.75, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard', caustics: false, sprayMist: false, oceanView: 'near', foam: 'simple', waterLook: 'classic', particles: 'low' },
  medium: { beachDetail: 'medium', renderScale: 1, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'medium' },
  high: { beachDetail: 'high', renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high' },
};

/** The wave every sample rides: the menu draws its number from chance (`App.seed`), 1 to 9999. Another one: `WAVE=1000 node …/long.mjs …`. */
export const WAVE = Number(process.env.WAVE ?? 7232);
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

/** One quiet machine for everybody: a folder that only one script can make. A lock nobody renewed for 4 minutes is dead. `LOCK.who`: the program that has it. */
export const LOCK = '/tmp/breakline-quiet.lock';
const QUEUE = `${LOCK}.queue`;
/** `.tells`: the holder says itself when it measures; `.still`: it measures now, from `holdRides` to its `release`. `quiet.mjs` puts heavy commands to sleep for that long only, and no longer
 * while a tool loads the game and plays on to its moment (until 26 December, 17:00: a comparison had worked 209 s of its first 30 minutes). */
export const TELLS = `${LOCK}.tells`, STILL = `${LOCK}.still`;
function hold() {
  try { writeFileSync(`${LOCK}.who`, String(process.pid)); } catch { /* without it everybody takes this for a measurement */ }
  try { writeFileSync(TELLS, String(process.pid)); } catch { /* then heavy commands sleep as long as this has the machine */ }
  const alone = processes().filter((p) => p.parent === 1 && /--headless/.test(p.command) && !/--type=/.test(p.command));
  if (alone.length) console.log(`WARNING: a browser whose tool is gone still plays beside this measurement: ${alone.map((p) => `${p.pid} (${p.command.match(/--remote-debugging-port=\d+/)?.[0] ?? 'no port'})`).join(', ')}`);
  process.on('SIGCONT', () => console.log('STOOD STILL in between, because somebody played (rest.mjs) or by hand: throw this run away'));
  const renew = setInterval(() => { try { const now = new Date(); utimesSync(LOCK, now, now); } catch { /* gone */ } }, 30000);
  renew.unref();
  let mine = true;
  const give = () => { if (!mine) return; mine = false; clearInterval(renew); for (const gone of [() => unlinkSync(`${LOCK}.who`), () => rmdirSync(LOCK)]) try { gone(); } catch { /* gone */ } };
  process.on('exit', give);
  // A tool that is stopped takes its own browser with it, or that would go on playing beside everybody's measurements.
  const stop = () => { for (const p of processes()) if (p.parent === process.pid && /--headless/.test(p.command)) { try { process.kill(p.pid); } catch { /* gone */ } } give(); process.exit(1); };
  for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, stop);
  return give;
}
/** A place in the row, first come, first served (a list of rides took the machine again a moment after it gave it back, and nobody else came in). `ask` renews the place, and gives the machine, as
 * a function that gives it back, once it is free and nobody waits longer. Ask every half second: a place nobody renewed for 15 s is lost.
 * `TURN_FIRST=1` before a command: a short run that everybody waits for goes to the front. */
export function standInLine() {
  const ticket = `${String(process.env.TURN_FIRST ? 0 : Date.now()).padStart(15, '0')}-${process.pid}`;
  const leave = () => { try { unlinkSync(`${QUEUE}/${ticket}`); } catch { /* gone */ } };
  const waits = (other) => { try { return Date.now() - statSync(`${QUEUE}/${other}`).mtimeMs < 15000; } catch { return false; } };
  process.on('exit', leave);
  const ask = () => {
    try { mkdirSync(QUEUE, { recursive: true }); writeFileSync(`${QUEUE}/${ticket}`, ''); } catch { /* without a ticket it is as before */ }
    if (!readdirSync(QUEUE).some((other) => other < ticket && waits(other))) try { mkdirSync(LOCK); leave(); return hold(); } catch { /* taken */ }
    try { if (Date.now() - statSync(LOCK).mtimeMs > 240000) rmdirSync(LOCK); } catch { /* free: the next in the row takes it */ }
    return undefined;
  };
  return { ask, leave };
}
/** Waits for the machine; gives the function that gives it back. */
export function takeTurn(who = 'a measurement') {
  const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms), line = standInLine();
  for (let waited = 0; ; waited += 1) {
    const give = line.ask();
    if (give) return give;
    if (waited === 0) console.log(`${who} waits for a quiet machine`);
    nap(500);
  }
}

/** In the page: one and the same sum on the processor, ms, best of 8. On a quiet M1 with the game running 13.3; `BUSY_SUM` and more: something else had the machine. */
export const FIXED_SUM = `(() => { let best = Infinity; for (let k = 0; k < 8; k += 1) { const from = performance.now(); let x = 1; for (let i = 0; i < 1500000; i += 1) x = (x * 1103515245 + 12345) & 0x7fffffff; window.__sum = x; best = Math.min(best, performance.now() - from); } return +best.toFixed(1); })()`;
export const BUSY_SUM = 16;

/** The night rides (breakline-night), and any other long work whose command carries the word `--may-pause`, stand still until `release` (or this script's end, or `minutes`, whatever happens to it). */
export function holdRides(minutes = 25, give = takeTurn()) {
  let held = [], heavy = false;
  try { writeFileSync(STILL, String(process.pid)); } catch { /* they work beside it, and the fixed sum shows it */ }
  try {
    // What a `quiet.mjs` runs it puts to sleep itself; woken here at the end, it worked beside the next measurement (26 December, 14:38).
    const all = processes(), by = new Map(all.map((p) => [p.pid, p])); heavy = all.some((p) => /\/quiet\.mjs /.test(p.command)); const kept = (p) => p !== undefined && (/\/quiet\.mjs /.test(p.command) || kept(by.get(p.parent)));
    // Nor the one that asks, nor what it runs in: a script of our own folders put itself to sleep and held the machine for four minutes (26 December, 20:29).
    const own = new Set(); for (let p = by.get(process.pid); p && !own.has(p.pid); p = by.get(p.parent)) own.add(p.pid);
    held = all.filter((p) => !own.has(p.pid) && /breakline-night\/bundles\/|--may-pause|scratchpad\/(longstep|once)\//.test(p.command) && !/\/bin\/(zsh|sh|bash)|^sh /.test(p.command) && !kept(p)).map((p) => p.pid);
  } catch { /* none */ }
  const signal = (name) => { for (const pid of held) { try { process.kill(pid, name); } catch { /* finished */ } } };
  let waker;
  // Time for them to notice.
  if (heavy) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 600);
  if (held.length) {
    signal('SIGSTOP');
    // Wakes them when this script is gone, however it ended, or hangs. It ends with `release`: left behind (until 26 December, 05:40) it woke the
    // rides 3 to 25 minutes later, in the middle of the next measurement.
    waker = spawn('/bin/sh', ['-c', `n=0; while [ $n -lt ${Math.round(20 * Math.max(10, minutes))} ] && kill -0 ${process.pid} 2>/dev/null; do sleep 3; n=$((n+1)); done; kill -CONT ${held.join(' ')} 2>/dev/null`], { detached: true, stdio: 'ignore' });
    waker.unref();
  }
  const count = held.length;
  const release = () => { try { if (readFileSync(STILL, 'utf8') === String(process.pid)) unlinkSync(STILL); } catch { /* gone */ } if (held.length) { try { process.kill(-waker.pid); } catch { /* it has ended */ } signal('SIGCONT'); held = []; } give(); };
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
  // Built from a worktree without `public/` the game runs too: with a stand-in for the surfer, another sky and black water. Such prices and pictures are worth nothing (26 December, 21:24).
  if (![root, ...(also ? [resolve(also)] : [])].some((folder) => existsSync(join(folder, 'assets/skies/skies.json')) && existsSync(join(folder, 'assets/surfers')))) throw new Error(`${dir} has no skies and no surfers: put the files of public/ into it first`);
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
