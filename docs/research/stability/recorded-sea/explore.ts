/**
 * What the next tenth of a second brings, from many starts (recorded-sea/measured/README.md). Read only for the rides themselves.
 *
 * The balance hears its senses 0.1 s late and works out the present from them and from its own commands since. How well it does cannot be learned from its rides alone: there
 * the commands always follow from the state, so no fit can tell what a command does from what the state would have done anyway. Here copies of the rider are made in the middle of a ride,
 * each with all ten of its states and both commands moved at once by chance, and each is run on for six ticks with those commands. The balance does not answer in them.
 *
 * `EXPLORE=<n>[,<copies>]`: every n-th step of a standing ride (three times as often in the 2.4 s after the stand). Rows `exp`, the balance's signs and units: `at` the speed, depth and rail the
 * balance is given at the first tick, `c` the copies, the first of them not moved: `x` the ten at the first tick, `a` the command of ticks 0 to 2, `b` that of ticks 3 to 5, `y` the ten at tick 6.
 */
import { Quaternion, Vector3 } from 'three';
import { forkOf } from './fork';
import { preOf } from './linear';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI, TICKS = 6;
const r4 = (v: number): number => (v === 0 ? 0 : Number(v.toPrecision(5)));
/** The middle size of a move of each of the ten, and of the commands (rad, rad/s, N m). */
const SIZE = [3 / D, 20 / D, 3 / D, 18 / D, 12 / D, 1.5 / D, 3 / D, 15 / D, 2 / D, 15], PUSH = [3 / D, 20];
/** A seeded stream of normal numbers, so that a run can be made again. */
function normals(seed: number): () => number {
  let s = seed >>> 0;
  const u = (): number => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(Math.max(1e-12, u()))) * Math.cos(2 * Math.PI * u());
}

interface Copy { s: Any; moved: boolean; a: number[]; b: number[]; pre: number[]; x: number[]; sentA: number[]; sentB: number[]; y: number[]; gone: boolean }
interface Group { k: number; head: Record<string, unknown>; at: number[]; c: Copy[] }

export class Explore {
  constructor(private readonly every: number, private readonly copies: number, private readonly step: number, private readonly shared: readonly object[]) {}
  private readonly count = new Map<object, number>();
  private readonly live = new Map<object, Group[]>();
  private readonly gauss = normals(20261216);

  private copyOf(session: Any, moved: boolean): Copy {
    const s = forkOf(session, [...this.shared, session.board.shape], true) as Any, b = s.board, rd = s.rider, p = rd.predictor;
    const fwd = new Vector3(0, 0, 1).applyQuaternion(b.orientation as Quaternion), across = rd.across as Vector3, g = (k: number): number => (moved ? this.gauss() * SIZE[k] : 0);
    if (moved) (b.orientation as Quaternion).premultiply(new Quaternion().setFromAxisAngle(fwd, g(0))).normalize();
    (b.angularVelocity as Vector3).addScaledVector(fwd, g(1));
    (rd.position as Vector3).addScaledVector(across, g(2) * rd.legLength);
    (rd.velocity as Vector3).addScaledVector(across, g(3) * rd.legLength);
    (b.angularVelocity as Vector3).y += g(4);
    const left = new Vector3(1, 0, 0).applyQuaternion(rd.heading), v = Math.hypot(rd.boardVelocity.x - rd.waterFlow.x, rd.boardVelocity.z - rd.waterFlow.z) * g(5);
    (b.velocity as Vector3).addScaledVector(left, v); (rd.velocity as Vector3).addScaledVector(left, v);
    rd.twistBody.angle += g(6);
    const w = g(7); rd.twistBody.upper += w; rd.twistBody.rate += w;
    const lag = g(8); rd.ankleRest += lag; rd.human.rollRest += lag;
    rd.twistBody.active += g(9);
    const u = [p.sent[0] as number, p.sent[1] as number];
    const push = (): number[] => (moved ? [Math.max(-0.25, Math.min(0.25, u[0] + this.gauss() * PUSH[0])), Math.max(-100, Math.min(100, u[1] + this.gauss() * PUSH[1]))] : u.slice());
    const a = push(), c = push();
    // The slide reads the rider's own copy of the board's velocity, which a step refreshes: before the first it is worked out from the board's.
    const keep = rd.boardVelocity.clone(); rd.boardVelocity.copy(b.velocity); const pre = preOf(s); rd.boardVelocity.copy(keep);
    return { s, moved, a, b: c, pre, x: [], sentA: [], sentB: [], y: [], gone: false };
  }
  /** Before an original's step: the copies on their way take the same step, with the sea as it is now (it moves 0.7 m toward the beach while a copy rides), and new ones are made. */
  before(rider: object, session: Any, input: unknown, water: object, about: () => Record<string, unknown>, emit: (row: unknown) => void): void {
    const n = this.count.get(rider) ?? 0; this.count.set(rider, n + 1);
    const every = n < 144 ? Math.max(1, Math.round(this.every / 3)) : this.every;
    let list = this.live.get(rider);
    if (!list) { list = []; this.live.set(rider, list); }
    if (!session.rider.attached || session.phase !== 'standing' || !session.rider.predictor) { list.length = 0; return; }
    if (n % every === 0 && session.rider.predictor.ticks >= 8) {
      const g: Group = { k: 0, head: { ...about(), n, load: r4(session.rider.legLoad) }, at: [], c: [] };
      for (let k = 0; k <= this.copies; k += 1) g.c.push(this.copyOf(session, k > 0));
      list.push(g);
    }
    for (const g of list) {
      for (const c of g.c) {
        if (c.gone) continue;
        const rd = c.s.rider, p = rd.predictor, want = g.k < 3 ? c.a : c.b;
        p.held = [want[0], want[1]];
        // The class's own tick, told its command: what it is given is written down, what it would answer is not used.
        if (!c.moved && g.k === 0) { const own = Object.getPrototypeOf(p).tick as (...args: unknown[]) => number[]; p.tick = function (this: Any, ...args: unknown[]): number[] { if (g.at.length === 0) g.at = [args[1] as number, args[2] as number, (args[6] as number) ?? 0]; return own.apply(this, args); }; }
        c.s.step(this.step, water, input);
        if (!rd.attached || c.s.phase !== 'standing') { c.gone = true; continue; }
        const q = rd.senseScratch as number[], ten = [q[0] - q[5], q[1] - q[6], q[0], q[1], q[2] - q[4], c.pre[0], q[3], q[2], c.pre[1], c.pre[2]];
        if (g.k === 0) { c.x = ten; c.sentA = [p.sent[0], p.sent[1]]; }
        if (g.k === 3) c.sentB = [p.sent[0], p.sent[1]];
        if (g.k === TICKS) c.y = ten;
        c.pre = preOf(c.s);
      }
      g.k += 1;
    }
    const z = (q: number[]): number[] => q.map(r4);
    while (list.length > 0 && list[0].k > TICKS) {
      const g = list.shift()!;
      if (!g.c[0].gone) emit({ kind: 'exp', ...g.head, at: z(g.at), c: g.c.filter((c) => !c.gone).map((c) => ({ x: z(c.x), a: z(c.sentA), b: z(c.sentB), y: z(c.y) })) });
    }
  }
  clear(): void { this.count.clear(); this.live.clear(); }
}
