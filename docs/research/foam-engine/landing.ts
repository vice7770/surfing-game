/**
 * When each metre's head first stands beside the step its lip was measured to land in (plan Q29: that step or the next), and
 * how tall it is, on the same Big Canyon B as `ride-same.ts`, without a page. `SEARCH`, `SEED`, `UNTIL` (s) as there.
 * Build: rolldown landing.ts -o <out>.mjs --format esm --platform node.
 */
import '../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneRunner } from '../../../src/wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE } from '../../../src/wave/foamEngine/foamSections';
import { FOAM_HEAD, writtenHeadHeight } from '../../../src/wave/foamEngine/headPieces';

type Any = any;
const E = process.env;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as SurfZoneConfig;
const runner = new SurfZoneRunner(config, { rider: false } as Any), sim = runner.simulation as Any, { sections } = sim.foamEngine;
const out = new Float32Array(4096 * FOAM_SECTION_STRIDE);
const landed = new Map<number, number>(), piece: Record<string, number> = {}, place = new Map<number, number>(), late = new Map<number, number>(), heights: number[] = [];
let step = 0, seen = sections.eventCount, before = 0;
while (sim.solver.time < Number(E.UNTIL ?? 44)) {
  step += 1;
  runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false } as Any);
  for (const e of sections.events.slice(-(sections.eventCount - seen || Infinity))) if (sections.eventCount > seen && e.kind === 'impact') { landed.set(e.id, step); if (e.x >= -155.5 && e.x <= -146.5 && e.z < -75) place.set(e.id, e.x); }
  seen = sections.eventCount;
  const n = sections.write(out, sim.solver.time) as number;
  for (let o = 0; o < n * FOAM_SECTION_STRIDE; o += FOAM_SECTION_STRIDE) {
    const id = out[o + F.id], h = writtenHeadHeight(out, o);
    if (h > 0 && !landed.has(id) && out[o + F.since] < 0) before += 1;
    if (h >= FOAM_HEAD.least && landed.has(id) && !late.has(id)) { late.set(id, step - landed.get(id)!); heights.push(h); if (place.has(id)) piece[`${place.get(id)} at step ${landed.get(id)}`] = step - landed.get(id)!; }
  }
}
const count: Record<string, number> = {};
for (const [id] of landed) { const k = late.has(id) ? String(late.get(id)) : 'never'; count[k] = (count[k] ?? 0) + 1; }
heights.sort((a, b) => a - b);
console.log(JSON.stringify({ steps: step, landings: landed.size, stepsFromLandingToHead: count, headBeforeLanding: before, testPiece: piece, firstHeight: { least: heights[0], middle: heights[heights.length >> 1], most: heights.at(-1) } }));
