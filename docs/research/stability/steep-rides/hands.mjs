/**
 * Which way of holding stick and R2 brings the surfer to the wall's foot as `LINE.md` asks (24 December, 20:29 UTC). node hands.mjs <run.jsonl[.gz] ...> [--waves <way,way,...>] [--json <file>] [--short]
 * One line a way, in the order of the rules; then what became of the rides (24 December, 21:25 UTC). `--waves`: for these ways every ride, wave by wave. `--short`: the one table of the README, by ride and by wave.
 */
import { writeFileSync } from 'node:fs';
import { group, mid, readRun } from './count.mjs';
import { footOf } from './footOf.mjs';
import { cause } from './why.mjs';

/** What a ride has at the foot when it arrives: through the water, m/s; the nose, degrees off the beach; ahead of the white, m. And one step of the miss for each. */
export const WANT = { speed: [6.5, Infinity, 1], nose: [50, 70, 10], white: [3, 7, 2] }, NOT_THERE = 10;
const f = (v, n = 1) => (v === null || v === undefined || !Number.isFinite(v) ? '-' : v.toFixed(n));
export function readHands(file) {
  const { surfers, I } = readRun(file);
  return surfers.filter((q) => q.stood && q.side === 'on' && (/^s[\d.]+-n\d+-(held|let)/.test(q.style) || q.style.startsWith('r2-along'))).map((q) => {
    const [way, foot = ''] = q.style.split('@'), at = footOf(q.live, I), there = at && at.how !== 'only goes down' ? at.row : undefined, row = (o) => ({ t: o[I.tS], speed: o[I.throughWater], nose: o[I.nose] < -90 ? o[I.nose] + 360 : o[I.nose], white: o[I.whiteTo], height: o[I.height], lean: o[I.lean], way: Math.atan2(o[I.along], o[I.pace] - o[I.beach]) * (180 / Math.PI), pitch: o[I.pitch], reserve: o[I.reserve] });
    const here = there && row(there), out = (v, [low, high, step]) => (v < low ? low - v : v > high ? v - high : 0) / step, has = (key) => !!here && here[key] >= WANT[key][0] && here[key] <= WANT[key][1];
    // Where the stick is let go: the first row with it back at 0 after it was over.
    const over = q.live.findIndex((o) => o[I.stick] > 0.5), gone = over < 0 ? -1 : q.live.findIndex((o, i) => i > over && o[I.stick] === 0), after = gone < 0 ? [] : q.live.slice(gone);
    const stickAt = Number(way.match(/^s([\d.]+)-/)?.[1] ?? 0.5), why = cause({ q, I }, stickAt);
    return { why: Number.isFinite(q.end) && q.end < stickAt ? 'before the stick' : why, up5: q.up(5), size: q.size, sea: q.sea, wave: q.crest, put: q.wave, x: q.startX, out: q.startOut, way, stance: foot || 'regular', wait: q.wait, end: q.end, how: q.how, came: q.came, cameAt: q.cameAt, foot: here, speed: has('speed'), nose: has('nose'), white: has('white'), arrives: has('speed') && has('nose') && has('white'),
      before: !q.came && Number.isFinite(q.end), miss: here ? Object.keys(WANT).reduce((a, key) => a + out(here[key], WANT[key]), 0) : NOT_THERE, left: here ? Math.min(q.end, q.watched) - here.t : undefined, letAt: gone < 0 ? undefined : q.live[gone][I.tS], letLean: gone < 0 ? undefined : q.live[gone][I.lean], letNose: gone < 0 ? undefined : q.live[gone][I.nose], most: after.length ? Math.max(...after.filter((o) => o[I.tS] < q.live[gone][I.tS] + 1.5).map((o) => o[I.nose])) : undefined };
  });
}
/** One way counted, and the ways in the order of the rules. */
export function countWay(way, v) {
  const at = v.filter((o) => o.foot), waves = [...group(v, (o) => `${o.size} ${o.sea}, ${o.wave}`).values()], met = waves.map((w) => w.filter((o) => o.foot)).filter((w) => w.length), byWave = (key) => mid(met.map((w) => mid(w.map((o) => o.foot[key]))));
  return { footWaves: met.length, fastest: at.length ? Math.max(...at.map((o) => o.foot.speed)) : NaN, speedWave: byWave('speed'), noseWave: byWave('nose'), beforeWaves: waves.filter((w) => w.every((o) => o.before)).length, way, rides: v.length, waves: waves.length, arriveWaves: waves.filter((w) => w.some((o) => o.arrives)).length, arrive: v.filter((o) => o.arrives).length, both: v.filter((o) => o.speed && o.nose).length, foot: at.length, speedOk: v.filter((o) => o.speed).length, noseOk: v.filter((o) => o.nose).length, whiteOk: v.filter((o) => o.white).length,
    speed: mid(at.map((o) => o.foot.speed)), nose: mid(at.map((o) => o.foot.nose)), white: mid(at.map((o) => o.foot.white)), t: mid(at.map((o) => o.foot.t)), before: v.filter((o) => o.before).length, miss: mid(v.map((o) => o.miss)), letLean: mid(v.map((o) => o.letLean).filter(Number.isFinite)), most: mid(v.map((o) => o.most).filter(Number.isFinite)) };
}
const FALLS = ['before the stick', 'first turn', 'white water', 'the wall', 'past 90 degrees', 'something else'];
export const order = (a, b) => b.arriveWaves - a.arriveWaves || b.arrive - a.arrive || b.both - a.both || a.miss - b.miss;

