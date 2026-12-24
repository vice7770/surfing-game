/**
 * The same Big Canyon B ride with the foam engine off and on (plan Q28), stepped without a page: every step's water, felt
 * roller, air, board and rider written as one hash a field, so `cmp` finds the first step and field that differ.
 *
 * `SEARCH` the page's address (with or without `&foamEngine=on`), `SEED` (4), `PLACED` solver time the surfer is put on the
 * face (s), `UNTIL` (s), `EVERY` steps between drawn snapshots (1), `OUT` the file. `<OUT>.txt`: a line a step.
 * `<OUT>.json`: the ride, and the engine's events when it is on.
 * Build: rolldown ride-same.ts -o <out>.mjs --format esm --platform node.
 */
import '../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneRunner, type RideRequest } from '../../../src/wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';
import type { FoamEvent } from '../../../src/wave/foamEngine/foamSections';

type Any = any;
const E = process.env, STEP = 1 / 60;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as SurfZoneConfig;
const runner = new SurfZoneRunner(config, { rider: true } as Any), sim = runner.simulation as Any, s = sim.solver, session = runner.session as Any;
const hash = (...arrays: ArrayLike<number>[]): string => {
  let h = 0x811c9dc5 | 0;
  for (const a of arrays) {
    const words = a instanceof Float64Array || a instanceof Float32Array ? new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2) : new Uint32Array(Float64Array.from(a).buffer);
    for (let i = 0; i < words.length; i += 1) h = Math.imul(h ^ words[i], 0x01000193) ^ (h >>> 13);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};
const placed = Number(E.PLACED ?? 31.5), until = Number(E.UNTIL ?? 44), every = Number(E.EVERY ?? 1);
const buffers = runner.createBuffers();
const lines: string[] = ['step h qx qz breaking felt roller air airDepth turbulence board rider'];
const events: FoamEvent[] = [];
if (sim.foamEngine) sim.foamEngine.sections.logs = true;
let step = 0, seen = sim.foamEngine?.sections.eventCount ?? 0, fell: number | undefined, upright = 0;
while (s.time < until) {
  step += 1;
  const t = s.time - placed;
  const input: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false };
  if (Math.round(t / STEP) === 0) input.place = JSON.parse(E.PLACE ?? '{"x":-158,"z":-88,"heading":-0.9,"speed":7,"phase":"standing","followSurface":true}');
  // Low along the wave (Compress held), then a hard turn back into the foam.
  else if (t > 0) { input.steer = t < Number(E.TURN ?? 4) ? Number(E.LINE ?? 0) : 1; input.compress = 1; }
  runner.advance(1, input);
  if (step % every === 0) runner.fill(buffers);
  const { board, rider } = session;
  if (rider.attached && session.phase === 'standing' && t > 0) upright = t;
  if (t > 0.5 && fell === undefined && !rider.attached) fell = t;
  lines.push([step, hash(s.h), hash(s.qx), hash(s.qz), hash(sim.breaking.strength), hash(sim.feltBreaking), hash(sim.roller.table), hash(sim.aeration.air), hash(sim.aeration.depth), hash(sim.aeration.turbulence),
    hash([...board.position.toArray(), ...board.velocity.toArray(), ...board.orientation.toArray(), ...(board.angularVelocity?.toArray() ?? [])]),
    hash([rider.attached ? 1 : 0, ['prone', 'push', 'landing', 'standing', 'recover', 'fallen'].indexOf(session.phase), rider.balanceReserve ?? -1, ...session.surfer.nodes.flatMap((n: Any) => n.position.toArray())])].join(' '));
  if (sim.foamEngine) {
    const { sections } = sim.foamEngine;
    if (sections.eventCount > seen) events.push(...sections.events.slice(-(sections.eventCount - seen)).map((e: FoamEvent) => ({ ...e })));
    seen = sections.eventCount;
  }
}
writeFileSync(`${E.OUT!}.txt`, `${lines.join('\n')}\n`);
writeFileSync(`${E.OUT!}.json`, JSON.stringify({ engine: config.foamEngine ?? 'off', every, steps: step, placed, upright, fell, cause: session.separation ?? null, events }));
console.log(config.foamEngine ?? 'off', 'every', every, 'steps', step, 'upright', upright.toFixed(2), 'fell', fell?.toFixed(2), session.separation, events.length, 'events', hash(new Float64Array(events.flatMap((e) => [e.tick, e.time, e.id, e.x, e.z, e.energy, e.age]))));
