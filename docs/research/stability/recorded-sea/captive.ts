/**
 * The water's answer to the board where it is in a ride (recorded-sea/README.md). Read only for the rides themselves.
 *
 * On a recorded sea a copy of a rider repeats its original's ride. So before a step, nine copies are made: one as it is, and two each
 * with the board rolled a little further, rolling a little faster, sliding a little more and turning a little faster (both ways). All step
 * once with the command sent last. What the water does more to each of them than to the first, against how the four quantities then differ
 * over the step, gives the twelve numbers the balance's picture has from flat water (`PLANT_SPEEDS`, `RAIL_PLANT`): the moment about the
 * board's long axis, the push across it and the moment about its up, for each of the four.
 *
 * `CAPTIVE=<n>`: every n-th step of a standing ride. Rows `cap`, in the picture's own signs (roll, slide, turn and moments + to the right), rad, N and N·m.
 * The water's own weight that the board takes along (the added mass) is left out of the three and given as `am`.
 */
import { Quaternion, Vector3 } from 'three';
import { forkOf } from './fork';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r4 = (v: number): number => (v === 0 ? 0 : Number(v.toPrecision(4)));
const SIZE = [1.5 / 57.3, 25 / 57.3, 1.5 / 57.3, 12 / 57.3];

function axes(session: Any): { fwd: Vector3; right: Vector3; up: Vector3 } {
  const q = session.board.orientation as Quaternion, h = session.rider.heading as Quaternion;
  return { fwd: new Vector3(0, 0, 1).applyQuaternion(q), right: new Vector3(-1, 0, 0).applyQuaternion(h), up: new Vector3(0, 1, 0).applyQuaternion(q) };
}
/** Roll, roll rate, slide and turn of the board, + to the right; the slide through `flow`. */
function stateOf(session: Any, flow: { x: number; z: number }): number[] {
  const { fwd, right, up } = axes(session), b = session.board, w = b.angularVelocity as Vector3, v = b.velocity as Vector3;
  const hx = new Vector3(0, 0, 1).applyQuaternion(session.rider.heading);
  const ux = v.x - flow.x, uz = v.z - flow.z;
  return [Math.atan2(up.dot(right), up.y), w.dot(fwd), Math.atan2(ux * right.x + uz * right.z, ux * hx.x + uz * hx.z), -w.y];
}
/** The water's three on the board over the last step, less what it only takes along. */
function loadOf(session: Any): number[] {
  const { right } = axes(session), b = session.board, q = b.roll, y = b.yaw, f = b.forces;
  const side = (['pressure', 'buoyancy', 'radiation', 'friction', 'fins', 'rails', 'froth', 'suction'] as const).reduce((s, k) => s + f[k].dot(right), 0);
  return [q.pressure + q.buoyancy + q.radiation + q.friction + q.fins + q.rails + q.froth + q.suction, side, -(y.pressure + y.buoyancy + y.radiation + y.friction + y.fins + y.rails + y.froth + y.suction), q.addedMass];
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

export class Captive {
  constructor(private readonly every: number, private readonly step: number, private readonly shared: readonly object[]) {}
  private readonly count = new Map<object, number>();

  /** Before an original's step. */
  before(rider: object, session: Any, input: unknown, water: object, flow: { x: number; z: number }, about: Record<string, unknown>, emit: (row: unknown) => void): void {
    const n = this.count.get(rider) ?? 0; this.count.set(rider, n + 1);
    if (n % this.every !== 0 || !session.rider.attached || session.phase !== 'standing' || !session.rider.predictor) return;
    const go = (k: number, size: number): { x: number[]; y: number[]; am: number; load: number } | undefined => {
      const s = forkOf(session, [...this.shared, session.board.shape], true) as Any, b = s.board, { fwd, right } = axes(s);
      const p = s.rider.predictor; p.held = [p.sent[0], p.sent[1]];
      if (k === 0) (b.orientation as Quaternion).premultiply(new Quaternion().setFromAxisAngle(fwd, size)).normalize();
      else if (k === 1) (b.angularVelocity as Vector3).addScaledVector(fwd, size);
      else if (k === 2) { const v = Math.hypot(b.velocity.x - flow.x, b.velocity.z - flow.z) * size; (b.velocity as Vector3).addScaledVector(right, v); (s.rider.velocity as Vector3).addScaledVector(right, v); }
      else if (k === 3) (b.angularVelocity as Vector3).y -= size;
      const x0 = stateOf(s, flow);
      s.step(this.step, water, input);
      if (!s.rider.attached || s.phase !== 'standing') return undefined;
      const x1 = stateOf(s, flow), l = loadOf(s);
      return { x: x0.map((v, i) => (v + x1[i]) / 2), y: l.slice(0, 3), am: l[3], load: s.rider.contact.force.length() };
    };
    const base = go(-1, 0); if (!base) return;
    const rows: { dx: number[]; dy: number[] }[] = [];
    for (let k = 0; k < 4; k += 1) for (const sign of [1, -1]) { const c = go(k, sign * SIZE[k]); if (!c) return; rows.push({ dx: c.x.map((v, i) => v - base.x[i]), dy: c.y.map((v, i) => v - base.y[i]) }); }
    // Least squares over the eight, each of the four quantities in its own size.
    const z = rows.map((q) => q.dx.map((v, i) => v / SIZE[i])), m = [0, 1, 2, 3].map((a) => [0, 1, 2, 3].map((b) => z.reduce((s, q) => s + q[a] * q[b], 0)));
    const k = [0, 1, 2].map((o) => solve(m, [0, 1, 2, 3].map((a) => z.reduce((s, q, i) => s + q[a] * rows[i].dy[o], 0))).map((v, i) => r4(v / SIZE[i])));
    const miss = [0, 1, 2].map((o) => { const t = rows.reduce((s, q) => s + q.dy[o] ** 2, 0), e = rows.reduce((s, q) => s + (q.dy[o] - q.dx.reduce((u, v, i) => u + v * k[o][i], 0)) ** 2, 0); return r4(t > 0 ? e / t : 0); });
    emit({ kind: 'cap', ...about, n, x: base.x.map(r4), y: base.y.map(r4), am: r4(base.am), load: r4(base.load), K: k[0], Y: k[1], N: k[2], miss });
  }
  clear(): void { this.count.clear(); }
}
