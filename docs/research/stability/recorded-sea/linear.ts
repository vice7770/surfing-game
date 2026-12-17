/**
 * The ride's own answer, one tick ahead (recorded-sea/README.md). Read only for the rides themselves.
 *
 * The balance reckons with a picture: its ten states and two commands, and how the next tick's ten follow from them (`PredictiveController.kept`, phi and
 * gamma, measured on flat water). Here the same two matrices are taken from the ride itself, by differences: before a step, copies of the rider are made, each
 * with one of the twelve nudged up or down, all told the command sent last, and all stepped twice; the ten as the balance's senses read them at the two ticks
 * are what is compared. Nothing is fitted over a ride and no balance answers.
 *
 * `LINEAR=<n>`: every n-th step of a standing ride. Rows `lin`, in the balance's own signs and units: `x` the ten, `a` the rows of the roll's, the lean's and the
 * turn's accelerations and the slide's rate (1/s^2, 1/s) by the ten states and the two commands, `p` the same four from the balance's own picture on the tick before.
 */
import { Quaternion, Vector3 } from 'three';
import { forkOf } from './fork';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI, STEP = 1 / 60;
const r4 = (v: number): number => (v === 0 ? 0 : Number(v.toPrecision(4)));
/** The nudges: roll, its rate, lean, its rate, turn, slide, twist, the trunk's rate (rad, rad/s), the ankle's lag, rad, the trunk's lag, N m, the two commands. */
const SIZE = [1.5 / D, 20 / D, 1.5 / D, 15 / D, 12 / D, 1.5 / D, 3 / D, 15 / D, 1 / D, 10, 3 / D, 30];
const ROWS = [1, 3, 4, 5];

function slip(session: Any): number {
  const rd = session.rider, hf = new Vector3(0, 0, 1).applyQuaternion(rd.heading), left = new Vector3(1, 0, 0).applyQuaternion(rd.heading);
  const x = rd.boardVelocity.x - rd.waterFlow.x, z = rd.boardVelocity.z - rd.waterFlow.z;
  return -Math.atan2(x * left.x + z * left.z, x * hf.x + z * hf.z);
}
/** The ten at the tick a step began with: its senses, and what they leave out from before the step. */
export function tenOf(session: Any, pre: number[]): number[] {
  const s = session.rider.senseScratch as number[];
  return [s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], pre[0], s[3], s[2], pre[1], pre[2]];
}
/** Where the body's weight sits from the board's centre of mass, m: along the heading's level line (+ forward), to the right of it, up; and the feet's point the same way; then the board's nose down, deg. */
export function body(session: Any): number[] {
  const rd = session.rider, b = session.board, f = new Vector3(0, 0, 1).applyQuaternion(rd.heading), l = new Vector3(1, 0, 0).applyQuaternion(rd.heading);
  const at = (p: Any): number[] => { const d = new Vector3().subVectors(p, b.centerOfMass); return [d.dot(f), -d.dot(l), d.y]; };
  const nose = new Vector3(0, 0, 1).applyQuaternion(b.orientation as Quaternion);
  return [...at(rd.position), ...at(b.toWorld(rd.base, new Vector3())), -Math.asin(nose.y) * D].map(r4);
}
function solve(m: number[][], y: number[]): number[] {
  const n = y.length, a = m.map((row, i) => [...row, y[i]]);
  for (let i = 0; i < n; i += 1) {
    let p = i; for (let k = i + 1; k < n; k += 1) if (Math.abs(a[k][i]) > Math.abs(a[p][i])) p = k;
    [a[i], a[p]] = [a[p], a[i]];
    if (Math.abs(a[i][i]) < 1e-14) return new Array<number>(n).fill(Number.NaN);
    for (let k = 0; k < n; k += 1) if (k !== i) { const f = a[k][i] / a[i][i]; for (let j = i; j <= n; j += 1) a[k][j] -= f * a[i][j]; }
  }
  return a.map((row, i) => row[n] / row[i]);
}

