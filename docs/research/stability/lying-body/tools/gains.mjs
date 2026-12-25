/**
 * The count for `?lyingGains=legs` (`DESIGN.md`, 'The gains by the legs while R2 is held'), by the lines written there before the first ride was read.
 *
 *   node gains.mjs <rides.jsonl>...            the count
 *   node gains.mjs same <rides.jsonl>...       are the rides of `bg` and `b`, and of `g` and today, the same to the last bit?
 *
 * The files are `lying-probe.ts`'s lines (`OUT=….jsonl`). A pair: one start of one wave and one side, on which today's surfer, the living body and the
 * living body with the switch all stand up. A ride counts once. Files whose name holds `home` count for the owner's start (0 m) alone.
 */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

/** Where the quaternion is in the trace: `TRACE` begins `t,phase,att,steer,bq.x,bq.y,bq.z,bq.w`. */
const Q = [4, 5, 6, 7];
const args = process.argv.slice(2);
const same = args[0] === 'same';
const rides = [];
for (const file of same ? args.slice(1) : args) {
  const lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const end = lines.find((l) => l.kind === 'end');
  if (!end) { console.log(`${basename(file)}: not finished, left out`); continue; }
  const sea = `${end.swell}${end.seed}`;
  for (const l of lines) if (l.kind === 'ride') rides.push({ ...l, sea, home: /home/.test(basename(file)) });
}
const body = (name) => /(b\d*|b?g)?$/.exec(name)[0];
const script = (r) => r.name.slice(0, r.name.length - body(r.name).length);

if (same) {
  for (const [a, b] of [['bg', 'b'], ['g', '']]) {
    const left = rides.filter((r) => body(r.name) === a), kinds = new Map();
    for (const r of left) {
      const other = rides.find((x) => x.sea === r.sea && x.wave === r.wave && script(x) === script(r) && body(x.name) === b);
      if (!other) continue;
      const kind = `${a} beside ${b || 'today'}, ${script(r).replace(/\d+/, '')}`;
      const k = kinds.get(kind) ?? kinds.set(kind, { rides: 0, stood: 0, turned: 0, same: 0 }).get(kind);
      k.rides += 1; k.stood += r.standAt !== null ? 1 : 0; k.same += r.bits === other.bits && r.rows === other.rows && r.fellAt === other.fellAt ? 1 : 0;
      const n = r.trace ? noses(r).at(-1) : 0;
      k.turned += Math.abs(n) > 20 ? 1 : 0;
    }
    for (const [kind, k] of kinds) console.log(`${kind}: ${k.same} of ${k.rides} the same to the last bit (${k.stood} stood up, ${k.turned} turned the nose over 20 degrees)`);
  }
  process.exit(0);
}

