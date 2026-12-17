/**
 * Presses tried from one moment of a ride (recorded-sea/measured/README.md, section 32). Read only for the ride itself.
 *
 * At the step a ride of the surf drive is told to turn back, it is copied once for every press in `PRESS=<file.json>`, and each copy rides on with that press: what the surfer adds to his
 * balance's own commands, or puts in their place, as curves of the time since. So every press starts from the same body, board and water, and the ride up to there is ridden once.
 * The rider has to be of the game's own classes (`?waterPicture=plan`), because a function of its own can't be copied.
 *
 * One press: `id`, and any of these curves, [[s, value], …], straight lines between the points, the first value before the first point and 0 after the last:
 *  - `fins` share of fin force and damping, sampled at the start of each copy step (absent: 1; extend the curve through the ride)
 *  - `an`   added to the ankle's command, rad (+ leans him toward the side the stick asks for)
 *  - `tw`   the trunk's twist, N·m (+ turns the board toward that side, his shoulders the other way); added to the balance's own, or in its place for `hold` seconds from `holdFrom` (0) on
 *  - `cop`  where he presses, shifted along the board, m (− toward the back foot; the feet are 0.315 m before and behind the middle)
 *  - `body` where he takes the middle of his body along the board, m from where it is (− toward the back foot): from point to point in one smooth move each, not straight lines
 *  - `over` the time of `body` starts only once he leans this far to the new side, deg (- = still that far to the old one); without it, at once
 *  - `hip`  the hips' push, N·m (+ throws his body back over the tail)
 *  - `rest` the ankles' push along the board, rad (+ forward)
 *  - `ease` the share of the balance's price on the board's yaw rate and slide that is left out, 0–1
 *  - `quick` how many times the trunk's twist (and, half as much, the ankle) may be bigger in the plan of his way into the lean than it is priced at today, 1 or more
 *  - `loose` ten numbers: what the plan's prices on the ten states (roll, its rate, lean, its rate, yaw rate, slide, twist, trunk's yaw rate, the two lags) are multiplied by for the first `looseFor` seconds (1): the plan alone
 *  - `know` how much of the way his body is from the middle of his feet the balance's picture is told, 0–1 (pressplace.py)
 *  - `lean` the lean asked, deg toward that side, in place of the stick's
 *  - `legs` how deep Compress is asked, 0–1, in place of the drive's
 *  - `trim` the right stick from the order on, −1 (full back, 0.063 m) to 1, in place of the drive's
 *  - `foot` the action as a rule instead of curves, as a button would give it: pressed `at` seconds (0) after the order and held for `hold` seconds (1 at most). The weight goes back `far` m (0.15) with the stick full over, `free` m (0.3; order 8's four press files name 0.15)
 *           with it in the middle and between the two in between, in one smooth move of `pace` s (0.35); it starts once he leans `over` deg (2) to the stick's side, or, with the stick in the middle, once he leans less than `calm` deg (12).
 *           Let go, it comes back in `back` s (0.42 in a turn, 0.6 if the stick has stayed in the middle); a move begun is finished first. A press let go before it could start still makes the move, if it can within `late` s (0.4). While pressed or on its way: the picture is told `know` (0.5) of his place, the plan's quick
 *           prices on the board's turning are `loose` (0.06) of theirs, and the lean asked follows the stick `fast` times (3) as quickly
 *           (`most`: and goes no further than this, deg; `lean`: at once, this many deg at full stick). `out`: with the stick let go while it is on, or within this many seconds after, he comes up out of the lean the quick way of section 31, whatever the stance.
 *           `bent`: the whole move if he leans no more than the first when it begins, none from the second on, deg. `home`: in a turn the weight comes back by itself once the stick is let go.
 *           `turn`: how much of the way his body is behind the middle of his feet the picture's rows of the board's turn are told (placeturn.py), 0–1; 0; `turnOnly`: the turn's row alone
 *           `nose`: he holds the nose's height with his weight: the whole way back while the board points no more than the first, deg, above the water under it, `least` (0) of it from the second on; seen `lead` s (0.15) ahead, and the weight follows with `quick` rad/s (9), without a swing
 *           `stay`: with the right stick held back the weight goes to the press's own place and no further, instead of that far from where the stick has it
 *  - `button` the game's own button, down between these times, s from the order ([from, to], or a list of them); the arm has to ask for it (`&backFoot=press`)
 *  - `crouch`, `snap` as `legs`, for those stances; `pump` one press of the front pump, s after the order (what else the player does meanwhile: order 8's checks)
 * With `wait` the stick stays in the middle for that many seconds first, and the rows and `fell` count from then (99: a straight press, the stick never goes over; they count from the copy's first step).
 * The stick is full over from the copy's first step, or from `wait` on, until the nose, seen LOOK s ahead, is `until` deg off straight in; then it is let go for good.
 *
 * Out: one row `press` for each copy: at the times `AT` since the order, the numbers of `COLUMNS`; `fell` the seconds to a fall, or null. `PRESS_ROWS=on` adds the copy's own `ride` row.
 */
