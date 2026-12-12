/**
 * **3.9s: the entry's law and the drift's law** (REGISTRATION.md §2 and Amendment A), shared by the round's three probes
 * (`snap-probe.ts`: flat water; `snap-face.ts`: the face; `climb-probe.ts`: the first climbs). PROBE ONLY: no `src` file
 * changes, nothing touches the board from outside, nothing uses `applyImpulse`.
 *
 * `armEntry(session, arm)` puts a rider under an arm. `installEntry()` (called by it, once) wraps
 * `PredictiveController.tick`. For a controller with no arm the wrapper calls the original with its own arguments and
 * does nothing else, so an off arm (A0) is the game as it is. For an armed rider, before each control tick (1/60 s):
 *
 * **Signs.** s is the press's side (the sign of the stick's own ask: + turns to the board's left, +x). In "s units" the
 * body's bank b, the rail rho, the ankle's angle (bank less roll), the slip (heading less the course through the water)
 * and a torque on the board about the world's up are all + into the turn. The controller's commands are the rider's
 * with the sign turned (`heldAnkleRaw = -raw[0]`, `heldTwist = -u[1]`, `AttachedRider.ts`:5210).
 *
 * **A press** lasts while the stick's own ask (`leanProbe.want` held within `leanProbe.cap`) is 15 deg or more on one
 * side. Snap going down starts a new press.
 *
 * **Amendment B** (REGISTRATION.md; before any bench row) changed the open window's law to the lines below: the
 * balance line counts the VERTICAL support and pays the feet's moment over leg cos(b), the hull's share is the refit
 * against that support, the righting moment goes with the speed, the fins are counted level with the high-side fin
 * partly dry, and the lean's rate has its own feedback in place of the sketch's drift (the smoke's finding).
 *
 * **The window** (arms a, b, c, c0, d30) opens on the first tick of a press on which no window has opened in it and
 * b >= -10 deg. It shuts when |top - b| <= 2 deg and |b'| < 10 deg/s, or 1.2 s after it opened, or when the press ends.
 * Open, each tick:
 *   top   = share x the ask (s units)                       share 0.9 (a, b), 1 (c, c0, d30); a and b: no more than the
 *                                                            WATER'S TOP, the largest lean a 45 deg rail holds at this
 *                                                            speed at a load of 1 with 0.10 W in hand and no fins
 *   w     = clamp((top - b) / catch, -pace, pace)           catch 0.6 s (a), 0.4 s (b, c, c0, d30);          pace 60 deg/s (a), 80 deg/s (b, c, c0, d30)
 *   need  = V tan b + m leg (b' - w) / (0.08 s x cos b)     the side force that holds the lean and brings its rate
 *                                                           to w (m the rider's mass; b held within +-70 deg here)
 *   railW = the rail at which hull(rail) + M(rail) / (leg cos b) = need, within [0, 45 deg]
 *   rest  = b - (railW + the water's tilt) - M(railW) / K   (the ankle's rest that puts the deck on that rail)
 *           for the first 0.10 s, when the body was not already tipping faster than pace / 2 at the opening:
 *           rest = the ankle's angle now + 60 N m / K        (the press on the outside rail)
 *           held so that the ankle's spring and its damper (80 N m s/rad x the ankle's rate, by the tick) together
 *           stay within the soles' moment (leg load x the support's half width),
 *           then within the ankle's rest range and its room at the rail's bite, as the game clamps it
 *   nose  = clamp(the fins' attack that gives need - M(rho) / (leg cos b) - hull(rho), -out, 16 deg)
 *           out 0 (a), 3 deg (b, c, c0, d30); 0 during the press on the outside rail
 *   twist = minus the fins' yaw moment about the centre of pressure at that attack, added to the balance's own twist
 *           command (`planned[1]`); the tick's own clamp binds the total at min(TWIST_BODY_TORQUE, grip)
 * with V = the legs' own mean force along gravity in his weights x the rider's and the board's weight; hull(rail) =
 * V share(rail, v) tan(rail) (`out/p2-share.md`); M(rail) = 64 N m (v / 9.4)^1.5 tanh(rail / 14 deg) n, n the load
 * along the deck in body weights; the fins' level force and moment from the game's own `finForce` on the board's own
 * fins at the board's speed through the water and slip alpha, x cos(roll), the high-side fin's wet share 1 less
 * clamp((v - 5.5) / 3, 0, 1) x clamp((|rho| - 25 deg) / 25 deg, 0, 1); K the ankle's 800 N m/rad; leg the leg's
 * length now; v the tick's own speed argument.
 *
 * **The hold** (from the window's opening until the press ends). a, b: the tick's lean argument x 0.9, no more than
 * the water's top. c, d30: the
 * feet's pressure target (`copShift`) set so the target's station is 0.57 m from the tail (0.52 m before Amendment B).
 * c0: no hold.
 *
 * **The drift.** d70: from 0.15 s after the press starts, the slip wanted ramps to 70 deg over 0.20 s and stays to the
 * press's end; the station's target is 0.30 m. d30: once b >= 40 deg in a press whose window has opened, the slip
 * wanted is |stick| x 30 deg: up over 0.20 s, there 0.15 s, back over 0.30 s; the station's target 0.42 m while up and
 * there, back to 0.57 m over the let-back. While a slip is wanted the twist's command is put in place of the balance's
 * (`held[1]`): minus the fins' yaw moment at the slip wanted + 2000 N m/rad x (wanted - slip) - 100 N m s/rad x slip',
 * within the tick's own twist bound.
 *
 * `entryRow(session)`: the last tick's reading for the `en` row (null for a rider with no arm). Angles in degrees, s units:
 *   arm; sd the press's side; op the window open; hd the hold on; wn windows opened so far; tw s since the window opened;
 *   how the last window shut (1 the top, 2 the time, 3 the press's end); pr the outside-rail press on;
 *   ask the stick's own ask; top; wt the water's top; b, bR the bank and its rate; rho the rail; tl the water's tilt; v; n the load along
 *   the deck and nv the vertical one; leg; w the rate wanted; ps the rate's feedback and nd the side force wanted (N);
 *   rW the rail wanted; nW the nose wanted; sl, slW the slip and the slip wanted;
 *   rs the rest wanted and rsS the rest sent (rad); ang the ankle's angle (rad); sole the soles' moment and aD the
 *   damper's part of the ankle's moment by the tick (N m);
 *   cl the clamps met this tick (1 the rail's 0 or 45 deg, 2 the soles, 4 the rest range or room, 8 the nose's bounds,
 *   16 the twist's bound on the total, 32 the drift's twist at its bound);
 *   tA the twist added and tH the twist held (N m), tLim the twist's bound, tRaw and tSent the tick's raw and sent twist
 *   (the rider's sign, s units); xc the centre of pressure and xT the station's target (m from the tail); cs `copShift`.
 */
