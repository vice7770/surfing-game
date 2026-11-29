/**
 * **3.6v's known plant** (README §0.5): the linear model's own closed loop with the shipped controller, kicked as the
 * game's closed twins are kicked. The controller is `PredictiveController` itself (`shipped`, his weights, the 'tan'
 * aim); the board each tick is a picture's blend at the tick's speed, depth and rail (today's picture or 3.6q's rail
 * picture Q); the base rides the bench's ask (a full stick from tick 0 for 1 s, as the game's steer from tS 1.0) and
 * each twin is the base with one tick's command changed by −δ × size on the ankle (rad) or the twist (N·m), the
 * controller's own line untouched (the kick unknown to it), exactly as the probe's closed twins. The rows are the
 * game's `kick` rows' `d` channels in the model's signs (the senses C x, Ω = −r, β, δ, τ_a, the held commands) and the
 * per-tick clamp flag (32: the controller's raw ≠ sent), so the game's reader reads them unchanged. With `free` the
 * controller's clamps are lifted (a diagnostic beside the control: the purely linear loop, no mask can bind).
 */
import { ANKLE, TWIST, askSeries, blendOf, shipped, type Ctx, type Factory } from '../../lean-speed/tools/lib';
import { senseMatrix, type Design } from '../../../../../src/physics/predictiveBalance';

export interface SimSpec { board: Factory; speed: number | ((k: number) => number); depth: number; rail: number | ((k: number) => number); kickTick: number; ticks?: number; window?: number; ask?: 'bench' | 'held' | 'none'; free?: boolean }
export interface SimOut { d: Record<string, number[]>; maskA: number[]; maskT: number[] }
const S = -1;
export const DELTA = { ankle: 0.005 * 0.25, twist: 1 * 0.25 };
const CH = ['y0', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'beta', 'delta', 'tauA', 'Om', 'held0', 'held1'] as const;
function rideOnce(spec: SimSpec, kick: { channel: 'ankle' | 'twist' | 'none'; size: number }): { rows: number[][]; mask: number[] } {
  const ticks = spec.ticks ?? spec.kickTick + (spec.window ?? 38) + 2;
  const ctl = shipped();
  const askK = spec.ask ?? 'bench';
  const { ask } = askSeries(askK === 'none' ? 'bench' : askK, typeof spec.speed === 'number' ? spec.speed : spec.speed(0), ticks);
  const C = senseMatrix(10);
  let x = new Array<number>(10).fill(0);
  let bd: Design | undefined;
  const rows: number[][] = [], mask: number[] = [];
  for (let k = 0; k < ticks; k += 1) {
    const v = typeof spec.speed === 'number' ? spec.speed : spec.speed(k);
    const rail = typeof spec.rail === 'number' ? spec.rail : spec.rail(k);
    const a = askK === 'none' ? 0 : ask[k];
    const sense = C.map((row) => row.reduce((s, q, j) => s + q * x[j], 0));
    const c: Ctx = { k, speed: v, depth: spec.depth, rail, ask: a, target: 0, steer: 0, prevAsk: 0, askSeries: ask };
    const u = [...ctl.tick(sense, c, spec.free ? { ankle: Infinity, twist: Infinity } : { ankle: ANKLE, twist: TWIST })];
    const raw = ctl.raw;
    let m = raw[0] !== u[0] || raw[1] !== u[1] ? 32 : 0;
    if (k === spec.kickTick && kick.channel !== 'none') {
      if (kick.channel === 'ankle') u[0] -= DELTA.ankle * kick.size; else { u[1] -= DELTA.twist * kick.size; if (Math.abs(u[1]) > TWIST) m |= 64; }
    }
    rows.push([...sense, x[5], x[8], x[9], -x[4], -u[0], -u[1]]);
    mask.push(m);
    bd = blendOf(spec.board, v, spec.depth, rail, bd);
    x = bd.phi.map((row, i) => row.reduce((s, q, j) => s + q * x[j], 0) + bd!.gamma[i][0] * u[0] + bd!.gamma[i][1] * u[1]);
  }
  void S;
  return { rows, mask };
}
/** One set: the base and its three twins (+1, −1, +2) on a channel, as the probe's `kick` rows (d over m = −2 … window). */
export function simSet(spec: SimSpec, channel: 'ankle' | 'twist'): { rows: Record<string, unknown>[]; base: number[][] } {
  const base = rideOnce(spec, { channel: 'none', size: 0 });
  const out: Record<string, unknown>[] = [];
  for (const size of [1, -1, 2]) {
    const tw = rideOnce(spec, { channel, size });
    const d: Record<string, number[]> = {};
    CH.forEach((name, o) => { d[name] = []; for (let f = spec.kickTick - 2; f <= spec.kickTick + (spec.window ?? 38); f += 1) d[name].push(tw.rows[f][o] - base.rows[f][o]); });
    const mAf: number[] = [], mTf: number[] = [];
    for (let f = spec.kickTick - 2; f <= spec.kickTick + (spec.window ?? 38); f += 1) { mAf.push(base.mask[f]); mTf.push(tw.mask[f]); }
    out.push({ channel, size, delta: (channel === 'ankle' ? DELTA.ankle : DELTA.twist) * size, d, mAf, mTf });
  }
  return { rows: out, base: base.rows };
}
