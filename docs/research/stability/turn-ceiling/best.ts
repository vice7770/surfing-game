/**
 * Part 3, the hardest turn in and out, on level water: a search (CMA-ES, 16 a round) for a smooth movement on top of the game's own balance which pulls hardest over its best 0.5 s and is
 * still up 1.5 s after the stick has gone back. The movement is `PlannedTurn`'s four channels (ankles, twist of the trunk, lean asked, twist asked; knots every 0.4 s over 2 s) and the
 * legs' length (a smooth curve through 5 values over the same 2 s, between Compress and a little over standing). The body keeps its limits (ankles' range, 0.13 m of sole, knees, grip, the
 * balance's 0.1 s), and the ride ends where the game's own tests end it. A lower bound: a better movement may exist.
 *   low:  from riding straight, the stick out for 0.8 s.
 *   back: out of a turn to the other side (held 1.2 s), the stick thrown over for 0.8 s.
 * A movement that asks what no body or board does is refused, also where the game would let it stand: the push past the sole's edge (130 mm), the balance's reserve gone, the knees at their
 * limit, the board more than 10 deg sideways (the first try, without this, "won" with 3.0 g: a spin of the nose with the push 152 to 187 mm out).
 * Needs the bundle made changeable by `bundle.sh`.
 *   env RULES=48:0,60:0  KINDS=low,back SPEEDS=7,9,10.5 STANCES=… RIDES=400 SEEDS=1 LEGS=1|0 KEEP=0.7 (the least speed over the ground, as a part of the speed at the start) OUT=<f> node …/best.mjs
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PLAN_BOUNDS, PLAN_FREE, PLAN_VALUES, PlannedTurn } from '../../../../src/physics/plannedTurn';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { G, STEP, holdLean, read, riderOptions, session, stanceInput, tow, type Any, type Hold, type Stance } from './lab';
import { Cma } from './cma';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', E.EXTRA ?? '');
const RULES = (E.RULES ?? '48:0,60:0').split(','), KINDS = (E.KINDS ?? 'low,back').split(','), SPEEDS = (E.SPEEDS ?? '7,9,10.5').split(',').map(Number);
const STANCES = (E.STANCES ?? 'stand,crouch,compress').split(',') as Stance[], RIDES = Number(E.RIDES ?? 400), SEEDS = (E.SEEDS ?? '1').split(',').map(Number), LEGS = E.LEGS !== '0', OUT = E.OUT!;
const OUTFOR = Number(E.OUTFOR ?? 0.8), KEEP = Number(E.KEEP ?? 0), KNOTS = 5, SHORT = 0.546, LONG = 0.866, N = PLAN_VALUES + (LEGS ? KNOTS : 0);
const water = new PlaneWater({ depth: 6 }), rules = globalThis as Any, f = new Vector3();
if (!rules.__turnRules) throw new Error('the bundle is not made changeable: bundle.sh');
/** A uniform cubic B-spline's weight, |x| in knots. */
const b3 = (x: number): number => { const a = Math.abs(x); return a >= 2 ? 0 : a < 1 ? 2 / 3 - a * a + (a * a * a) / 2 : (2 - a) ** 3 / 6; };
interface Told { score: number; b3: number; b5: number; one: number; up: number; fell: string | null; speed: number; rail: number; lean: number; press: number; load: number; knees: number; power: number; least: number; rows: number[][]; slip: number; over: number; path: number; most1: number; kept: number }
function play(kind: string, stance: Stance, speed: number, x: number[] | null, record: boolean): Told {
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
      for (let k = 0; k < KNOTS; k += 1) { const c = 0.4 * (k + 1), w = b3((t - c) / 0.4), w2 = b3((t + STEP - c) / 0.4); at2 += 0.32 * x[PLAN_VALUES + k] * w; rate += (0.32 * x[PLAN_VALUES + k] * (w2 - w)) / STEP; }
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
const short = (o: Told): Any => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'rows').map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]));
writeFileSync(OUT, '');
for (const rule of RULES) for (const kind of KINDS) for (const speed of SPEEDS) for (const stance of STANCES) {
  const [bite, cap] = rule.split(':').map(Number);
  rules.__turnRules(bite, cap);
  appendFileSync(OUT, `${JSON.stringify({ kind, rule, ask: speed, stance, plan: null, ...short(play(kind, stance, speed, null, false)) })}\n`);
  for (const seed of SEEDS) {
    const cma = new Cma(N, 16, 0.3, seed);
    let best: { x: number[]; score: number } | null = null, stood = 0, at = 0;
    for (let n = 0; n < RIDES; n += 16) {
      const xs = cma.ask(), told = xs.map((x) => play(kind, stance, speed, x, false));
      told.forEach((o, i) => { if (!o.fell) stood += 1; if (!best || o.score > best.score) { best = { x: xs[i], score: o.score }; at = n + i; } });
      cma.tell(xs, told.map((o) => o.score));
    }
    const o = play(kind, stance, speed, best!.x, true);
    appendFileSync(OUT, `${JSON.stringify({ kind, rule, ask: speed, stance, seed, plan: best!.x.map((v) => Math.round(v * 1e4) / 1e4), rides: RIDES, stood, foundAt: at, ...short(o), rows: o.rows })}\n`);
  }
}
