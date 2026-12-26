/**
 * The film file of a ride on a kept piece of the sea (`exactSea.ts`), as `scripts/turn-film/bench.ts` of `claude/turn-film` writes it for a recorded wave: the ride, its table, the sea's settings, and what surfer and board did tick by tick with the table and without. The table is given the wall's own height.
 *   env ADDRESS=<file> SEA= KEEPWAVE= SWELL= SEED= RIDE=<jsonl> [LINE=0] [TABLE=<table.json>] OUT=<film.json> node filmOf.mjs
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { EASIER, judge, recorded, rideOf, wallOf, waveOf, type Any, type Wall } from './wholeRide';
import { answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import type { FaceRide } from '../../../../src/dev/faceRide';

exactSea();
const E = process.env, line = JSON.parse(readFileSync(E.RIDE!, 'utf8').trim().split('\n')[Number(E.LINE ?? 0)]), at = wallOf(line) as Wall;
if (!recorded(at)) throw new Error('This ride is not on a recorded wave');
const T: Any = E.TABLE ? JSON.parse(readFileSync(E.TABLE, 'utf8')) : undefined, table = T && ({ ...T, S: Float64Array.from(T.S), K: Float64Array.from(T.K), n: T.n ?? 37 } as Answers);
/** One ride: x, y, z of the board, its lie, the body's middle, along from the white, up from the foot and ahead of the crest, tick by tick, in the sea's own places. */
function ridden(with_: boolean): Any {
  const rows: number[][] = [], r = (v: number): number => Math.round(v * 1e5) / 1e5;
  const g = answered(rideOf(line.spec), at, with_ ? table : undefined, { stay: 4, at: { tick: 0, change: (run: FaceRide) => {
    const face = run.face as Any, own = run.step.bind(run), say = (): void => { const { board, rider } = run.session as Any, c = board.centerOfMass, q = board.orientation, b = rider.position; face.highOf(c.x, 0); rows.push([run.time, c.x + face.x0, c.y, c.z + face.z0, q.x, q.y, q.z, q.w, b.x + face.x0, b.y, b.z + face.z0, run.along, c.y - face.low, run.ahead].map(r)); };
    say(); run.step = (): void => { own(); say(); };
  } } });
  return { fell: g.fell, why: g.why, judged: judge(g as Any, EASIER), rows };
}
const wave = waveOf(at)!, settings = physicalSettingsFor('canyon', { swell: E.SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any); wave.seek(at.moment); const crest = wave.crestAt(wave.front + wave.way), high = at.high ?? wave.highAt(wave.front + wave.way), { front, way } = wave;
const search = (globalThis as Any).location; search.search = readFileSync(E.ADDRESS!, 'utf8').trim(); const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED), true), compute: 'cpu' };
const plan = ridden(false), full = table ? ridden(true) : undefined;
writeFileSync(E.OUT!, JSON.stringify({ found: { at: { moment: at.moment, high }, spec: line.spec, crest, ...(T ? { table: { ...T, n: T.n ?? 37, high } } : {}) }, swell: E.SWELL, seed: Number(E.SEED), config, placed: at.moment, front, way, bench: { plan, ...(full ? { table: full } : {}) } }));
for (const [name, g] of Object.entries({ plan, ...(full ? { table: full } : {}) })) console.log(`bench, ${name}: ${g.rows.length} ticks, ${g.fell === undefined ? 'up at the end' : `falls at ${g.fell.toFixed(2)} (${g.why})`}, ${JSON.stringify(g.judged)}`);
