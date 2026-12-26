/**
 * Dev only: a stored ride of the turn at the top on the game's own running sea, as the page rides it (`src/dev/foundRide.ts`), without pictures, held against the bench tick by tick.
 * Env: ADDRESS (a file), RIDE (what `bench.ts` wrote), OUT (a JSON file: the ride with the rows the film's cameras and the page's check go by), MODE (`table`, `plan`).
 */
import '../stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { FoundHand, placementOf } from '../../src/dev/foundRide';
import { SurfZoneRunner } from '../../src/wave/SurfZoneRunner';
import { NX, NZ, waterRound } from '../surf-film/waterRound';

type Any = any;
const E = process.env, STEP = 1 / 60, IDLE = { paddle: false, popUp: false, steer: 0, retry: false } as Any, DEG = 180 / Math.PI;
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const ride = JSON.parse(readFileSync(E.RIDE!, 'utf8')), modes = (E.MODE ?? (ride.found.table ? 'table' : 'plan')).split(',');
const build = (): SurfZoneRunner => new SurfZoneRunner({ ...ride.config, compute: 'cpu' }, { rider: true, stance: 'regular' } as Any);
for (const mode of modes) {
  const runner = build(), { solver } = runner.simulation, bench = ride.bench[mode]; const [, x0, , z0] = ride.bench.plan.rows[0]; while (solver.time < ride.found.at.moment - 1.5 * STEP) runner.advance(1, IDLE);
  runner.advance(1, { ...IDLE, place: placementOf(ride.found, x0, z0, ride.way) } as Any);
  const hand = new FoundHand(runner, ride.found, mode === 'table'), wide: number[][] = [], grids: ReturnType<typeof waterRound>[] = [];
  /** Along from the white's end, up from the wall's foot, ahead of the crest, m, as the bench tells them. */
  const told = (): number[] => { const { along, ahead, face, session } = (hand as Any).ride, c = session.board.centerOfMass; face.highOf(c.x, 0); return [along, c.y - face.low, ahead]; };
  const say = (): void => { const { board, rider } = (runner as Any).session, c = board.centerOfMass, q = board.orientation, b = rider.position; wide.push([solver.time - ride.found.at.moment, c.x, c.y, c.z, q.x, q.y, q.z, q.w, b.x, b.y, b.z, ...told()]); };
  say(); console.log(`${mode}: sea at ${solver.time.toFixed(4)}, white's end ${hand.wall.front.toFixed(3)} (bench ${ride.front.toFixed(3)}), way ${hand.wall.way}`);
  for (let n = 0; n < 480 && !(hand.fellAt !== undefined && solver.time - ride.found.at.moment > hand.fellAt + 2); n += 1) { runner.advance(1, IDLE); say(); if (n % 6 === 0) grids.push(waterRound(runner, hand.rows[n])); }
  /** Apart from the bench: the board's place, m, the way its nose points and its deck's tilt, deg, and the body's place, m. */
  const apart = (n: number): number[] => { const a = wide[n], b = bench.rows[n], turn = (q: number[], v: number[]): number[] => { const [x, y, z, w] = q, [i, j, k] = v, tx = 2 * (y * k - z * j), ty = 2 * (z * i - x * k), tz = 2 * (x * j - y * i); return [i + w * tx + y * tz - z * ty, j + w * ty + z * tx - x * tz, k + w * tz + x * ty - y * tx]; }, angle = (v: number[]): number => { const p = turn(a.slice(4, 8), v), q = turn(b.slice(4, 8), v); return Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])) * DEG; }; return [Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]), angle([0, 0, 1]), angle([0, 1, 0]), Math.hypot(a[8] - b[8], a[9] - b[9], a[10] - b[10])]; };
  const nose = (a: number[]): number => Math.asin(Math.max(-1, Math.min(1, 2 * (a[5] * a[6] - a[7] * a[4])))) * DEG;
  const pair = (n: number, i: number): string => `${wide[n][i].toFixed(2)}/${bench.rows[n][i].toFixed(2)}`;
  for (let n = 0; n < Math.min(wide.length, bench.rows.length); n += 6) { const [p, i, j, b] = apart(n), o = hand.told[n]?.off; console.log(`${(n * STEP).toFixed(1)} s: board apart ${(p * 100).toFixed(1)} cm, nose ${i.toFixed(1)} deg, deck ${j.toFixed(1)} deg, body ${(b * 100).toFixed(1)} cm; nose up ${nose(wide[n]).toFixed(0)}/${nose(bench.rows[n]).toFixed(0)}, on the wave along ${pair(n, 11)}, up ${pair(n, 12)}, ahead ${pair(n, 13)}${o ? `, most off ${Math.max(...o.map(Math.abs)).toFixed(1)}` : ''}`); }
  console.log(`${mode}: ${hand.fellAt === undefined ? 'up at the end' : `falls at ${hand.fellAt.toFixed(2)} (${hand.cause})`}; bench ${bench.fell === undefined ? 'up' : bench.fell.toFixed(2)}`);
  if (E.OUT) writeFileSync(E.OUT.replace('.json', `.${mode}.json`), JSON.stringify({ ...ride, mode, name: `turn.${mode}`, stand: 0, fell: hand.fellAt, cause: hand.cause, size: [NX, NZ], grids, rows: hand.rows, wide, told: hand.told }));
}
