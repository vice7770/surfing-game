/**
 * Every try to stand up, today's surfer beside the living body (`?lying=body`): how many ride 2 and 5 s after their stand, of all that set out.
 *
 *   node tries.mjs <rides.jsonl | rides.json>...
 *
 * The files are `lying-probe.ts`'s. A try is one start of one wave to one side; it counts for a surfer whether they stand up or not. Row (a): R2 from
 * 0.2 s after the stand, the stick from 0.2 to 1.2 s (`compress12L`). Row (b): R2 and the stick right at the stand (`compress12nL`).
 *
 * Then the lines of `DESIGN.md` ('The way up went into the board'), by try and by pair (both bodies stand up). The nose needs `TRACE=t,phase,att,steer,bq.x,bq.y,bq.z,bq.w,…`.
 */
import { readFileSync } from 'node:fs';

const tries = new Map();
/** The nose 1 and 2 s after the stand, degrees from where it was, + to the side of the stick. */
function noses(trace, side) {
  const out = [];
  let was = 0, turned = 0;
  trace.forEach((row, n) => {
    const [x, y, z, w] = row.slice(4, 8);
    const yaw = (Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * 180) / Math.PI;
    if (n) { let step = yaw - was; if (step > 180) step -= 360; if (step < -180) step += 360; turned += step; }
    was = yaw;
    if (n === 59 || n === 119) out.push(side * turned);
  });
  return out;
}
for (const file of process.argv.slice(2)) {
  const text = readFileSync(file, 'utf8');
  const lines = file.endsWith('.jsonl') ? text.trim().split('\n').map((l) => JSON.parse(l)) : undefined;
  const head = lines ? lines.find((l) => l.kind === 'end') : JSON.parse(text);
  if (!head) throw new Error(`${file} is not finished`);
  for (const r of lines ? lines.filter((l) => l.kind === 'ride') : head.segments) {
    const m = /^compress(\d*)(n?)([LR])(b?)$/.exec(r.name);
    if (!m) continue;
    const key = [m[2] ? 'b' : 'a', head.swell, head.seed, r.wave, m[1] || 0, m[3]].join('|');
    const t = tries.get(key) ?? tries.set(key, {}).get(key);
    const stands = r.standAt !== null && r.standAt !== undefined;
    const rode = !stands ? 0 : r.fellAt === null || r.fellAt === undefined ? Infinity : r.fellAt - r.standAt;
    t[m[4] ? 'living' : 'today'] = { stands, rode, nose: stands && r.trace ? noses(r.trace, m[3] === 'L' ? 1 : -1) : undefined };
  }
}
/** One-sided chance of at least `k` of `n` at even odds. */
const chance = (k, n) => { let p = 0; for (let i = k; i <= n; i += 1) { let c = 1; for (let j = 0; j < i; j += 1) c = (c * (n - j)) / (j + 1); p += c / 2 ** n; } return n ? p : 1; };
const count = (title, pick) => {
  const list = [...tries].filter(([k, t]) => t.today && t.living && pick(k.split('|')));
  if (!list.length) return;
  const n = (who, s) => list.filter(([, t]) => t[who].stands && t[who].rode > s + 1e-6).length;
  const by = (cut, s) => {
    const d = new Map();
    for (const [k, t] of list) { const at = k.split('|').slice(1, cut).join('|'); d.set(at, (d.get(at) ?? 0) + (t.living.stands && t.living.rode > s ? 1 : 0) - (t.today.stands && t.today.rode > s ? 1 : 0)); }
    const more = [...d.values()].filter((x) => x > 0).length, fewer = [...d.values()].filter((x) => x < 0).length;
    return `${more} more, ${fewer} fewer (${chance(Math.max(more, fewer), more + fewer).toFixed(3)})`;
  };
  console.log(`${title}: ${list.length} tries | stand ${n('today', -1)} > ${n('living', -1)} | up at 2 s ${n('today', 2)} > ${n('living', 2)} | up at 5 s ${n('today', 5)} > ${n('living', 5)}, by start ${by(5, 5)}, by wave ${by(4, 5)}`);
};
for (const row of ['a', 'b']) for (const [name, seas] of [['seas 2 to 5', [2, 3, 4, 5]], ['seas 6 to 8', [6, 7, 8]], ['seas 9 to 14', [9, 10, 11, 12, 13, 14]], ['all', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]]]) for (const swell of ['medium', 'big', undefined]) {
  count(`(${row}) ${name}, ${swell ?? 'both'}`, ([r, sw, seed]) => r === row && seas.includes(Number(seed)) && (!swell || sw === swell) && !(sw === 'big' && Number(seed) > 8));
}

