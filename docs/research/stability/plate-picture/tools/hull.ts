/**
 * The hull's own forces at a state, without a ride: the board of a session set down on flat water at a roll, a speed, a slip and three rates, at the sink and the trim at which it carries a load through a place on the deck; one pass of
 * `BoardBody`'s own substep up to the solve (`own`), and nothing moves. With them, what a force on the hull does to the balance's ten states in one tick (`answer`), by the plant the picture is made of.
 * Axes: + right for the side force, a lean to the right for the roll moment, a turn to the right for the yaw moment (`YawPlant`'s).
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import '../../../../../scripts/stability-location';
import { configOf } from '../../../../../scripts/timing-ride';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { CONTROL_STEP, continuousPlant, expm, legTwistAt, plantAt, railTableFor } from '../../../../../src/physics/predictiveBalance';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;
const X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), a = new Quaternion(), b = new Quaternion(), G = 9.81, STOP = new Error('one pass');

export function optionsOf(address: string): Any {
  const config = configOf(address, 'big', 1) as Any, options: Any = {};
  for (const [, k] of readFileSync('scripts/stability-ride.ts', 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '').matchAll(/'(\w+)'/g)) if (config[k] !== undefined) options[k] = config[k];
  return options;
}
export interface At { roll: number; rollRate: number; turn: number; slip: number; speed: number }
export interface Found { yaw: number; side: number; roll: number; sink: number; trim: number; off: number; wet: number }

/** One hull on flat water. */
export class Hull {
  readonly board: Any;
  passes = 0;
  private readonly water = new PlaneWater({ depth: 20 });
  private readonly rhs = new Float64Array(6);
  private readonly f = new Vector3();
  private readonly m = new Vector3();
  private readonly spot = new Vector3();
  constructor(options: Any) {
    const s = new RideSession(options);
    s.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, this.water);
    this.board = s.board;
    this.board.rider = { attached: true, upright: true, ownBody: true, prepare() {}, coupleYaw() {}, holdBoard: (_s: Any, rhs: Float64Array) => { this.rhs.set(rhs); throw STOP; } };
  }
  /** The board's mean forces at a state, a sink of its centre of mass, m, and a trim, rad: up less its own weight, and the pitching moment about a place on the deck `along` m from the middle, + nose up. */
  pass(at: At, sink: number, trim: number, along: number): { up: number; pitch: number } {
    const { board } = this, v = at.speed;
    board.orientation.copy(a.setFromAxisAngle(X, -trim)).multiply(b.setFromAxisAngle(Z, at.roll));
    board.centerOfMass.set(0, -sink, 0); board.position.set(0, 0, 0);
    board.velocity.set(-v * Math.tan(at.slip), 0, v);
    board.angularVelocity.set(0, -at.turn / Math.max(0.3, Math.cos(at.roll)), at.rollRate);
    for (let i = 0; i < 2; i += 1) { this.passes += 1; try { board.substep(1, this.water); } catch (e) { if (e !== STOP) throw e; } }
    this.f.set(this.rhs[0], this.rhs[1], this.rhs[2]); this.m.set(this.rhs[3], this.rhs[4], this.rhs[5]);
    this.spot.set(0, 0.031, along);
    // From the place on the deck to the board's middle of mass, in the world.
    this.spot.applyQuaternion(board.orientation).negate();
    const arm = this.spot, F = this.f, mx = this.m.x + arm.y * F.z - arm.z * F.y;
    return { up: F.y, pitch: -mx };
  }
  /** The forces where the hull carries `push` N down through the deck `along` m from its middle of mass, from a guess. */
  find(at: At, push: number, along: number, guess?: Found): Found {
    let s = guess && guess.off < 1 ? guess.sink : 0.05, t = guess && guess.off < 1 ? guess.trim : 0.1, now = this.pass(at, s, t, along), off = 0;
    const size = (q: { up: number; pitch: number }): number => Math.abs(q.up - push) / 700 + Math.abs(q.pitch) / 200;
    for (let i = 0; i < 25; i += 1) {
      off = size(now); if (off < 0.004) break;
      const ds = this.pass(at, s + 0.002, t, along), dt = this.pass(at, s, t + 0.005, along);
      const j11 = (ds.up - now.up) / 0.002, j12 = (dt.up - now.up) / 0.005, j21 = (ds.pitch - now.pitch) / 0.002, j22 = (dt.pitch - now.pitch) / 0.005, det = j11 * j22 - j12 * j21;
      const e1 = push - now.up, e2 = -now.pitch; let x = det !== 0 ? (e1 * j22 - e2 * j12) / det : 0, y = det !== 0 ? (j11 * e2 - j21 * e1) / det : 0;
      if (!(Math.abs(x) < 1 && Math.abs(y) < 3) || det === 0) { x = Math.sign(e1) * 0.01; y = Math.sign(e2) * 0.02; }
      const k = Math.min(1, 0.04 / Math.max(1e-9, Math.abs(x)), 0.08 / Math.max(1e-9, Math.abs(y))); let w = 1, next = now;
      for (; w > 0.1; w /= 2) { next = this.pass(at, s + w * k * x, t + w * k * y, along); if (size(next) < off) break; }
      s += w * k * x; t += w * k * y; now = next;
    }
    return this.here(at, s, t, along, off);
  }
  /** The forces at a state, a sink and a trim as they are, carried or not. */
  here(at: At, s: number, t: number, along: number, off = 0): Found {
    this.pass(at, s, t, along);
    const F = this.f, M = this.m, arm = this.spot;   // `spot`: from the deck to the middle of mass
    const mz = M.z + arm.x * F.y - arm.y * F.x, my = M.y;
    return { yaw: -my, side: -F.x, roll: mz, sink: s, trim: t, off, wet: this.board.wettedArea };
  }
}

