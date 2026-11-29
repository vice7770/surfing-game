/**
 * **3.6q:** 3.6n's `design/m.ts` with the picture this round's rail picture Q (and R1 beside it), read from `RAIL_FIT_DIR`.
 *
 * **3.6m's harness (`origin/claude/measured-picture` `9f78c292`, `tools/m.ts`), with the board and the arms' picture
 * this round's** (README §0.6). The same exports, so 3.6m's `gate.ts` runs unchanged on it: `MEAS` is a marker for "the
 * refit picture" and `blendOfAt(MEAS, …)` blends this picture's factory (`picture.ts`); `measF` is that factory, set from
 * `PICTURE_DIR` (the frozen fits) and `PICTURE` (R1, R2 or R3) in the environment. Everything else is 3.6m's code.
 */
import {
  ANKLE, D, HIS, Replica, TWIST, askSeries, blendOf, factory, measure, scheduleRail, shipped, steadyTurn,
  type Any, type Controller, type Ctx, type Factory, type Measures, type RunSpec, type Trace,
} from '../../lean-speed/tools/lib';
import { senseMatrix, type Design, type DesignWeights } from '../../../../../src/physics/predictiveBalance';
import { loadPicture, pictureFactory } from './picture';
/** 3.6q: the rail picture Q (`measF`) and R1 (`r1F`) from the frozen rail fits in `RAIL_FIT_DIR`. */

export const TODAY: DesignWeights = HIS;
/** A marker: the refit picture (the weights are his, unchanged). */
export const MEAS: DesignWeights = { ...HIS };
export const S = -1;
export const todayF: Factory = factory(TODAY);
export const PICTURE_TABLE = loadPicture(process.env.RAIL_FIT_DIR ?? '', 'Q');
export const R1_TABLE = loadPicture(process.env.RAIL_FIT_DIR ?? '', 'R1');
export const r1F: Factory = pictureFactory(R1_TABLE);
export const measF: Factory = pictureFactory(PICTURE_TABLE);
/** The blend `PredictiveController.blend` makes at a point: the refit picture's for `MEAS`, else the weights'. */
export const blendOfAt = (w: DesignWeights, v: number, depth: number, rail: number): Design => blendOf(w === MEAS ? measF : factory(w), v, depth, rail);

/** The 'tan' steady turn for the lean asked (toward the steer, rad) on a design, as `PredictiveController.tick` builds it. */
export function tanTurn(d: Design, ask: number): { x: number[]; u: number[] } {
  const bank = S * ask;
  let ref = steadyTurn(d.phi, d.gamma, bank, 0);
  if (Math.abs(bank) > 1e-6) {
    const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
    const f = bank / Math.tan(bank);
    ref = { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] };
  }
  return ref;
}
export type ArmName = 'loop' | 'full';
/** An arm's controller: the picture's designs' filter, prediction and gains; the aim today's (`loop`) or the picture's (`full`). */
export function arm(name: ArmName): Controller {
  if (name === 'full') return new Replica(measF);
  let scratch: Design | undefined;
  return new Replica(measF, {
    reference: (_ref, _d, _xh, c: Ctx) => { scratch = blendOf(todayF, c.speed, c.depth, c.rail, scratch); return tanTurn(scratch, c.ask); },
  });
}
export const today = (): Controller => shipped(TODAY);

/** 3.6l's `run` with the board separate: the true plant each tick is `board`'s blend at the tick's speed, depth and rail. */
export function runOn(spec: RunSpec, ctl: Controller, board: Factory): Trace {
  const ticks = spec.ticks ?? 600;
  const { ask, target, steer } = askSeries(spec.ask, spec.speed, ticks, spec.rate, spec.step);
  const xs: number[][] = [], us: number[][] = [], raws: number[][] = [], rails: number[] = [];
  let x = new Array<number>(10).fill(0);
  const C = senseMatrix(10);
  let bd: Design | undefined;
  for (let k = 0; k < ticks; k += 1) {
    xs.push(x.slice());
    const rail = spec.rail === 'zero' ? 0 : scheduleRail(spec.speed, ask[k]);
    rails.push(rail);
    const sense = C.map((row) => row.reduce((s, v, j) => s + v * x[j], 0));
    const c: Ctx = { k, speed: spec.speed, depth: spec.depth, rail, ask: ask[k], target: target[k], steer: steer[k], prevAsk: k > 0 ? ask[k - 1] : 0, askSeries: ask };
    const u = [...ctl.tick(sense, c, { ankle: ANKLE, twist: TWIST })];
    us.push(u); raws.push([...ctl.raw]);
    bd = blendOf(board, spec.speed, spec.depth, rail, bd);
    const d = bd;
    x = d.phi.map((row, i) => row.reduce((s, v, j) => s + v * x[j], 0) + d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1]);
  }
  xs.push(x.slice());
  return { x: xs, u: us, raw: raws, ask, rail: rails, spec };
}
export type MeasuresM = Measures & { twistClampTicks: number; maxTwist: number };
export function measureM(tr: Trace): MeasuresM {
  const m = measure(tr) as MeasuresM;
  let n = 0, mx = 0;
  for (const r of tr.raw) { mx = Math.max(mx, Math.abs(r[1])); if (Math.abs(r[1]) > TWIST + 1e-12) n += 1; }
  m.twistClampTicks = n; m.maxTwist = mx;
  return m;
}
export const f = (x: number, n = 1): string => (Number.isFinite(x) ? x.toFixed(n) : (Number.isNaN(x) ? 'NaN' : (x > 0 ? '+∞' : '−∞')));
export { D, type Any };
