// The two guards of the picture's size, driven on paper by rides that were really ridden (dev only).
//   node replay.mjs <guards.mjs> <asis|counts|split|seaonly|full|oracle> <seconds> [--seas=7232,1000] [--seeds=3] [--out=<folder>] [--card=paced|true] [--slower=1.4] [--quiet]
// The guards, the limit, the hold and the step clock are the game's own (a bundle of one version's source). What a step of the sea takes comes from the
// stored rides of the same sea at different widths: at a sea time and a drawn width, from the ride whose width was nearest under or over it.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
const [bundle, arm, secondsText, ...more] = process.argv.slice(2);
const option = (name, or) => more.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? or;
const G = await import(pathToFileURL(bundle).href), seconds = Number(secondsText), quiet = more.includes('--quiet');
/** Two seas, each ridden three times for 8 minutes on the M1 (1d22423e9, Medium at 30, Big waves): without a guard, with the sea's alone, with both. Steps of the sea from one snapshot to the next, what a step took (tenths of a ms), the width drawn (%). */
const LOADS = JSON.parse(gunzipSync(readFileSync(new URL('./loads.json.gz', import.meta.url)))), FRAME = 1000 / 60, INTERVAL = 1000 / 30, STEP = 1 / 60;
globalThis.TRY = JSON.parse(option('try', '{}'));
const seas = option('seas', '7232,1000').split(','), seeds = Number(option('seeds', 3)), cardRule = option('card', 'paced'), slower = Number(option('slower', 1));

const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

function plantFor(sea) {
  const arms = ['full', 'seaonly', 'asis'].map((name) => {
    const ride = LOADS[sea][name], s = []; let step = ride.first;
    for (const more of ride.steps) s.push((step += more) / 60);
    return { name, s, total: ride.total.map((v) => v / 10), width: ride.width.map((v) => v / 100), stand: ride.stand };
  });
  const from = Math.max(...arms.map((a) => a.s[0])), to = Math.min(...arms.map((a) => a.s.at(-1)));
  const row = (a, s) => { let lo = 0, hi = a.s.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a.s[m] >= s) hi = m; else lo = m + 1; } return lo; };
  const whole = arms.find((a) => a.name === 'full');
  const heavy = (a, b, over) => { let n = 0; for (let i = row(whole, from + ((a - from + (to - from)) % (to - from))), s = whole.s[i]; i < whole.s.length && whole.s[i] - s < b - a; i += 1) if (whole.total[i] > over) n += 1; return n; };
  return { from, to, heavy, at(sRaw, w, seed) {
    const s = from + ((sRaw - from) % (to - from)), all = arms.map((a) => { const i = row(a, s); return { w: a.width[i], total: a.total[i], stand: a.stand[i] }; }).sort((a, b) => a.w - b.w);
    if (w >= all.at(-1).w) return all.at(-1);
    if (w <= all[0].w) return all[0];
    const k = all.findIndex((a) => a.w > w), lo = all[k - 1], hi = all[k], p = (w * w - lo.w * lo.w) / (hi.w * hi.w - lo.w * lo.w);
    return hash(Math.floor(sRaw), Math.floor(lo.w * 100), seed) < p ? hi : lo;
  } };
}

class LoadGuard {
  constructor(p) { this.p = { high: 0.85, low: 0.72, down: 0.9, floor: 0.7, after: 10, every: 3, most: 1.08, of: 8, rest: 400, ...p }; this.scale = 1; this.loads = []; this.calm = 0; this.from = 0; this.growAt = 0; this.log = []; }
  frame(t, load, size) {
    const { p, loads } = this; loads.push(load); if (loads.length > p.of) loads.shift();
    if (loads.length < p.of) return;
    const mean = loads.reduce((a, b) => a + b, 0) / loads.length;
    if (mean > p.low) this.calm = t;
    if (mean > p.high && t >= this.from) { const to = Math.max(p.floor, p.down * Math.min(this.scale, size)); this.from = t + p.rest; if (to < this.scale) { this.scale = to; this.log.push(['down', t, to]); } return; }
    if (this.scale < 1 && t - this.calm >= p.after * 1000 && t >= this.growAt) { this.scale = Math.min(1, this.scale * p.most); this.growAt = t + p.every * 1000; this.log.push(['up', t, this.scale]); }
  }
}