import { Quaternion, Vector3 } from 'three';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI;
export type Curve = [number, number][];
export interface Press {
  id: string; fins?: Curve; an?: Curve; tw?: Curve; hold?: number; holdFrom?: number; cop?: Curve; body?: Curve; over?: number; hip?: Curve; rest?: Curve; ease?: Curve; quick?: Curve; loose?: number[]; looseFor?: number; know?: number; lean?: Curve; legs?: Curve; crouch?: Curve; snap?: Curve; pump?: number; trim?: Curve; foot?: Foot; button?: [number, number] | [number, number][]; until?: number; wait?: number;
}
export const AT = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.5, 2, 2.5];
/**
 * `h` the nose, deg off straight in, + toward the side he was going; `way` the board's own way over the ground on the same scale, `through` the same through the water; `v` m/s through the water;
 * `b` his lean, deg, + toward the new side; `r` the board's roll, the same; `q` the balance's reserve; `fin` the centre fin's angle to the water, deg, + with the tail sliding out of the turn;
 * `back` the back foot's share of the weight; `body` his middle's place along the board, m from the tail; `tw` the twist between his trunk and the board, deg; `fold` how deep his legs are, m; `load` the push through the feet, body weights;
 * `own` the way his body goes over the ground, on `h`'s scale, and `vb` how fast, m/s; `up` the nose above level, deg;
 * what the next balance has in mind, on `b`'s and `tw`'s scales: `aim` the lean of the steady turn it goes for and `plan` the lean its plan wants now, deg, `ank` and `twi` the commands it sends, deg and N·m; `ahead` how far the board is ahead of the crest, m (null with no crest).
 */
// World-up angular impulses from the order, N m s, positive toward the requested turn.
// Other water includes bed contact. Gyro is separate. Rider is the closed residual, including coupling inertia.
export const IMPULSE = ['jFin', 'jPressure', 'jRails', 'jBuoy', 'jAdded', 'jOther', 'jGyro', 'jRider', 'jBoard'] as const;
export const COLUMNS = ['h', 'way', 'through', 'v', 'b', 'r', 'q', 'fin', 'back', 'body', 'tw', 'fold', 'load', 'own', 'vb', 'up', 'aim', 'plan', 'ank', 'twi', 'ahead', ...IMPULSE] as const;
const LOOK = 0.2;
/** How far the middle of his feet is behind the board's centre of mass, m. */
const FEET_MIDDLE = 0.244;

export const at = (c: Curve | undefined, t: number): number => {
  if (!c || c.length === 0) return 0;
  if (t <= c[0][0]) return c[0][1];
  for (let i = 1; i < c.length; i += 1) if (t <= c[i][0]) { const [a, x] = c[i - 1], [b, y] = c[i]; return b > a ? x + ((t - a) / (b - a)) * (y - x) : y; }
  return 0;
};

/** A curve gone through in smooth moves, at rest at every point: its value and its pace. */
export const smooth = (c: Curve | undefined, t: number): [number, number] => {
  if (!c || c.length === 0) return [0, 0];
  if (t <= c[0][0]) return [c[0][1], 0];
  for (let i = 1; i < c.length; i += 1) {
    const [a, x] = c[i - 1], [b, y] = c[i];
    if (t <= b && b > a) { const u = (t - a) / (b - a); return [x + (y - x) * u * u * u * (10 - 15 * u + 6 * u * u), ((y - x) / (b - a)) * 30 * u * u * (1 - u) * (1 - u)]; }
  }
  return [c[c.length - 1][1], 0];
};

