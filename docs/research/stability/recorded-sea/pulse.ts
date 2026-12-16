/**
 * Test pushes in the middle of a turn (recorded-sea/pause/README.md). Read only for the rides themselves.
 *
 * On a recorded sea, a copy of a rider that is given its original's own commands repeats the original's ride step for step. So a
 * copy given those commands and one small extra push differs from the original by the board's and the body's answer to that push and by nothing else:
 * no fit, no balance reacting to it, no other wave. Beside every copy the balance's own picture (the model its gains, its filter
 * and its forecast come from, as it stood on each of those ticks) is given the same push.
 *
 * `PULSE=<json>`: {"at": [steps after the stick], "hold": steps a push lasts, "run": steps a copy rides, "push": [[channel, size], ...]}.
 * `"all": true`: the steps count from the stand and not from the stick, so that a ride straight on has rows too (its side is then +1).
 * Channel 0 is the ankle's command, rad; 1 the trunk's twist, N·m; + is toward the turn (the lean asked's own side). A size of 0
 * is the check: that copy has to equal its original.
 *
 * Rows (angles deg, rates deg/s, + toward the turn):
 *  - `pu`, one a push: the moment's own state, then what changed, step by step: `g` in the game, `m` in the picture. With `"states": true`
 *    also `x`, the change of the balance's ten states at the start of each step (the senses' true values, its own signs and order, rad), and
 *    `du`, the change of the two commands sent on that step.
 *  - `km`, one a step of each original from the stick on: the senses' true values at the tick, the slip and the two muscles' lags
 *    before it, what the balance believed, its aim, its commands and the picture's matrices. With `"truth": true` also `w`, the world as the step
 *    found it, in the world's own axes, m, m/s and N: the body's centre of mass and its velocity, the feet's point and the board's velocity, the
 *    water's velocity and its surface's up, the leg's length and load, the ankle's torque, the heading and the board's nose above level, rad, then `rollWeight`.
 */
import { forkOf } from './fork';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { bankLedger } from '../../../../src/physics/bankLedger';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const sig = (v: number, n = 5): number => (v === 0 ? 0 : Number(v.toPrecision(n)));

/** `forces`: every row also has the water's mean force on the board over the step, by source, N, world axes (`BoardBody.forces`). */
/** `yaw`: every row also has who twisted the board over the step, by source, N·m (`BoardBody.yaw`, + = the nose to the left; needs PROBE, on by itself). */
export interface PulsePlan { at: number[]; hold: number; run: number; push: [0 | 1, number][]; until?: number; matrices?: boolean; states?: boolean; truth?: boolean; all?: boolean; yaw?: boolean; forces?: boolean; edge?: boolean; /** Who rolls the board, by source (`brd`, `dk`). */ roll?: boolean; }
const CH = ['lean', 'roll', 'turn', 'head', 'twist', 'slip', 'v'] as const;
type State = Record<(typeof CH)[number], number>;

/** The state as the rider has it now, the rider's own signs: deg, deg/s, m/s. */
function stateOf(session: Any): State {
  const rd = session.rider, board = session.board;
  const q = board.orientation, h = rd.heading;
  const rot = (o: Any, x: number, y: number, z: number): [number, number, number] => {
    const ix = o.w * x + o.y * z - o.z * y, iy = o.w * y + o.z * x - o.x * z, iz = o.w * z + o.x * y - o.y * x, iw = -o.x * x - o.y * y - o.z * z;
    return [ix * o.w - iw * o.x - iy * o.z + iz * o.y, iy * o.w - iw * o.y - iz * o.x + ix * o.z, iz * o.w - iw * o.z - ix * o.y + iy * o.x];
  };
  const side = rot(h, 1, 0, 0), up = rot(q, 0, 1, 0), fwd = rot(q, 0, 0, 1), hf = rot(h, 0, 0, 1);
  const v = rd.boardVelocity, w = rd.waterFlow;
  const lat = (v.x - w.x) * side[0] + (v.z - w.z) * side[2], along = (v.x - w.x) * hf[0] + (v.z - w.z) * hf[2];
  return {
    lean: rd.bank.angle * DEG, roll: Math.atan2(up[0] * side[0] + up[1] * side[1] + up[2] * side[2], up[1]) * DEG,
    turn: rd.up.dot(rd.boardSpin) * DEG, head: Math.atan2(fwd[0], fwd[2]) * DEG, twist: rd.twistBody.angle * DEG, slip: Math.atan2(lat, along) * DEG, v: along,
  };
}
const wrap = (a: number): number => ((a + 540) % 360) - 180;

