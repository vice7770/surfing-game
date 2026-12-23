// smooth.mjs <run ...>: how suddenly the board, pelvis, chest and head change speed, by what the surfer is doing.
import { load, DT, DEG, q, max, angles } from './lib.mjs';
const BODIES = [['board', 'bp'], ['pelvis', 'pelvis'], ['chest', 'chest'], ['head', 'head']];
/** The step in speed between one 1/60 s and the next (vector), its up/down part, and the change of the acceleration from step to step; NaN where rows are missing. */
export function motion(s) {
  if (s.m) return s.m;
  const m = {};
  for (const [name, c] of BODIES) {
    const [x, y, z] = ['x', 'y', 'z'].map((k) => s.c(`${c}.${k}`)), n = s.n;
    const dv = new Float64Array(n).fill(NaN), dy = new Float64Array(n).fill(NaN), da = new Float64Array(n).fill(NaN), acc = [];
    for (let i = 1; i < n - 1; i += 1) { const a = [x, y, z].map((v) => (v[i + 1] - 2 * v[i] + v[i - 1]) / DT); acc[i] = a; dv[i] = Math.hypot(...a); dy[i] = Math.abs(a[1]); }
    for (let i = 2; i < n - 1; i += 1) da[i] = Math.hypot(...acc[i].map((v, k) => v - acc[i - 1][k])) / DT;
    m[name] = { dv, dy, da };
  }
  for (const [name, c] of [['boardTurn', 'bq'], ['bodyTurn', 'rq']]) {
    const a = angles(s, c), n = s.n, out = {};
    for (const k of ['pitch', 'roll', 'yaw']) { const d = new Float64Array(n).fill(NaN); for (let i = 1; i < n - 1; i += 1) d[i] = (Math.abs(a[k][i + 1] - 2 * a[k][i] + a[k][i - 1]) / DT) * DEG; out[k] = d; }
    m[name] = out;
  }
  return (s.m = m);
}
/** What the surfer is doing on each row, as a list of names. */
export function kinds(s, i) {
  const ph = s.c('phase')[i], t = s.c('t')[i], foam = s.c('foam')[i];
  if (!s.c('att')[i] || t - (s.c('t')[0] ?? 0) < 1) return [];
  const out = [];
  if (ph === 0) {
    const white = foam >= 0.1 || (s.lastWhite !== undefined && i - s.lastWhite < 60);
    if (foam >= 0.1) s.lastWhite = i;
    if (white) out.push(s.c('paddle')[i] ? 'white water, paddling' : 'white water, lying');
    else if (!s.c('paddle')[i] && s.c('steer')[i] === 0) out.push('lying still');
    else if (s.c('steer')[i] !== 0 && s.c('paddle')[i]) out.push('turning, paddling');
    else if (s.c('sprint')[i]) out.push('sprint');
    else if (s.c('paddle')[i]) out.push('cruise');
    if (s.popAt != null && t >= s.popAt - 1.5 && t < s.popAt) out.push('last strokes (1.5 s)');
  } else if (ph === 1) out.push('push');
  else if (ph === 2) out.push('landing');
  else if (ph === 3) { if (s.fellAt != null && t > s.fellAt - 0.5) return out; const since = t - s.standAt; if (since < 1) out.push('standing, first second'); else out.push('standing, 1-5 s'); }
  return out;
}
const ORDER = ['lying still', 'cruise', 'sprint', 'turning, paddling', 'last strokes (1.5 s)', 'white water, paddling', 'white water, lying', 'push', 'landing', 'standing, first second', 'standing, 1-5 s'];
export function table(runs) {
  const pool = new Map(ORDER.map((k) => [k, { n: 0, segs: new Set(), v: {} }]));
  for (const run of runs) for (const s of run.segs) {
    if (s.n < 10 || (process.env.ONLY && !new RegExp(process.env.ONLY).test(s.name))) continue;
    if (s.popAt === undefined && s.name.startsWith('pop')) { s.standAt = s.c('t')[s.c('phase').indexOf(3)]; s.popAt = s.c('t')[s.c('phase').indexOf(1)]; }
    const m = motion(s);
    for (let i = 2; i < s.n - 2; i += 1) {
      if (!s.c('att')[i + 1] || !s.c('att')[i + 2]) continue;
      for (const k of kinds(s, i)) {
        const p = pool.get(k); if (!p) continue;
        p.n += 1; p.segs.add(`${run.swell}${run.seed}/${s.seg}`);
        for (const [b] of BODIES) for (const w of ['dv', 'dy', 'da']) (p.v[`${b}.${w}`] ??= []).push(m[b][w][i]);
        for (const b of ['boardTurn', 'bodyTurn']) for (const w of ['pitch', 'roll', 'yaw']) (p.v[`${b}.${w}`] ??= []).push(m[b][w][i]);
      }
    }
  }
  return pool;
}
if (process.argv[1].endsWith('smooth.mjs')) {
  const pool = table(process.argv.slice(2).map(load));
  const f = (x, d) => (Number.isFinite(x) ? x.toFixed(d) : '-');
  console.log('Largest step in speed from one sixtieth to the next, m/s (99th percentile in brackets); all directions');
  console.log('| what | rides, s | board | pelvis | chest | head |'); console.log('| - | - | - | - | - | - |');
  for (const [k, p] of pool) if (p.n) console.log(`| ${k} | ${p.segs.size}, ${f(p.n / 60, 0)} | ${BODIES.map(([b]) => `${f(max(p.v[`${b}.dv`]), 2)} (${f(q(p.v[`${b}.dv`], 0.99), 2)})`).join(' | ')} |`);
  console.log('\nUp and down only: largest step, m/s (99th percentile)');
  for (const [k, p] of pool) if (p.n) console.log(`| ${k} | ${BODIES.map(([b]) => `${f(max(p.v[`${b}.dy`]), 2)} (${f(q(p.v[`${b}.dy`], 0.99), 2)})`).join(' | ')} |`);
  console.log('\nThe acceleration change from one sixtieth to the next, m/s2: 50th / 95th percentile');
  for (const [k, p] of pool) if (p.n) console.log(`| ${k} | ${BODIES.map(([b]) => `${f(q(p.v[`${b}.da`], 0.5), 1)} / ${f(q(p.v[`${b}.da`], 0.95), 1)}`).join(' | ')} |`);
  console.log('\nTurning: largest step in the rate, deg/s (95th percentile): board pitch, roll, yaw | body pitch, roll, yaw');
  for (const [k, p] of pool) if (p.n) console.log(`| ${k} | ${['boardTurn', 'bodyTurn'].flatMap((b) => ['pitch', 'roll', 'yaw'].map((w) => `${f(max(p.v[`${b}.${w}`]), 0)} (${f(q(p.v[`${b}.${w}`], 0.95), 1)})`)).join(' | ')} |`);
}
