// Reads the drawn bones (`draw-rides.ts`): when each part starts, is fastest and stops after a button, how much it moves in a held
// stance, and where the hands go against the board and against the chest.
//   IN=<drawn.json> [OUT=<numbers.json>] node docs/research/new-rider/human-movement/tools/analyse.mjs
// A part's answer to a button is its difference from a TWIN on the same wave, the same rider to the bit until the button (`MOVES`):
// so what the wave and the board do anyway is taken out.
import { readFileSync, writeFileSync } from 'node:fs';
import { dot, len, parts, round, sub, unit } from './analyse-parts.mjs';

const { names, rides } = JSON.parse(readFileSync(process.env.IN, 'utf8'));
const MOVES = [
  // The pop-up's press: no twin, the change from how the surfer lay.
  ['stand (from the pop-up press)', 'normal', null, -1.2, 2.4],
  ['L2 down (to Crouch)', 'crouch', 'normal', 1.5, 1.2], ['L2 let go', 'crouch', 'crouch-on', 5, 1],
  ['R2 down (to Compress)', 'compress', 'normal', 1.5, 1.2], ['R2 let go', 'compress', 'compress-on', 5, 1],
  ['stick out, left (R2 held)', 'turn-left', 'compress-early', 1.5, 1], ['stick out, right (R2 held)', 'turn-right', 'compress-early', 1.5, 1],
  ['stick and R2 let go, left', 'turn-left', 'turn-left-on', 2.5, 1.2], ['stick and R2 let go, right', 'turn-right', 'turn-right-on', 2.5, 1.2],
  ['stick back, left (R2 held)', 'turn-left-back', 'turn-left-on', 2.5, 1.2], ['stick back, right (R2 held)', 'turn-right-back', 'turn-right-on', 2.5, 1.2],
  ['Snap, left', 'snap-left', 'normal', 1.5, 1], ['Snap, right', 'snap-right', 'normal', 1.5, 1],
];
const key = (r) => `${r.script}/${r.wave}`;
const table = new Map(rides.map((r) => [key(r), { ride: r, frames: r.frames.map((f) => ({ t: f.t, f, p: parts(f, names) })) }]));
const waves = [...new Set(rides.map((r) => r.wave))];
const result = { timing: {}, hold: {}, arms: {} };

/** 10 %, fastest, 90 % for good, and how far past the end; ms after the button. */
function answer(series, dt = 1 / 60) {
  const n = series.length;
  const tail = series.slice(-9);
  const end = tail[0].map((_, i) => tail.reduce((s, x) => s + x[i], 0) / tail.length);
  const size = len(end);
  const way = unit(end);
  const share = series.map((x) => dot(x, way) / (size || 1));
  const start = share.findIndex((x) => x > 0.1);
  let fastest = 0;
  let top = 0;
  for (let i = 1; i < n; i += 1) { const v = len(sub(series[i], series[i - 1])) / dt; if (v > top) { top = v; fastest = i; } }
  let stop = 0;
  for (let i = 0; i < n; i += 1) if (Math.abs(share[i] - 1) > 0.1) stop = i + 1;
  return { size, start: (start * 1000) / 60, fastest: (fastest * 1000) / 60, stop: (stop * 1000) / 60, top, past: Math.max(0, ...share) - 1, most: Math.max(...series.map(len)) };
}
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };

for (const [name, script, twin, from, span] of MOVES) {
  const per = {};
  let used = 0;
  let apart = 0;
  for (const wave of waves) {
    const a = table.get(`${script}/${wave}`);
    const b = twin === null ? a : table.get(`${twin}/${wave}`);
    const whole = (r) => r && (r.ride.fell === null || r.ride.fell > from + span) && r.frames.at(-1).t >= from + span;
    if (!whole(a) || !whole(b)) continue;
    const i0 = a.frames.findIndex((x) => x.t >= from - 1e-3);
    const j0 = b.frames.findIndex((x) => x.t >= from - 1e-3);
    const n = Math.round(span * 60);
    used += 1;
    for (const part of Object.keys(a.frames[i0].p)) {
      const series = Array.from({ length: n + 1 }, (_, i) => sub(a.frames[Math.max(0, i0 - 1 + i)].p[part], b.frames[Math.max(0, twin === null ? i0 - 1 : j0 - 1 + i)].p[part]));
      apart = Math.max(apart, len(series[0]));
      (per[part] ??= []).push(answer(series));
    }
  }
  result.timing[name] = { rides: used, apartBefore: round(apart, 3), parts: Object.fromEntries(Object.entries(per).map(([part, xs]) => [part, Object.fromEntries(['size', 'start', 'fastest', 'stop', 'top', 'past', 'most'].map((k) => [k, round(median(xs.map((x) => x[k])), k === 'past' ? 2 : 1)]))])) };
}

