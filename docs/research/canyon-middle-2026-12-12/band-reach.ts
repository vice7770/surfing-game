/**
 * canyon-middle (round W4, 2026-12-12): the drawn band's remembered reach, checked on the builder alone.
 *
 * The foam comb on the sand at Big (README, checkpoint 6) is `?foamBody=band`'s drawn copy: band entries at the run-up's
 * edge whose length from crest to toe is 10 to 48 m. This asks the builder (`src/wave/drawnBand.ts`) one question with
 * no sea: two lenses on one crest in one column, the younger one `apart` m shoreward of the older (within `mergeReach`),
 * each 2 m long, built `rate` times a second as `SurfZoneSimulation.writeRollerByCrest` builds them (a piece younger
 * than the remembered white takes its clock and `applyClock` gives it the remembered reach). It prints the drawn length
 * after each build.
 *
 *   npx --no-install rolldown docs/research/canyon-middle-2026-12-12/band-reach.ts -o <out.mjs> --format esm --platform node
 *   node <out.mjs> [--apart 0.5] [--rate 5] [--builds 20] [--one]   (--one: the younger lens alone, after the older is gone)
 */
import { DrawnBandBuilder, applyClock, type BandClock } from '../../../src/wave/drawnBand';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../../../src/wave/SpillingRoller';

const option = (name: string, fallback: number) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? Number(process.argv[i + 1]) : fallback; };
const APART = option('apart', 0.5);
const RATE = option('rate', 5);
const BUILDS = option('builds', 20);
const ONE = process.argv.includes('--one');
const nx = 12;
const column = 6;
const builder = new DrawnBandBuilder(nx, 1);
const table = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE);
const entry = new Float32Array(ROLLER_STRIDE);
const clock: BandClock = { since: 0, age: 0, scale: 0, reach: 0 };
// The older lens landed at t = 0, the younger at t = 3 s; neither moves (a bore stopped at the top of its run-up).
const lenses = [{ base: 10, landed: 0 }, { base: 10 + APART, landed: 3 }];
const lengths: number[] = [];
for (let n = 0; n < BUILDS; n += 1) {
  const time = 3.5 + n / RATE;
  builder.clear();
  // A whole run of the same two lenses, so the run is seated (a lone column is dropped as too short).
  for (let c = 2; c < 10; c += 1) {
    for (const [k, lens] of lenses.entries()) {
      if (ONE && k === 0 && n >= 3) continue;
      entry.fill(0);
      entry[ROLLER_FIELD.crest] = lens.base;
      entry[ROLLER_FIELD.length] = 2;
      entry[ROLLER_FIELD.scale] = 1;
      entry[ROLLER_FIELD.thickness] = 0.3;
      let since = time - lens.landed;
      // `SpillingCurl.drawEntry`'s rule: the remembered white's clock where it landed longer ago than this lens's own.
      if (builder.clock(c, lens.base, time, clock) && clock.since > since) {
        since = clock.since;
        applyClock(entry, 0, lens.base, clock);
      }
      builder.add(c, entry, 0, { base: lens.base, since, age: since, height: 2, direction: 1 });
    }
  }
  builder.build(table, undefined, undefined, undefined, () => 1, time);
  let length = 0;
  for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
    const o = (slot * nx + column) * ROLLER_STRIDE;
    if (table[o + ROLLER_FIELD.scale] > 0) length = Math.max(length, table[o + ROLLER_FIELD.length]);
  }
  lengths.push(length);
}
console.log(`Two 2 m lenses ${APART} m apart on one crest, ${RATE} builds a second${ONE ? ', the older gone after 3 builds' : ''}: drawn length, m, build by build:`);
console.log(lengths.map((v) => v.toFixed(2)).join(' '));
const grow = (lengths[lengths.length - 1] - lengths[3]) / ((lengths.length - 4) / RATE);
console.log(`From build 4 to build ${lengths.length}: ${grow.toFixed(2)} m a second (${((lengths[lengths.length - 1] - lengths[3]) / (lengths.length - 4)).toFixed(2)} m a build).`);
