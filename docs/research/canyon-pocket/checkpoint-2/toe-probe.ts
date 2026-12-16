/**
 * The drawn foam along the wave (read-only, the processor's sea, 1/60 s steps): checkpoint 2's part A, the foam's wall.
 * Every `EVERY` steps it writes the drawn band's table as the page gets it (`writeRoller`) and, in each slot, walks every pair of
 * neighbouring columns that both carry foam. It keeps, on crests further out than `ZMAX` (the waves a surfer rides, not the wash
 * on the sand):
 *   step      how far the lower edge (an entry's crest line plus its reach down the face) steps between the two columns, m
 *   top       the same for the upper edge (the crest line)
 *   blinks    entries drawn, then not drawn for one reading, then drawn again, slot by slot (a run that changes slot counts too)
 *   gaps      the same by crest: a column with foam on a crest, then none within 3 m of it in any slot for one reading, then again
 *   drops     entries whose strength falls by 0.25 or more in one reading while they stay drawn
 * for the whole window and for the steep pocket's two arms alone (both columns of a pair inside an arm; the arms are the
 * simulation's own, and x −179 to −112 and 121 to 178 where it has none). `WATCH='from,to,x0,x1'` also prints every reading's
 * columns in that time and stretch. One JSON line at the end: the shares over 1 m and the largest steps with their place and time.
 */
import '../../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../../../../src/wave/SpillingRoller';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

