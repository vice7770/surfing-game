/**
 * The ceiling of a turn: the game's own board, body and water (today's address) on level water, without the balance.
 * The body is held at a lean (the only thing that isn't the game's: the ankles give whatever holds it there, and nothing
 * is said to fall), the board is free under it, and the speed is kept along the nose. Every number of a steady turn is then
 * read: how far the board goes on its rail, where the feet have to press, what the legs carry, how hard it pulls, the drag.
 * What a real pair of feet and legs could not give is marked afterwards (`limits`), so each limit shows by itself.
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { kneeStrength } from '../../../../../src/physics/standingBody';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;
export const DEG = 180 / Math.PI;
export const G = 9.81;
export const STEP = 1 / 60;
/** How firmly the feet keep the board at its rail in the push's bench, N·m/rad and N·m·s/rad: well inside a pair of ankles' own (800 and 80). */
const BOARD_STIFF = Number(process.env.BOARD_STIFF ?? 600), BOARD_DAMP = Number(process.env.BOARD_DAMP ?? 40);

/** The surfer's switches of an address, as the benches build them: every key of the config that a session knows. */
export function riderOptions(addressFile: string, extra = ''): Record<string, unknown> {
  // `extra` replaces what the address says of the same switch (a second one behind it would not be read).
  const words = new URLSearchParams(readFileSync(addressFile, 'utf8').trim().replace(/^\?/, ''));
  for (const [key, value] of new URLSearchParams(extra)) words.set(key, value);
  const search = `?${words.toString()}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = surfZoneConfigFor(settings, 1, true) as unknown as Record<string, unknown>;
  const list = readFileSync(process.env.KEYS ?? 'scripts/stability-ride.ts', 'utf8');
  const body = list.slice(list.indexOf('const RIDER_KEYS = ['), list.indexOf('] as const;', list.indexOf('const RIDER_KEYS = [')));
  const keys = [...body.replace(/\/\/.*$/gm, '').matchAll(/'([A-Za-z]+)'/g)].map((m) => m[1]);
  const out: Record<string, unknown> = {};
  for (const key of keys) if (config[key] !== undefined) out[key] = config[key];
  return out;
}

export type Stance = 'stand' | 'crouch' | 'compress';
export const stanceInput = (s: Stance): Record<string, number> => (s === 'stand' ? {} : { [s]: 1 });

/** What a held surfer is told, and what it reads. */
export interface Hold {
  /** On: the lean is held at `lean`, rad toward the board's left (+x). Off: the game's own balance. */
  on: boolean;
  lean: number;
  /** How quickly the lean may change, rad/s. */
  rate: number;
  /**
   * Holding the board on its rail as well: the rail asked, rad (NaN: the board is free), by a couple `moment`, N·m, from outside. The lean is then moved
   * (`seek`, rad/s per N·m) until that couple is nothing: what is left is a turn that needs no help. So a steady turn is found also where it would not
   * hold itself (the board's roll and yaw wobble under a body held stiff), and past the lean at which one runs away.
   */
  rail: number;
  seek: number;
  moment: number;
  /** Damping of the board's roll, pitch and of its yaw's changes, N·m·s: all nothing in a steady turn. */
  calm: number;
  yaw: number;
  /** The leg's length asked, m, reached at the rate that keeps on it (undefined: the game's own legs). */
  leg?: { at: number; rate: number };
  /** The feet's press asked, m inside, in place of the lean: the ankles give this and nothing else, and the lean goes where it goes. */
  press?: number;
  /** With `press`: the ankles use it to keep the board at this rail, rad, by its angle and its rate, within `most` m to either side. Nothing comes from outside. */
  board?: { rail: number; most: number };
  /** The ankles' torque the lean needed, N·m (+ pushes the body back to the right, the board further onto its left rail). */
  torque: number;
  /** Which of the game's own tests would have ended the ride, and when. */
  fell?: { t: number; test: string };
  time: number;
}

/** Holds a session's surfer at a lean: the bank's row of the solve becomes "the body's lean moves at this rate", everything else is the game's. */
export function holdLean(session: RideSession, hold: Hold): void {
  const rider = session.rider as Any;
  const N = 9;
  const BANK = 7;
  const own = { couple: rider.coupleStanding, yaw: rider.coupleYaw, settle: rider.settleStanding, power: rider.overPower, separate: rider.separate };
  rider.coupleYaw = function (this: Any, system: Float64Array, rhs: Float64Array, board: Any): void {
    if (hold.on) this.twistBody.active = 0;
    own.yaw.call(this, system, rhs, board);
  };
  rider.coupleStanding = function (this: Any, system: Float64Array, rhs: Float64Array, h: number): void {
    if (hold.on) { this.swingTorque = 0; this.swing.angle = 0; this.swing.rate = 0; }
    if (hold.on && hold.press !== undefined) {
      up3.set(0, 1, 0).applyQuaternion(session.board.orientation);
      const normal = Math.max(0, (this.contact.force as Vector3).dot(up3));
      let press = hold.press;
      if (hold.board) {
        f3.set(1, 0, 0).applyQuaternion(this.heading);
        const off = hold.board.rail - Math.atan2(up3.dot(f3), up3.y);
        press += (BOARD_STIFF * off - BOARD_DAMP * (this.boardSpin as Vector3).dot(this.rollAxis)) / Math.max(200, normal);
        press = Math.max(-hold.board.most, Math.min(hold.board.most, press));
      }
      this.ankleTorque = press * normal;
    }
    const legs = [this.legStiffness, this.legDamping, this.leg.force] as [number, number, number];
    if (hold.leg) {
      // A much stiffer leg on the length asked (the game's is 20 kN/m), with whatever push that takes (read as `load`, `knees`, `power`).
      this.legStiffness = 400_000;
      this.legDamping = 2 * Math.sqrt(400_000 * this.mass);
      this.leg.force = this.legLoad + this.legStiffness * (hold.leg.at - this.legLength) + this.legDamping * (hold.leg.rate - this.leg.rate);
    }
    own.couple.call(this, system, rhs, h);
    [this.legStiffness, this.legDamping, this.leg.force] = legs;
    if (!hold.on) return;
    hold.time += h;
    if (hold.press !== undefined) {
      // No spring and no damping of the ankle: the torque is the press's.
      system[BANK * N + BANK] -= (h * (800 * h + 80)) / (this.legLength * this.legLength);
      return;
    }
    const row = BANK * N;
    // Kept for `torque`: the row as the game has it, with no ankle in it.
    const across = this.across as Vector3;
    const wanted = Math.max(-hold.rate, Math.min(hold.rate, (hold.lean - this.bank.angle) * 20));
    const now = this.bankSpeed / this.legLength + this.rollAxis.dot(this.boardSpin);
    for (let j = 0; j < N; j += 1) system[row + j] = 0;
    system[row + BANK] = 1 / this.legLength;
    system[row + 3] = this.rollAxis.x;
    system[row + 4] = this.rollAxis.y;
    system[row + 5] = this.rollAxis.z;
    rhs[BANK] = wanted - now;
    void across;
    const w = this.boardSpin as Vector3, a = this.rollAxis as Vector3;
    const push = (x: number, y: number, z: number, torque: number, damping: number): void => {
      // A couple about an axis and its damping, taken at the end of the substep.
      const spin = w.x * x + w.y * y + w.z * z, at = [x, y, z];
      for (let i = 0; i < 3; i += 1) {
        for (let j = 0; j < 3; j += 1) system[(3 + i) * N + 3 + j] += h * damping * at[i] * at[j];
        rhs[3 + i] += h * (torque - damping * spin) * at[i];
      }
    };
    if (hold.calm > 0) {
      hold.yaw += (w.y - hold.yaw) * (1 - Math.exp(-h / 0.3));
      push(0, 1, 0, hold.calm * hold.yaw, hold.calm);
      // The level axis across the nose, not the leaning body's: a steady turn has nothing about it.
      f3.set(1, 0, 0).applyQuaternion(this.heading);
      push(f3.x, f3.y, f3.z, 0, hold.calm);
      push(a.x, a.y, a.z, 0, hold.calm);
    }
    if (Number.isFinite(hold.rail)) {
      f3.set(1, 0, 0).applyQuaternion(this.heading);
      up3.set(0, 1, 0).applyQuaternion(session.board.orientation);
      const off = hold.rail - Math.atan2(up3.dot(f3), up3.y), k = 6000;
      hold.moment = k * off - 300 * w.dot(a);
      push(a.x, a.y, a.z, k * off, 300 + k * h);
      hold.lean += Math.max(-0.5, Math.min(0.5, hold.seek * hold.moment)) * h;
    }
  };
  rider.settleStanding = function (this: Any, x: Float64Array, h: number, board: Any): boolean {
    const ok = own.settle.call(this, x, h, board) as boolean;
    if (!hold.on) return ok;
    this.feasible = true;
    // The torque about the ankles that this push has: across the leg, times the leg.
    hold.torque = -this.impulse.dot(this.across) / h * this.legLength;
    return true;
  };
  rider.overPower = function (this: Any, x: Float64Array, h: number): boolean { return hold.on ? false : own.power.call(this, x, h); };
  rider.separate = function (this: Any, cause: string): void {
    if (!hold.on) { own.separate.call(this, cause); return; }
    hold.fell ??= { t: hold.time, test: `${this.fallTest}/${cause}` };
  };
}

export interface Read {
  lean: number; rail: number; line: number; press: number; pressZ: number; load: number; knees: number; grip: number;
  yaw: number; pull: number; radius: number; slip: number; pitch: number; drag: number; speed: number; ground: number;
  rest: number; ankle: number; legs: number; wet: number; body: number; torque: number; sink: number; twist: number; hand: number;
}

const f3 = new Vector3(), side = new Vector3(), up3 = new Vector3(), v3 = new Vector3();
/** One reading of a session, angles deg toward the left, lengths m, loads in body weights, `drag` m/s² lost (filled by the caller). */
export function read(session: RideSession): Read {
  const rider = session.rider as Any;
  const { board } = session;
  f3.set(0, 0, 1).applyQuaternion(rider.heading);
  side.set(1, 0, 0).applyQuaternion(rider.heading);
  up3.set(0, 1, 0).applyQuaternion(board.orientation);
  const nose = v3.set(0, 0, 1).applyQuaternion(board.orientation);
  const pitch = Math.asin(Math.max(-1, Math.min(1, nose.y)));
  const rail = Math.atan2(up3.dot(side), up3.y);
  const v = board.velocity as Vector3;
  const ground = Math.hypot(v.x, v.z);
  const along = v.dot(f3);
  const force = rider.contact.force as Vector3;
  const load = force.length() / (rider.mass * G);
  // Where the push meets the deck, and its line to the body's middle.
  const cop = rider.desiredCop as Vector3;
  const line = Math.atan2(force.dot(side), force.y);
  const legs = rider.legLength as number;
  const hipToAnkle = rider.parts[1] - rider.base.y + rider.leg.extension - 0.075;
  const yaw = board.angularVelocity.y as number;
  const normal = force.dot(up3);
  const press = cop.x as number;
  const torque = press * normal;
  const bank = rider.bank.angle as number;
  return {
    lean: bank * DEG, rail: rail * DEG, line: line * DEG, press, pressZ: cop.z, load, knees: normal / kneeStrength(hipToAnkle),
    grip: Math.sqrt(Math.max(0, force.lengthSq() - normal * normal)) / Math.max(1, 0.9 * normal),
    yaw: yaw * DEG, pull: (yaw * ground) / G, radius: ground / Math.max(1e-6, Math.abs(yaw)), slip: Math.atan2(v.dot(side), along) * DEG, pitch: pitch * DEG, drag: 0, speed: along, ground,
    // The ankle's own range: the angle between the leg and the deck, less what the ankle's spring takes for this torque.
    ankle: (bank - rail) * DEG, rest: (bank - rail - torque / 800) * DEG,
    legs, wet: board.wettedArea, body: (rider.waterForce as Vector3).length() / (rider.mass * G), torque, sink: -board.position.y, twist: rider.twistBody.angle * DEG, hand: rider.handSide,
  };
}

/**
 * The pair's speed along the nose, kept: the same push for every kilogram of board and body, as a slope under both would give it. Returns what it
 * took, m/s², which is what the turn loses.
 */
export function tow(session: RideSession, speed: number, dt: number): number {
  const rider = session.rider as Any;
  f3.set(0, 0, 1).applyQuaternion(rider.heading);
  const { board } = session;
  const now = (board.mass * board.velocity.dot(f3) + rider.mass * rider.velocity.dot(f3)) / (board.mass + rider.mass);
  const missing = speed - now;
  board.velocity.addScaledVector(f3, missing);
  rider.velocity.addScaledVector(f3, missing);
  return missing / dt;
}

export function session(options: Record<string, unknown>, speed: number, water: PlaneWater): RideSession {
  const s = new RideSession(options as ConstructorParameters<typeof RideSession>[0]);
  s.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
  return s;
}
export const meanOf = (rows: Read[]): Read => {
  const out = { ...rows[0] } as Record<string, number>;
  for (const k of Object.keys(out)) out[k] = rows.reduce((s, r) => s + (r as unknown as Record<string, number>)[k], 0) / rows.length;
  return out as unknown as Read;
};