/** What a yaw moment, a side force and a roll moment on the hull, held for a tick, add to the ten states: ten rows of three. By the plant of the balance's own picture. */
export class Answer {
  private readonly kept = new Map<string, number[][]>();
  constructor(private readonly weights: Any) {}
  at(speed: number, depth: number, rail: number): number[][] {
    const v = Math.round(speed * 4) / 4, d = Math.round(depth * 20) / 20, r = Math.round(rail * 30) / 30, key = `${v}|${d}|${r}`;
    let g = this.kept.get(key);
    if (!g) this.kept.set(key, g = this.make(v, d, r));
    return g;
  }
  private make(speed: number, depth: number, rail: number): number[][] {
    const w = this.weights, legs = w.twistLegs === 'chain' || w.twistLegs === 'braced' ? legTwistAt(depth, w.twistLegs, w.twistLegs === 'braced' ? (w.twistLegDamp ?? 0) : 0) : undefined;
    if (w.picture || w.heaveSense) throw new Error('another plant');
    const { y, t } = plantAt(speed, depth, { rail, ...(w.riderBody === 'two' ? { body: true } : {}), ...(w.plantFloor !== undefined ? { plantFloor: w.plantFloor } : {}), stanceDeep: w.stanceDeep ?? true,
      ...(legs ? { twistStiffness: legs.stiffness, twistDamping: legs.damping } : {}), ...(w.ankleLever ? { ankleLever: true } : {}), ...(w.railRows !== undefined ? { railTable: railTableFor(w) } : {}) } as Any);
    // The plant's own rows for a force: how its column by the roll moves with each of the three derivatives by the roll.
    const base = continuousPlant(y, t).a, by = (['heelYaw', 'heelSide', 'heelRoll'] as const).map((k) => { const a2 = continuousPlant({ ...y, [k]: y[k] + 1 }, t).a; return a2.map((row, i) => row[0] - base[i][0]); });
    const n = base.length, big = Array.from({ length: n + 3 }, (_, i) => Array.from({ length: n + 3 }, (__, j) => (i >= n ? 0 : (j < n ? base[i][j] : by[j - n][i]) * CONTROL_STEP)));
    return expm(big).slice(0, n).map((row) => row.slice(n));
  }
}
export const WEIGHT = G;