type Any = any;
const E = process.env, SEED = Number(E.SEED ?? 1), SECONDS = Number(E.SECONDS ?? 60), EVERY = Number(E.EVERY ?? 1), ZMAX = Number(E.ZMAX ?? -40), OUT = E.OUT!;
const WATCH = E.WATCH ? E.WATCH.split(',').map(Number) : undefined;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'practice', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const sim = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig), solver = sim.solver as Any;
const nx = solver.nx as number, columns = (sim as Any).rollerColumns as number;
const roller = new Float32Array(Math.max(1, columns) * ROLLER_SLOTS * ROLLER_STRIDE), look = new Float32Array(Math.max(1, columns) * ROLLER_SLOTS * 2);
const r = (v: number, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const arms = (((sim as Any).pocketArms as number[][] | undefined) ?? [[-179, -112], [121, 178]]).map(([from, to]) => [from, to]);
const inArms = (x: number) => arms.some(([from, to]) => x >= from && x <= to);
const all: number[] = [], arm: number[] = [], tops: number[] = [];
const worst: { t: number; x: number; step: number; toes: number[]; arm: boolean }[] = [];
const watched: string[] = [];
const before = new Float32Array(ROLLER_SLOTS * nx), earlier = new Float32Array(ROLLER_SLOTS * nx);
const count = { blinks: 0, drops: 0, armBlinks: 0, armDrops: 0, gaps: 0, armGaps: 0, readings: 0 };
/** Each column's crests with foam (any slot) at the last two readings. */
let crestsBefore: number[][] = Array.from({ length: nx }, () => []), crestsEarlier: number[][] = Array.from({ length: nx }, () => []);
const end = solver.time + SECONDS; let n = 0;
while (solver.time < end) {
  sim.step(1 / 60); n += 1; if (n % EVERY) continue;
  sim.writeRoller(roller, look);
  count.readings += 1;
  const crestsNow: number[][] = Array.from({ length: nx }, () => []);
  for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) for (let c = 0; c < nx; c += 1) {
    const o = (slot * nx + c) * ROLLER_STRIDE;
    if (roller[o + ROLLER_FIELD.scale] > 0 && roller[o + ROLLER_FIELD.crest] < ZMAX) crestsNow[c].push(roller[o + ROLLER_FIELD.crest]);
  }
  for (let c = 0; c < nx; c += 1) for (const crest of crestsEarlier[c]) {
    const near = (list: number[]) => list.some((other) => Math.abs(other - crest) < 3);
    if (near(crestsNow[c]) && !near(crestsBefore[c])) { count.gaps += 1; if (inArms(solver.xCenters[c] as number)) count.armGaps += 1; }
  }
  crestsEarlier = crestsBefore; crestsBefore = crestsNow;
  for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
    const at = (c: number) => (slot * nx + c) * ROLLER_STRIDE;
    for (let c = 0; c < nx; c += 1) {
      const o = at(c), lens = slot * nx + c, now = roller[o + ROLLER_FIELD.scale], x = solver.xCenters[c] as number;
      if (now > 0 && roller[o + ROLLER_FIELD.crest] < ZMAX) {
        if (before[lens] === 0 && earlier[lens] > 0) { count.blinks += 1; if (inArms(x)) count.armBlinks += 1; }
        if (before[lens] - now >= 0.25) { count.drops += 1; if (inArms(x)) count.armDrops += 1; }
      }
      earlier[lens] = before[lens];
      before[lens] = now > 0 && roller[o + ROLLER_FIELD.crest] < ZMAX ? now : 0;
    }
    for (let c = 0; c < nx - 1; c += 1) {
      const a = at(c), b = at(c + 1);
      if (!(roller[a + ROLLER_FIELD.scale] > 0 && roller[b + ROLLER_FIELD.scale] > 0)) continue;
      const crestA = roller[a + ROLLER_FIELD.crest], crestB = roller[b + ROLLER_FIELD.crest];
      if (!(crestA < ZMAX && crestB < ZMAX)) continue;
      const toeA = crestA + roller[a + ROLLER_FIELD.length], toeB = crestB + roller[b + ROLLER_FIELD.length];
      const step = Math.abs(toeB - toeA), x = solver.xCenters[c] as number;
      all.push(step); tops.push(Math.abs(crestB - crestA));
      const inArm = arms.some(([from, to]) => x >= from && x + solver.dx <= to);
      if (inArm) arm.push(step);
      if (step > 1 && (worst.length < 400 || step > worst[worst.length - 1].step)) {
        worst.push({ t: r(solver.time, 3), x, step: r(step), toes: [r(toeA), r(toeB)], arm: inArm });
        worst.sort((p, q) => q.step - p.step); worst.length = Math.min(worst.length, 400);
      }
    }
    if (WATCH && solver.time >= WATCH[0] && solver.time <= WATCH[1]) {
      const row: string[] = [];
      for (let c = 0; c < nx; c += 1) {
        const x = solver.xCenters[c] as number, o = at(c);
        if (x < WATCH[2] || x > WATCH[3] || !(roller[o + ROLLER_FIELD.scale] > 0) || !(roller[o + ROLLER_FIELD.crest] < ZMAX)) continue;
        // crest line + reach * strength, then the body's thickness and the seconds since its lip landed.
        row.push(`${x}:${r(roller[o + ROLLER_FIELD.crest], 1)}+${r(roller[o + ROLLER_FIELD.length], 1)}*${r(roller[o + ROLLER_FIELD.scale])} th${r(roller[o + ROLLER_FIELD.thickness])} s${r(look[(slot * nx + c) * 2], 1)}`);
      }
      if (row.length) watched.push(`${solver.time.toFixed(2)} s${slot} ${row.join(' ')}`);
    }
  }
}
const q = (v: number[], p: number) => (v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(p * v.length))] : null);
const over = (v: number[]) => (v.length ? r((100 * v.filter((s) => s > 1).length) / v.length, 3) : null);
// The worst, one a place and a tenth of a second.
const seen = new Set<string>(), shown = worst.filter((w) => { const key = `${Math.round(w.t * 10)}:${w.x}`; if (seen.has(key)) return false; seen.add(key); return true; });
writeFileSync(OUT, `${JSON.stringify({ seed: SEED, seconds: SECONDS, every: EVERY, arms: arms.map(([from, to]) => [r(from, 1), r(to, 1)]), readings: all.length, over1m: over(all), largest: r(q(all, 1) ?? 0), p99: r(q(all, 0.99) ?? 0),
  arm: { readings: arm.length, over1m: over(arm), largest: r(q(arm, 1) ?? 0), p99: r(q(arm, 0.99) ?? 0) }, top: { p99: r(q(tops, 0.99) ?? 0), largest: r(q(tops, 1) ?? 0) }, ...count,
  worstOnArms: shown.filter((w) => w.arm).slice(0, 8), worstElsewhere: shown.filter((w) => !w.arm).slice(0, 8) })}\n${watched.join('\n')}\n`);
