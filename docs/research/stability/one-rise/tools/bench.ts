/**
 * The bench of `?standRise=path`: flat water, a surfer pops up at 10 m/s and holds what each row says, today's rise beside the path.
 *
 *   npx rolldown docs/research/stability/one-rise/tools/bench.ts -o <out>/bench.mjs --format esm --platform node
 *   ADDRESS=<a file with the game's address> node <out>/bench.mjs [table|trace|tap|paces|press|later|dip|picture|turn|nose|why|level|bump|feet|same] [names, comma separated]
 *
 * `table`: line 2 of ../REGISTRATION.md, from 0.2 s until the path ends (today's: to the same moment). `trace`: the rows named, step by step. `paces`: the table's worst and mean figures for other
 * constants of the path. `press`: R2 pressed after the path has ended. `later`: the presses and Snap long after the stand.
 * `tap`: L2 only tapped, and L2 in the middle of the rise with R2 held: the push, and the greatest change of the body's vertical speed from one step to the next, in 1/60 s and in the solver's own step.
 * `turn`: the stick over early, still on flat water.
 * `nose`: the stick held 2 s, to either side (`right@` is the stick to the board's right), at 6 and at 10 m/s: the nose, the lean, what the surfer has as the stick goes over, and when the quicker lean acts.
 * `PULL=3` with it pulls the board along by up to 3 m/s^2 to keep its speed, as a wave does: without it the board slows down in the turn and the surfer falls within a second and a half.
 * `why`: the same turn ten times over (five speeds, both sides) and its means, then with one difference at a time taken away, in the tool only.
 * `level`: how fast the body goes along and across the board. `bump`: the board gets 10 cm/s upward and loses them a tenth of a second later.
 * `feet`: every tenth of a second, where the balance wants the feet's centre, and what goes with it.
 * `dip`: how far the front pump takes the body down. `picture`: the body's height as the balance has it beside the true one. `same`: one line for every number of every ride of today's rise, to
 * lay beside another build's. `PATHS={"rising":3}` tries other constants of `RISE_PATH`.
 * The push is `contact.force`, the mean over a step of 1/60 s, in body weights; the least and the greatest of the solver's own steps stand in brackets in the trace.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from '../../../../../src/physics/RideSession';
import { RISE_PATH } from '../../../../../src/physics/risePath';
import { AttachedRider } from '../../../../../src/physics/AttachedRider';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const EPS = 1e-9;
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld', 'waterPicture', 'legPace', 'standRise',
  'balanceKnees', 'comeUp', 'leanIn', 'slowBoard', 'backFoot'];
export function options(address: string, more: Record<string, string> = {}): RideSessionOptions {
  const asked = new URLSearchParams(address);
  const o: Record<string, string> = {};
  for (const key of KEYS) if (asked.get(key)) o[key] = asked.get(key)!;
  return { ...o, ...more } as RideSessionOptions;
}
type Keys = Partial<RideInput>;
export type Hands = (t: number) => Keys;
const ramp = (t: number, at: number, over: number): number => (t < at - EPS ? 0 : over > 0 ? Math.min(1, (t - at + STEP) / over) : 1);
/** `L2`, `R2`, `Snap` with `@at` or `@at/over`; `R2off@0.5`, `L2off@0.4`; `own@0.3`: the pump; `front@0.3`; `foot@0.6/0.8`: held that long; `stick@0.2/1`, `right@` to the other side; joined by `+`. */
export function hands(name: string): Hands {
  const parts = name.split('+').map((q) => {
    const [key, when = '0'] = q.split('@');
    const [at, over = 0] = when.split('/').map(Number);
    return { key, at, over };
  });
  return (t) => {
    const k: Keys = {};
    let [c, r, s] = [0, 0, 0];
    for (const { key, at, over } of parts) {
      if (key === 'L2') c = Math.max(c, ramp(t, at, over));
      if (key === 'R2') r = Math.max(r, ramp(t, at, over));
      if (key === 'Snap') s = Math.max(s, ramp(t, at, over));
      if (key === 'L2off') c = Math.min(c, 1 - ramp(t, at, over));
      if (key === 'R2off') r = Math.min(r, 1 - ramp(t, at, over));
      if (key === 'own') r = Math.max(r, (t >= at - EPS && t < 1.2 - EPS) || (t >= 1.5 - EPS && (t - 1.5 + EPS) % 1.3 < 1) ? 1 : 0);
      if (key === 'press') r = Math.max(r, t >= at - EPS && t < at + over - EPS ? 1 : 0);
      if (key === 'front' && Math.abs(t - at) < STEP / 2) k.frontPump = true;
      if (key === 'foot' && t >= at - EPS && t < at + over - EPS) k.backFoot = true;
      if ((key === 'stick' || key === 'right') && t >= at - EPS && t < at + (over || 9) - EPS) k.steer = key === 'stick' ? 1 : -1;
    }
    return { ...k, crouch: c, compress: r, snap: s };
  };
}
export interface Row {
  t: number; push: number; least: number; most: number;
  /** The body's middle over the feet, along the leg, and its speed there; the pose's height and rate; the legs' fold; the depth held. */
  y: number; v: number; pose: number; rate: number; fold: number; held: number;
  live: boolean; all: number[]; speed: number; lean: number;
  /** The leg's load and the path's acceleration, body weights. */
  load: number; a: number;
  /** The pose's rates across and along the board, m/s, and how much of the way to their edge the feet have left, 0 to 1. */
  across: number; along: number; margin: number;
  /** The least margin of the solver's own steps, where the balance wants the feet's centre across the board, a share of the way from the middle to the feet's edge, how much of the grip is used, and the lean asked for, degrees. */
  tight: number; centre: number; grip: number; asked: number;
  /** The board's roll toward its left rail, degrees. */
  roll: number;
  /** The body's vertical speed, m/s, and the most it changed from one of the solver's own steps to the next. */
  up: number; jolt: number;
}
/** What the tool may do to the surfer: once they stand, and before each step of 1/60 s. */
interface Meddle { stands?: (rider: Any, session: RideSession) => void; before?: (t: number, rider: Any, session: RideSession) => void }
/** The board's roll about its own heading, degrees, + with the left rail down: the way a stick to the left leans it. */
const rollOf = (board: Any): number => {
  const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation).setY(0).normalize();
  const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
  return Math.atan2(up.dot(new Vector3(nose.z, 0, -nose.x)), up.y) * 57.29577951308232;
};
export function ride(o: RideSessionOptions, h: Hands, seconds = 3, bump = Number.NaN, speed = Number(process.env.SPEED ?? 10), meddle: Meddle = {}): { rows: Row[]; rider: Any; session: RideSession } {
  const water = new PlaneWater();
  const session = new RideSession(o);
  session.place({ x: 0, z: 0, heading: 0, speed, phase: 'prone' }, water);
  const rider: Any = session.rider;
  const step = (keys: Keys, popUp = false): void => session.step(STEP, water, { paddle: false, steer: 0, popUp, ...keys });
  step({}, true);
  for (let n = 0; rider.phase !== 'standing' && n < 200; n += 1) step({});
  let [least, most, tight, jolt, speedUp] = [Infinity, -Infinity, 1, 0, rider.velocity.y as number];
  const finish = AttachedRider.prototype.finish;
  rider.finish = function (this: Any, dt: number, board: Any): void { finish.call(this, dt, board); least = Math.min(least, this.captureLoad); most = Math.max(most, this.captureLoad); tight = Math.min(tight, this.rawMargin); jolt = Math.max(jolt, Math.abs(this.velocity.y - speedUp)); speedUp = this.velocity.y; };
  meddle.stands?.(rider, session);
  const pull = Number(process.env.PULL ?? 0);
  const rows: Row[] = [];
  for (let n = 0; n < Math.round(seconds / STEP); n += 1) {
    meddle.before?.(n * STEP, rider, session);
    if (pull > 0) {
      // A wave's pull: along the nose, no harder than this, m/s^2, and only up to the speed at the start.
      const nose = new Vector3(0, 0, 1).applyQuaternion(session.board.orientation).setY(0).normalize();
      const by = Math.max(0, Math.min(pull * STEP, speed - session.board.velocity.dot(nose)));
      session.board.velocity.addScaledVector(nose, by);
      rider.velocity.addScaledVector(nose, by);
    }
    [least, most, tight, jolt] = [Infinity, -Infinity, 1, 0];
    const { board } = session;
    if (Math.abs(n * STEP - bump) < STEP / 2) board.velocity.y += 0.1;
    if (Math.abs(n * STEP - bump - 0.1) < STEP / 2) board.velocity.y -= 0.1;
    step(h(n * STEP));
    const f = rider.contact.force;
    rows.push({
      t: (n + 1) * STEP, up: rider.velocity.y, jolt, push: Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81), least, most, y: rider.leg.height + rider.leg.extension, v: rider.legRateAfter + rider.postureRate.y, pose: rider.leg.height,
      rate: rider.postureRate.y, fold: -rider.leg.rest, held: rider.heldDepth, live: Boolean(rider.risePath?.live), load: rider.legLoad / rider.mass / 9.81, a: (rider.risePath?.a ?? 0) / 9.81, across: rider.postureRate.x, along: rider.postureRate.z, margin: rider.rawMargin, tight, centre: (rider.desiredCop.x - (rider.support.xMin + rider.support.xMax) / 2) / ((rider.support.xMax - rider.support.xMin) / 2), grip: rider.frictionUsed, asked: rider.leanAsked * 57.29577951308232, roll: rollOf(board), speed: board.velocity.length(), lean: rider.bank.angle * 57.29577951308232,
      all: [rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), ...rider.parts, rider.leg.rest, rider.leg.extension],
    });
    if (!rider.attached) break;
  }
  return { rows, rider, session };
}
export const NAMES = [
  'none', 'L2', 'L2@0.2', 'L2@0.2/0.2', 'L2@0.5', 'L2@0.5/0.2',
  'R2@0.1', 'R2@0.1/0.2', 'R2@0.2', 'R2@0.2/0.2', 'R2@0.3', 'R2@0.3/0.2', 'R2@0.5', 'R2@0.5/0.2',
  'L2+R2@0.2', 'L2+R2@0.2/0.2', 'L2+R2@0.3', 'L2+R2@0.3/0.2', 'L2+R2@0.6', 'L2+R2@0.6/0.2',
  'L2+R2@0.2+R2off@0.5', 'L2+R2@0.3+R2off@0.5', 'L2+L2off@0.4',
  'L2+own@0.3', 'L2+own@0.6', 'own@0.3', 'own@0.6',
  'front@0.3', 'front@0.7', 'L2+front@0.3', 'L2+front@0.7', 'foot@0.6/0.8', 'L2+foot@0.6/0.8', 'Snap@0.3', 'L2+Snap@0.3',
  'R2@0.2+L2@0.3', 'R2@0.2+L2@0.4', 'R2@0.2+L2@0.6', 'L2+R2@0.2+L2off@0.4', 'L2+Snap',
];
/** Crouch only tapped: held from the stand and let go again, with nothing else, with Compress and with the pump from 0.3 s on. */
const TAPS = ['', '+R2@0.3', '+own@0.3'].flatMap((then) => [0.2, 0.3, 0.4].map((until) => `L2+L2off@${until}${then}`));
const span = (rows: Row[], from: number, to: number): [number, number] => {
  const all = rows.filter((row) => row.t >= from - EPS && row.t <= to + EPS).map((row) => row.push);
  return [Math.min(...all), Math.max(...all)];
};
const two = ([a, b]: [number, number]): string => `${a.toFixed(2)} to ${b.toFixed(2)}`;
/** The first moment from which the body stays within 2 cm of the stance held for 0.4 s. */
const low = (rows: Row[], tall: number): string => {
  const near = (row: Row): boolean => Math.abs(row.y - (tall - row.held)) < 0.02;
  const n = rows.findIndex((row, i) => row.t > 0.1 && rows.slice(i, i + 24).every(near));
  return n < 0 ? '-' : rows[n].t.toFixed(2);
};
/** Where the nose points, degrees, + to the left. */
const noseOf = (row?: Row): number => { if (!row) return Number.NaN; const [x, y, z, w] = row.all.slice(4, 8); return Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * 57.29577951308232; };
/** A turn with the stick over from `stick` on, to the `side` it goes: the nose 1, 1.5 and 2 s after it, the lean 0.3 and 0.6 s after it, what there was just before it, the lean asked for, and from when the lean asked for goes out quicker than the game's old pace. */
function turned(rows: Row[], stick: number, side: number): { nose: number[]; lean: number[]; at: number[]; asked: number[]; quick: number[]; margin: number; down: string } {
  const row = (t: number): Row | undefined => rows[Math.round(t / STEP) - 1];
  const before = row(stick);
  const start = noseOf(before);
  // The whole turn, past half a circle too.
  let [way, last] = [0, start];
  const ways = rows.map((r) => { const now = noseOf(r); if (r.t > stick + EPS) way += ((now - last + 540) % 360) - 180; last = now; return way; });
  const quick = rows.filter((r, n) => n > 0 && r.t > stick && side * (r.asked - rows[n - 1].asked) > 1.4 * 57.29577951308232 * STEP * 1.02);
  const still = rows.findIndex((r, n) => r.t > 0.8 - EPS && n > 0 && Math.abs(r.fold - rows[n - 1].fold) < 0.15 * STEP);
  const end = rows[rows.length - 1];
  return {
    nose: [1, 1.5, 2].map((t) => (row(stick + t) ? side * ways[Math.round((stick + t) / STEP) - 1] : Number.NaN)), lean: [0.3, 0.6].map((t) => side * (row(stick + t)?.lean ?? Number.NaN)),
    at: before ? [side * before.lean, side * before.roll, (before.y - tallest) * 100, before.v, before.push, before.speed] : [], asked: [0.3, 0.6].map((t) => side * (row(stick + t)?.asked ?? Number.NaN)),
    quick: [rows[still]?.t ?? Number.NaN, quick[0]?.t ?? Number.NaN], margin: Math.min(...rows.filter((r) => r.t > stick && r.t < stick + 1 + EPS).map((r) => r.margin)), down: end.all[0] ? 'up' : `down ${end.t.toFixed(2)}`,
  };
}
/** The lean asked for, once a step of the solver, written down (`into`) or taken from another ride (`from`). */
const askedBy = (rider: Any, into?: number[], from?: number[]): void => {
  let [value, n] = [rider.leanAsked as number, 0];
  Object.defineProperty(rider, 'leanAsked', { configurable: true, get: () => value, set: (v: number) => { value = from?.[n] ?? v; n += 1; into?.push(value); } });
};
/** What a surfer has at one moment, apart from the turn itself: the board's height, its speeds, the body's height over the feet and how fast it goes, the legs' fold and the load. */
interface State { y: number; heave: number; speed: number; body: number; goes: number; rest: number; restRate: number; load: number; lean: number }
const goesUp = (rider: Any, board: Any): number => { const r = rider.position.clone().sub(board.centerOfMass); const under = new Vector3().crossVectors(board.angularVelocity, r).add(board.velocity); return rider.velocity.clone().sub(under).dot(rider.up); };
const stateOf = (rider: Any, { board }: Any): State => ({ y: board.position.y, heave: board.velocity.y, speed: board.velocity.z, body: rider.position.clone().sub(rider.target).dot(rider.up), goes: goesUp(rider, board), rest: rider.leg.rest, restRate: rider.restRate, load: rider.legLoad, lean: rider.bank.angle });
/** Gives a surfer another's heights (`legs`), or the other's speed (`speed`), and changes nothing else. */
function give(rider: Any, session: Any, to: State, what: 'legs' | 'speed'): void {
  const { board } = session;
  if (what === 'speed') { const by = to.speed - board.velocity.z; board.velocity.z += by; rider.velocity.z += by; return; }
  // A path that still carries the body would bring its own fold back.
  rider.risePath.end();
  const now = stateOf(rider, session);
  board.position.y += to.y - now.y; rider.position.y += to.y - now.y;
  board.velocity.y += to.heave - now.heave; rider.velocity.y += to.heave - now.heave;
  rider.position.addScaledVector(rider.up, to.body - now.body);
  rider.velocity.addScaledVector(rider.up, to.goes - now.goes);
  rider.leg.rest = to.rest; rider.restRate = to.restRate; rider.legLoad = to.load;
}
/** The riding stance's height, m. */
let tallest = 0;
function main(): void {
  if (process.env.PATHS) Object.assign(RISE_PATH, JSON.parse(process.env.PATHS));
  const address = readFileSync(process.env.ADDRESS!, 'utf8').trim();
  const [mode = 'table', only] = process.argv.slice(2);
  const names = only ? only.split(',') : NAMES;
  const form = process.env.FORM ?? 'path';
  // The press of the back foot isn't in the owner's address: with it, in both arms.
  const arms = (name: string): RideSessionOptions[] => {
    const foot = name.includes('foot') ? { backFoot: 'press' } : {};
    return [options(address, foot), options(address, { ...foot, standRise: form })];
  };
  const still = ride(options(address), () => ({}));
  const tall = still.rider.leg.height as number;
  tallest = tall;
  if (process.env.SAY) console.log(`the solver's step ${still.rider.substep.toFixed(6)} s, mass ${still.rider.mass}, k ${still.rider.legStiffness}, c ${still.rider.legDamping.toFixed(1)}, riding stance ${tall.toFixed(4)} m`);
  if (mode === 'table') {
    for (const name of names) {
      const [today, now] = arms(name).map((o) => ride(o, hands(name)));
      const live = now.rows.filter((row) => row.live);
      const end = live.length ? live[live.length - 1].t + STEP : 1.2;
      const ups = (rows: Row[]): string => Math.max(...rows.filter((row) => row.t > 0.05).map((row) => row.rate)).toFixed(2);
      const down = (rows: Row[]): string => (rows[rows.length - 1].all[0] ? '-' : rows[rows.length - 1].t.toFixed(2));
      console.log(`${name.padEnd(22)}| ${two(span(today.rows, 0.2, end))} | ${two(span(now.rows, 0.2, end))} | low ${low(today.rows, tall)} | ${low(now.rows, tall)} | ends ${live.length ? end.toFixed(2) : '-'}`
        + ` | 0.3 s after ${two(span(now.rows, end, end + 0.3))} (today ${two(span(today.rows, end, end + 0.3))}) | pose at most ${ups(today.rows)}, ${ups(now.rows)} m/s | down ${down(today.rows)} ${down(now.rows)}`);
    }
  } else if (mode === 'tap') {
    for (const name of only ? names : [...TAPS, 'R2@0.2+L2@0.3', 'R2@0.2+L2@0.4', 'R2@0.2+L2@0.6']) {
      const [today, now] = arms(name).map((o) => ride(o, hands(name), 1.5).rows);
      const live = now.filter((row) => row.live);
      const end = live.length ? live[live.length - 1].t + STEP : 1.5;
      const cell = (rows: Row[]): string => {
        let [by, when, own, at, far] = [0, 0, 0, 0, 0];
        rows.forEach((row, n) => {
          if (n === 0 || row.t < 0.2 - EPS) return;
          const change = Math.abs(row.up - rows[n - 1].up);
          if (change > by) [by, when] = [change, row.t];
          if (row.jolt > own) [own, at] = [row.jolt, row.t];
          far = Math.max(far, Math.abs(row.y - rows[n - 1].y));
        });
        return `push to 1.5 s ${two(span(rows, 0.2, 1.5))}, to the path's end ${two(span(rows, 0.2, end))} | speed by ${by.toFixed(3)} m/s in 1/60 s at ${when.toFixed(2)}, ${own.toFixed(4)} in one step at ${at.toFixed(2)} | height by ${(far * 100).toFixed(2)} cm in 1/60 s`;
      };
      const same = now.length === today.length && now.every((row, n) => row.all.every((v, k) => Object.is(v, today[n].all[k])));
      console.log(`${name}\n  today ${cell(today)}\n  new   ${cell(now)}\n  ${live.length ? `path ${(live[0].t - STEP).toFixed(2)} to ${end.toFixed(2)} s` : 'no path'}${same ? ', today in every number' : ''}`);
    }
  } else if (mode === 'paces') {
    const own = { ...RISE_PATH };
    // The rows in which a path begins, and no press of its own that may leave the band.
    const rows = names.filter((name) => /L2/.test(name) && !/front|foot|Snap/.test(name) && ride(arms(name)[1], hands(name), 1).rows.some((row) => row.live));
    for (const more of JSON.parse(process.env.VARIANTS ?? '[{}]') as Record<string, number>[]) {
      Object.assign(RISE_PATH, own, more);
      let [least, most, after, over, high, out] = [9, 0, 9, 0, 0, 0];
      const [lows, ends, quick]: number[][] = [[], [], []];
      let worst = '';
      for (const name of rows) {
        const all = ride(arms(name)[1], hands(name), 2.2).rows;
        const live = all.filter((row) => row.live);
        const end = live[live.length - 1].t + STEP;
        const [a, b] = span(all, 0.2, end);
        if (a < least) { least = a; worst = name; }
        most = Math.max(most, b);
        if (a < 0.78 || b > 1.27) out += 1;
        [after, over] = [Math.min(after, span(all, end, end + 0.3)[0]), Math.max(over, span(all, end, end + 0.3)[1])];
        lows.push(Number(low(all, tall)));
        ends.push(end);
        high = Math.max(high, ...all.map((row) => row.y - tall));
        quick.push(Math.max(...all.slice(12).map((row, n) => Math.abs(row.push - all[n + 11].push))));
      }
      const mean = (v: number[]): string => { const real = v.filter((x) => !Number.isNaN(x)); return (real.reduce((s, x) => s + x, 0) / real.length).toFixed(2); };
      console.log(`${JSON.stringify(more).padEnd(40)}| push ${two([least, most])} (least in ${worst}) | ${out} of ${rows.length} rows out by over 0.02 | 0.3 s after ${two([after, over])} | low at ${mean(lows)} s | ends ${mean(ends)}, last ${Math.max(...ends).toFixed(2)} | over the riding stance ${(high * 100).toFixed(1)} cm | the push changes by at most ${Math.max(...quick).toFixed(2)} in 1/60 s, ${mean(quick)} in the mean row`);
    }
    Object.assign(RISE_PATH, own);
  } else if (mode === 'later') {
    for (const press of ['front@', 'foot@', 'Snap@', 'R2@']) for (const hold of ['none', 'L2']) {
      const name = `${hold}+${press}1.6${press === 'foot@' ? '/0.8' : ''}`;
      const cells = arms(name).map((o) => two(span(ride(o, hands(name), 2.4).rows, 1.6, 2.4)));
      console.log(`${name.padEnd(22)}| from 1.6 to 2.4 s ${cells[0]} | ${cells[1]}`);
    }
  } else if (mode === 'press') {
    // R2 for 0.4 s on top of what is held, long after the path has ended: the push and how far the body goes down and comes up again.
    for (const name of only ? names : ['L2', 'L2@0.2', 'L2@0.5', 'L2+R2@0.2+R2off@0.5']) for (const at of [1.6, 1.8]) {
      const [today, now] = arms(name).map((o) => ride(o, hands(`${name}+press@${at}/0.4`), 2.5));
      const from = Math.round(at / STEP);
      const part = (r: { rows: Row[] }): Row[] => r.rows.slice(from, from + 45);
      const [a, b] = [part(today), part(now)];
      const apart = Math.max(...a.map((row, n) => Math.abs(row.push - (b[n]?.push ?? 9))));
      const goes = (rows: Row[]): string => { const least = Math.min(...rows.map((row) => row.y)); const after = rows.slice(rows.findIndex((row) => row.y === least)); return `${((rows[0].y - least) * 100).toFixed(1)} down, ${((Math.max(...after.map((row) => row.y)) - least) * 100).toFixed(1)} up`; };
      const live = now.rows.filter((row) => row.live);
      console.log(`${name.padEnd(22)}R2 at ${at} | ${two([Math.min(...a.map((r) => r.push)), Math.max(...a.map((r) => r.push))])} | ${two([Math.min(...b.map((r) => r.push)), Math.max(...b.map((r) => r.push))])} | apart at most ${apart.toFixed(3)} | body, cm: ${goes(a)} | ${goes(b)} | the path ended at ${live.length ? (live[live.length - 1].t + STEP).toFixed(2) : '-'}`);
    }
  } else if (mode === 'dip') {
    for (const name of only ? names : ['none', 'L2', 'L2@0.2', 'R2@0.2']) for (const at of [0.3, 0.7]) {
      const cells = arms(name).map((o) => {
        const [plain, pumped] = [ride(o, hands(name), 1.8).rows, ride(o, hands(`${name}+front@${at}`), 1.8).rows];
        const by = pumped.map((row, n) => (row.y - (plain[n]?.y ?? row.y)) * 100);
        const live = pumped.filter((row) => row.live);
        return `${Math.min(...by).toFixed(1)} cm at ${(by.indexOf(Math.min(...by)) * STEP + STEP).toFixed(2)} s, push ${two(span(pumped, at, at + 0.8))}${live.length ? `, ends ${(live[live.length - 1].t + STEP).toFixed(2)}` : ''}`;
      });
      console.log(`${name.padEnd(10)} front pump at ${at} | ${cells.join(' | ')}`);
    }
  } else if (mode === 'picture') {
    for (const name of names) {
      const cells = arms(name).map((o) => {
        const { rows } = ride(o, hands(name), 2);
        const by = rows.filter((row) => row.t > 0.1 - EPS && row.t < 1.2 + EPS).map((row) => (tall - row.fold - row.y) * 100);
        // The quick lean waits for legs that go slower than 15 cm/s, from 0.8 s after the stand.
        const still = rows.findIndex((row, n) => row.t > 0.8 - EPS && Math.abs(row.fold - rows[n - 1].fold) < 0.15 * STEP);
        return `at most ${Math.max(...by).toFixed(0)} cm too high, ${(-Math.min(...by)).toFixed(0)} too low, ${(by.reduce((s, v) => s + Math.abs(v), 0) / by.length).toFixed(1)} in the mean, legs still at ${rows[still]?.t.toFixed(2) ?? '-'}, the pose ${((tall - rows[Math.round(1.2 / STEP) - 1].pose) * 100).toFixed(1)} cm from its top at 1.2 s`;
      });
      console.log(`${name.padEnd(22)}| ${cells.join(' | ')}`);
    }
  } else if (mode === 'turn') {
    for (const stick of [0.2, 0.5, 1]) for (const hold of only ? names : ['none', 'L2', 'L2@0.2', 'R2@0.2', 'R2@0.5', 'L2+R2@0.2', 'L2+R2@0.6', 'L2+R2@0.2+R2off@0.5']) {
      const cells = arms(hold).map((o) => {
        const { rows } = ride(o, hands(`${hold}+stick@${stick}`));
        const at = (t: number): Row | undefined => rows[Math.round(t / STEP) - 1];
        const live = rows.filter((row) => row.live);
        const last = rows[rows.length - 1];
        // The push beside the weight as the lean makes it.
        const by = rows.filter((row) => row.t > 0.2 - EPS && row.t < 1.2 + EPS).map((row) => row.push * Math.cos(row.lean / 57.29577951308232));
        return `push ${two(span(rows, 0.2, 1.2))}, by the lean ${two([Math.min(...by), Math.max(...by)])}, lean ${[0.5, 1, 1.5].map((t) => Math.abs(at(t)?.lean ?? Number.NaN).toFixed(0)).join(' ')}, nose ${[1, 1.5, 2].map((t) => noseOf(at(stick + t)).toFixed(0)).join(' ')}, low ${low(rows, tall)}, ${last.all[0] ? 'up' : `down ${last.t.toFixed(2)}`}${live.length ? `, ends ${(live[live.length - 1].t + STEP).toFixed(2)}` : ''}`;
      });
      console.log(`${`${hold}, stick ${stick}`.padEnd(32)}| ${cells.join(' | ')}`);
    }
  } else if (mode === 'nose') {
    const holds = only ? names : ['R2@0.2', 'L2', 'L2+R2@0.3'];
    for (const speed of [10, 6]) for (const hold of holds) for (const stick of [0.2, 0.5, 1]) for (const [key, side] of [['stick', 1], ['right', -1]] as const) {
      const cells = arms(hold).map((o) => turned(ride(o, hands(`${hold}+${key}@${stick}/2`), stick + 2.2, Number.NaN, speed).rows, stick, side));
      const [a, b] = cells;
      const say = (c: typeof a): string => `nose ${c.nose.map((v) => v.toFixed(0)).join(' ')} | lean ${c.lean.map((v) => v.toFixed(0)).join(' ')} | at the stick: lean ${c.at[0].toFixed(1)}, roll ${c.at[1].toFixed(1)}, body ${c.at[2].toFixed(1)} cm, going ${c.at[3].toFixed(2)} m/s, push ${c.at[4].toFixed(2)}, ${c.at[5].toFixed(1)} m/s | asked ${c.asked.map((v) => v.toFixed(0)).join(' ')} | quicker from ${c.quick.map((v) => v.toFixed(2)).join(', ')} | margin ${c.margin.toFixed(2)} | ${c.down}`;
      console.log(`${speed} m/s ${hold}, ${key} ${stick}`.padEnd(36) + `| less by ${a.nose.map((v, n) => (v - b.nose[n]).toFixed(1)).join(' ')}, lean ${a.lean.map((v, n) => (v - b.lean[n]).toFixed(1)).join(' ')}\n    today ${say(a)}\n    path  ${say(b)}`);
    }
  } else if (mode === 'why') {
    // The same turn ten times: five speeds round the one asked for, the stick to either side. One turn alone is no finer than some degrees: to the two sides, which are mirror images, the nose comes round by up to 5 degrees apart.
    type Turn = ReturnType<typeof turned>;
    const TEN = [-0.4, -0.2, 0, 0.2, 0.4].flatMap((by) => ([['stick', 1], ['right', -1]] as const).map(([key, side]) => ({ by, key, side })));
    const ten = (o: RideSessionOptions, hold: string, stick: number, speed: number, meddle: (n: number) => Meddle = () => ({})): Turn[] =>
      TEN.map(({ by, key, side }, n) => turned(ride(o, hands(`${hold}+${key}@${stick}/2`), stick + 2.2, Number.NaN, speed + by, meddle(n)).rows, stick, side));
    const real = (all: number[]): number[] => all.filter((v) => !Number.isNaN(v));
    const mean = (all: number[]): number => real(all).reduce((sum, v) => sum + v, 0) / real(all).length;
    /** The mean of the pairs in which both still stand, and how far it is off by chance. */
    const pairs = (a: number[], b: number[]): string => { const by = real(a.map((v, n) => v - b[n])); const m = mean(by); return by.length < 3 ? `- (${by.length})` : `${m.toFixed(1)}±${Math.sqrt(by.reduce((sum, v) => sum + (v - m) ** 2, 0) / (by.length - 1) / by.length).toFixed(1)}${by.length < 10 ? ` (${by.length})` : ''}`; };
    for (const speed of JSON.parse(process.env.SPEEDS ?? '[10]') as number[]) for (const hold of only ? names : ['R2@0.2', 'L2', 'L2+R2@0.3']) for (const stick of JSON.parse(process.env.STICKS ?? '[0.2,0.5,1]') as number[]) {
      const [today, now] = arms(hold);
      const asked: Record<string, number[]> = {};
      const states: Record<string, State> = {};
      const write = (who: string) => (n: number): Meddle => ({
        stands: (rider) => askedBy(rider, asked[`${who}${n}`] = []),
        before: (t, rider, session) => { if (Math.abs(t - stick) < STEP / 2) states[`${who}${n}`] = stateOf(rider, session); },
      });
      const base = ten(today, hold, stick, speed, write('today'));
      const path = ten(now, hold, stick, speed, write('path'));
      const say = (name: string, all: Turn[]): void => console.log(`  ${name.padEnd(6)}| nose ${[0, 1, 2].map((n) => mean(all.map((v) => v.nose[n])).toFixed(0)).join(' ')} | lean ${[0, 1].map((n) => mean(all.map((v) => v.lean[n])).toFixed(1)).join(' ')}, asked ${[0, 1].map((n) => mean(all.map((v) => v.asked[n])).toFixed(0)).join(' ')} | at the stick: lean ${mean(all.map((v) => Math.abs(v.at[0]))).toFixed(2)}, roll ${mean(all.map((v) => Math.abs(v.at[1]))).toFixed(2)}, body ${mean(all.map((v) => v.at[2])).toFixed(1)} cm, going ${mean(all.map((v) => v.at[3])).toFixed(2)} m/s, push ${mean(all.map((v) => v.at[4])).toFixed(2)}, ${mean(all.map((v) => v.at[5])).toFixed(1)} m/s | the quicker lean may act from ${mean(all.map((v) => v.quick[0])).toFixed(2)}, acts from ${mean(all.map((v) => v.quick[1])).toFixed(2)} | least margin ${mean(all.map((v) => v.margin)).toFixed(2)} | down ${all.filter((v) => v.down !== 'up').length} of 10`);
      console.log(`\n${speed} m/s, ${hold}, the stick from ${stick} s`);
      say('today', base); say('path', path);
      const same = (who: string) => (n: number): Meddle => ({ stands: (rider) => askedBy(rider, undefined, asked[`${who}${n}`]) });
      const given = (who: string, what: 'legs' | 'speed') => (n: number): Meddle => ({ before: (t, rider, session) => { if (Math.abs(t - stick) < STEP / 2) give(rider, session, states[`${who}${n}`], what); } });
      const slow = (o: RideSessionOptions): RideSessionOptions => { const { leanIn: _, ...rest } = o; return rest; };
      const all: [string, Turn[], Turn[]][] = [['as they are', base, path], ["the path's surfer asks for today's lean", base, ten(now, hold, stick, speed, same('today'))], ['neither has the quicker lean', ten(slow(today), hold, stick, speed), ten(slow(now), hold, stick, speed)]];
      if (stick > 0.2) all.push(["the path's surfer gets today's speed", base, ten(now, hold, stick, speed, given('today', 'speed'))]);
      // With the pose up in both, the rest of what differs is the legs and the board's own height.
      if (stick >= 1) all.push(["the path's surfer gets today's legs", base, ten(now, hold, stick, speed, given('today', 'legs'))], ["today's surfer gets the path's legs", ten(today, hold, stick, speed, given('path', 'legs')), path]);
      console.log('  less with the path, degrees            | nose after 1, 1.5, 2 s | lean after 0.3, 0.6 s');
      for (const [name, a, b] of all) console.log(`  ${name.padEnd(39)}| ${[0, 1, 2].map((n) => pairs(a.map((v) => v.nose[n]), b.map((v) => v.nose[n]))).join('  ')} | ${[0, 1].map((n) => pairs(a.map((v) => v.lean[n]), b.map((v) => v.lean[n]))).join('  ')}`);
    }
  } else if (mode === 'level') {
    const { rider } = ride(options(address), () => ({}), STEP);
    const way = (k: number): number => { let [a, b, m] = [0, 0, 0]; const mass: number[] = rider.partMasses; const pose = still.rider.parts as Float64Array; for (let i = 0; i < mass.length; i += 1) { a += mass[i] * rider.fromParts[i * 3 + k]; b += mass[i] * pose[i * 3 + k]; m += mass[i]; } return ((b - a) / m) * 100; };
    console.log(`from the landing crouch to the riding stance, cm: across ${way(0).toFixed(1)}, up ${way(1).toFixed(1)}, along ${way(2).toFixed(1)}`);
    for (const name of only ? names : ['none', 'L2', 'L2@0.2', 'L2@0.5', 'L2+R2@0.2', 'L2+R2@0.3', 'L2+stick@0.2', 'L2+R2@0.3+stick@0.2']) {
      const cells = arms(name).map((o) => {
        const rows = ride(o, hands(name), 1.2).rows.filter((row) => row.t > 0.05);
        const fast = (key: 'across' | 'along'): string => (Math.max(...rows.map((row) => Math.abs(row[key]))) * 100).toFixed(1);
        const first = rows.filter((row) => row.t < 1 + EPS).map((row) => row.margin);
        return `across ${fast('across')}, along ${fast('along')} cm/s, margin ${Math.min(...first).toFixed(2)} least, ${(first.reduce((s, v) => s + v, 0) / first.length).toFixed(2)} mean, push ${two(span(rows, 0.2, 1.2))}`;
      });
      console.log(`${name.padEnd(20)}| today ${cells[0]} | the path ${cells[1]}`);
    }
  } else if (mode === 'bump') {
    for (const name of only ? names : ['L2', 'L2@0.2', 'L2@0.5', 'L2+R2@0.3']) for (const at of [0.3, 0.6]) {
      const cells = arms(name).map((o) => {
        const [plain, bumped] = [ride(o, hands(name), 1.8).rows, ride(o, hands(name), 1.8, at).rows];
        const off = bumped.map((row, n) => (row.y - plain[n].y) * 100).slice(Math.round(at / STEP));
        const most = off.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
        const back = off.length - [...off].reverse().findIndex((v) => Math.abs(v) > 0.5);
        const by = bumped.map((row, n) => Math.abs(row.push - plain[n].push)).slice(Math.round(at / STEP));
        return `push ${two(span(bumped, Math.max(0.2, at), at + 0.5))} (without ${two(span(plain, Math.max(0.2, at), at + 0.5))}), changed by at most ${Math.max(...by).toFixed(2)}, body off by at most ${most.toFixed(1)} cm, within 0.5 after ${Math.abs(most) > 0.5 ? (back * STEP).toFixed(2) : '0.00'} s`;
      });
      console.log(`${name.padEnd(12)}bump at ${at} | ${cells.join(' | ')}`);
    }
  } else if (mode === 'feet') {
    for (const name of only ? names : ['R2@0.2+stick@0.2', 'L2+R2@0.2+stick@0.2', 'L2+stick@0.2']) {
      const [today, now] = arms(name).map((o) => ride(o, hands(name), 1.6).rows);
      console.log(`\n${name}: s | margin (least of the step) | feet's centre, share of the way to the edge | lean, asked | push, load | body, pose, fold, cm | grip, speed || the same with the path`);
      const cell = (row?: Row): string => (row ? `${row.margin.toFixed(2)} (${row.tight.toFixed(2)}) | ${row.centre.toFixed(2)} | ${row.lean.toFixed(0)}, ${row.asked.toFixed(0)} | ${row.push.toFixed(2)}, ${row.load.toFixed(2)} | ${((row.y - tall) * 100).toFixed(1)}, ${((row.pose - tall) * 100).toFixed(1)}, ${(-row.fold * 100).toFixed(1)} | ${row.grip.toFixed(2)}, ${row.speed.toFixed(1)}` : '-');
      for (let k = 2; k <= 15; k += 1) console.log(`${(k / 10).toFixed(1)} | ${cell(today[k * 6 - 1])} || ${cell(now[k * 6 - 1])}`);
    }
  } else if (mode === 'same') {
    for (const name of names) {
      const { rows } = ride(arms(name)[0], hands(name), 2.5);
      const bits = createHash('sha256');
      for (const row of rows) bits.update(new Uint8Array(new Float64Array(row.all).buffer));
      console.log(`${name.padEnd(22)} ${rows.length} steps, ${rows.length * rows[0].all.length} numbers ${bits.digest('hex').slice(0, 24)}`);
    }
  } else if (mode === 'trace') {
    for (const name of names) {
      const [today, now] = arms(name).map((o) => ride(o, hands(name)));
      console.log(`\n${name}: s | push (least most) | body, cm from the riding stance | speed | pose | its rate | fold | held || the same with the path`);
      const cell = (row?: Row): string => (row ? `${row.push.toFixed(2)} (${row.least.toFixed(2)} ${row.most.toFixed(2)}) y ${((row.y - tall) * 100).toFixed(1)} v ${row.v.toFixed(2)} P ${((row.pose - tall) * 100).toFixed(1)} P' ${row.rate.toFixed(2)} fold ${(row.fold * 100).toFixed(1)} held ${(row.held * 100).toFixed(0)} load ${row.load.toFixed(2)}${row.live ? ` a ${row.a.toFixed(2)} *` : ''}` : '-');
      for (let n = 0; n < Number(process.env.STEPS ?? 100); n += Number(process.env.EVERY ?? 2)) console.log(`${((n + 1) * STEP).toFixed(3)} | ${cell(today.rows[n])} || ${cell(now.rows[n])}`);
    }
  }
}
if (process.argv[1]?.endsWith('bench.mjs')) main();