import { Vector3 } from 'three';
import { createFinForce, finForce } from '../../../../src/physics/finForces';
import { HUMAN_ANKLE_DAMPING, HUMAN_ANKLE_STIFFNESS } from '../../../../src/physics/humanBalance';
import { PredictiveController } from '../../../../src/physics/predictiveBalance';
import type { RideSession } from '../../../../src/physics/RideSession';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const RAD = Math.PI / 180;
const G = 9.81;
const TICK = 1 / 60;

export type EntryArm = 'a' | 'b' | 'c' | 'c0' | 'd30' | 'd70';
export const ENTRY_ARMS: readonly EntryArm[] = ['a', 'b', 'c', 'c0', 'd30', 'd70'];
interface Spec { share: number; pace: number; out: number; station: number; entry: boolean; water: boolean; catch: number }
const SPECS: Record<EntryArm, Spec> = {
  a: { share: 0.9, pace: 60 * RAD, out: 0, station: Number.NaN, entry: true, water: true, catch: 0.6 },
  b: { share: 0.9, pace: 80 * RAD, out: 3 * RAD, station: Number.NaN, entry: true, water: true, catch: 0.4 },
  // Amendment B: the station for no yaw at the 50 deg top is 0.57 m by the corrected line (0.52 m by phase 1's), and
  // `c0` is `c` without the weight's shift.
  c: { share: 1, pace: 80 * RAD, out: 3 * RAD, station: 0.57, entry: true, water: false, catch: 0.4 },
  c0: { share: 1, pace: 80 * RAD, out: 3 * RAD, station: Number.NaN, entry: true, water: false, catch: 0.4 },
  d30: { share: 1, pace: 80 * RAD, out: 3 * RAD, station: 0.57, entry: true, water: false, catch: 0.4 },
  d70: { share: 1, pace: 0, out: 0, station: Number.NaN, entry: false, water: false, catch: 0.4 },
};

