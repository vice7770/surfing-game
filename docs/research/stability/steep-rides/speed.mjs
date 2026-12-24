/**
 * Why the speed is missing at the wall's foot: node speed.mjs <run.jsonl[.gz] ...>. For each way of holding stick and R2: until when the board makes 6.5 m/s or more through the water (up to the foot, or the end of the ride), when the wall comes to the surfer,
 * and when its foot does; then the speed of the surfers who still go straight in beside that of those who turn at 0.5 s. Seconds after the stand; the middle of the rides, and in brackets the middle of the waves.
 */
import { group, mid, readRun } from './count.mjs';
import { WANT, readHands } from './hands.mjs';

const f = (v, n = 2) => (Number.isFinite(v) ? v.toFixed(n) : '-'), FAST = WANT.speed[0];
const all = process.argv.slice(2).flatMap((file) => {
  const { surfers, I } = readRun(file), H = readHands(file);
  return surfers.filter((q) => q.stood && q.side === 'on').flatMap((q) => {
    const h = H.find((o) => `${o.way}${o.stance === 'regular' ? '' : `@${o.stance}`}` === q.style && o.put === q.wave && o.x === q.startX && o.out === q.startOut); if (!h) return [];
    const last = q.live.findLast((o) => o[I.throughWater] >= FAST && (!h.foot || o[I.tS] <= h.foot.t));
    return [{ way: q.style, wave: `${q.size} ${q.sea}, ${q.crest}`, fast: last ? last[I.tS] : 0, came: q.cameAt, foot: h.foot?.t, at: (s, c) => q.live.find((o) => Math.abs(o[I.tS] - s) < 0.02)?.[I[c]] }];
  });
});
const both = (v, key) => (v.length ? `${f(mid(v.map(key)))} (${f(mid([...group(v, (o) => o.wave).values()].map((w) => mid(w.map(key)))))})` : '-');
console.log(`| Way | ${FAST} m/s until, s | latest | the wall comes, s (rides) | its foot, s (rides) | soonest | the foot comes later than the speed ends by, s | least |\n| --- | --- | --- | --- | --- | --- | --- | --- |`);
for (const [way, v] of group(all, (o) => o.way)) {
  const met = v.filter((o) => o.came !== null), at = v.filter((o) => o.foot !== undefined);
  console.log(`| ${way} | ${both(v, (o) => o.fast)} | ${f(Math.max(...v.map((o) => o.fast)))} | ${both(met, (o) => o.came)}, ${met.length} | ${both(at, (o) => o.foot)}, ${at.length} | ${at.length ? f(Math.min(...at.map((o) => o.foot))) : '-'} | ${both(at, (o) => o.foot - o.fast)} | ${at.length ? f(Math.min(...at.map((o) => o.foot - o.fast))) : '-'} |`);
}
const S = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], row = (name, v, c) => { const w = S.map((s) => v.map((o) => o.at(s, c)).filter((x) => x !== undefined && x !== null)); console.log(`| ${name} | ${w.map((x) => (x.length ? `${f(mid(x), 1)} (${x.length})` : '-')).join(' | ')} |`); };
console.log(`\n| s after the stand (rides still up) | ${S.join(' | ')} |\n| --- |${S.map(() => ' --- |').join('')}`);
for (const [name, way] of [['straight in until 2.0 s', 's2.0-n25-held'], ['the stick at 0.5 s, let go at 25 degrees', 's0.5-n25-held']]) { const v = all.filter((o) => o.way === way); if (!v.length) continue; row(`${name}: through the water, m/s`, v, 'throughWater'); row(`${name}: ahead of the crest, m`, v, 'ahead'); }
row('the wave\'s own speed there, m/s', all.filter((o) => o.way === 's2.0-n25-held'), 'crestSpeed');