export interface Foot { at?: number; hold: number; far?: number; free?: number; pace?: number; over?: number; calm?: number; back?: number; late?: number; know?: number; loose?: number; fast?: number; out?: number; lean?: number; bent?: [number, number]; home?: boolean | 'leaning'; most?: number; stay?: boolean; turn?: number; turnOnly?: boolean; nose?: [number, number]; lead?: number; quick?: number; least?: number }
/** The weight's move under `foot`: whether it has begun, whether the stick has been over in it, how much of it he makes, when it began, when the action was last on, where it is, m (− back), its pace and its push, where it goes, since when and for how long, and the polynomial that takes it there. */
interface Shift { up?: number; rise?: number; went: boolean; turned: boolean; share: number; began: number; last: number; x: number; v: number; a: number; goal: number; from: number; takes: number; c: number[] }
// Every standing frame, including the fork. World angles (+ toward the new side) in degrees.
// Side forces (N) include cos(pitch), i.e. moment per metre along the board. Pair moments
// (N m) shift the board's world-up moment to the combined horizontal mass centre at step end.
// Hull = all water except fins and bed. liftAt is pressure's deck-normal centre from the tail (m).
export const TRACE = ['noseWorld', 'ownWorld', 'fin', 'q', 'margin', 'grip', 'knee', 'posture', 'flight',
  'body', 'goPlace', 'active', 'boardAt', 'liftAt', 'pressureSide', 'pressurePair', 'hullSide', 'hullPair',
  'localFin', 'wetL', 'wetR', 'wetC', 'airL', 'airR', 'airC', 'gain', ...IMPULSE, 'patchSide', 'patchFirst', 'patchAbs', 'railSide', 'patchError'] as const;
export interface PressRide { j: number[]; trace: number[][]; gain: number; fall?: Any; press: Press; from: number; side: number; gone: boolean; rows: (number[] | null)[]; next: number; fell: number | null; moves?: number; stick: number; shift: Shift }
export const pressRide = (press: Press, from: number, side: number): PressRide => ({ j: IMPULSE.map(() => 0), trace: [], gain: 1, press, from, side, gone: false, rows: [], next: 0, fell: null, stick: 0, shift: { went: false, turned: false, share: 1, began: 0, last: -1, x: 0, v: 0, a: 0, goal: 0, from: 0, takes: 0, c: [] } });

const fwd = new Vector3(), right = new Vector3(), face = new Vector3(), turn = new Quaternion();

/** The seconds after the copy's first step from which its rows and its fall are counted. */
export const pressZero = (p: PressRide): number => ((p.press.wait ?? 0) < 50 ? p.press.wait ?? 0 : 0);

/** The stick on this step: `h` the nose as the surf drive sees it (deg, + toward the side he was going), `rate` deg/s. */
export function pressStick(p: PressRide, since: number, h: number, rate: number): number {
  if (since - p.from < (p.press.wait ?? 0) - 1e-9) return (p.stick = 0);
  if (!p.gone && h + LOOK * rate <= (p.press.until ?? 40)) p.gone = true;
  return (p.stick = p.gone ? 0 : p.side);
}