/** The nose from the stand on, degrees, + to the side of the stick. */
function noses(r) {
  const d = script(r).endsWith('L') ? 1 : -1, out = [];
  let was = 0, turned = 0;
  r.trace.forEach((row, n) => {
    const [x, y, z, w] = Q.map((i) => row[i]);
    const yaw = (Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * 180) / Math.PI;
    if (n) { let step = yaw - was; if (step > 180) step -= 360; if (step < -180) step += 360; turned += step; }
    was = yaw;
    out.push(d * turned);
  });
  return out;
}
const fall = (r) => (r.fellAt === null ? Infinity : r.fellAt - r.standAt);
const down = (r, s) => fall(r) <= s + 1e-6;
const middle = (v) => { const s = [...v].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
/** One-sided chance of at least `k` of `n` at even odds. */
const chance = (k, n) => { let p = 0; for (let i = k; i <= n; i += 1) { let c = 1; for (let j = 0; j < i; j += 1) c = (c * (n - j)) / (j + 1); p += c / 2 ** n; } return n ? p : 1; };
const signed = (x) => `${x >= 0 ? '+' : ''}${x.toFixed(1)}`;

function count(title, list, { extra, five }) {
  const by = new Map();
  for (const r of list) (by.get(`${r.sea}|${r.wave}|${script(r)}`) ?? by.set(`${r.sea}|${r.wave}|${script(r)}`, {}).get(`${r.sea}|${r.wave}|${script(r)}`))[body(r.name) || 'today'] = r;
  const all = [...by].filter(([, p]) => p.today && p.b && p.bg);
  const pairs = all.filter(([, p]) => p.today.standAt !== null && p.b.standAt !== null && p.bg.standAt !== null);
  const n = pairs.length, starts = new Set(pairs.map(([k]) => k.replace(/n?[LR]$/, ''))), waves = new Set(pairs.map(([k]) => k.split('|').slice(0, 2).join('|')));
  const lone = all.filter(([, p]) => (p.today.standAt !== null) !== (p.b.standAt !== null));
  console.log(`\n== ${title}: ${n} pairs, ${starts.size} starts, ${waves.size} waves (of ${all.length} tries; only one of the two bodies stood up in ${lone.length}: today's ${lone.filter(([, p]) => p.today.standAt !== null).length}, the living ${lone.filter(([, p]) => p.b.standAt !== null).length})`);
  if (!n) return;
  const falls = (who, s) => pairs.filter(([, p]) => down(p[who], s)).length;
  const starters = (a, b, s, place = (k) => k.replace(/n?[LR]$/, '')) => {
    const d = new Map();
    for (const [k, p] of pairs) { const at = place(k); d.set(at, (d.get(at) ?? 0) + (down(p[b], s) ? 1 : 0) - (down(p[a], s) ? 1 : 0)); }
    const more = [...d.values()].filter((x) => x > 0).length, fewer = [...d.values()].filter((x) => x < 0).length;
    return `${more} more, ${fewer} fewer, ${chance(Math.max(more, fewer), more + fewer).toFixed(3)}`;
  };
  for (const s of [2, 5]) console.log(`down by ${s} s: today ${falls('today', s)}, living ${falls('b', s)}, with the switch ${falls('bg', s)} | by start, switch against today: ${starters('today', 'bg', s)}; switch against living: ${starters('b', 'bg', s)}`);
  // Added after the rides were read, at the coordinator's asking: the same by wave, the living body against today's, and the starts on which only the living body stood up.
  const wave = (k) => k.split('|').slice(0, 2).join('|');
  for (const s of [2, 5]) console.log(`  by wave at ${s} s: switch against today ${starters('today', 'bg', s, wave)}; switch against living ${starters('b', 'bg', s, wave)}; living against today by wave ${starters('today', 'b', s, wave)}, by start ${starters('today', 'b', s)}`);
  const only = lone.filter(([, p]) => p.b.standAt !== null && p.bg.standAt !== null);
  console.log(`  where only the living body stood up (${only.length}): down by 5 s ${only.filter(([, p]) => down(p.b, 5)).length}, with the switch ${only.filter(([, p]) => down(p.bg, 5)).length}; nobody stood up in ${all.length - n - lone.length}`);
  const spread = {};
  for (const who of ['b', 'bg']) for (const s of [1, 2, 5]) {
    const at = Math.round(s * 60) - 1;
    const d = pairs.filter(([, p]) => !down(p.today, s) && !down(p[who], s)).map(([, p]) => { const a = noses(p.today), b = noses(p[who]); return b[Math.min(at, b.length - 1)] - a[Math.min(at, a.length - 1)]; });
    spread[`${who}${s}`] = { n: d.length, middle: middle(d), behind: d.filter((x) => x < -5).length, ahead: d.filter((x) => x > 5).length };
    console.log(`nose at ${s} s, ${who === 'b' ? 'living' : 'with the switch'} against today: middle ${signed(middle(d))}, average ${signed(mean(d))}, over 5 behind ${spread[`${who}${s}`].behind}, over 5 ahead ${spread[`${who}${s}`].ahead}, of ${d.length}`);
  }
  // The lines. "3 of 126" for the pairs there are, rounded down.
  const may = (of126) => Math.floor((of126 * n) / 126 + 1e-9), said = (ok) => (ok ? 'KEPT' : 'FAILS');
  if (five) {
    const over = falls('bg', 5) - falls('today', 5), lim = Math.floor((2 * n) / 40 + 1e-9);
    console.log(`LINE down by 5 s from 0 m: ${over} more than today, at most ${lim}: ${said(over <= lim)}`);
  }
  if (!extra) return;
  const more5 = falls('bg', 5) - falls('today', 5), more2 = falls('bg', 2) - falls('today', 2), was = falls('b', 5) - falls('today', 5);
  console.log(`LINE down by 5 s: ${more5} more than today, at most ${may(3)}: ${said(more5 <= may(3))}`);
  console.log(was > 0 ? `LINE half of the living body's ${was} extra falls gone: ${was - more5} gone: ${said(2 * (was - more5) >= was)}` : `LINE half of the extra falls gone: the living body has none here (${was}), so it can't be judged`);
  console.log(`LINE down by 2 s: ${more2} more than today, at most ${may(3)}: ${said(more2 <= may(3))}`);
  console.log(`LINE nose, middle at most 1 degree behind: ${[1, 2, 5].map((s) => signed(spread[`bg${s}`].middle)).join(', ')}: ${said([1, 2, 5].every((s) => spread[`bg${s}`].middle >= -1))}`);
  console.log(`LINE spread at 2 s: ${spread.bg2.behind} behind, ${spread.bg2.ahead} ahead, at most ${may(10)} more behind: ${said(spread.bg2.behind - spread.bg2.ahead <= may(10))}`);
  for (const [k, p] of pairs) if (down(p.bg, 5) && !down(p.today, 5)) console.log(`  falls with the switch and not today: ${k.replaceAll('|', ' ')} at ${fall(p.bg).toFixed(2)} s, ${p.bg.cause}${down(p.b, 5) ? '' : ' (nor without the switch)'}`);
}
const row = (home, now) => rides.filter((r) => (home === undefined || r.home === home) && /^compress/.test(r.name) && /n[LR]$/.test(script(r)) === now);
const zero = (list) => list.filter((r) => /^compressn?[LR]$/.test(script(r)));
count('(a) R2 from 0.2 s, the stick 0.2 to 1.2 s', row(false, false), { extra: true });
count('(b) R2 and the stick at the stand', row(false, true), { extra: true });
count('(c) the owner\'s start, 0 m, row (a), all seas', zero(row(undefined, false)), { five: true });
count('0 m, row (b), all seas (no line of its own)', zero(row(undefined, true)), {});
