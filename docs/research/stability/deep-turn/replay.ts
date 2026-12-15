/**
 * Round B, the deep turn: the balance's ankle command recomputed at the estimates the rides logged, under other pictures.
 * Read only, no ride. Not registered.
 *
 * Input: a JSON file of records made by `tools/replay.py` from the `lq`, `b` and `o` rows of the climbs' deep leans (the
 * balance's estimate `xh`, its bias `b0`, the speed, depth and lean it was given, the schedule's rail and the board's
 * own rail, and the raw command it made). For each record and each picture, the controller's own blend of designs
 * (`PredictiveController.blend`, redone here: the 8 knots around the speed, depth and rail, mixed linearly), its steady
 * turn in the 'tan' space and its feedback: u = the steady turn's rest − the bias − K (estimate − steady turn).
 * The pictures:
 *   today   the address's table (`fastRail=on`, G12b) at the schedule's rail (12 deg at these leans). It must give back
 *           the logged command: that is the control.
 *   early   `fastRail=early`'s table (G12) at the schedule's rail.
 *   rail    today's table at the board's own rail (to 40 deg): the picture a schedule with no 12 deg cap would read.
 *   both    `early`'s table at the board's own rail.
 * It says what each picture would ask of the ankle at the same estimate, on the first tick. It does not say how the ride
 * would go on: the estimate itself is made with the picture, and the ride would part from there.
 *
 *   ./node_modules/.bin/rolldown docs/research/stability/deep-turn/replay.ts -o <scratch>/replay.mjs --format esm --platform node
 *   node <scratch>/replay.mjs <in.json> > <out.jsonl>
 */
import { readFileSync } from 'node:fs';
import {
  DEFAULT_WEIGHTS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, railLimit, scheduledDesign, steadyTurn, tableSpeedFor, type DesignWeights, type Mat,
} from '../../../../src/physics/predictiveBalance';

interface Rec { id: string; out: string; off: number; sg: number; v: number; depth: number; bank: number; twist: number; railSched: number; railReal: number; xh: number[]; b0: number; raw: number }
const base = { ...DEFAULT_WEIGHTS, heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6 };
const W: Record<string, DesignWeights> = { on: { ...base, railRows: 'G12b' } as DesignWeights, early: { ...base, railRows: 'G12' } as DesignWeights };

function blend(speed: number, depth: number, rail: number, weights: DesignWeights): { phi: Mat; gamma: Mat; k: Mat } {
  const speeds = SCHEDULE_SPEEDS;
  const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
  const v0 = Math.min(speeds[speeds.length - 2], Math.floor(v * 2) / 2);
  const fv = (v - v0) / 0.5;
  const knots = SCHEDULE_DEPTHS_DEEP;
  const deepest = knots.length - 1;
  const dp = Math.max(0, Math.min(knots[deepest], depth));
  let kd = 0;
  while (kd < deepest - 1 && dp > knots[kd + 1]) kd += 1;
  const i0 = knots[kd], i1 = knots[kd + 1];
  const fd = (dp - i0) / (i1 - i0);
  const rails = SCHEDULE_RAILS;
  const a = Math.max(0, Math.min(railLimit(tableSpeedFor(v, weights)), Math.abs(rail)));
  let k = 0;
  while (k < rails.length - 2 && a > rails[k + 1]) k += 1;
  const fr = Math.max(0, Math.min(1, (a - rails[k]) / (rails[k + 1] - rails[k])));
  const r0 = rails[k], r1 = rails[k + 1];
  const ds = [
    scheduledDesign(v0, i0, r0, weights), scheduledDesign(v0 + 0.5, i0, r0, weights), scheduledDesign(v0, i1, r0, weights), scheduledDesign(v0 + 0.5, i1, r0, weights),
    scheduledDesign(v0, i0, r1, weights), scheduledDesign(v0 + 0.5, i0, r1, weights), scheduledDesign(v0, i1, r1, weights), scheduledDesign(v0 + 0.5, i1, r1, weights),
  ];
  const ws = [(1 - fv) * (1 - fd) * (1 - fr), fv * (1 - fd) * (1 - fr), (1 - fv) * fd * (1 - fr), fv * fd * (1 - fr),
    (1 - fv) * (1 - fd) * fr, fv * (1 - fd) * fr, (1 - fv) * fd * fr, fv * fd * fr];
  const mix = (get: (d: (typeof ds)[number]) => Mat): Mat => get(ds[0]).map((row, i) => row.map((_, j) => ds.reduce((s, d, q) => s + ws[q] * get(d)[i][j], 0)));
  return { phi: mix((d) => d.phi), gamma: mix((d) => d.gamma), k: mix((d) => d.k) };
}

function command(rec: Rec, weights: DesignWeights, rail: number): Record<string, number> {
  const d = blend(rec.v, rec.depth, rail, weights);
  const n = d.phi.length;
  let ref = steadyTurn(d.phi, d.gamma, rec.bank, rec.twist);
  if (Math.abs(rec.bank) > 1e-6) {
    const t = steadyTurn(d.phi, d.gamma, Math.tan(rec.bank), rec.twist);
    const f = rec.bank / Math.tan(rec.bank);
    ref = { x: t.x.map((q, i) => (i === 0 || i === 2 || i === 8 ? q * f : q)), u: [t.u[0] * f, t.u[1]] };
  }
  const fb = new Array<number>(n).fill(0);
  for (let j = 0; j < n; j += 1) fb[j] = -d.k[0][j] * (rec.xh[j] - ref.x[j]);
  const u = ref.u[0] - rec.b0 + fb.reduce((s, q) => s + q, 0);
  // toward the turn = -sg x the model's value
  const t = (q: number) => -rec.sg * q;
  return { u: t(u), steady: t(ref.u[0]), roll: t(fb[0] + fb[1]), bank: t(fb[2] + fb[3]), turn: t(fb[4] + fb[5]), other: t(fb.slice(6).reduce((s, q) => s + q, 0)), refRoll: t(ref.x[0]) * 57.29578, refYaw: t(ref.x[4]) * 57.29578, kRoll: d.k[0][0], kBank: d.k[0][2] };
}

const recs = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Rec[];
for (const rec of recs) {
  const railOwn = Math.min((40 * Math.PI) / 180, Math.max(rec.railSched, rec.railReal));
  console.log(JSON.stringify({
    id: rec.id, out: rec.out, off: rec.off, raw: -rec.sg * rec.raw, v: rec.v, roll: -rec.sg * rec.xh[0] * 57.29578,
    today: command(rec, W.on, rec.railSched), early: command(rec, W.early, rec.railSched), rail: command(rec, W.on, railOwn), both: command(rec, W.early, railOwn),
  }));
}