/** `foot` on this step, `t` s after the order: whether the action is on, and the weight's move (place, m, and pace, m/s) in `p.shift`. `lean` his lean, rad, + to the same side as the stick; `trimmed` where the right stick has his weight, m (− back). */
function footStep(p: PressRide, f: Foot, t: number, lean: number, trimmed = 0, up = 0): boolean {
  const w = p.shift, on = t - (f.at ?? 0), held = on >= -1e-9 && on < Math.min(1, f.hold), stick = p.stick, over = Math.min(1, Math.abs(stick)), pace = f.pace ?? 0.35;
  const can = over > 0.05 ? Math.sign(stick) * lean * D >= (f.over ?? 2) : Math.abs(lean) * D <= (f.calm ?? 12);
  if (!w.went && on >= -1e-9 && on < Math.max(Math.min(1, f.hold), f.late ?? 0.4) && can) { w.went = true; w.began = t; }
  if (w.went && w.began === t && f.bent) w.share = Math.max(0, Math.min(1, (f.bent[1] - Math.abs(lean) * D) / (f.bent[1] - f.bent[0])));
  // A move begun is finished before it turns back.
  let goal = w.went && (held || t < w.began + pace) ? w.share * ((f.free ?? 0.3) * (over - 1) - (f.far ?? 0.15) * over) : 0;
  if (f.stay && trimmed < 0) goal = Math.min(0, goal - trimmed);
  // The stick let go in the middle of a turn: the weight stays where it is until the surfer is nearly upright. `home`: it comes home at once.
  if (over > 0.05) w.turned = true;
  else if (w.turned && goal < 0 && (f.home === true || Math.abs(lean) * D > (f.calm ?? 12))) goal = f.home ? 0 : w.goal;
  if (f.nose) {
    // The nose's height above the water and its rate, deg and deg/s; the weight goes where they let it, as a spring without a swing.
    if (!Number.isFinite(up)) up = w.up ?? 0;
    // The reading starts with the press.
    w.rise = on < -1e-9 || w.up === undefined ? 0 : (w.rise ?? 0) + 0.3 * ((up - w.up) * 60 - (w.rise ?? 0)); w.up = on < -1e-9 ? undefined : up;
    const seen = up + (f.lead ?? 0.15) * w.rise, share = Math.max(f.least ?? 0, Math.min(1, (f.nose[1] - seen) / (f.nose[1] - f.nose[0]))), q = f.quick ?? 9;
    w.goal = goal; const to = goal < 0 ? goal * share : goal;
    w.a = q * q * (to - w.x) - 2 * q * w.v; w.v += w.a / 60; w.x += w.v / 60;
    return held || w.goal < 0 || Math.abs(w.x) > 0.005;
  }
  if (w.went && Math.abs(goal - w.goal) > 0.02) {
    const T = goal < w.goal ? pace : f.back ?? (w.turned ? 0.42 : 0.6), d = goal - w.x - w.v * T - (w.a / 2) * T * T, dv = -w.v - w.a * T, da = -w.a;
    w.c = [w.x, w.v, w.a / 2, (10 * d) / T ** 3 - (4 * dv) / T ** 2 + da / (2 * T), (-15 * d) / T ** 4 + (7 * dv) / T ** 3 - da / T ** 2, (6 * d) / T ** 5 - (3 * dv) / T ** 4 + da / (2 * T ** 3)];
    w.goal = goal; w.from = t; w.takes = T;
  }
  if (w.takes > 0) {
    const u = Math.min(w.takes, t - w.from), c = w.c;
    w.x = c[0] + u * (c[1] + u * (c[2] + u * (c[3] + u * (c[4] + u * c[5]))));
    w.v = c[1] + u * (2 * c[2] + u * (3 * c[3] + u * (4 * c[4] + u * 5 * c[5])));
    w.a = 2 * c[2] + u * (6 * c[3] + u * (12 * c[4] + u * 20 * c[5]));
    if (t - w.from >= w.takes) { w.x = w.goal; w.v = 0; w.a = 0; }
  }
  return held || w.goal < 0 || Math.abs(w.x) > 0.005;
}

/** The game's own button, `since` s after the stand. Its ends are read as `foot`'s are. */
export function pressButton(p: PressRide, since: number): boolean {
  const { button } = p.press, t = since - p.from;
  return button !== undefined && (Array.isArray(button[0]) ? button as [number, number][] : [button as [number, number]]).some(([from, to]) => t - from >= -1e-9 && t - from < to - from);
}

