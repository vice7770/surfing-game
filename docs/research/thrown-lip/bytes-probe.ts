/**
 * T6's seatbelt (docs/research/thrown-lip/README.md): the default game byte-identical with `?thrownLip` off. It runs a
 * sea down the game's own config path and hashes its water (h, qx, qz), its lip's handover state and its crash's tallies
 * every second. Bundle it once from this branch and once from the base commit's `src` (the same file beside a copy of
 * that `src`), run both from the repository's root, and compare the printed hashes.
 *
 *   npx rolldown docs/research/thrown-lip/bytes-probe.ts -o <scratch>/bytes-new.mjs --format esm --platform node
 *   node <scratch>/bytes-new.mjs --spot canyon --until 40
 *   node <scratch>/bytes-new.mjs --spot pool --search '?poolSize=ref&tubeForm=early' --until 40
 *   node <scratch>/bytes-new.mjs --spot pool --waves training --swell medium --until 40   (the default pool)
 *   node <scratch>/bytes-new.mjs --spot pool --waves thrown --swell big --until 40   (the Thrown lip choice; its rows,
 *   sheet and ledger hashed too)
 */
import { createHash } from 'node:crypto';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { libraryFromBytes } from '../../../src/wave/barrel/barrelLibrary';
import { readBarrelCases } from '../../../src/wave/barrel/nodeBarrelCases';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';
import { THROWN_SHEET_STRIDE } from '../../../src/wave/thrownLip/ThrownLip';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const SPOT = arg('spot', 'canyon');
const SEARCH = arg('search', '');
const UNTIL = Number(arg('until', '40'));
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
// `--waves training|barrel|thrown` (the pool's Waves row; default barrel) and `--swell` (default big at the pool).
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
  // The thrown lip, where it runs (added in the look round 1): its rows and the sheet the page draws. Absent elsewhere,
  // so the hashes of the four seas without it are as before.
  const thrown = sim.crash?.thrown;
  if (thrown) {
    for (const field of [thrown.x, thrown.y, thrown.z, thrown.vx, thrown.vy, thrown.vz, thrown.volume]) hash.update(new Uint8Array(field.buffer, field.byteOffset, 8 * thrown.count));
    const points = new Float32Array(8192 * THROWN_SHEET_STRIDE);
    const triangles = new Uint32Array(16384 * 3);
    const written = thrown.writeSheet(points, triangles);
    hash.update(new Uint8Array(points.buffer, 0, 4 * written.points * THROWN_SHEET_STRIDE));
    hash.update(new Uint8Array(triangles.buffer, 0, 4 * written.triangles * 3));
    hash.update(JSON.stringify(thrown.ledger));
  }
  return hash.digest('hex').slice(0, 16);
};
console.log(`${SPOT} ${SPOT === 'pool' ? `${conditions.swell} ${WAVES} ` : ''}${SEARCH || '(no switches)'}: spun up to ${solver.time.toFixed(2)} s, ${hashOf()}`);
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
console.log(`${SPOT}: every second's hash, hashed: ${all.digest('hex').slice(0, 16)}; thrown lip ${sim.crash?.thrown ? 'ON' : 'absent'}`);