// The registered numbers.
const ASK_MIN = 15 * RAD;
const OPEN_BANK = -10 * RAD;
// Amendment B: the catch's time is the arm's (`Spec.catch`; 0.12 s for every arm before). The ankle turns the rail
// about 35 deg/s faster than a body at its pace tips (its damper takes half the spring's moment, its rest follows the
// command a tick late and its range is 0.25 rad), so the rail needs about 0.3 s to pass from behind the body to ahead.
const TOP_RESERVE = 0.1;    // of the weight: the side force kept in hand at the water's top
const RAIL_TOP = 45 * RAD;
const NOSE_IN = 16 * RAD;
const START_PRESS = 60;
const START_TIME = 0.1;
const SHUT_NEAR = 2 * RAD;
const SHUT_RATE = 10 * RAD;
const WINDOW = 1.2;
const D30_BANK = 40 * RAD, D30_SLIP = 30 * RAD, D30_UP = 0.2, D30_STAY = 0.15, D30_BACK = 0.3, D30_STATION = 0.42;
const D70_SLIP = 70 * RAD, D70_FROM = 0.15, D70_UP = 0.2, D70_STATION = 0.3;
const DRIFT_KP = 2000, DRIFT_KD = 100;
// Amendment B (REGISTRATION.md), the corrected balance line: the side force the water must give a body leaning b is
// V tan(b) - M / (leg cos(b)), V the VERTICAL support.
//  - The hull's share of V tan(rail), refitted against the vertical support (`out/p2-share.md`; phase 1's table was
//    against the leg's load along the deck, which counts the bank twice): 6.5 m/s and over, and under it.
//  - The water's righting moment goes with the speed: 64 N m x (V / 9.4)^1.5 x tanh(rail / 14 deg) x the deck's load.
//  - The fins' force is counted level (x cos(roll)); the high-side fin is wet by the rows' share: full to 25 deg of
//    rail, none at 50 deg at 8.5 m/s and over, none of that loss under 5.5 m/s.
//  - RATE_TIME: the lean's rate is held to the rate wanted by its own feedback (the smoke's finding: the body is a
//    pendulum, and a rate that leads keeps growing unless the side force answers the rate itself).
const RIGHTING = 64, RIGHTING_RAIL = 14 * RAD, RIGHTING_SPEED = 9.4, RIGHTING_POWER = 1.5;
const HULL: readonly (readonly [number, number, number])[] = [[7.5, 0.88, 0.81], [15, 0.88, 0.8], [25, 0.9, 0.77], [35, 0.86, 0.75], [42.5, 0.76, 0.74], [52, 0.73, 0.73]];
const HIGH_FIN_FROM = 25 * RAD, HIGH_FIN_SPAN = 25 * RAD, HIGH_FIN_SLOW = 5.5, HIGH_FIN_FAST = 8.5;
const RATE_TIME = 0.08;
const LEAN_MOST = 70 * RAD;
// The game's own constants, which it does not export (`AttachedRider.ts`:681, :682, :330, :1088). The `en` row's
// `rsS` against the snap row's `aRest`, and `xT` against `copT`, check them on every step.
const RAIL_BITE = 48 * RAD, RAIL_EASE = 4 * RAD, TRIM_PRESSURE = 0.2, SNAP_PRESSURE = 0.7;
const K = HUMAN_ANKLE_STIFFNESS;

