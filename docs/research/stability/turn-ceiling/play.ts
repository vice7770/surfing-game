/**
 * One low turn or turn back on level water with a planned movement laid on top of the game's own balance: what `best.ts` searches with and `spoil.ts` spoils. A movement is 16 values of
 * `PlannedTurn` (knots every 0.4 s over 2 s) and 5 for the length of the legs.
 */
import { Vector3 } from 'three';
import { PLAN_BOUNDS, PLAN_FREE, PLAN_VALUES, PlannedTurn } from '../../../../src/physics/plannedTurn';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { G, STEP, holdLean, read, session, stanceInput, tow, type Any, type Hold, type Stance } from './lab';

export const KNOTS = 5, SHORT = 0.546, LONG = 0.866;
/** What a ride may vary: the time the stick is out, the legs' part shifted in time (s, + later) or left out, the whole plan shifted, the least speed asked for. */
export interface Vary { out: number; legsLate: number; legs: boolean; keep: number }
const water = new PlaneWater({ depth: 6 }), f = new Vector3();
/** A uniform cubic B-spline's weight, |x| in knots. */
const b3 = (x: number): number => { const a = Math.abs(x); return a >= 2 ? 0 : a < 1 ? 2 / 3 - a * a + (a * a * a) / 2 : (2 - a) ** 3 / 6; };
export interface Told { score: number; b3: number; b5: number; one: number; up: number; fell: string | null; speed: number; rail: number; lean: number; press: number; load: number; knees: number; power: number; least: number; rows: number[][]; slip: number; over: number; path: number; most1: number; kept: number }
export function play(options: Any, kind: string, stance: Stance, speed: number, x: number[] | null, record: boolean, vary: Vary): Told {
  const { out: OUTFOR, keep: KEEP, legs: LEGS, legsLate } = vary;
  const s = session(options, speed, water), rider = s.rider as Any;
  const hold: Hold = { on: false, lean: 0, rate: 3, torque: 0, time: 0, rail: Number.NaN, seek: 0, moment: 0, calm: 0, yaw: 0 };
  holdLean(s, hold);
  const input: Any = { paddle: false, steer: 0, ...stanceInput(stance) };
  let push = 0;
  for (let i = 0; i < 60; i += 1) { s.step(STEP, water, input); const p = tow(s, speed, STEP); if (i >= 40) push += p / 20; }
  const forward = (): void => { f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(push * STEP); s.board.velocity.add(f); rider.velocity.add(f); };
  if (kind === 'back') { input.steer = -1; for (let i = 0; i < 72 && rider.attached; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); } }
  if (x) rider.plannedTurn = new PlannedTurn(x.slice(0, PLAN_VALUES).map((v, i) => v * PLAN_BOUNDS[Math.floor(i / PLAN_FREE)]));
  const from = rider.legLength as number, rows: number[][] = [], pull: number[] = [], path: number[] = [], way: number[] = [];
  let turned = 0, one = 0, rail = 0, lean = 0, press = 0, load = 0, knees = 0, power = 0, least = 1, up = 0, at = 0, last = 0, slip = 0, over = 0, slow = 99;
  const all = Math.round((Math.max(OUTFOR, 2) + 1.5) / STEP);
  for (let i = 1; i <= all; i += 1) {
    const t = i * STEP;
    input.steer = t <= OUTFOR ? 1 : 0;
    if (x && LEGS) {
      let at2 = from, rate = 0;
      for (let k = 0; k < KNOTS; k += 1) { const c = 0.4 * (k + 1), w = b3((t - legsLate - c) / 0.4), w2 = b3((t - legsLate + STEP - c) / 0.4); at2 += 0.32 * x[PLAN_VALUES + k] * w; rate += (0.32 * x[PLAN_VALUES + k] * (w2 - w)) / STEP; }
      const kept = Math.max(SHORT, Math.min(LONG, at2));
      hold.leg = { at: kept, rate: kept === at2 ? Math.max(-2.5, Math.min(2.5, rate)) : 0 };
    }
    f.copy(s.board.velocity); const vx = f.x, vz = f.z;
    s.step(STEP, water, input);
    if (!rider.attached) break;
    path.push(((vz * s.board.velocity.x - vx * s.board.velocity.z) / Math.max(1e-6, Math.hypot(vx, vz)) / STEP / G) * (t <= 2 ? 1 : 0));
    forward();
    const r = read(s);
    pull.push(t <= 2 ? r.pull : 0); turned += r.yaw * STEP; way.push(turned); up = t; last = r.lean;
    if (i === 60) one = turned;
    if (i === 48) at = r.ground;
    if (t <= 2.5) slow = Math.min(slow, r.ground);
    rail = Math.max(rail, r.rail); lean = Math.max(lean, r.lean); press = Math.max(press, Math.abs(r.press) * 1000); load = Math.max(load, r.load); knees = Math.max(knees, r.knees);
    power = Math.max(power, r.load * G * (rider.leg.rate as number)); least = Math.min(least, rider.balanceReserve); slip = Math.max(slip, Math.abs(r.slip));
    // What no body or board does: the feet push past the sole's edge (130 mm), the balance's reserve is gone, the knees give more than they have, the board spins out sideways.
    over += STEP * (Math.max(0, Math.abs(r.press) * 1000 - 130) / 10 + (rider.balanceReserve < 0.02 ? 5 : 0) + Math.max(0, r.knees - 0.97) * 50 + Math.max(0, Math.abs(r.slip) - 10) + 5 * Math.max(0, KEEP * speed - r.ground));
    if (record) rows.push([t, r.pull, r.lean, r.rail, r.press * 1000, r.rest, r.load, r.legs, r.twist, r.yaw, turned, r.ground, r.slip, rider.balanceReserve].map((v) => Math.round(v * 1000) / 1000));
  }
  const best = (n: number, of = pull): number => { let m = -9; for (let i = 0; i + n <= of.length; i += 1) { let sum = 0; for (let j = 0; j < n; j += 1) sum += of[i + j]; m = Math.max(m, sum / n); } return m; };
  const fell = rider.attached ? null : `${rider.fallTest ?? '?'}`, p5 = best(30);
  const score = fell ? -100 + 10 * up + Math.min(2, Math.max(0, p5)) : over > 0.01 ? -20 - Math.min(60, 10 * over) : 10 * p5 - 0.2 * Math.max(0, Math.abs(last) - 15);
  return { score, b3: best(18), b5: p5, one, up, fell, speed: at, rail, lean, press, load, knees, power, least, rows, slip, over, path: best(30, path), most1: Math.max(0, ...way.slice(58).map((d, i) => d - way[i])), kept: slow };
}