/** Puts the press's commands on the rider for the step to come, `since` s after the stand. */
export function pressOn(p: PressRide, session: Any, since: number, water?: { slopeX: number; slopeZ: number }): void {
  const rd = session.rider, t = since - p.from, c = rd.predictor, q = p.press, s = p.side;
  c.planned[0] = -s * at(q.an, t);
  const twist = -s * at(q.tw, t);
  if (q.hold !== undefined && t >= (q.holdFrom ?? 0) && t < (q.holdFrom ?? 0) + q.hold) { c.held[1] = twist; c.planned[1] = 0; } else { c.held[1] = Number.NaN; c.planned[1] = twist; }
  rd.copShift = at(q.cop, t);
  if (p.moves === undefined && (q.over === undefined || s * rd.bank.angle * D >= q.over)) p.moves = t;
  [rd.standingBody.goPlace, rd.standingBody.goPace] = p.moves === undefined ? [0, 0] : smooth(q.body, t - p.moves);
  // The nose above the water under the board, along it, deg.
  const ahead = fwd.set(0, 0, 1).applyQuaternion(session.board.orientation), level = Math.hypot(ahead.x, ahead.z) || 1;
  const up = water ? (Math.asin(Math.max(-1, Math.min(1, ahead.y))) - Math.atan((water.slopeX * ahead.x + water.slopeZ * ahead.z) / level)) * D : 0;
  const foot = q.foot ? footStep(p, q.foot, t, rd.bank.angle, (at(q.trim, t) * 0.2 * (rd.feet.front - rd.feet.rear)) / 2, up) : false;
  if (q.foot) { rd.standingBody.goPlace = p.shift.x; rd.standingBody.goPace = p.shift.v; }
  rd.standingBody.hipAsk = at(q.hip, t);
  rd.standingBody.restAsk = at(q.rest, t);
  const ease = Math.max(0, Math.min(1, at(q.ease, t)));
  if (c.water) c.water.ease = ease > 0 ? [1, 1, 1, 1, 1 - ease, 1 - ease, 1, 1, 1, 1] : undefined;
  const quick = at(q.quick, t);
  if (c.water) c.water.cheap = quick > 1 ? [1 / (1 + (quick - 1) / 2) ** 2, 1 / quick ** 2] : undefined;
  if (c.water) c.water.loose = q.loose && t < (q.looseFor ?? 1) ? q.loose : undefined;
  if (c.water && foot) { const k = q.foot!.loose ?? 0.06; c.water.loose = [1, 1, 1, 1, k, k, k, k, 1, 1]; }
  rd.pressPace = foot ? q.foot!.fast ?? 3 : 1;
  rd.pressMost = foot && q.foot!.most !== undefined ? q.foot!.most / D : undefined;
  if (foot) p.shift.last = t;
  rd.pressOut = q.foot?.out !== undefined && p.shift.last >= 0 && t <= p.shift.last + q.foot.out;
  if (c.water) {
    const b = session.board, along = fwd.set(0, 0, 1).applyQuaternion(b.orientation), m = rd.position as Vector3;
    const know = q.foot ? (foot ? q.foot.know ?? 0.5 : 0) : q.know;
    const back = (m.x - b.centerOfMass.x) * along.x + (m.y - b.centerOfMass.y) * along.y + (m.z - b.centerOfMass.z) * along.z + FEET_MIDDLE;
    c.water.far = Math.max(0, -(q.foot?.turn ?? 0) * back); c.water.farOnly = q.foot?.turnOnly ?? false;
    c.water.station = know ? know * ((m.x - b.centerOfMass.x) * along.x + (m.y - b.centerOfMass.y) * along.y + (m.z - b.centerOfMass.z) * along.z + FEET_MIDDLE) : 0;
  }
  rd.pressLean = q.lean && t >= (q.wait ?? 0) - 1e-9 && t <= q.lean[q.lean.length - 1][0] ? (s * at(q.lean, t)) / D : foot && q.foot!.lean !== undefined && p.stick !== 0 ? (p.stick * q.foot!.lean) / D : undefined;
}

/** Otherwise the game button writes over the bench body curve in beginStep, even with the button up.
 * Keep its timing and balance behaviour. Only replace the target and pace on this copy. */
export function useBodyCurve(rd: Any): void {
  if (!rd.press) return;
  const step = rd.backFootStep;
  rd.backFootStep = function (...args: Any[]) {
    const { goPlace, goPace } = this.standingBody;
    step.apply(this, args);
    this.standingBody.goPlace = goPlace;
    this.standingBody.goPace = goPace;
  };
}

export function pressImpulse(p: PressRide, board: Any, dt: number): void {
  const y = board.yaw;
  const torque = [y.fins, y.pressure, y.rails, y.buoyancy, y.addedMass, y.radiation + y.friction + y.bed + y.froth + y.suction, y.gyro, y.rider, y.total];
  for (let i = 0; i < torque.length; ++i) p.j[i] += p.side * dt * torque[i];
}

