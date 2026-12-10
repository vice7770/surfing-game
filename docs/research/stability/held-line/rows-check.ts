// 3.9q phase 5 (REGISTRATION.md amendment N): the push's check, no sea, one arm per process (`node rows-check.mjs <arm>`).
// 1. Today's correction and pull on a grid (speed 4-14 m/s by 0.05, rail 0-45 deg by 0.25), then the arm's push, then
//    the same grid again: for F9 every number must be bit-identical (the neutrality the rides then test); for F11 and F13
//    the count of numbers that moved, all of them above 9 m/s.
// 2. The dose: the correction at 11 and 12 m/s at the design's rail knots (10, 15 deg) and at the 12 deg cap, against
//    the rows' own interpolation written out here independently (linear in the rail between the rows, in the speed
//    between 11 and 13 for F13, held at 11 for F11; minus the speed's 0 deg row).
// 3. A design built after the push at 11 and 12 m/s, depth 0.30, rails 10 and 15 deg (the default weights), against one
//    built from `plantAt` directly: equal, so `scheduledDesign` was not serving a design cached before the push.
import { PLANT_SPEEDS, RAIL_PLANT, design, plantAt, railCorrection, railPull, scheduledDesign } from '../../../../src/physics/predictiveBalance';
import * as PB from '../../../../src/physics/predictiveBalance';
import { MEASURED_RAIL_ROWS } from './rail-rows-data';
import { RAIL_ARMS, pushRailRows, type RailArm } from './rail-rows';

const arm = process.argv[2] as RailArm;
if (!(RAIL_ARMS as readonly string[]).includes(arm)) throw new Error(`usage: rows-check <${RAIL_ARMS.join('|')}>`);
const SETS = ['roll', 'slip', 'yaw', 'rate'] as const;
const rad = (d: number) => (d * Math.PI) / 180;
const grid: [number, number][] = [];
for (let i = 0; i <= 200; i += 1) for (let j = 0; j <= 180; j += 1) grid.push([4 + 0.05 * i, 0.25 * j]);
const read = () => grid.map(([v, a]) => {
  const c = railCorrection(v, rad(a));
  return [...SETS.flatMap((k) => c[k]), railPull(v, rad(a))];
});
const cacheSize = (): number => ((PB as unknown as { __designCacheSize?: () => number }).__designCacheSize?.() ?? -1);
const before = read();
const cacheAtPush = cacheSize();
const pushed = pushRailRows(arm);
const after = read();
let moved = 0, movedAtOrBelow9 = 0, maxMove = 0, movedPull = 0, movedAtKnots = 0;
// The design's knots: the schedule's speeds (4-12 by 0.5) at the table's rails (0, 10, 15, 20, 30, 40 deg).
const knot = (v: number, a: number) => Math.abs(v * 2 - Math.round(v * 2)) < 1e-9 && v <= 12 + 1e-9 && [0, 10, 15, 20, 30, 40].includes(a);
grid.forEach(([v, a], g) => before[g].forEach((x, k) => {
  if (!Object.is(x, after[g][k])) {
    moved += 1;
    if (v <= 9) movedAtOrBelow9 += 1;
    if (k === 12) movedPull += 1;
    if (k < 12 && knot(v, a)) movedAtKnots += 1;
    maxMove = Math.max(maxMove, Math.abs(x - after[g][k]));
  }
}));
console.log(JSON.stringify({ arm, cacheAtPush, railSpeeds: pushed.speeds, rows: pushed.keys.length, gridNumbers: grid.length * 13, moved, movedAtOrBelow9, movedPull, movedAtKnots, maxMove }));

// 2. The dose against the rows' own interpolation.
const row = (sp: number, a: number) => {
  if (arm === 'F9') return RAIL_PLANT[`9|${a}`];
  const key = `${sp}|${a}`;
  return MEASURED_RAIL_ROWS[key] ?? MEASURED_RAIL_ROWS[`${sp}|30`];
};
const expectAt = (sp: number, deg: number) => {
  const [lo, hi] = deg <= 10 ? [0, 10] : [10, 15];
  const f = (deg - lo) / (hi - lo);
  return Object.fromEntries(SETS.map((k) => [k, row(sp, lo)[k].map((x, q) => x + f * (row(sp, hi)[k][q] - x) - row(sp, 0)[k][q])]));
};
const expected = (v: number, deg: number) => {
  if (arm === 'F11' || v <= 11) return expectAt(11, deg);
  const f = (Math.min(13, v) - 11) / 2;
  const a = expectAt(11, deg), b = expectAt(13, deg);
  return Object.fromEntries(SETS.map((k) => [k, a[k].map((x, q) => x + f * (b[k][q] - x))]));
};
let worst = 0;
for (const v of [11, 12]) for (const deg of [10, 12, 15]) {
  const got = railCorrection(v, rad(deg));
  const want = expected(v, deg);
  const diff = Math.max(...SETS.flatMap((k) => got[k].map((x, q) => Math.abs(x - want[k][q]))));
  worst = Math.max(worst, diff);
  const total = (k: (typeof SETS)[number], q: number) => (PLANT_SPEEDS[String(v)][k][q] + got[k][q]).toFixed(1);
  console.log(JSON.stringify({ v, deg, maxDiffFromRows: diff, pull: Number(railPull(v, rad(deg)).toFixed(4)), slipY: total('slip', 1), rollK: total('roll', 2), slipK: total('slip', 2) }));
}
console.log(JSON.stringify({ arm, doseWorstDiff: worst }));

// 3. A design after the push against one built from plantAt directly.
let designsEqual = true;
for (const v of [11, 12]) for (const deg of [10, 15]) {
  const cached = scheduledDesign(v, 0.3, rad(deg));
  const { y, t } = plantAt(v, 0.3, { rail: rad(deg), stanceDeep: true });
  const fresh = design(y, t);
  const same = JSON.stringify(cached.k) === JSON.stringify(fresh.k) && JSON.stringify(cached.phi) === JSON.stringify(fresh.phi);
  designsEqual &&= same;
}
console.log(JSON.stringify({ arm, designsBuiltAfterPushEqualFresh: designsEqual, cacheAtEnd: cacheSize() }));