if (process.argv[1]?.endsWith('hands.mjs')) {
  const args = process.argv.slice(2), take = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; }, each = take('--waves')?.split(','), json = take('--json'), short = args.includes('--short') && args.splice(args.indexOf('--short'), 1).length > 0, all = args.flatMap(readHands);
  if (json) writeFileSync(json, all.map((o) => JSON.stringify(o)).join('\n') + '\n');
  for (const [name, set] of group(all, (o) => `${o.size}, ${o.stance}, ${o.out} m out`)) {
    const seas = [...new Set(set.map((o) => o.sea))].join(' and '), ways = [...group(set, (o) => o.way)].map(([way, v]) => countWay(way, v)).sort(order);
    if (short) {
      console.log(`\n${name}, seas ${seas}:\n\n| Way | Arrive as asked: rides | waves | Come to the foot: rides | waves | Speed there, middle of the rides (of the waves), m/s | fastest | Nose there, degrees off the beach | Down before the wall: rides | waves with nobody else |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |`);
      for (const c of ways) console.log(`| ${c.way} | ${c.arrive} of ${c.rides} | ${c.arriveWaves} of ${c.waves} | ${c.foot} | ${c.footWaves} | ${f(c.speed)} (${f(c.speedWave)}) | ${f(c.fastest)} | ${f(c.nose, 0)} (${f(c.noseWave, 0)}) | ${c.before} | ${c.beforeWaves} |`);
      continue;
    }
    console.log(`\n### ${name} (seas ${seas})\n\n| Way | Rides | Arrive, rides | on waves | Come to the foot | at the foot: m/s, middle | nose off the beach, deg | ahead of the white, m | s after the stand | speed right | nose right | place right | Down before the wall | Lean when let go, deg | Nose at most in the 1.5 s after | Miss, middle |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |`);
    for (const c of ways) console.log(`| ${c.way} | ${c.rides} | ${c.arrive} | ${c.arriveWaves} of ${c.waves} | ${c.foot} | ${f(c.speed)} | ${f(c.nose, 0)} | ${f(c.white)} | ${f(c.t)} | ${c.speedOk} | ${c.noseOk} | ${c.whiteOk} | ${c.before} | ${f(c.letLean, 0)} | ${f(c.most, 0)} | ${f(c.miss)} |`);
    console.log(`\nWhat became of them, ${name}:\n\n| Way | Rides | Up when the wall comes | on waves | Up 5 s after the stand | Down: ${FALLS.join(' | ')} |\n| --- | --- | --- | --- | --- |${FALLS.map(() => ' --- |').join('')}`);
    for (const { way } of ways) { const v = set.filter((o) => o.way === way), met = v.filter((o) => o.came); console.log(`| ${way} | ${v.length} | ${met.length} | ${new Set(met.map((o) => `${o.sea}, ${o.wave}`)).size} | ${v.filter((o) => o.up5).length} | ${FALLS.map((c) => v.filter((o) => o.why === c).length).join(' | ')} |`); }
  }
  if (each) for (const way of each) { console.log(`\n${way}`); for (const o of all.filter((q) => q.way === way).sort((a, b) => (a.size < b.size ? -1 : a.size > b.size ? 1 : a.sea - b.sea || a.wave - b.wave || b.x - a.x))) console.log(`  ${o.size} ${o.sea}, ${o.wave} x ${o.x} ${o.stance}: ${o.arrives ? 'ARRIVES ' : ''}${o.foot ? `foot at ${f(o.foot.t, 2)} s, ${f(o.foot.speed)} m/s, nose ${f(o.foot.nose, 0)}, ${f(o.foot.white)} m ahead of the white, wall ${f(o.foot.height)} m, way ${f(o.foot.way, 0)}, then ${f(o.left, 2)} s` : o.before ? 'down before the wall' : 'not at the foot'}; ends ${f(o.end, 2)} (${o.how}); let go at ${f(o.letAt, 2)} s, nose ${f(o.letNose, 0)}, lean ${f(o.letLean, 0)}, then at most ${f(o.most, 0)}`); }
}