/** The ten states at the tick a step began with, in the balance's order and signs: from its own senses, and what it cannot sense from before the step. */
function tenOf(session: Any, pre: readonly number[]): number[] {
  const s = session.rider.senseScratch as number[];
  // The board's roll, its rate, the lean, its rate, the yaw rate, the slip, the twist, the trunk's rate, the ankle's lag, the trunk's lag.
  return [s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], pre[0], s[3], s[2], pre[1], pre[2]];
}
const preOf = (session: Any): number[] => {
  const rd = session.rider, s = stateOf(session);
  return [-s.slip / DEG, -rd.ankleRest, -rd.twistBody.active, s.v];
};

/**
 * How heavy the board is to roll, as its last substep had it: its own inertia about its long axis with the water its wetted patches take along (`BoardBody`'s added mass), kg·m²;
 * the waves it makes doing so, N·m a rad/s; and the bottom that is wet, m².
 */
function rollWeight(board: Any): [number, number, number] {
  const q = board.orientation, fx = 2 * (q.x * q.z + q.w * q.y), fy = 2 * (q.y * q.z - q.w * q.x), fz = 1 - 2 * (q.x * q.x + q.y * q.y), u = board.surfaceNormal as Float64Array;
  let mass = board.bodyInertia[8] as number, damp = 0, wet = 0;
  for (let k = 0; k < board.count; k += 1) {
    const m = board.addedMass[k] as number, r = board.radiation[k] as number;
    if (!(m > 0) && !(r > 0)) continue;
    const x = board.arm[k * 3], y = board.arm[k * 3 + 1], z = board.arm[k * 3 + 2], a = u[k * 3], b = u[k * 3 + 1], d = u[k * 3 + 2];
    const turn = fx * (y * d - z * b) + fy * (z * a - x * d) + fz * (x * b - y * a);
    mass += m * turn * turn; damp += r * turn * turn; wet += m / (board.addedMassPerArea[k] as number);
  }
  return [mass, damp, wet];
}
/** The world as the rider has it, before a step. */
function worldOf(session: Any): number[] {
  const r = session.rider, t = (v: Any): number[] => [v.x, v.y, v.z], f = r.heading, q = session.board.orientation, pitch = Math.asin(Math.max(-1, Math.min(1, 2 * (q.y * q.z - q.w * q.x))));
  return [...t(r.position), ...t(r.velocity), ...t(r.baseWorld), ...t(r.boardVelocity), r.waterFlow.x, r.waterFlow.z, ...t(r.waterUp), r.legLength, r.legLoad, r.ankleTorque, 2 * Math.atan2(f.y, f.w), pitch, ...rollWeight(session.board)].map((z) => sig(z, 9));
}

/** The whitewater's layer counts from this thickness, m, and is looked for this far from the board's middle, m, in steps of a quarter metre and sixteen directions. */
const EDGE = { thin: 0.03, far: 5, step: 0.25, ways: 16 } as const;
const edgeSample = createWaterSample();
/** The whitewater's layer along a line from the board, `bearing` rad in the world (0 straight in), every 0.25 m out to 8 m: its thickness m, its development (`lensScale`) and its water's run x, z m/s. */
export function rayOf(session: Any, water: Any, bearing: number): number[][] {
  const p = session.board.position, out: number[][] = [];
  for (let r = 0; r <= 8; r += 0.25) {
    const s = water.sampleAt(p.x + r * Math.sin(bearing), p.y, p.z + r * Math.cos(bearing), edgeSample) as Any;
    out.push([s.lensThickness ?? 0, s.lensScale ?? 0, s.lensSpeedX ?? 0, s.lensSpeedZ ?? 0]);
  }
  return out;
}
/**
 * Where the whitewater is (section 42): the nearest point round the board that a roller layer covers, as [distance from the board's middle, m (0 under it, 9 for none within `far`);
 * its direction from the nose, deg, + to the surfer's left; the layer's thickness there, m; its water's own speed there, across shore and along it, m/s; the thickness and the
 * scale under the board's middle]. It reads the water and changes nothing.
 */
export function edgeOf(session: Any, water: Any): number[] {
  const p = session.board.position, q = session.board.orientation, yaw = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y));
  const at = (x: number, z: number): Any => water.sampleAt(x, p.y, z, edgeSample);
  const own = (s: Any): number[] => [s.lensThickness ?? 0, s.lensSpeedX ?? s.lensFlowX ?? 0, s.lensSpeedZ ?? s.lensFlowZ ?? 0];
  const c = at(p.x, p.z), here = own(c), scale = c.lensScale ?? 0;
  if (here[0] > EDGE.thin) return [0, 0, ...here, here[0], scale];
  for (let r = EDGE.step; r <= EDGE.far; r += EDGE.step) {
    for (let k = 0; k < EDGE.ways; k += 1) {
      const a = yaw + (k * 2 * Math.PI) / EDGE.ways, s = own(at(p.x + r * Math.sin(a), p.z + r * Math.cos(a)));
      if (s[0] > EDGE.thin) return [r, wrap((k * 360) / EDGE.ways), ...s, here[0], scale];
    }
  }
  return [9, 0, 0, 0, 0, here[0], scale];
}