function hullShare(rail: number, v: number): number {
  const a = Math.abs(rail) * DEG;
  const w = Math.max(0, Math.min(1, (v - 5.5) / 2));
  const val = (q: readonly [number, number, number]): number => q[2] + w * (q[1] - q[2]);
  if (a <= HULL[0][0]) return val(HULL[0]);
  for (let i = 1; i < HULL.length; i += 1) {
    if (a <= HULL[i][0]) return val(HULL[i - 1]) + ((a - HULL[i - 1][0]) / (HULL[i][0] - HULL[i - 1][0])) * (val(HULL[i]) - val(HULL[i - 1]));
  }
  return val(HULL[HULL.length - 1]);
}
/** The water's righting moment on the rail, N m: `n` the load along the deck. */
const righting = (rail: number, v: number, n: number): number => RIGHTING * (Math.max(v, 1) / RIGHTING_SPEED) ** RIGHTING_POWER * Math.tanh(rail / RIGHTING_RAIL) * n;
/** The hull's level side force, N: `vW` the vertical support. */
const hullForce = (rail: number, v: number, vW: number): number => vW * hullShare(rail, v) * Math.tan(rail);
/** The water's top (Amendment B): the largest lean that the hull at RAIL_TOP and the feet's moment there hold at a
 * load of 1 with TOP_RESERVE of the weight in hand and no fins. `weight` the rider and board's, N. By speed and leg only. */
