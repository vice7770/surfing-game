/**
 * Steering back onto a found turn (README, step 3b; bench only). The free body's told numbers get a correction every `HOLD` ticks: what was off `LATE` stretches ago (the senses' 0.1 s) times the rows of `steer.py`'s table, and the corrections already given since. A correction of 1 is `LOT` of a part; the parts' own limits and paces stay the game's.
 */
import { Quaternion, Vector3 } from 'three';
import type { Any } from '../../top-turn/tools/sea';
import type { Body } from './forms';
/** A stretch is 0.05 s; the senses tell what was two stretches ago. */
export const HOLD = 3, LATE = 2;
/** The parts that are corrected, what 1 is of each (rad, share of the legs, N m), and the furthest correction, in ones. */
export const LOT: [string, number][] = [['shoulders', 0.2], ['trunk', 0.2], ['feet', 0.05], ['along', 0.05], ['legs', 0.1], ['hip', 20]], M = LOT.length, MOST = 6;
/** What is written down of a moment: 0 the board's lie, 4 its middle, 7 m in front of the crest, 8 its velocity, 11 its spin (in its own frame), 14 the hips from the board and 17 their velocity against it (its frame), 20 trunk, 22 twist, 24 legs, 26 the body on the ankles, 28 hips' fold (angle and rate each), 30 the felt force, 33 the load, 34 s since the button, 35 how the water stands, deg. */
export const RAW = 36;
const q = new Quaternion(), v = new Vector3();
export function feel(session: Any, ahead: number, since: number, steep: number): number[] {
  const { board, rider } = session, o = board.orientation, c = board.position, sb = rider.standingBody, F = rider.contact.force, own = (x: Vector3): number[] => { v.copy(x).applyQuaternion(q.copy(o).invert()); return [v.x, v.y, v.z]; };
  return [o.x, o.y, o.z, o.w, c.x, c.y, c.z, ahead, board.velocity.x, board.velocity.y, board.velocity.z, ...own(board.angularVelocity), ...own(new Vector3().subVectors(rider.position, c)), ...own(new Vector3().subVectors(rider.velocity, board.velocity)), rider.swing.angle, rider.swing.rate, rider.twist.angle, rider.twist.rate, rider.leg.extension, rider.leg.rate, sb.pitch.angle, sb.pitch.rate, sb.hip.angle, sb.hip.rate, rider.specificForce.x, rider.specificForce.y, rider.specificForce.z, Math.hypot(F.x, F.y, F.z) / (rider.mass * 9.81), since, steep].map((x) => (Number.isFinite(x) ? x : 0));
}
/** How many things are told off, and of what: the board's lie (3), its place (3), velocity (3), spin (3), the hips' place and velocity (6), trunk, twist, legs, ankles, fold (10), the felt force (3), the load. */
export const Z = 32;
const a = new Quaternion(), b = new Quaternion();
/** `x` against the found turn's moment `y`, in its own units. */
export function off(x: readonly number[], y: readonly number[]): number[] {
  a.set(y[0], y[1], y[2], y[3]).invert().multiply(b.set(x[0], x[1], x[2], x[3])); const s = a.w < 0 ? -2 : 2, out = [s * a.x, s * a.y, s * a.z, x[4] - y[4], x[5] - y[5], x[7] - y[7]];
  for (let i = 8; i < 34; i += 1) out.push(x[i] - y[i]); return out;
}
/** The table: `S` the found turn, a moment a tick from the button on; `G` a row a stretch: [6][Z + 24 + 1]: the correction from what was off then, from the last four corrections (the latest first), and a standing one. */
export interface Table { /** Stretches the senses are late (LATE). */ late?: number; S: number[][]; G: number[][][] }
/** What one ride is given beside the found numbers: a standing miss of each part (`miss`, in ones), and a random correction each stretch (`noise`, a row a stretch, in ones) from which the table is learned. */
export interface Given { miss?: number[]; noise?: number[][]; table?: Table }
/** The corrections of one ride: `next(tick since the button, what is felt now)` gives the parts' numbers, in ones. */
export class Steer {
  readonly felt: number[][] = []; readonly gave: number[][] = [];
  constructor(private readonly given: Given) {}
  next(k: number, now: number[]): number[] {
    this.felt.push(now); const j = Math.floor(k / HOLD);
    if (this.gave.length <= j) {
      const { table, noise } = this.given, d = new Array<number>(M).fill(0), at = (j - (table?.late ?? LATE)) * HOLD;
      if (table && at >= 0 && table.G[j] && table.S[at]) {
        const z = off(this.felt[at], table.S[at]), none = new Array<number>(M).fill(0), x = [...z, ...[1, 2, 3, 4].flatMap((k) => this.gave[j - k] ?? none), 1];
        for (let m = 0; m < M; m += 1) { let s = 0; for (let i = 0; i < x.length; i += 1) s += table.G[j][m][i] * x[i]; d[m] = Math.max(-MOST, Math.min(MOST, s)); }
      }
      this.gave.push(d.map((x, m) => x + (noise?.[j]?.[m] ?? 0)));
    }
    return this.gave[j].map((x, m) => x + (this.given.miss?.[m] ?? 0));
  }
}
/** The told numbers with the correction on top. */
export function corrected(w: Any, d: readonly number[], body: Body): Any {
  if (w.last === 0) return w;
  const add = (n: string, i: number): (number | undefined)[] => (w[n] as (number | undefined)[]).map((x) => (x === undefined ? x : x + d[i] * LOT[i][1])); void body;
  return { ...w, shoulders: add('shoulders', 0), trunk: add('trunk', 1), feet: add('feet', 2), along: add('along', 3), legs: add('legs', 4).map((x) => Math.max(0, Math.min(1, x!))), hip: (w.hip ?? 0) + d[5] * LOT[5][1] };
}
