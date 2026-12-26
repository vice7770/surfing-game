/**
 * A found ride in the game's own running sea, the surfer pushing the water (`src/dev/foundRide.ts`, as the page rides it), and that sea kept step by step as it comes to the surfer, with all that the earlier pushes left (`seaKeep.ts`): so a ride that falls on pushed water can be made better on pushed water (`SEA`, `KEEPWAVE`), and ridden again.
 *   env ADDRESS=<file> RIDE=<what scripts/turn-film/bench.ts wrote> MODE=table|plan SWELL=big SEED=1 KEEP=<folder/name> [BEFORE=0.4 FOR=8: the piece, s from the ride's beginning] [Z='[[sea time, z], …]': the window's middle] OUT=<json> node dist/turn-film/liveKeep.mjs
 * It needs `src/dev/foundRide.ts` of `claude/turn-film`: build it in a checkout that has both branches (HANDOVER.md).
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { FoundHand, placementOf } from '../../../../src/dev/foundRide';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { Keeper } from './seaKeep';
import { standsUntil } from './wholeRide';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, IDLE = { paddle: false, popUp: false, steer: 0, retry: false } as Any, began = Date.now();
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const ride = JSON.parse(readFileSync(E.RIDE!, 'utf8')) as Any, mode = E.MODE ?? (ride.found.table ? 'table' : 'plan'), moment = ride.found.at.moment as number, runner = new SurfZoneRunner({ ...ride.config, compute: 'cpu' }, { rider: true, stance: 'regular' } as Any), sim = runner.simulation, { solver } = sim, [, x0, , z0] = ride.bench.plan.rows[0];
const middle = JSON.parse(E.Z ?? 'null') as [number, number][] | null, pace = -5, zOf = (t: number): number => { if (!middle) return z0 - pace * (t - moment); let i = 1; while (i < middle.length - 1 && middle[i][0] < t) i += 1; const [t0, a] = middle[i - 1], [t1, b] = middle[i]; return a + ((b - a) * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))); };
let keeper: Keeper | undefined; const keep = (): void => { if (!E.KEEP || solver.time < moment - Number(E.BEFORE ?? 0.4)) return; keeper ??= new Keeper(sim, E.KEEP, 'pushed', E.SWELL ?? 'big', Number(E.SEED ?? 1), true); const z = zOf(solver.time); keeper.frame(-75, 65, z - 26, z + 44); };
// Between the water's step and the surfer's: before this tick's push, as the surfer finds it. The tick the ride starts at is kept after it: the surfer of the page's own placing has pushed that water, and the ride's is put on it so (a board that is placed takes the flow with it).
const ownStep = sim.step.bind(sim); let placing = false; (sim as Any).step = (dt: number): void => { ownStep(dt); if (!placing) keep(); };
while (solver.time < moment - 1.5 * STEP) runner.advance(1, IDLE);
placing = true; runner.advance(1, { ...IDLE, place: placementOf(ride.found, x0, z0, ride.way) } as Any); placing = false; keep();
const hand = new FoundHand(runner, ride.found, mode === 'table'), rows: number[][] = [], Rt = runner as Any;
/** Lean, deck and what the balance has left, as LINE.md's stricter "up" asks for them. */
const stand: Any[] = [], off = (x: number, y: number, z: number): number => (Math.acos(Math.max(-1, Math.min(1, y / (Math.hypot(x, y, z) || 1)))) * 180) / Math.PI;
const say = (): void => { const { board, rider } = Rt.session, c = board.centerOfMass, q = board.orientation, b = rider.position, { along, ahead, face } = (hand as Any).ride; face.highOf(c.x, 0); rows.push([solver.time - moment, c.x, c.y, c.z, q.x, q.y, q.z, q.w, b.x, b.y, b.z, along, c.y - face.low, ahead]); const f = rider.baseWorld; stand.push({ t: solver.time - moment, lean: off(b.x - f.x, b.y - f.y, b.z - f.z), deck: off(0, 1 - 2 * (q.x * q.x + q.z * q.z), Math.sqrt(Math.max(0, 1 - (1 - 2 * (q.x * q.x + q.z * q.z)) ** 2))), left: rider.balanceReserve }); };
say(); console.log(`${((Date.now() - began) / 60000).toFixed(1)} min, ${mode}: the sea at ${solver.time.toFixed(4)} s, the white's end ${hand.wall.front.toFixed(3)} (bench ${ride.front.toFixed(3)}), the wall's number ${hand.wall.id}`);
for (let n = 0; n < Number(E.FOR ?? 8) * 60; n += 1) { runner.advance(1, IDLE); say(); }
keeper?.close(); const nose = (a: number[]): number => (Math.asin(Math.max(-1, Math.min(1, 2 * (a[5] * a[6] - a[7] * a[4])))) * 180) / Math.PI, bench = ride.bench[mode];
for (let n = 0; n < rows.length; n += 12) { const a = rows[n], b = bench.rows[n]; console.log(`${(n * STEP).toFixed(1)} s: nose up ${nose(a).toFixed(0)}${b ? ` (bench ${nose(b).toFixed(0)}, ${(100 * Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3])).toFixed(1)} cm away)` : ''}, along ${a[11].toFixed(2)}, up ${a[12].toFixed(2)}, ahead ${a[13].toFixed(2)}`); if (hand.fellAt !== undefined && n * STEP > hand.fellAt + 0.5) break; }
let top = 0; rows.forEach((a, n) => { if (nose(a) > nose(rows[top]) && (hand.fellAt === undefined || n * STEP < hand.fellAt)) top = n; });
console.log(`${mode}: ${hand.fellAt === undefined ? 'up at the end' : `falls at ${hand.fellAt.toFixed(2)} s (${hand.cause})`}; highest nose ${nose(rows[top]).toFixed(0)} at ${(top * STEP).toFixed(2)} s; bench ${bench.fell === undefined ? 'up' : `falls at ${bench.fell.toFixed(2)}`}; ${((Date.now() - began) / 60000).toFixed(1)} min${keeper ? `, ${keeper.head.frames.length} steps kept, ${(keeper.head.bytes / 1e6).toFixed(0)} MB` : ''}`);
const until = stand.filter((q) => hand.fellAt === undefined || q.t < hand.fellAt - 1e-6), stops = standsUntil(until, top * STEP), last = until[until.length - 1].t; console.log(`after the highest nose: stands ${((stops ?? last) - top * STEP).toFixed(2)} s${stops === undefined ? ' (to the end)' : ''} by the stricter line, ${((hand.fellAt ?? last) - top * STEP).toFixed(2)} s by the game's fall`);
for (let n = top + 60; n < until.length; n += 12) console.log(`   ${((n - top) * STEP).toFixed(1)} s after: lean ${until[n].lean.toFixed(0)}, deck ${until[n].deck.toFixed(0)}, reserve ${until[n].left.toFixed(2)}`);
if (E.OUT) writeFileSync(E.OUT, JSON.stringify({ mode, stands: (stops ?? last) - top * STEP, stand, fell: hand.fellAt, cause: hand.cause, top: top * STEP, nose: nose(rows[top]), rows, told: hand.told }));