interface Live { base: Base; session: Any; x: number[][]; du: number[][]; n0: number; ch: 0 | 1; size: number; k: number; dx: number[]; g: Record<string, number[]>; m: Record<string, number[]>; x0: Record<string, unknown>; gone: boolean }
interface Base { session: Any; input: unknown; side: number; n: number; pre: number[]; world: number[]; ten: number[]; name: string; wave: number; done: boolean; emit: (row: unknown) => void; state: State }

export class Pulses {
  private readonly bases = new Map<object, Base>();
  private live: Live[] = [];
  constructor(private readonly plan: PulsePlan, private readonly step: number, private readonly shared: readonly object[]) {}

  /** Before an original's step: what the balance cannot sense, as it is at the tick this step begins with. */
  before(rider: object, session: Any): void {
    const b = this.bases.get(rider);
    const rd = session.rider;
    if (rd.predictor) rd.predictor.keepDesign = true;
    if (!b || b.side === 0) return;
    b.pre = preOf(session);
    if (this.plan.truth) b.world = worldOf(session);
  }

  /** After an original's step. */
  after(rider: object, session: Any, input: unknown, steer: number, name: string, wave: number, emit: (row: unknown) => void): void {
    let b = this.bases.get(rider);
    if (!b) { b = { session, input, side: 0, n: -1, pre: [], world: [], ten: [], name, wave, done: false, emit, state: stateOf(session) }; this.bases.set(rider, b); }
    b.input = input;
    if (b.side === 0) { if (this.plan.all || Math.abs(steer) > 0.05) { b.side = Math.abs(steer) > 0.05 ? Math.sign(steer) : 1; b.n = 0; } else return; } else b.n += 1;
    b.done = !session.rider.attached || session.phase !== 'standing';
    b.state = stateOf(session);
    if (b.done || b.n > (this.plan.until ?? 150)) return;
    const p = session.rider.predictor;
    if (!p?.kept || b.pre.length === 0) return;
    const x = tenOf(session, b.pre);
    b.ten = x;
    emit({
      kind: 'km', script: name, wave, n: b.n, s: b.side, v: sig(b.pre[3]), dep: sig(session.rider.yawDepth), x: x.map((q) => sig(q)), xh: (p.predicted as number[]).slice(0, 10).map((q) => sig(q)), rx: (p.reference.x as number[]).slice(0, 10).map((q) => sig(q)),
      ru: p.reference.u.map((q: number) => sig(q)), b: p.bias.map((q: number) => sig(q)), raw: p.raw.map((q: number) => sig(q, 7)), u: p.sent.map((q: number) => sig(q, 7)),
      ...(this.plan.truth ? { w: b.world } : {}),
      ...(this.plan.yaw ? { y: Object.fromEntries(Object.entries(session.board.yaw as Record<string, number>).map(([k, q]) => [k, sig(q)])), hand: [session.rider.handSide, sig(session.rider.handYaw), ...Array.from(session.rider.handLoad as ArrayLike<number>, (q) => sig(q)), sig(session.rider.compressAsked), sig(session.rider.handGap ?? 9)] } : {}),
      // Where the whitewater is, as `edgeOf` finds it, and how deep the stance is (0 standing, 0.30 m Compress).
      ...(this.plan.edge ? { ed: edgeOf(session, this.shared[0]).map((q) => sig(q, 4)) } : {}),
      // What the surfer's eyes add to the command for the whitewater still to come (`curved.ahead`): ankle rad, trunk N·m, and the slide's jump expected in all, rad.
      ...(this.plan.edge && p.braced ? { br: [...p.braced.map((q: number) => sig(q, 4)), sig((session.rider.seen?.to ?? []).reduce((a: number, b: number) => a + b, 0), 4)] } : {}),
      // What the feet really press with: the contact's own push along the body this step, in body weights (the last substep's and the step's most), and where it presses, m from the board's middle line (+ the surfer's left) and along.
      ...(this.plan.forces ? { ct: [sig(session.rider.captureLoad), sig(session.rider.contact.load), sig(session.rider.contact.centreOfPressure.x), sig(session.rider.contact.centreOfPressure.z)] } : {}),
      ...(this.plan.forces ? { f: Object.fromEntries(Object.entries(session.board.forces as Record<string, { x: number; y: number; z: number }>).map(([k, q]) => [k, [sig(q.x), sig(q.y), sig(q.z)]])) } : {}),
      // Who rolls the board (the bank ledger, `bankLedger.ts`, the step's means; + to the surfer's left): the moment by source about the heading's axis, N·m, and the roll's acceleration it makes, rad/s².
      ...(this.plan.roll ? { brd: Object.fromEntries(Object.entries(bankLedger.boardMoment).filter(([, q]) => q !== 0).map(([k, q]) => [k, sig(q, 4)])), dk: Object.fromEntries(Object.entries(bankLedger.deck).filter(([, q]) => q !== 0).map(([k, q]) => [k, sig(q, 4)])) } : {}),
      ...(this.plan.matrices ? { phi: p.kept.phi.map((row: number[]) => row.map((q) => sig(q, 6))), gam: p.kept.gamma.map((row: number[]) => row.map((q) => sig(q, 6))), k: p.kept.k.map((row: number[]) => row.map((q) => sig(q, 6))) } : {}),
    });
  }