/** What one tick answers: the ten at a tick and at the next, the commands between, and the twenty-four nudged copies' differences from them in the nudges' sizes (`m`, their products). */
export interface Answered { base: { x0: number[]; x1: number[]; u: number[] }; rows: { i: number[]; o: number[] }[]; m: number[][] }
export function answered(session: Any, input: unknown, water: object, step: number, shared: readonly object[]): Answered | undefined {
  const go = (k: number, size: number): { x0: number[]; x1: number[]; u: number[] } | undefined => {
    const s = forkOf(session, [...shared, session.board.shape], true) as Any, b = s.board, rd = s.rider, p = rd.predictor;
    const fwd = new Vector3(0, 0, 1).applyQuaternion(b.orientation as Quaternion), across = rd.across as Vector3;
    const u = [p.sent[0] as number, p.sent[1] as number];
    if (k === 0) (b.orientation as Quaternion).premultiply(new Quaternion().setFromAxisAngle(fwd, size)).normalize();
    else if (k === 1) (b.angularVelocity as Vector3).addScaledVector(fwd, size);
    else if (k === 2) (rd.position as Vector3).addScaledVector(across, size * rd.legLength);
    else if (k === 3) (rd.velocity as Vector3).addScaledVector(across, size * rd.legLength);
    else if (k === 4) (b.angularVelocity as Vector3).y += size;
    else if (k === 5) {
      const left = new Vector3(1, 0, 0).applyQuaternion(rd.heading), v = Math.hypot(rd.boardVelocity.x - rd.waterFlow.x, rd.boardVelocity.z - rd.waterFlow.z) * size;
      (b.velocity as Vector3).addScaledVector(left, v); (rd.velocity as Vector3).addScaledVector(left, v);
    } else if (k === 6) rd.twistBody.angle += size;
    else if (k === 7) { rd.twistBody.upper += size; rd.twistBody.rate += size; }
    else if (k === 8) { rd.ankleRest += size; rd.human.rollRest += size; }
    else if (k === 9) rd.twistBody.active += size;
    else if (k === 10) u[0] += size;
    else if (k === 11) u[1] += size;
    p.held = [u[0], u[1]];
    const pre0 = k === 5 ? undefined : [slip(s), -rd.ankleRest, -rd.twistBody.active];
    // The slide reads the rider's own copy of the board's velocity, which a step refreshes: for that nudge it is worked out from the board's.
    const first = pre0 ?? (() => { const q = rd.boardVelocity.clone(); rd.boardVelocity.copy(b.velocity); const z = [slip(s), -rd.ankleRest, -rd.twistBody.active]; rd.boardVelocity.copy(q); return z; })();
    s.step(step, water, input);
    if (!rd.attached || s.phase !== 'standing') return undefined;
    const x0 = tenOf(s, first), pre1 = [slip(s), -rd.ankleRest, -rd.twistBody.active];
    s.step(step, water, input);
    if (!rd.attached || s.phase !== 'standing') return undefined;
    return { x0, x1: tenOf(s, pre1), u };
  };
  const base = go(-1, 0); if (!base) return undefined;
  const rows: { i: number[]; o: number[] }[] = [];
  for (let k = 0; k < 12; k += 1) for (const sign of [1, -1]) {
    const c = go(k, sign * SIZE[k]); if (!c) return undefined;
    rows.push({ i: [...c.x0.map((v, j) => (v - base.x0[j]) / SIZE[j]), (c.u[0] - base.u[0]) / SIZE[10], (c.u[1] - base.u[1]) / SIZE[11]], o: c.x1.map((v, j) => v - base.x1[j]) });
  }
  const z = [...Array(12).keys()], m = z.map((a) => z.map((b) => rows.reduce((s, q) => s + q.i[a] * q.i[b], 0)));
  return { base, rows, m };
}
/** The row of one of the ten at the next tick by the ten and the two commands: the picture's phi and gamma, taken from the ride. */
export const rowOf = (q: Answered, o: number): number[] => solve(q.m, [...Array(12).keys()].map((j) => q.rows.reduce((s, r) => s + r.i[j] * r.o[o], 0))).map((v, j) => v / SIZE[j]);
/** What the ten leave out from before a step: the slide and the two lags. */
export const preOf = (session: Any): number[] => { const rd = session.rider; return [slip(session), -rd.ankleRest, -rd.twistBody.active]; };

export class Linear {
  constructor(private readonly every: number, private readonly step: number, private readonly shared: readonly object[]) {}
  private readonly count = new Map<object, number>();

  /** Before an original's step. `keep` is put on the controller, so the picture it used is there to read. */
  before(rider: object, session: Any, input: unknown, water: object, about: () => Record<string, unknown>, emit: (row: unknown) => void): void {
    const n = this.count.get(rider) ?? 0; this.count.set(rider, n + 1);
    const p0 = session.rider.predictor;
    if (p0) p0.keepDesign = true;
    if (n % this.every !== 0 || !session.rider.attached || session.phase !== 'standing' || !p0?.kept) return;
    const q = answered(session, input, water, this.step, this.shared);
    if (!q) return;
    const { base, rows, m } = q, z = [...Array(12).keys()];
    const a = ROWS.map((o) => solve(m, z.map((j) => rows.reduce((s, q) => s + q.i[j] * q.o[o], 0))).map((v, j) => r4((v / SIZE[j] - (j === o ? 1 : 0)) / STEP)));
    const miss = ROWS.map((o, q) => { let t = 0, e = 0; for (const r of rows) { let w = 0; for (const j of z) w += (a[q][j] * STEP + (j === o ? 1 : 0)) * SIZE[j] * r.i[j]; t += r.o[o] ** 2; e += (r.o[o] - w) ** 2; } return r4(t > 0 ? e / t : 0); });
    const kept = p0.kept, pic = ROWS.map((o) => [...kept.phi[o].slice(0, 10).map((v: number, j: number) => r4((v - (j === o ? 1 : 0)) / STEP)), r4(kept.gamma[o][0] / STEP), r4(kept.gamma[o][1] / STEP)]);
    emit({ kind: 'lin', ...about(), n, dep: r4(session.rider.yawDepth), rail: r4(session.rider.schedRail ?? 0), load: r4(session.rider.legLoad), leg: r4(session.rider.legLength), car: body(session), x: base.x0.map(r4), y: base.x1.map(r4), u: base.u.map(r4), a, p: pic, miss });
  }
  clear(): void { this.count.clear(); }
}