function waterTop(v: number, leg: number, weight: number): number {
  const hull = hullShare(RAIL_TOP, v) * Math.tan(RAIL_TOP);
  const feet = righting(RAIL_TOP, v, 1) / (weight * leg);
  let lo = 0, hi = 60 * RAD;
  for (let i = 0; i < 30; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (hull + feet / Math.cos(mid) - Math.tan(mid) - TOP_RESERVE > 0) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}
/** The rail at which the hull and the feet's moment (over `arm` = leg cos(lean)) give `need`. */
function railFor(need: number, v: number, vW: number, n: number, arm: number): number {
  let lo = -70 * RAD, hi = 80 * RAD;
  for (let i = 0; i < 40; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (hullForce(mid, v, vW) + righting(mid, v, n) / arm < need) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}

const finOut = createFinForce();
const finRel = { x: 0, y: 0, z: 0 };
/** The three fins at a slip (+ the nose turned to the board's left of its path), the board's speed v through the water:
 * their LEVEL force to the board's left (N) and their yaw moment about the vertical through the station z0 (board
 * frame, from the board's centre of mass; N m, + turning the nose to the left). The game's own `finForce`, in the
 * press's own terms: `rail` (+ the left rail down, against the water) dries the high-side fin by the rows' share, and
 * `roll` (from the level) turns the fins' force out of the level. */
function finsAt(board: Any, v: number, slip: number, z0: number, rail = 0, roll = 0): { side: number; yaw: number } {
  let side = 0, yaw = 0;
  finRel.x = -v * Math.sin(slip);
  finRel.z = v * Math.cos(slip);
  const dry = clamp((v - HIGH_FIN_SLOW) / (HIGH_FIN_FAST - HIGH_FIN_SLOW), 0, 1) * clamp((Math.abs(rail) - HIGH_FIN_FROM) / HIGH_FIN_SPAN, 0, 1);
  for (const foil of board.foils as Any[]) {
    if (foil.kind !== 'fin' || !foil.fin) continue;
    const high = Math.abs(foil.local.x) > 0.01 && Math.sign(foil.local.x) === -Math.sign(rail);
    const f = finForce(foil.fin, finRel, high ? 1 - dry : 1, finOut);
    side += f.force.x;
    yaw += (foil.local.z - z0) * f.force.x - foil.local.x * f.force.z;
  }
  const level = Math.cos(roll);
  return { side: side * level, yaw: yaw * level };
}
/** The attack at which the fins give `force` to the left, on the rising branch (within +-16 deg). */
function finAttack(board: Any, v: number, force: number, rail = 0, roll = 0): number {
  const want = Math.abs(force);
  const sign = Math.sign(force);
  let lo = 0, hi = NOSE_IN;
  if (sign * finsAt(board, v, sign * hi, 0, rail, roll).side <= want) return sign * hi;
  for (let i = 0; i < 30; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (sign * finsAt(board, v, sign * mid, 0, rail, roll).side < want) lo = mid; else hi = mid;
  }
  return sign * 0.5 * (lo + hi);
}

interface State {
  arm: EntryArm; spec: Spec; session: RideSession;
  side: number; snapWas: boolean; pressTicks: number;
  opened: boolean; open: boolean; hold: boolean; ticks: number; press0: boolean; how: number; windows: number;
  drift: number; shifted: boolean; twistHeld: boolean;
  last: number; bankPrev: number; slipPrev: number; anglePrev: number;
  out: Record<string, number | string | null>;
}
const states = new WeakMap<object, State>();
const byRider = new WeakMap<object, State>();
let installed = false;
const v1 = new Vector3();
const v2 = new Vector3();
const v3 = new Vector3();
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

function shut(e: State, pc: Any, how: number): void {
  e.open = false;
  e.how = how;
  pc.held[0] = Number.NaN;
  pc.planned[1] = 0;
}

function before(e: State, pc: Any, a: unknown[]): void {
  const rd = e.session.rider as Any;
  const board = e.session.board as Any;
  const spec = e.spec;
  const limits = a[5] as { ankle: number; twist: number };
  // What the body has (C5): its bank and rate, the rail, the speed through the water, the load, the leg, the pressure.
  const sideV = v1.set(1, 0, 0).applyQuaternion(rd.heading);
  const up = v2.set(0, 1, 0).applyQuaternion(board.orientation);
  const roll = Math.atan2(up.dot(sideV), up.y);
  const wu = rd.waterUp as Vector3;
  const tilt = Math.atan2(wu.dot(sideV), wu.y);
  const rail = roll - tilt;
  const bank = rd.bank.angle as number;
  const fwd = v3.set(0, 0, 1).applyQuaternion(board.orientation);
  const ux = board.velocity.x - rd.waterFlow.x, uz = board.velocity.z - rd.waterFlow.z;
  const slip = wrap(Math.atan2(fwd.x, fwd.z) - Math.atan2(ux, uz));
  const fresh = pc.ticks === e.last + 1;
  const rate = fresh ? (bank - e.bankPrev) / TICK : 0;
  const slipRate = fresh ? wrap(slip - e.slipPrev) / TICK : 0;
  e.last = pc.ticks;
  e.bankPrev = bank;
  e.slipPrev = slip;
  const v = Math.max(1, a[1] as number);
  const n = clamp(rd.contact.load as number, 0.2, 3);
  const leg = rd.legLength as number;
  // Amendment B: the vertical support, from the legs' own mean force along gravity (in his weights).
  const nV = clamp((rd.contact.force.y as number) / (rd.mass * G), 0.2, 3);
  const vW = nV * (rd.mass + board.mass) * G;
  const half = board.shape.length / 2;
  const copZ = rd.contact.centreOfPressure.z as number;
  const z0 = copZ - board.shape.centerOfMass.z;
  // The press.
  const cap = rd.leanProbe.cap as number;
  const ask = clamp(rd.leanProbe.want as number, -cap, cap);
  const sideNow = Math.abs(ask) >= ASK_MIN ? Math.sign(ask) : 0;
  const snapOn = (rd.snap as number) > 0;
  const snapDown = snapOn && !e.snapWas;
  e.snapWas = snapOn;
  if (sideNow !== e.side || (snapDown && sideNow !== 0)) {
    if (e.open) shut(e, pc, 3);
    e.side = sideNow;
    e.opened = false;
    e.hold = false;
    e.pressTicks = 0;
    e.drift = -1;
  } else if (e.side !== 0) e.pressTicks += 1;
  const s = e.side;
  const b = s * bank, bRate = s * rate, rho = s * rail, tiltS = s * tilt, slipS = s * slip, slipRateS = s * slipRate;
  const wTop = waterTop(v, leg, (rd.mass + board.mass) * G);
  const top = spec.water ? Math.min(spec.share * s * ask, wTop) : spec.share * s * ask;
  const o = e.out;
  for (const key of ['w', 'ps', 'nd', 'rW', 'nW', 'rs', 'rsS', 'tA', 'tH', 'slW', 'xT']) o[key] = null;
  let clamps = 0;
  if (s !== 0 && spec.entry && !e.opened && b >= OPEN_BANK) {
    if (rd.plannedTurn) throw new Error('entry-law: a planned turn is running on this rider');
    e.opened = true;
    e.open = true;
    e.hold = true;
    e.ticks = 0;
    e.windows += 1;
    e.press0 = bRate < spec.pace / 2;
    e.how = 0;
  }
  if (e.open) {
    if (Math.abs(top - b) <= SHUT_NEAR && Math.abs(bRate) < SHUT_RATE) shut(e, pc, 1);
    else if (e.ticks * TICK >= WINDOW - 1e-9) shut(e, pc, 2);
  }
  const angle = b - s * roll;
  const sole = (Math.max(0, rd.legLoad as number) * (rd.support.xMax - rd.support.xMin)) / 2;
  // Amendment B: the soles bound the ankle's whole moment, its spring's and its damper's (80 N m s/rad on the ankle's
  // own rate), so a rail already moving the way it is pressed may be pressed by the spring for more than the edge's.
  const damp = fresh ? (HUMAN_ANKLE_DAMPING * (angle - e.anglePrev)) / TICK : 0;
  e.anglePrev = angle;
  let pressing = false;
  if (e.open) {
    const t = e.ticks * TICK;
    pressing = e.press0 && t < START_TIME - 1e-9;
    const w = clamp((top - b) / spec.catch, -spec.pace, spec.pace);
    // Amendment B. The side force the water must give: what holds this lean, and what brings its rate to the rate
    // wanted within RATE_TIME (the body's own m leg^2 about its feet). The rail takes all of it that it can.
    const lean = clamp(b, -LEAN_MOST, LEAN_MOST);
    const arm = leg * Math.cos(lean);
    const push = (rd.mass * leg * leg * (bRate - w)) / (RATE_TIME * arm);
    const need = vW * Math.tan(lean) + push;
    const railRaw = railFor(need, v, vW, n, arm);
    const railW = clamp(railRaw, 0, RAIL_TOP);
    if (railW !== railRaw) clamps |= 1;
    let rest = pressing ? angle + START_PRESS / K : b - (railW + tiltS) - righting(railW, v, n) / K;
    o.rs = rest;
    const soled = clamp(rest, angle + (damp - sole) / K, angle + (damp + sole) / K);
    if (soled !== rest) clamps |= 2;
    rest = soled;
    const room = limits.ankle * Math.max(0, 1 - Math.max(0, Math.abs(rail) - RAIL_BITE) / RAIL_EASE);
    const ranged = rho > 0 ? clamp(rest, -room, limits.ankle) : clamp(rest, -limits.ankle, room);
    if (ranged !== rest) clamps |= 4;
    rest = ranged;
    pc.held[0] = -s * rest;
    // What the rail it has does not give yet, the fins do: the nose's angle to the path for that.
    const left = need - righting(rho, v, n) / arm - hullForce(rho, v, vW);
    const noseRaw = pressing ? 0 : finAttack(board, v, left, rho, s * roll);
    const nose = pressing ? 0 : clamp(noseRaw, -spec.out, NOSE_IN);
    if (nose !== noseRaw) clamps |= 8;
    const tau = -finsAt(board, v, nose, z0, rho, s * roll).yaw;
    pc.planned[1] = -s * tau;
    o.w = w * DEG; o.ps = push; o.nd = need; o.rW = railW * DEG; o.nW = nose * DEG; o.rsS = rest; o.tA = tau;
    e.ticks += 1;
  }
  // The hold: the lean the balance is asked (a, b), the weight's station (c, d30).
  if (e.hold && spec.share < 1) {
    const asked = a[3] as number;
    a[3] = Math.sign(asked) * (spec.water ? Math.min(Math.abs(asked) * spec.share, wTop) : Math.abs(asked) * spec.share);
  }
  let station = e.hold ? spec.station : Number.NaN;
  // The drift.
  let slipW = Number.NaN;
  if (e.arm === 'd70' && s !== 0) {
    const tp = e.pressTicks * TICK;
    if (tp >= D70_FROM - 1e-9) {
      slipW = D70_SLIP * Math.min(1, (tp - D70_FROM) / D70_UP);
      station = D70_STATION;
    }
  } else if (e.arm === 'd30' && s !== 0 && e.opened) {
    if (e.drift < 0 && b >= D30_BANK) e.drift = 0;
    if (e.drift >= 0) {
      const td = e.drift * TICK;
      const big = D30_SLIP * Math.min(1, Math.abs(rd.steer as number));
      if (td < D30_UP) { slipW = (big * td) / D30_UP; station = D30_STATION; }
      else if (td < D30_UP + D30_STAY) { slipW = big; station = D30_STATION; }
      else if (td < D30_UP + D30_STAY + D30_BACK) {
        const u = (td - D30_UP - D30_STAY) / D30_BACK;
        slipW = big * (1 - u);
        station = D30_STATION + u * (spec.station - D30_STATION);
      }
      e.drift += 1;
    }
  }
  if (Number.isFinite(slipW)) {
    const raw = -finsAt(board, v, slipW, z0, rho, s * roll).yaw + DRIFT_KP * (slipW - slipS) - DRIFT_KD * slipRateS;
    const tau = clamp(raw, -limits.twist, limits.twist);
    if (tau !== raw) clamps |= 32;
    pc.held[1] = -s * tau;
    e.twistHeld = true;
    o.tH = tau;
    o.slW = slipW * DEG;
  } else if (e.twistHeld) {
    pc.held[1] = Number.NaN;
    e.twistHeld = false;
  }
  if (Number.isFinite(station)) {
    const span = rd.feet.front - rd.feet.rear;
    const mid = (rd.feet.front + rd.feet.rear) / 2 + half;
    let base = (clamp(rd.trim as number, -1, 1) * TRIM_PRESSURE * span) / 2;
    const snap = rd.snapping as number;
    if (snap > 0) base += snap * ((-SNAP_PRESSURE * span) / 2 - base);
    rd.copShift = station - mid - base;
    e.shifted = true;
    o.xT = station;
  } else if (e.shifted) {
    rd.copShift = 0;
    e.shifted = false;
  }
  o.sd = s; o.op = e.open ? 1 : 0; o.hd = e.hold ? 1 : 0; o.wn = e.windows; o.tw = e.open ? (e.ticks - 1) * TICK : null; o.how = e.how;
  o.pr = pressing ? 1 : 0; o.ask = s !== 0 ? s * ask * DEG : ask * DEG; o.top = s !== 0 ? top * DEG : null; o.wt = wTop * DEG;
  o.b = (s !== 0 ? b : bank) * DEG; o.bR = (s !== 0 ? bRate : rate) * DEG; o.rho = (s !== 0 ? rho : rail) * DEG; o.tl = (s !== 0 ? tiltS : tilt) * DEG;
  o.v = v; o.n = n; o.nv = nV; o.leg = leg; o.sl = (s !== 0 ? slipS : slip) * DEG; o.ang = s !== 0 ? angle : bank - roll; o.sole = sole; o.aD = damp;
  o.tLim = limits.twist; o.xc = copZ + half; o.cs = rd.copShift as number; o.cl = clamps;
}

function after(e: State, pc: Any, a: unknown[]): void {
  const limits = a[5] as { ankle: number; twist: number };
  const s = e.side || 1;
  const o = e.out;
  o.tRaw = -s * (pc.raw[1] as number);
  o.tSent = -s * (pc.sent[1] as number);
  if ((e.open || o.tA !== null) && Math.abs(pc.raw[1] as number) > limits.twist + 1e-9) o.cl = (o.cl as number) | 16;
}

export function installEntry(): void {
  if (installed) return;
  installed = true;
  const PC = PredictiveController.prototype as Any;
  const tick = PC.tick;
  PC.tick = function (this: Any, ...a: unknown[]): unknown {
    const e = states.get(this);
    if (!e) return tick.apply(this, a);
    before(e, this, a);
    const out = tick.apply(this, a);
    after(e, this, a);
    return out;
  };
}

/** Puts this session's rider under an arm. */
export function armEntry(session: RideSession, arm: EntryArm): void {
  if (!ENTRY_ARMS.includes(arm)) throw new Error(`entry-law: unknown arm ${arm}`);
  installEntry();
  const rd = session.rider as Any;
  if (!rd.predictor) throw new Error('entry-law: the rider has no predictive balance');
  const e: State = {
    arm, spec: SPECS[arm], session, side: 0, snapWas: false, pressTicks: 0, opened: false, open: false, hold: false, ticks: 0, press0: false,
    how: 0, windows: 0, drift: -1, shifted: false, twistHeld: false, last: -10, bankPrev: 0, slipPrev: 0, anglePrev: 0, out: { arm },
  };
  states.set(rd.predictor, e);
  byRider.set(rd, e);
}

const round = (x: unknown, nd: number): number | string | null => (typeof x === 'number' ? (Number.isFinite(x) ? Number(x.toFixed(nd)) : null) : (x as string | null));
const DIGITS: Record<string, number> = { rs: 5, rsS: 5, ang: 5, xc: 4, xT: 4, cs: 4, leg: 4, n: 3, nv: 3, v: 3, tw: 4, ps: 1, nd: 1 };
/** The last tick's reading for the `en` row; null for a rider with no arm. */
export function entryRow(session: RideSession): Record<string, unknown> | null {
  const e = byRider.get(session.rider as object);
  if (!e || e.last < 0) return null;
  const row: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(e.out)) row[key] = round(value, DIGITS[key] ?? 2);
  return row;
}

/** `&entry=<arm>` in a variant's address part: the arm, and the address without it (the game never sees the key). */
/**
 * C4's reading (REGISTRATION.md, Amendment B; read only): what the rows lack to close the yaw ledger over the whole
 * system. The rider's own yaw is two flywheels about its leg line `n`: the lower body, turning with the board
 * (`yawInertia` less the twist's `beta`), and the trunk (`twistBody.inertia`, its own rate `upper`).
 */
export function ledgerRow(session: RideSession): Record<string, unknown> {
  const rd = session.rider as Any;
  const tb = rd.twistBody;
  const k = (x: number, d = 5): number => Number(x.toFixed(d));
  return { n: [k(rd.up.x), k(rd.up.y), k(rd.up.z)], lo: k(rd.yawInertia - tb.beta), up: k(tb.inertia), tu: k(tb.upper) };
}

export function entryOf(search: string): { arm: EntryArm | undefined; search: string } {
  const m = /[?&]entry=([a-z0-9]+)/.exec(search);
  if (!m) return { arm: undefined, search };
  if (!ENTRY_ARMS.includes(m[1] as EntryArm)) throw new Error(`entry-law: unknown arm ${m[1]}`);
  return { arm: m[1] as EntryArm, search: search.replace(m[0], '') };
}