for (const [name, script, from, to] of [['Normal', 'normal', 3, 5], ['Crouch', 'crouch', 3, 5], ['Compress', 'compress', 3, 5]]) {
  const per = {};
  let used = 0;
  for (const wave of waves) {
    const a = table.get(`${script}/${wave}`);
    if (!a || (a.ride.fell !== null && a.ride.fell < to) || a.frames.at(-1).t < to) continue;
    used += 1;
    const w = a.frames.filter((x) => x.t >= from && x.t < to);
    for (const part of Object.keys(w[0].p)) {
      const xs = w.map((x) => x.p[part]);
      const range = Math.hypot(...xs[0].map((_, i) => Math.max(...xs.map((x) => x[i])) - Math.min(...xs.map((x) => x[i]))));
      const speeds = xs.slice(1).map((x, i) => len(sub(x, xs[i])) * 60);
      // What is left once the slow drift (0.5 s either side) is taken out: the small movement a living body has.
      const small = xs.map((x, i) => { const near = xs.slice(Math.max(0, i - 30), i + 31); return len(x.map((v, k) => v - near.reduce((s, y) => s + y[k], 0) / near.length)); });
      (per[part] ??= []).push({ range, still: speeds.filter((v) => v < 1).length / speeds.length, small: Math.sqrt(small.reduce((s, x) => s + x * x, 0) / small.length) });
    }
  }
  result.hold[name] = { rides: used, parts: Object.fromEntries(Object.entries(per).map(([part, xs]) => [part, { range: round(median(xs.map((x) => x.range))), still: round(median(xs.map((x) => x.still)), 2), small: round(median(xs.map((x) => x.small)), 2) }])) };
}

// The arms over whole rides: how much of the time a hand counts as reaching down, its swing against the board and the chest.
for (const { ride, frames } of table.values()) {
  const w = frames.filter((x) => x.f.phase === 'standing' && x.t > 1.2 && (ride.fell === null || x.t < ride.fell - 0.5));
  if (w.length < 60) continue;
  const row = {};
  [['front', 0], ['rear', 1]].forEach(([who, i]) => {
    const spread = (part) => { const xs = w.map((x) => x.p[part]); const m = xs[0].map((_, k) => xs.reduce((s, x) => s + x[k], 0) / xs.length); return Math.sqrt(xs.reduce((s, x) => s + len(sub(x, m)) ** 2, 0) / xs.length); };
    const asked = w.map((x) => x.f.physics.points[i === 0 ? 3 : 4]);
    row[who] = {
      locked: round(w.filter((x) => x.f.cause.reaching[i] > 0.95).length / w.length, 2), free: round(w.filter((x) => x.f.cause.reaching[i] < 0.05).length / w.length, 2),
      board: round(spread(`${who} hand against the board`)), chest: round(spread(`${who} hand against the chest`)),
      fromAsked: round(median(w.map((x, k) => len(sub(x.p[`${who} hand against the board`], asked[k].map((v) => v * 100)))))),
      height: round(median(w.map((x) => x.p[`${who} hand against the board`][1]))),
    };
  });
  result.arms[key(ride)] = row;
}
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(result, null, 1));
const pad = (x, n) => String(x ?? '-').padStart(n);
/** A part answers when it goes at least 3 cm or degrees and ends near its largest: otherwise it only wobbles, or the two rides drift apart. */
const answers = (x) => x.size >= 3 && x.most <= 1.6 * x.size;
for (const [name, { rides: n, apartBefore, parts: ps }] of Object.entries(result.timing)) {
  console.log(`\n${name} (${n} rides, twins ${apartBefore} apart before): how far, start, fastest, end ms, top speed /s, past the end`);
  for (const [part, x] of Object.entries(ps)) console.log(part.padEnd(30), answers(x) ? [pad(x.size, 6), pad(Math.round(x.start), 6), pad(Math.round(x.fastest), 6), pad(Math.round(x.stop), 6), pad(Math.round(x.top), 6), pad(`${Math.round(x.past * 100)}%`, 6)].join('') : `   no clean answer (ends ${x.size}, at most ${x.most})`);
}
for (const [name, { rides: n, parts: ps }] of Object.entries(result.hold)) {
  console.log(`\nheld ${name} (${n} rides): range, share of time still, small movement`);
  for (const [part, x] of Object.entries(ps)) console.log(part.padEnd(30), pad(x.range, 6), pad(x.still, 6), pad(x.small, 6));
}
console.log('\narms, median of the rides: share of time locked (reaching down) and free, cm from the hand asked');
for (const s of [...new Set(rides.map((r) => r.script))]) { const xs = Object.entries(result.arms).filter(([k]) => k.startsWith(`${s}/`)).map(([, x]) => x); if (xs.length) console.log(s.padEnd(18), ...['front', 'rear'].map((w) => `${w}: ${['locked', 'free', 'fromAsked', 'board', 'chest'].map((k) => `${k} ${median(xs.map((x) => x[w][k]))}`).join(', ')}`)); }