function ride(sea, seed) {
  const plant = plantFor(sea), gl = { SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3 };
  const cap = new G.LockedFrameCap(), hold = new G.PictureHold('step', gl), clock = arm === 'seaonly' || arm === 'full' ? undefined : new G.StepClock();
  const seaGuard = arm === 'full' || arm === 'pictureonly' || arm === 'oracle' ? undefined : new G.SeaGuard(false), guard = arm === 'seaonly' || arm === 'full' ? undefined : new G.PictureGuard();
  const loadGuard = arm === 'load' ? new LoadGuard(globalThis.TRY.load) : undefined;
  let drawnRatio = 1, ratio = 1, seaTime = plant.from, total = 9, pending = 0, inFlight = 0, doneAt = Infinity, flying = 0, letOff = 0, previous = 0, accumulator = 0, pageFree = 0, stand = 0;
  let timed = false, times = [], lastDrawn = 0, loadAt = NaN, work = 11.6; const rows = [];
  const flush = (t) => {
    if (inFlight || !pending) return;
    inFlight = Math.min(pending, 2); pending -= inFlight;
    const p = plant.at(seaTime + inFlight * STEP, ratio, seed);
    flying = p.total * slower; stand = p.stand; doneAt = t + 1 + inFlight * flying;
  };
  const settle = (t) => { // the worker's message is heard between the page's own tasks
    while (inFlight && Math.max(doneAt, doneAt < pageFree ? pageFree : 0) <= t) {
      const heard = doneAt < pageFree ? pageFree : doneAt;
      seaTime += inFlight * STEP; total = flying; inFlight = 0; doneAt = Infinity; flush(heard);
    }
  };
  for (let k = 1; k * FRAME < seconds * 1000; k += 1) {
    const t = k * FRAME; settle(t);
    if (!cap.due(t, INTERVAL)) continue;
    const elapsed = Math.min(previous ? (t - previous) / 1000 : 0, 0.1); previous = t;
    // The two guards, as main.ts asks them. `split`: at two steps a picture the sea's guard counts the pictures left out, as it does without the other one.
    const leftSea = guard ? guard.lost !== undefined ? guard.lost - letOff : (guard.leftOutAtTwo !== undefined ? guard.leftOutAtTwo * STEP - letOff : arm === 'split' || arm === 'counts' ? hold.leftOut * STEP - letOff : -letOff) : hold.leftOut * STEP;
    seaGuard?.frame({ wallMs: t, seaTime, sea: 1, leftOut: leftSea });
    guard?.frame({ wallMs: t, sea: 1, leftOut: hold.leftOut, interval: INTERVAL, place: 'canyon big', card: times.splice(0), screen: cap.displayFrame, size: ratio, wait: undefined, work, held: true, load: seaTime !== loadAt ? 2 * total : undefined }); loadAt = seaTime;
    loadGuard?.frame(t, 2 * total / INTERVAL, ratio);
    if (arm === 'oracle') { const p = { ahead: 2, behind: 1, small: 0.6, many: 4, over: 15, ...globalThis.TRY.oracle }; ratio = plant.heavy(seaTime - p.behind, seaTime + p.ahead, p.over) >= p.many ? p.small : p.big ?? 1; } else
    { const given = guard?.handOver?.(); if (given !== undefined) seaGuard?.goOnFrom(given, t); }
    ratio = Math.min(seaGuard?.level.scale ?? 1, loadGuard?.scale ?? 1, arm === 'breath' || arm === 'split' || arm === 'load' ? 1 : guard?.scale ?? 1);
    let steps = 0;
    if (clock) {
      steps = clock.steps(elapsed, STEP, 3);
      if (guard.breath) { const own = Math.min(steps, 2), owed = Math.min(clock.owed, STEP); letOff += (steps - own) * STEP + clock.owed - owed; clock.owed = owed; steps = own; }
    } else { accumulator = Math.min(accumulator + elapsed, STEP * 4); while (accumulator >= STEP && steps < 3) { accumulator -= STEP; steps += 1; } }
    if (steps) { pending = Math.min(6, pending + steps); flush(t); }
    if (hold.hold(seaTime, pending + inFlight, ratio !== drawnRatio)) { cap.held(); pageFree = t + 4; continue; }
    hold.drawn(seaTime); pageFree = t + work; drawnRatio = ratio;
    if (guard) {
      const gap = t - lastDrawn, noise = (hash(k, 7, seed) + hash(k, 8, seed) + hash(k, 9, seed) - 1.5) * 1.6;
      if (guard.timing && timed) times.push(cardRule === 'true' ? 26 * (0.4 + 0.6 * ratio * ratio) + noise : Math.max(gap, INTERVAL) - 0.4 + noise);
      timed = guard.timing;
    }
    lastDrawn = t;
    rows.push([Math.round(t * 100) / 100, 0, work, 0, 0, seaTime, Math.round(total * 10) / 10, 0, Math.round(ratio * 100), stand]);
  }
  return { rows, leftOut: hold.leftOut, guard: guard?.history, sea: seaGuard?.history };
}