  /** After every original has stepped: the copies' own step, then the copies that start here. */
  frame(water: object): void {
    for (const c of this.live) {
      const { base: b } = c;
      if (b.done || c.gone) { c.gone = true; continue; }
      const p = c.session.rider.predictor, q = b.session.rider.predictor;
      const on = c.k < this.plan.hold ? -b.side * c.size : 0;
      p.held[0] = q.sent[0] + (c.ch === 0 ? on : 0);
      p.held[1] = q.sent[1] + (c.ch === 1 ? on : 0);
      const pre = this.plan.states ? preOf(c.session) : [];
      c.session.step(this.step, water, b.input);
      // The picture: the same tick's matrices, the difference of the commands sent.
      const { phi, gamma } = q.kept as { phi: number[][]; gamma: number[][] };
      const du = [p.sent[0] - q.sent[0], p.sent[1] - q.sent[1]];
      if (this.plan.states && b.ten.length === 10) { const t = tenOf(c.session, pre); c.x.push(t.map((v, i) => sig(v - b.ten[i], 7))); c.du.push(du.map((v) => sig(v, 7))); }
      c.dx = phi.map((row, i) => row.reduce((s, v, j) => s + v * c.dx[j], 0) + gamma[i][0] * du[0] + gamma[i][1] * du[1]);
      c.k += 1;
      if (!c.session.rider.attached || c.session.phase !== 'standing') { c.gone = true; continue; }
      const s = stateOf(c.session), o = b.state;
      for (const k of CH) c.g[k].push(sig(k === 'v' ? s.v - o.v : b.side * (k === 'head' ? wrap(s.head - o.head) : s[k] - o[k]), 4));
      const d = c.dx.map((v) => -b.side * v * DEG);
      const last = c.m.head.length > 0 ? c.m.head[c.m.head.length - 1] : 0;
      c.m.lean.push(sig(d[2], 4)); c.m.roll.push(sig(d[0], 4)); c.m.turn.push(sig(d[4], 4)); c.m.twist.push(sig(d[6], 4)); c.m.slip.push(sig(d[5], 4)); c.m.head.push(sig(last + d[4] * this.step, 4));
    }
    this.live = this.live.filter((c) => {
      if (!c.gone && c.k < this.plan.run) return true;
      c.base.emit({ kind: 'pu', script: c.base.name, wave: c.base.wave, s: c.base.side, n: c.n0, ch: c.ch, size: c.size, hold: this.plan.hold, ...c.x0, g: c.g, m: c.m, ...(this.plan.states ? { x: c.x, du: c.du } : {}) });
      return false;
    });
    for (const b of this.bases.values()) {
      if (b.done || b.side === 0 || !this.plan.at.includes(b.n)) continue;
      const p = b.session.rider.predictor;
      const t = b.state;
      const x0 = {
        lean: sig(b.side * t.lean), roll: sig(b.side * t.roll), turn: sig(b.side * t.turn), twist: sig(b.side * t.twist), slip: sig(b.side * t.slip), v: sig(t.v), ask: sig(b.side * b.session.rider.leanAsked * DEG),
        u: [sig(-b.side * p.raw[0]), sig(-b.side * p.raw[1])], bel: [sig(-b.side * p.predicted[2] * DEG), sig(-b.side * p.predicted[0] * DEG), sig(-b.side * p.predicted[4] * DEG)],
      };
      for (const [ch, size] of this.plan.push) {
        this.live.push({ base: b, session: forkOf(b.session, [...this.shared, b.session.board.shape], true), x: [], du: [], n0: b.n, ch, size, k: 0, dx: new Array<number>(p.kept.phi.length).fill(0), g: Object.fromEntries(CH.map((k) => [k, []])), m: Object.fromEntries(CH.filter((k) => k !== 'v').map((k) => [k, []])), x0, gone: false });
      }
    }
  }

  clear(): void { this.bases.clear(); this.live = []; }
}
