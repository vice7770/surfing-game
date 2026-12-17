/**
 * How well the balance's picture foretells a press (recorded-sea/measured/README.md, section 33). Read only for the rides.
 *
 * `PRESS_SEEN=<s,s,…>`: for every copy of `PRESS=<file.json>`, after each of its steps the picture (the planned balance's design, its law and the face's push: `pictureAt`, pictkept.py)
 * is started from the ten states as the senses read them and carried on for AHEAD steps with the commands the ride really sends, each step by the picture of that step. Nothing it thinks of the
 * ride's own filter or estimate comes in. Rows `seen`, every EVERY-th step: `t` s since the order, `x` the ten then, `y` the ten AHEAD steps later, `z` what the picture made of them.
 * At the times given, the one-tick answer of the ride itself as well (linear.ts): rows `slopes`, `a` the accelerations' rows by the ten and the two commands (1/s², 1/s), `p` the picture's own there,
 * `y` the next tick and `z` the picture's.
 */
import { answered, body, preOf, rowOf, tenOf } from './linear';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60, AHEAD = 6, EVERY = 3, ROWS = [1, 3, 4, 5];
const r4 = (v: number): number => (v === 0 ? 0 : Number(v.toPrecision(4)));
interface Run { t: number; x0: number[]; x: number[]; n: number; about: Record<string, unknown> }
interface Kept { pre: number[]; runs: Run[]; next: number; steps: number }

export class Seen {
  constructor(private readonly times: number[], private readonly shared: readonly object[]) {}
  private readonly kept = new WeakMap<object, Kept>();
  private of(press: object): Kept { let k = this.kept.get(press); if (!k) { k = { pre: [], runs: [], next: 0, steps: 0 }; this.kept.set(press, k); } return k; }
  /** Before a copy's step; `t` s since its order. */
  before(press: object, session: Any, input: unknown, water: object, t: number, about: () => Record<string, unknown>, emit: (row: unknown) => void): void {
    const k = this.of(press); k.pre = preOf(session);
    if (k.next >= this.times.length || t < this.times[k.next] - 1e-6) return;
    k.next += 1;
    const q = answered(session, input, water, STEP, this.shared), w = session.rider.predictor?.water;
    if (!q || !w?.pictureAt) return;
    const pic = w.pictureAt(q.base.x0, q.base.u);
    emit({ kind: 'slopes', ...about(), t: r4(t), at: body(session), load: r4(session.rider.legLoad), x: q.base.x0.map(r4), u: q.base.u.map(r4), y: q.base.x1.map(r4), z: pic.next.map(r4),
      a: ROWS.map((o) => rowOf(q, o).map((v, j) => r4((v - (j === o ? 1 : 0)) / STEP))), p: ROWS.map((o, i) => (pic.rows[i] as number[]).map((v, j) => r4((v - (j === o ? 1 : 0)) / STEP))) });
  }
  /** After it. */
  after(press: object, session: Any, t: number, about: () => Record<string, unknown>, emit: (row: unknown) => void): void {
    const k = this.of(press), p = session.rider.predictor, w = p?.water;
    if (!w?.pictureAt || k.pre.length === 0) return;
    const x = tenOf(session, k.pre), u = [p.sent[0] as number, p.sent[1] as number];
    if (!x.every(Number.isFinite)) return;
    for (const run of k.runs) if (run.n === AHEAD) emit({ kind: 'seen', ...run.about, t: r4(run.t), x: run.x0.map(r4), y: x.map(r4), z: run.x.map(r4) });
    k.runs = k.runs.filter((run) => run.n < AHEAD);
    if (k.steps % EVERY === 0) k.runs.push({ t, x0: x, x: x.slice(), n: 0, about: { ...about(), at: body(session), load: r4(session.rider.legLoad) } });
    k.steps += 1;
    for (const run of k.runs) { run.x = w.pictureAt(run.x, u, true).next; run.n += 1; }
  }
}
