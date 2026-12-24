/**
 * The bench of `?standRise=path`: flat water, a surfer pops up at 10 m/s and holds what each row says, today's rise beside the path.
 *
 *   npx rolldown docs/research/stability/one-rise/tools/bench.ts -o <out>/bench.mjs --format esm --platform node
 *   ADDRESS=<a file with the game's address> node <out>/bench.mjs [table|trace|paces|press|later|dip|picture|turn|level|bump|same] [names, comma separated]
 *
 * `table`: line 2 of ../REGISTRATION.md, from 0.2 s until the path ends (today's: to the same moment). `trace`: the rows named, step by step. `paces`: the table's worst and mean figures for other
 * constants of the path. `press`: R2 pressed after the path has ended. `later`: the presses and Snap long after the stand.
 * `turn`: the stick over early, still on flat water.
 * `level`: how fast the body goes along and across the board. `bump`: the board gets 10 cm/s upward and loses them a tenth of a second later.
 * `dip`: how far the front pump takes the body down. `picture`: the body's height as the balance has it beside the true one. `same`: one line for every number of every ride of today's rise, to
 * lay beside another build's. `PATHS={"rising":3}` tries other constants of `RISE_PATH`.
 * The push is `contact.force`, the mean over a step of 1/60 s, in body weights; the least and the greatest of the solver's own steps stand in brackets in the trace.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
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
/** `L2`, `R2`, `Snap` with `@at` or `@at/over`; `R2off@0.5`; `own@0.3`: the pump; `front@0.3`; `foot@0.6/0.8`: held that long; `stick@0.2/1`; joined by `+`. */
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
      if (key === 'stick') k.steer = Math.max(k.steer ?? 0, t >= at - EPS && t < at + (over || 9) - EPS ? 1 : 0);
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
}
export function ride(o: RideSessionOptions, h: Hands, seconds = 3, bump = Number.NaN): { rows: Row[]; rider: Any; session: RideSession } {
  const water = new PlaneWater();
  const session = new RideSession(o);
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'prone' }, water);
  const rider: Any = session.rider;
  const step = (keys: Keys, popUp = false): void => session.step(STEP, water, { paddle: false, steer: 0, popUp, ...keys });
  step({}, true);
  for (let n = 0; rider.phase !== 'standing' && n < 200; n += 1) step({});
  let [least, most] = [Infinity, -Infinity];
  const finish = AttachedRider.prototype.finish;
  rider.finish = function (this: Any, dt: number, board: Any): void { finish.call(this, dt, board); least = Math.min(least, this.captureLoad); most = Math.max(most, this.captureLoad); };
  const rows: Row[] = [];
  for (let n = 0; n < Math.round(seconds / STEP); n += 1) {
    [least, most] = [Infinity, -Infinity];
    const { board } = session;
    if (Math.abs(n * STEP - bump) < STEP / 2) board.velocity.y += 0.1;
    if (Math.abs(n * STEP - bump - 0.1) < STEP / 2) board.velocity.y -= 0.1;
    step(h(n * STEP));
    const f = rider.contact.force;
    rows.push({
      t: (n + 1) * STEP, push: Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81), least, most, y: rider.leg.height + rider.leg.extension, v: rider.legRateAfter + rider.postureRate.y, pose: rider.leg.height,
      rate: rider.postureRate.y, fold: -rider.leg.rest, held: rider.heldDepth, live: Boolean(rider.risePath?.live), load: rider.legLoad / rider.mass / 9.81, a: (rider.risePath?.a ?? 0) / 9.81, across: rider.postureRate.x, along: rider.postureRate.z, margin: rider.rawMargin, speed: board.velocity.length(), lean: rider.bank.angle * 57.29577951308232,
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
];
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
  } else if (mode === 'paces') {
    const own = { ...RISE_PATH };
    // The rows in which a path begins, and no press of its own that may leave the band.
    const rows = names.filter((name) => /L2|R2|own/.test(name) && !/front|foot|Snap/.test(name));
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
        return `at most ${Math.max(...by).toFixed(0)} cm too high, ${(-Math.min(...by)).toFixed(0)} too low, ${(by.reduce((s, v) => s + Math.abs(v), 0) / by.length).toFixed(1)} in the mean, legs still at ${rows[still]?.t.toFixed(2) ?? '-'}`;
      });
      console.log(`${name.padEnd(22)}| ${cells.join(' | ')}`);
    }
  } else if (mode === 'turn') {
    /** Where the nose points, degrees. */
    const nose = (row?: Row): number => { if (!row) return Number.NaN; const [x, y, z, w] = row.all.slice(4, 8); return Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * 57.29577951308232; };
    for (const stick of [0.2, 0.5, 1]) for (const hold of only ? names : ['none', 'L2', 'L2@0.2', 'R2@0.2', 'R2@0.5', 'L2+R2@0.2', 'L2+R2@0.6', 'L2+R2@0.2+R2off@0.5']) {
      const cells = arms(hold).map((o) => {
        const { rows } = ride(o, hands(`${hold}+stick@${stick}`));
        const at = (t: number): Row | undefined => rows[Math.round(t / STEP) - 1];
        const live = rows.filter((row) => row.live);
        const last = rows[rows.length - 1];
        // The push beside the weight as the lean makes it.
        const by = rows.filter((row) => row.t > 0.2 - EPS && row.t < 1.2 + EPS).map((row) => row.push * Math.cos(row.lean / 57.29577951308232));
        return `push ${two(span(rows, 0.2, 1.2))}, by the lean ${two([Math.min(...by), Math.max(...by)])}, lean ${[0.5, 1, 1.5].map((t) => Math.abs(at(t)?.lean ?? Number.NaN).toFixed(0)).join(' ')}, nose ${[1, 1.5, 2].map((t) => nose(at(stick + t)).toFixed(0)).join(' ')}, low ${low(rows, tall)}, ${last.all[0] ? 'up' : `down ${last.t.toFixed(2)}`}${live.length ? `, ends ${(live[live.length - 1].t + STEP).toFixed(2)}` : ''}`;
      });
      console.log(`${`${hold}, stick ${stick}`.padEnd(32)}| ${cells.join(' | ')}`);
    }
  } else if (mode === 'level') {
    const { rider } = ride(options(address), () => ({}), STEP);
    const way = (k: number): number => { let [a, b, m] = [0, 0, 0]; const mass: number[] = rider.partMasses; const pose = still.rider.parts as Float64Array; for (let i = 0; i < mass.length; i += 1) { a += mass[i] * rider.fromParts[i * 3 + k]; b += mass[i] * pose[i * 3 + k]; m += mass[i]; } return ((b - a) / m) * 100; };
    console.log(`from the landing crouch to the riding stance, cm: across ${way(0).toFixed(1)}, up ${way(1).toFixed(1)}, along ${way(2).toFixed(1)}`);
    for (const name of only ? names : ['none', 'L2', 'L2@0.2', 'R2@0.2', 'R2@0.5', 'L2+R2@0.2', 'L2+stick@0.2', 'R2@0.2+stick@0.2']) {
      const cells = arms(name).map((o) => {
        const rows = ride(o, hands(name), 1.2).rows.filter((row) => row.t > 0.05);
        const fast = (key: 'across' | 'along'): string => (Math.max(...rows.map((row) => Math.abs(row[key]))) * 100).toFixed(1);
        const first = rows.filter((row) => row.t < 1 + EPS).map((row) => row.margin);
        return `across ${fast('across')}, along ${fast('along')} cm/s, margin ${Math.min(...first).toFixed(2)} least, ${(first.reduce((s, v) => s + v, 0) / first.length).toFixed(2)} mean, push ${two(span(rows, 0.2, 1.2))}`;
      });
      console.log(`${name.padEnd(20)}| today ${cells[0]} | the path ${cells[1]}`);
    }
  } else if (mode === 'bump') {
    for (const name of only ? names : ['L2', 'R2@0.2', 'R2@0.5', 'L2+R2@0.3']) for (const at of [0.3, 0.6]) {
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
