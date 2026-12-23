/**
 * Records a surfer who lies, paddles, sprints and gets up, on plain water (flat, or one long swell), in the format of
 * `record-rides.ts`: what the page draws the surfer from, every 1/60 s step. `t` runs from the start, `stand` is 0.
 *
 *   ./node_modules/.bin/rolldown docs/research/new-rider/human-movement/tools/record-paddle.ts -o dist/scripts/record-paddle.mjs --format esm --platform node
 *   env ADDRESS=<file with the owner's switches> OUT=<file.json> node dist/scripts/record-paddle.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { SwellWater } from '../../../../../src/physics/SwellWater';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../../../../src/wave/SurfZoneRunner';

const STEP = 1 / 60;
const search = `?${readFileSync(process.env.ADDRESS!, 'utf8').trim().replace(/^.*?\?/, '')}`;
(globalThis as unknown as { location: { search: string } }).location = { search };
const keys = [...readFileSync('scripts/stability-ride.ts', 'utf8').match(/const RIDER_KEYS = \[([\s\S]*?)\] as const/)![1].replace(/\/\/.*$/gm, '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), 1, true) as unknown as Record<string, unknown>;
const opts: Record<string, unknown> = {};
for (const key of keys) if (config[key] !== undefined) opts[key] = config[key];

const between = (t: number, a: number, b: number) => t >= a && t < b;
type Input = { paddle?: boolean; sprint?: boolean; popUp?: boolean; steer?: number };
/** What is held at each moment, s from the start. */
const SCRIPTS: { name: string; swell?: number; time: number; input(t: number): Input }[] = [
  { name: 'rest', time: 9, input: () => ({}) },
  // Lies still, cruises, sprints, lets go.
  { name: 'paddle', time: 26, input: (t) => ({ paddle: between(t, 1.5, 20), sprint: between(t, 12, 20) }) },
  { name: 'taps', time: 12, input: (t) => ({ paddle: between(t, 1, 12) && t % 2.2 < 1.1 }) },
  { name: 'steer', time: 22, input: (t) => ({ paddle: between(t, 1, 14), steer: between(t, 5, 9) ? 1 : between(t, 9, 13) ? -1 : between(t, 15.5, 18.5) ? 1 : between(t, 18.5, 21) ? -1 : 0 }) },
  { name: 'swell', swell: 1.2, time: 26, input: (t) => ({ paddle: between(t, 6, 20), sprint: between(t, 15, 20) }) },
  { name: 'get-up', time: 14, input: (t) => ({ paddle: between(t, 1, 9.5), sprint: between(t, 5, 9.5), popUp: between(t, 9.5, 9.6) }) },
];
const round = (x: number) => (Number.isFinite(x) ? Number(x.toFixed(5)) : null) as number;
const point = new Vector3();
const rides = SCRIPTS.map((script) => {
  const swell = script.swell ? new SwellWater({ height: script.swell, period: 9, depth: 6 }) : undefined;
  const water = swell ?? new PlaneWater({ depth: 6 });
  const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  const frames = [];
  for (let n = 0; n * STEP < script.time; n += 1) {
    const t = n * STEP;
    const asked = { paddle: false, sprint: false, popUp: false, steer: 0, ...script.input(t) };
    swell?.advance(STEP);
    session.step(STEP, water, { ...asked, paddle: asked.paddle && session.phase === 'prone' });
    const rider = new Float64Array(RIDER_SNAPSHOT.length);
    writeRiderSnapshot(session, false, rider, point);
    const { position: p, orientation: q, velocity: v } = session.board;
    frames.push({
      t, rider: [...rider].map(round), board: [p.x, p.y, p.z, q.x, q.y, q.z, q.w, 1].map(round), look: session.rider.attached ? round(session.rider.flowLook) : 0,
      touch: [round(session.rider.handTouch(0)), round(session.rider.handTouch(1))], input: { steer: asked.steer, trim: 0, crouch: 0, compress: 0, paddle: asked.paddle ? 1 : 0, sprint: asked.sprint ? 1 : 0 },
      reserve: 1, stroke: session.rider.attached ? session.rider.paddleStroke : undefined, speed: round(Math.hypot(v.x, v.z)),
      ...(n % 3 === 0 ? { sea: Array.from({ length: 121 }, (_, i) => Number(water.surfaceAt(p.x + ((i % 11) - 5) * 0.5, p.z + (Math.floor(i / 11) - 5) * 0.5).toFixed(3))) } : {}),
    });
  }
  console.log(script.name, session.phase, 'fastest', Math.max(...frames.map((f) => f.speed)).toFixed(2));
  return { script: script.name, wave: 0, stand: 0, pop: null, fell: null, cause: null, frames };
});
writeFileSync(process.env.OUT!, JSON.stringify({ search, swell: 'none', seed: 0, options: opts, rides }));