// The lines. Big 9 to 11 were ridden from 0 m alone and count for line 5 only.
const middle = (v) => { const s = [...v].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
const all = [...tries].map(([k, t]) => { const [row, swell, seed, wave, near] = k.split('|'); return { row, swell, seed: Number(seed), wave: `${swell}|${seed}|${wave}`, near: Number(near), key: k, ...t }; }).filter((t) => t.today && t.living);
const main = all.filter((t) => t.swell === 'medium' || t.seed <= 8);
const say = (name, ok, what) => console.log(`${ok ? 'HOLDS' : 'FAILS'}  ${name}: ${what}`);
const up = (list, who) => list.filter((t) => t[who].rode > 5 + 1e-6).length;
const down = (t, who, s) => t[who].rode <= s + 1e-6;
console.log('');
{
  const big = main.filter((t) => t.row === 'a' && t.swell === 'big'), medium = main.filter((t) => t.row === 'a' && t.swell === 'medium');
  say('1. Big, tries up at 5 s', up(big, 'living') >= up(big, 'today'), `${up(big, 'today')} > ${up(big, 'living')} of ${big.length}`);
  const less = up(medium, 'today') - up(medium, 'living');
  const waves = new Map();
  for (const t of medium) waves.set(t.wave, (waves.get(t.wave) ?? 0) + (t.living.rode > 5 + 1e-6 ? 1 : 0) - (t.today.rode > 5 + 1e-6 ? 1 : 0));
  const more = [...waves.values()].filter((x) => x > 0).length, fewer = [...waves.values()].filter((x) => x < 0).length, p = chance(fewer, more + fewer);
  say('2. Medium, tries up at 5 s', less <= 0.02 * medium.length && p >= 0.1, `${up(medium, 'today')} > ${up(medium, 'living')} of ${medium.length}, at most ${(0.02 * medium.length).toFixed(1)} fewer; by wave ${more} more, ${fewer} fewer, chance of losing ${p.toFixed(3)}, at least 0.10`);
}
const pairs = (list) => list.filter((t) => t.today.stands && t.living.stands);
const over = (name, list, s, share) => { const p = pairs(list), a = p.filter((t) => down(t, 'today', s)).length, b = p.filter((t) => down(t, 'living', s)).length; say(name, b - a <= share * p.length, `${a} > ${b} of ${p.length} pairs, at most ${(share * p.length).toFixed(1)} more`); };
for (const row of ['a', 'b']) {
  const list = main.filter((t) => t.row === row);
  if (!list.length) continue;
  over(`3. (${row}) down by 5 s`, list, 5, 0.04);
  over(`4. (${row}) down by 2 s`, list, 2, 0.03);
  const at = [0, 1].map((i) => { const d = pairs(list).filter((t) => !down(t, 'today', i + 1) && !down(t, 'living', i + 1) && t.today.nose && t.living.nose).map((t) => t.living.nose[i] - t.today.nose[i]); return { d, m: middle(d) }; });
  say(`6. (${row}) nose at 1 and 2 s`, at.every((x) => x.m >= -1), at.map((x) => `${x.m >= 0 ? '+' : ''}${x.m.toFixed(1)} (over 5 behind ${x.d.filter((v) => v < -5).length}, ahead ${x.d.filter((v) => v > 5).length}, of ${x.d.length})`).join(', '));
}
over('5. (a) from 0 m, down by 5 s', all.filter((t) => t.row === 'a' && t.near === 0 && t.seed >= 6 && t.seed <= 11), 5, 0.05);
