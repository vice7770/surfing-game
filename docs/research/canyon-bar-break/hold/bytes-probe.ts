/**
 * Round W1b, rule 1: the ride build makes the same water as its base with `?barBreak` off. This is main's
 * `docs/research/thrown-lip/bytes-probe.ts` (T6's seatbelt, used by W1) with one change: the thrown lip's block and its
 * import are removed, because neither `claude/flow-fix` nor `claude/wave-ride` has `src/wave/thrownLip`. Everything else
 * (the config path, the spin-up, the per-second hash of h, qx, qz, the lip's handover state and the crash's tallies) is
 * main's text.
 *
 * Bundle it once from each tree (the same file placed in that tree), run each from that tree's root, compare the hashes:
 *
 *   npx rolldown docs/research/canyon-bar-break/hold/bytes-probe.ts -o <scratch>/bytes.mjs --format esm --platform node
 *   node <scratch>/bytes.mjs --spot canyon --until 40                              (Canyon C, the default)
 *   node <scratch>/bytes.mjs --spot canyon --search '?canyonWaves=true' --until 40 (Canyon B)
 */
import { createHash } from 'node:crypto';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { libraryFromBytes } from '../../../../src/wave/barrel/barrelLibrary';
import { readBarrelCases } from '../../../../src/wave/barrel/nodeBarrelCases';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const SPOT = arg('spot', 'canyon');
const SEARCH = arg('search', '');
const UNTIL = Number(arg('until', '40'));
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
const WAVES = arg('waves', 'barrel');
const conditions = SPOT === 'pool'
  ? { swell: arg('swell', 'big'), tide: 'mid', wind: 'calm', time: 'midday', ...(WAVES === 'training' ? {} : { waves: WAVES }) }
  : { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' };
const settings = physicalSettingsFor(SPOT as never, conditions as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, 1, false, { stage: 2, compute: 'cpu' }) as SurfZoneConfig;
const cases = readBarrelCases(config.spot, undefined, config.poolTubeCase);
const barrel = cases.length ? libraryFromBytes(cases, config.tubeShape, config.spot, config.heldRule) : undefined;
const sim = new SurfZoneSimulation(config, 'spun-up', barrel);
const { solver } = sim;
const all = createHash('sha256');
const hashOf = () => {
  const hash = createHash('sha256');
  for (const field of [solver.h, solver.qx, solver.qz]) hash.update(new Uint8Array(field.buffer, field.byteOffset, field.byteLength));
  hash.update(JSON.stringify(sim.lip.exportState()));
  if (sim.crash) hash.update(JSON.stringify(sim.crash.counts));
  return hash.digest('hex').slice(0, 16);
};
console.log(`${SPOT} ${SPOT === 'pool' ? `${conditions.swell} ${WAVES} ` : ''}${SEARCH || '(no switches)'}: canyonBed ${String(config.canyonBed)}, barBreak ${String((config as { barBreak?: string }).barBreak ?? 'off')}; spun up to ${solver.time.toFixed(2)} s, ${hashOf()}`);
let next = Math.ceil(solver.time) + 1;
while (solver.time < UNTIL) {
  sim.step(1 / 60);
  if (solver.time >= next) {
    const h = hashOf();
    all.update(h);
    if (next % 10 === 0) console.log(`  t ${solver.time.toFixed(2)} s ${h}`);
    next += 1;
  }
}
console.log(`${SPOT}: every second's hash, hashed: ${all.digest('hex').slice(0, 16)}`);
