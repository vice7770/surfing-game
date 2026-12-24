/**
 * Dev only (step 3): rides plans of the stiff surfer again and writes the board's whole path, tick by tick, with what the deck gives the body and what the outside hand had to add, for `scripts/vertical-turn-means.mjs`.
 *   env ADDRESS=<file> FROM=<jsonl of rides, one a line with its `spec`> PART=0/2 OUT=<jsonl> node dist/scripts/vertical-turn-path.mjs
 */
import './stability-location';
import { readAddress } from './stability-address';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { createWaterSample } from '../src/physics/SurfWater';
import { RIDER_KEYS } from '../src/dev/faceRide';
import { StiffRide, compressed } from '../src/dev/stiffRide';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 4): number => Math.round(x * 10 ** d) / 10 ** d, STEP = 1 / 60, G = 9.81;
if (process.env.FROM) (globalThis as { location?: { search: string } }).location = { search: readAddress(process.env.ADDRESS!, process.env.EXTRA ?? '') };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
/** The turning inertia of the body's masses about their own middle, in the board's axes, kg m2: row by row; with the hips' twist (`lower`) only the legs' share of it, as in the ride. */
function own(at: Vector3, stand?: string, lower?: number): number[] {
  const I = [0, 0, 0, 0, 0, 0, 0, 0, 0], near = lower ? Math.sqrt(lower / compressed(options).reduce((a, { mass, point }) => a + mass * (point.z - at.z) ** 2, 0)) : 1;
  for (const { mass, point } of compressed(options)) { const p = [point.x - at.x, (stand === 'force' || stand === 'feet' ? 0.07 : point.y) - at.y, near * (point.z - at.z)], s = p[0] ** 2 + p[1] ** 2 + p[2] ** 2; for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) I[i * 3 + j] += mass * ((i === j ? s : 0) - p[i] * p[j]); }
  return I.map((x) => r(x));
}
const wave = await recordedWave();
const w = createWaterSample(), at = new Vector3(), v = new Vector3(), before = new Vector3();
/** One ride again, with everything about its way at every tick. */
export function pathOf(o: Any, n = 0): Any {
  const run = new StiffRide(o.spec, options, wave), { board, face, water } = run, ticks: number[][] = [];
  const seconds = Math.min(o.lastT ?? 5, (o.best?.t ?? 3) + (o.clear > 1.5 ? 2.7 : 1.6));
  for (let k = 0; k < seconds * 60; k += 1) {
    board.toWorld(run.middle, at); board.velocityAt(at, before);
    const gave = { ...run.gave };
    run.step();
    const c = board.position, q = board.orientation, s = board.angularVelocity;
    board.toWorld(run.middle, at); board.velocityAt(at, v);
    // The push of the deck on the body in this tick, m/s2 (a mean over the tick, not smoothed), in the world.
    const push = v.clone().sub(before).divideScalar(STEP); push.y += G;
    water.sampleAt(c.x, c.y, c.z, w);
    const own = board.velocityAt(c, before);
    ticks.push([run.time, c.x, c.y, c.z, q.x, q.y, q.z, q.w, own.x, own.y, own.z, s.x, s.y, s.z, push.x, push.y, push.z, (run.gave.roll - gave.roll) / STEP, (run.gave.nod - gave.nod) / STEP, (run.gave.throw - gave.throw) / STEP,
      w.normalX, w.normalY, w.normalZ, w.flowX, w.flowY, w.flowZ, run.turned, run.ahead, run.along, (w.surfaceY - c.y) / Math.max(0.05, w.normalY), run.roll, run.stage, run.high, run.coil, run.coilPush].map((x) => r(x)));
  }
  return { n, name: o.name, ...(o.paper ? { paper: o.paper } : {}), spec: wave ? { ...o.spec, side: run.side } : o.spec, foot: o.foot, best: o.best, down: o.down, after: o.after, half: o.half, low: o.low, most: o.most, height: face.height, middle: [run.middle.x, run.middle.y, run.middle.z], tall: run.tall, inertia: own(run.middle, o.spec.stand, o.spec.coil?.lower), ticks };
}

if (process.env.FROM) {
  const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), OUT = process.env.OUT!;
  writeFileSync(OUT, '');
  readFileSync(process.env.FROM, 'utf8').trim().split('\n').forEach((line, n) => { if (n % of === part) appendFileSync(OUT, `${JSON.stringify(pathOf(JSON.parse(line), n))}\n`); });
}
