/** Part B of `LINE.md`: what the surfers bring to the foot of the wall, beside the found ride at its own. node foot.mjs <found.jsonl> <run.jsonl[.gz] ...> [--rides] (every ride's line as well) */
import { readFileSync } from 'node:fs';
import { group, mean, mid, readRun } from './count.mjs';

const DEG = 180 / Math.PI, f = (v, n = 1) => (v === null || v === undefined || !Number.isFinite(v) ? '-' : v.toFixed(n));
/** The numbers read at one row. Angles from straight up the wave (0) over along it (90) to straight at the beach (180), the way as the wave sees it. */
const READ = [
  ['speed through the water, m/s', (o, I) => o[I.throughWater]], ['speed over the ground, m/s', (o, I) => o[I.v]],
  ['speed as the wave sees it, m/s', (o, I) => Math.hypot(o[I.along], o[I.pace] - o[I.beach])],
  ['way as the wave sees it, from straight up it, deg', (o, I) => Math.atan2(o[I.along], o[I.pace] - o[I.beach]) * DEG],
  ['nose, from straight up the wave, deg', (o, I) => 180 - (o[I.nose] < -90 ? o[I.nose] + 360 : o[I.nose])],
  ['ahead of the white, m', (o, I) => o[I.whiteTo]], ['height of the wall there, m', (o, I) => o[I.height]], ['share', (o, I) => o[I.share], 2],
  ['up the wall, share of its height', (o, I) => o[I.high], 2], ['water under the board, deg', (o, I) => o[I.slope]],
  ['lean, deg (+ toward the wave)', (o, I) => o[I.lean]], ['deck rolled, deg (+ toward the wave)', (o, I) => o[I.roll]], ['nose up, deg', (o, I) => o[I.pitch]],
  ['body over the board, across, cm', (o, I) => 100 * o[I.bodySide]], ['the same, how fast, m/s', (o, I) => o[I.bodySideV], 2], ['body along the board, cm (+ forward)', (o, I) => 100 * o[I.bodyOn]], ['body over the board, up, cm', (o, I) => 100 * o[I.bodyUp]],
  ['deck turns, deg/s (+ toward the wave)', (o, I) => o[I.spinYaw], 0], ['weight on the feet', (o, I) => o[I.load], 2], ['balance reserve', (o, I) => o[I.reserve], 2], ['wave\'s pace, m/s', (o, I) => o[I.pace]],
];
/** The foot by `LINE.md`: the board's middle comes over it; for a board already on the wall (or a wall that grows under it), the lowest place before it climbs, from the row `from` on. */
export function footOf(rows, I, from = -Infinity) {
  const v = rows.filter((o) => o[I.tS] >= from && o[I.share] > 0.5 && o[I.toCrest] >= -0.3); if (!v.length) return undefined;
  const first = v.findIndex((o) => o[I.toFoot] <= 0); if (first < 0) return undefined;
  if (first > 0) return { row: v[first], how: 'came over it' };
  let top = 0; for (let i = 1; i < v.length; i += 1) if (v[i][I.high] > v[top][I.high]) top = i;
  let low = 0; for (let i = 1; i <= top; i += 1) if (v[i][I.high] < v[low][I.high]) low = i;
  return { row: v[low], how: top === 0 ? 'only goes down' : 'on it already' };
}
/** What came of it: how far up the nose, how high up the wall, m of it, and how long until the end. */
const after = (q, I, t) => { const v = q.live.filter((o) => o[I.tS] >= t && o[I.tS] <= t + 3), on = v.filter((o) => o[I.toCrest] >= -0.3 && o[I.toFoot] <= 0 && o[I.share] > 0.5 && o[I.over] < 0.35); return { nose: on.length ? Math.max(...on.map((o) => o[I.pitch])) : null, high: on.length ? Math.max(...on.map((o) => o[I.high])) : null, left: Math.min(q.end, q.watched) - t }; };
const sd = (v) => { const m = mean(v); return v.length > 1 ? Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1)) : NaN; };