/** After a step: the row of the time just reached, if one is due. `flow` the water's own speed under the board, `waveWay` the waves' way, rad. */
export function pressRow(p: PressRide, session: Any, since: number, flow: { x: number; y: number; z: number }, waveWay: number, reserve: number, ahead: number, fins: number[][]): void {
  const t = since - p.from - pressZero(p);
  if (t < -1e-6) return;
  const rd = session.rider, b = session.board, s = p.side, wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
  const side = (a: number): number => -s * wrap(a - waveWay) * D;
  fwd.set(0, 0, 1).applyQuaternion(b.orientation);
  const o = b.orientation as Quaternion, w = b.angularVelocity as Vector3, v = b.velocity as Vector3, c = b.shape.centerOfMass, L = b.shape.length as number;
  // The water past the centre fin, in the board's frame.
  const arm = right.set(-c.x, -c.y, -L / 2 + 0.09 - c.z).applyQuaternion(o);
  const past = face.set(v.x + w.y * arm.z - w.z * arm.y - flow.x, v.y + w.z * arm.x - w.x * arm.z - flow.y, v.z + w.x * arm.y - w.y * arm.x - flow.z).applyQuaternion(turn.copy(o).invert());
  const fin = Math.atan2(past.x, Math.max(1e-6, past.z)) * D;
  const heading = Math.atan2(fwd.x, fwd.z), feet = rd.feet as { front: number; rear: number };
  const body = L / 2 + c.z + ((rd.position as Vector3).x - b.centerOfMass.x) * fwd.x + ((rd.position as Vector3).y - b.centerOfMass.y) * fwd.y + ((rd.position as Vector3).z - b.centerOfMass.z) * fwd.z;
  const across = right.set(1, 0, 0).applyQuaternion(rd.heading), up = face.set(0, 1, 0).applyQuaternion(o), roll = Math.atan2(up.dot(across), up.y) * D;
  const w0 = rd.predictor.water, f = rd.contact.force as Vector3, g = rd.velocity as Vector3, flat = Math.hypot(v.x - flow.x, v.z - flow.z);
  const limits = rd.balanceLimits, y = b.yaw, F = b.forces;
  const share = rd.mass / (rd.mass + b.mass);
  const dx = share * (rd.position.x - b.centerOfMass.x), dz = share * (rd.position.z - b.centerOfMass.z);
  const push = (x: number, z: number, moment: number) => [s * (fwd.z * x - fwd.x * z), s * (moment - dz * x + dx * z)];
  let x = 0, z = 0, moment = 0;
  for (const k of ['pressure', 'buoyancy', 'addedMass', 'radiation', 'friction', 'froth', 'suction', 'rails']) {
    x += F[k].x; z += F[k].z; moment += y[k];
  }
  // Step impulses by hull patch, projected onto the horizontal across-heading at step end.
  // The station (m from tail) belongs to the patch and is fixed in the board. Keep the
  // signed sum, its first moment and the sum of magnitudes so cancellations are visible.
  // The same cos(pitch) factor as hullSide cancels in patchFirst / patchSide.
  let patchSide = 0, patchFirst = 0, patchAbs = 0;
  for (let k = 0; k < b.alongBoard.length; ++k) {
    const j = s * (fwd.z * b.reaction[3 * k] - fwd.x * b.reaction[3 * k + 2]);
    patchSide += j;
    patchFirst += j * (L / 2 + b.alongBoard[k]);
    patchAbs += Math.abs(j);
  }
  const railSide = push(F.rails.x, F.rails.z, y.rails)[0];
  const patchError = patchSide / b.stepSpan + railSide - push(x, z, moment)[0];
  p.trace.push([s * heading * D, s * Math.atan2(g.x, g.z) * D, -s * fin, reserve,
    limits.margin, limits.grip, limits.knee, limits.posture, limits.flight, body, rd.standingBody.goPlace,
    s * rd.twistBody.active, L / 2 + c.z, b.pitchCentres.liftAt, ...push(F.pressure.x, F.pressure.z, y.pressure),
    ...push(x, z, moment), -s * fins[2][7], ...fins.map(a => a[0]), ...fins.map(a => a[1]), p.gain, ...p.j, patchSide, patchFirst, patchAbs, railSide, patchError]
    .map(x => Math.round(x * 1e6) / 1e6));
  if (p.next >= AT.length || t < AT[p.next] - 1e-6) return;
  p.next += 1;
  p.rows[p.next - 1] = [side(heading), side(Math.atan2(v.x, v.z)), side(Math.atan2(v.x - flow.x, v.z - flow.z)), flat, s * rd.bank.angle * D, s * roll, reserve, -s * fin,
    (feet.front - rd.contact.centreOfPressure.z) / (feet.front - feet.rear), body, s * rd.twistBody.angle * D, -rd.leg.rest, Math.hypot(f.x, f.y, f.z) / (rd.mass * 9.81), side(Math.atan2(g.x, g.z)), Math.hypot(g.x, g.z), Math.asin(Math.max(-1, Math.min(1, fwd.y))) * D,
    -s * (w0?.aim.x[2] ?? 0) * D, -s * (w0?.at ? w0.at[2] : 0) * D, -s * (w0?.sent[0] ?? 0) * D, -s * (w0?.sent[1] ?? 0), ahead].map((x) => Math.round(x * 1000) / 1000).concat(p.j);
}