// Every second as seconds.mjs reads it.
export function read(rows, goal = 30) {
  const t0 = rows[0][0], n = Math.floor((rows.at(-1)[0] - t0) / 1000), sec = Array.from({ length: n }, () => ({ drawn: 0, sea0: NaN, w: 0 }));
  for (const p of rows) { const k = Math.floor((p[0] - t0) / 1000); if (k >= n) break; const s = sec[k]; s.drawn += 1; if (Number.isNaN(s.sea0)) s.sea0 = p[5]; s.w += p[8]; }
  const clock = sec.map((s) => s.sea0), speed = (k) => { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 2); return Math.max(0, Math.min(1, (clock[b] - clock[a]) / (b - a))); };
  sec.forEach((s, k) => { const v = speed(k); s.w /= Math.max(1, s.drawn); s.real = Math.round(s.drawn * (v > 0.97 ? 1 : v)); });
  let dips = 0, longest = 0, run = 0; for (const s of sec) { if (s.real < 0.85 * goal) { run += 1; if (run === 1) dips += 1; longest = Math.max(longest, run); } else run = 0; }
  let changes = 0; for (let i = 1; i < rows.length; i += 1) changes += rows[i][8] !== rows[i - 1][8]; const minutes = []; for (let m = 0; m * 60 < n; m += 1) { const v = sec.slice(m * 60, m * 60 + 60); minutes.push(Math.round(v.reduce((a, s) => a + s.w, 0) / v.length)); }
  return { n, real: sec.reduce((a, s) => a + s.real, 0) / n, slow: sec.filter((s) => s.real < 0.85 * goal).length, lowest: Math.min(...sec.map((s) => s.real)), dips, longest, changes, width: sec.reduce((a, s) => a + s.w, 0) / n, minutes };
}

const sum = { n: 0, real: 0, slow: 0, width: 0, dips: 0, longest: 0, changes: 0 };
for (const sea of seas) for (let seed = 1; seed <= seeds; seed += 1) {
  const r = ride(sea, seed), s = read(r.rows);
  if (!quiet) console.log(`  ${sea} (${seed}): real FPS ${s.real.toFixed(1)}, slow ${s.slow} of ${s.n}, lowest ${s.lowest}, dips ${s.dips}, longest ${s.longest} s, width ${s.width.toFixed(0)} %, by the minute ${s.minutes.join(' ')}${r.guard ? `; guard ${['breath', 'freed', 'down', 'up', 'idle', 'floor'].map((k) => `${k} ${r.guard.filter((g) => g.what === k).length}`).join(', ')}` : ''}`);
  sum.n += s.n; sum.real += s.real * s.n; sum.slow += s.slow; sum.width += s.width * s.n; sum.dips += s.dips; sum.changes += s.changes; sum.longest = Math.max(sum.longest, s.longest);
  if (option('out')) writeFileSync(`${option('out')}/${arm}-${sea}-${seed}.json`, JSON.stringify(r));
}
console.log(`${option('name', arm).padEnd(38)} real FPS ${(sum.real / sum.n).toFixed(2)}   slow ${(100 * sum.slow / sum.n).toFixed(1).padStart(4)} %   width ${(sum.width / sum.n).toFixed(0).padStart(3)} %   dips a minute ${(60 * sum.dips / sum.n).toFixed(2)}   longest ${sum.longest} s   changes a minute ${(60 * sum.changes / sum.n).toFixed(1)}`);