const args = process.argv.slice(2), each = args.includes('--rides'), [foundFile, ...files] = args.filter((a) => !a.startsWith('--'));
const F = readFileSync(foundFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), FI = Object.fromEntries(F[0].cols.map((c, i) => [c, i])), found = footOf(F.filter((o) => o.kind === 'p').map((o) => o.p), FI);
const runs = files.map(readRun), all = runs.flatMap((r) => r.surfers.map((q) => ({ ...q, I: r.I }))).filter((q) => q.stood && q.side === 'on');
const kinds = [['goes along the wave', (q) => q.style.endsWith('-along')], ['the stick toward the wave, 1.5 s after the stand', (q) => q.style.endsWith('-up1.5')], ['the stick toward the wave, once the wall has come', (q) => q.style.includes('-wall+')]];
for (const size of ['big', 'medium']) for (const [name, is] of kinds) {
  const set = all.filter((q) => q.size === size && is(q)).map((q) => { const from = q.style.includes('-wall+') ? q.from : q.style.endsWith('-up1.5') ? 1.5 : -Infinity, foot = footOf(q.live, q.I, from); return foot ? { q, foot, t: foot.row[q.I.tS], ...after(q, q.I, foot.row[q.I.tS]) } : { q }; }), got = set.filter((o) => o.foot && o.foot.how !== 'only goes down');
  if (!set.length) continue;
  const waveOf = (o) => `${o.q.size} ${o.q.sea} wave ${o.q.crest}`, waves = [...group(got, waveOf).values()];
  console.log(`\n### ${size}: ${name}\n\n${set.length} rides, ${got.length} come to the foot (${got.filter((o) => o.foot.how === 'came over it').length} from in front of it, ${got.filter((o) => o.foot.how === 'on it already').length} on the wall already), on ${waves.length} waves; ${set.filter((o) => o.foot?.how === 'only goes down').length} only go down it.`);
  if (!got.length) continue;
  console.log(`After it: the nose at most ${f(mid(got.map((o) => o.nose)), 0)} deg up in the middle ride (most ${f(Math.max(...got.map((o) => o.nose ?? -99)), 0)}; past 45: ${got.filter((o) => o.nose > 45).length}, past 60: ${got.filter((o) => o.nose > 60).length}); still riding for ${f(mid(got.map((o) => o.left)))} s in the middle ride.\n`);
  console.log('| At the foot | The found ride | Here: middle | mean | spread over rides | spread over waves | least to most |\n| --- | --- | --- | --- | --- | --- | --- |');
  for (const [what, read, n = 1] of READ) { const v = got.map((o) => read(o.foot.row, o.q.I)).filter(Number.isFinite), w = waves.map((g) => mean(g.map((o) => read(o.foot.row, o.q.I)))); if (v.length) console.log(`| ${what} | ${f(read(found.row, FI), n)} | ${f(mid(v), n)} | ${f(mean(v), n)} | ${f(sd(v), n)} | ${f(sd(w), n)} | ${f(Math.min(...v), n)} to ${f(Math.max(...v), n)} |`); }
  // The three numbers that were changed by chance on the test wall (`claude/vertical-turn`, README, "The count on fresh starts"): 5 % of speed, 5 degrees of way, 30 cm from the foam.
  { const of = (n) => ({ v: got.map((o) => READ[n][1](o.foot.row, o.q.I)), w: waves.map((g) => mean(g.map((o) => READ[n][1](o.foot.row, o.q.I)))), was: READ[n][1](found.row, FI) }), a = of(0), b = of(3), c = of(5);
    console.log(`\nIn the test's own units: the spread over rides (over waves) is ${f((100 * sd(a.v)) / a.was, 0)} % (${f((100 * sd(a.w)) / a.was, 0)}) of speed, ${f(sd(b.v), 0)} deg (${f(sd(b.w), 0)}) of way, ${f(100 * sd(c.v), 0)} cm (${f(100 * sd(c.w), 0)}) from the white; put in there: 5 %, 5 deg, 30 cm. The middle ride is off the found one by ${f((100 * (mid(a.v) - a.was)) / a.was, 0)} %, ${f(mid(b.v) - b.was, 0)} deg and ${f(100 * (mid(c.v) - c.was), 0)} cm.\n`); }
  if (each) for (const o of got) console.log(`${waveOf(o)}, x ${o.q.startX} out ${o.q.startOut}, ${o.q.style}: ${o.foot.how} at ${f(o.t, 2)} s; ` + READ.slice(0, 11).map(([what, read, n = 1]) => `${what.split(',')[0]} ${f(read(o.foot.row, o.q.I), n)}`).join('; ') + `; then nose ${f(o.nose, 0)} deg, up the wall ${f(o.high, 2)}, ${f(o.left, 2)} s, ${o.q.how}`);
}
