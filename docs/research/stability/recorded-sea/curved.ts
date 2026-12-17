/**
 * A balance whose picture knows what the rides showed it misses (recorded-sea/pause/README.md), for one rider of a probe. Nothing under `src/` changes.
 *
 * The picture stays the linear one it is. Beside it the balance is given what it leaves out: accelerations of the roll, the lean and
 * the turn, and a rate of the board's sideways slip. They come from a table by the board's roll as the balance believes it, or from a
 * law, a sum of fixed terms of the balance's own ten states and the speed (`terms`), with weights fitted to the rides' one-step misses
 * (`pause/law.mjs`). They enter the three places the picture is used: the filter's step, the forecast over the 0.1 s the senses are
 * late, and the steady turn the balance aims at. The gains are the picture's own. With an empty table the balance is today's, number
 * for number (the added terms are then differences of equal sums).
 */
import { DEFAULT_WEIGHTS, dlqr, steadyTurn, type DesignWeights, type PredictiveController } from '../../../../src/physics/predictiveBalance';
import { foretell, type Foretold } from './foretell';
import { blockGains, netSays, netSlope, netTurn, type Net, type Place } from './net';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, STEP = 1 / 60;
/** The side of the rider's +x a lean of the balance's own positive sign goes to. */
const PRESS_SIDE = -1;
/** The water of a steady turn, for `net.level`: what `netTurn` is asked for when the moment's own water has no steady turn. */
const LEVEL: Record<string, number> = { vy: -0.3, al: -2, cs: 0, sl: 2, nose: 0, wet: 0.22, pr: 0, lf: 0 };
export interface Feet { from: number; to: number; ahead?: number; hold?: number; late?: number; cross?: boolean; see?: { run: number; stop: number; most: number; paces?: number[]; fall?: boolean; brake?: boolean; /** Only written down: the pace stays the one of `from` and `to`. */ log?: boolean } }
export interface Curved {
  /** The board's roll, deg, then at each the accelerations, deg/s^2, and the slip's rate, deg/s, toward the turn. Read between; held past the last. */
  at: number[]; roll?: number[]; lean?: number[]; turn?: number[]; slip?: number[];
  /** The places it is used: the filter's step, the forecast, the aim. All three unless given. */
  use?: ('filter' | 'forecast' | 'aim')[];
  /** The law, in the table's place: each term's weight on the roll's, the lean's and the turn's acceleration (rad/s^2) and the slip's rate (rad/s). */
  law?: number[][];
  /** The law's second set, the same terms: added as the board slows, none of it from 9 m/s up and all of it at 6 (fitted with the first on whole rides; the first alone knew only their first 3 s). */
  slow?: number[][];
  /** A law of each stance's own, in order of the body's depth, m (0 standing, 0.195 Crouch, 0.30 Compress): straight between two of them, held outside. In place of `law` and `slow`. */
  depths?: { at: number; law: number[][]; slow?: number[][] }[];
  /**
   * With the law: the gains are made again each tick, by the balance's own rule and its own costs, for the picture plus the law's slope at a
   * state: `here` where the forecast has the board, `aim` where the aim has it. Without it they are the picture's, made for a board at 12 degrees of rail at most.
   */
  regain?: 'here' | 'aim';
  /**
   * The gains' own law: its slope, and not the law's, is what the gains are made for (with `regain`). The law's weights were fitted to what one tick does beyond the picture along the rides, which settles
   * its values there and not how they change with each state by itself; a law fitted to the measured slopes (`linear.ts`) knows that and not the values.
   */
  gain?: number[][];
  /**
   * The senses are exact, only late: the estimate of the moment they were read takes the seven they give as they are, and the two lags from the commands sent, which the balance knows.
   * Only the slide, which nothing senses, stays the filter's.
   */
  sure?: boolean;
  /**
   * The forecast learns from its last mistake. What it said 0.1 s ago the present would be can be checked as the senses of that moment arrive; the mistake (`share` of it, for all of the first eight
   * or one by one; followed at `pace` of what is left a tick, 1 at once) is taken off the new forecast.
   */
  mend?: { share: number | number[]; pace?: number };
  /**
   * The present from the state of 0.1 s ago by one fitted formula (`foretell.ts`), in place of running the picture forward: the ten then, the six commands sent since (the middle of the first three and
   * of the last three), the speed and the depth as they were then. The two muscles' lags stay the commands' own. `slide`: the slide of 0.1 s ago is the formula's own word from that moment, followed up by what the
   * formula has since got wrong in the turn (`slide` of it, rad a rad/s), in place of the filter's estimate.
   */
  fore?: Foretold & { slide?: number; /** No steady push: the filter's two bias states stay 0, in the forecast and in the command. */ still?: boolean };
  /**
   * The present from the state of 0.1 s ago by a small net (`net.ts`), in the formula's place. It may also read what else the rider feels and sees of that moment (the probe puts it on the controller as
   * `look`): the board's fall through the water, the slope under it, its nose, the wetted area. `slide` and `still` as the formula's.
   */
  /**
   * The lean asked stays near the lean he has: never more than a margin above the lean the balance believes in, deg by deg ([lean, margin] pairs, read between, held past the last). Deep leans are then
   * asked for a little at a time, so the board is not rolled back far (and its push lost) to fall further.
   */
  near?: [number, number][];
  net?: Net & { slide?: number; still?: boolean;
    /** `false`: the forecast stays the balance's own (or what `told` and `late` make of it); the net then serves only for `aim` and `gains`. */
    guess?: boolean;
    /** The aim is the steady turn the net knows at the lean asked (`netTurn`), in place of the law's; where it finds none the law's stays. */
    aim?: boolean;
    /** The aim and the gains are the net's on level water (a steady turn's: hardly falling, the nose level), not on the water of the moment: down the drop there is no steady turn to aim at. */
    level?: boolean;
    /** The gains are made each tick from the net's slope at the aim or at the present (`netSlope`, `blockGains`), by the balance's own costs. `quick`: the lean's scale times `lean`, and the costs of the two commands, in their place. */
    gains?: 'aim' | 'now'; quick?: { lean?: number; rate?: number; cost?: [number, number] } };
  /** How late the senses are, ticks, in place of the game's six (0.1 s): the filter, the forecast and the commands it carries all take this many. Needs `read`, whose forecast is made tick by tick. */
  late?: number;
  /**
   * A balance told the truth, to find out what its own picture costs (no balance of the game could have it). `gains`: made from the ride's own one-tick answer at this moment (`linear.ts`, taken every
   * `every` steps by the probe) instead of any picture's; `state`: the ten as they are now in place of the filter's and its forecast; `aim`: the steady turn of that answer too.
   */
  told?: { gains?: boolean; state?: boolean; aim?: boolean; every?: number;
    /** With `state`: only these of the ten are the true ones. */
    which?: number[];
    /** The ten as they were when the senses were read (0.1 s ago) in place of the filter's estimate of that moment; the forecast from there stays the balance's own. */
    then?: boolean;
    /** Nothing is told: the true ten are kept beside the balance's, to be written down; with `'water'`, and what the water does under the board. */
    log?: boolean | 'water' };
  /** Only at the leg's depths over this, m (Compress is 0.30): nothing under `depth - 0.05`, all of it from `depth`. */
  depth?: number;
  /**
   * How the picture is read by speed. `smooth`: averaged over the speeds up to 1.5 m/s on either side (`READ`), and the rows of 11 m/s kept above it. The rows were
   * measured one speed at a time, half a metre a second apart, and neighbours disagree by up to a third; the two fastest (11.5 and 12 m/s) are off by twice what the others are.
   */
  read?: 'smooth';
  /**
   * The water's own slope across the board. Floating things on a slope of water speed up down it with the water, so the flat-water picture and its law hold there with the
   * roll and the lean measured from the water's normal instead of the vertical. `late`: the slope is sensed as the rest is, 0.1 s late, and carried forward by its rate.
   * The lean asked stays the world's, so with no stick the aim is a body upright and a board railed just enough to hold its line across the slope.
   */
  slopeOf?: 'late';
  /** Asks no more lean than the deepest that has a steady turn under the law at this speed (`turnAt`), found by following the turn up from straight running. */
  safe?: boolean;
  /**
   * On a slow board the law is the one of a body no deeper than `depth`, m: all of it under the first speed, m/s, none of it from the second. The law of Compress was fitted on rides that hardly leaned when slow,
   * and has no steady turn deeper than 22 degrees at 6 m/s and 30 at 6.5; the law of Crouch, and the picture itself, have one for every lean from 6 m/s up (`measured/README.md`, section 28).
   */
  slowAs?: { depth: number; speed: [number, number] };
  /**
   * The lean the stick asks is counted from the water under the board when he leans down the face: `down` of the face's tilt across the board is added to it (none at no lean asked, all from `full` rad), up to `most` rad from the
   * vertical. Leaning up the face it loses `up` of the tilt (none unless given). The tilt is the one of `late` ticks ago, carried on by its rate. `frame`: the picture and its law are read in the water's frame too (a slope of water
   * speeds up what floats on it just as the water): the steady turn, the plan's run, the gains and the word for the next tick.
   `pull`: with the frame, the water's
   * tilt also pulls the whole of him down the face, g·sin(tilt)/speed on the slide (without it the frame turns gravity with the water). */
  face?: { /** The aim is the turn of level water, found as without the tilt, and the tilt's part is let in afterwards at that same lean (`letIn`): the lean aimed at is then always the one without the tilt, and there is no corner to stick at on the way up (with `plain` it stuck at half the lean for some moments at 4 to 6 m/s on 15 to 18°). */ after?: boolean; /** The most of the tilt that is carried on over the `late` ticks, degrees (any unless given): 0 to 20° in one tick is otherwise looked ahead as 32, 40 and 46°. */ ahead?: number; /** The aim is followed up as without the tilt (`turnAt`'s plain rounds), so it stops at the lean where the law itself has no steady turn any more: that is what holds a surfer standing tall at 25 to 30° where 35° are asked. */ plain?: boolean; /** Only to find out: all of this from the drive's order to turn back on, nothing before it (as `jab`). */ fromOrder?: boolean; down: number; up?: number; full: number; late?: number; most?: number; frame?: boolean; pull?: boolean; /** What the tilt does as rides show it (`measured/tilteffect.ts`), in place of `frame` and `pull`: which share of the picture's answer to a roll and a lean counted from the water belongs in how the board's roll, the lean, the turn and the slide change. In the filter, the aim, the plan, the gains and the word. */ by?: [number, number, number, number]; /** The law of the face in their place (`measured/facefit.ts`): how fast the board's roll, the lean, the turn and the slide change more than on level water, 1/s² (the slide 1/s), by `faceTerms`. */ law?: number[][]; /** The most the board may slide in the turn it aims at, degrees (12 unless given): a board held across a steep face always slides some. */ slide?: number };
  /**
   * A planned way into the turn and out of it. What the balance holds the rider to is no longer the steady turn at once but a movement toward it: the picture with its law, run forward from the
   * last tick's place in the plan and driven to the steady turn by the balance's own rule, with the lean's acceptable error times `lean` and the costs `cost` (the ankle's, rad, and the trunk's,
   * N·m) in place of its own, inside the same limits. The plan's command is the steady part of what is sent; the balance's own gains, unchanged, work on what the ride does differently. The plan starts
   * at straight running when a lean is first asked, and with no lean asked it runs on until it is back there. (3.6i's `turnPlan` was this on the flat-water picture.)
   * `rate` times the lean rate's acceptable error as well (under 1: a plan that swings in slower). `out: 'own'`: the quick costs only on the way in. While the plan is more than 8 degrees deeper than the lean asked,
   * or over 5 degrees out on the other side from it, it goes by the balance's own costs (mixed over the 4 degrees before).
   * `out: 'stand'`: as `'own'`, but once no lean is asked any more (the stick let go and the lean asked back at nothing) the quick costs hold on the way up too. A stick on the other side keeps the balance's own.
   * `out: 'free'`: the same from the moment the stick is let go (`free` on the controller, which the policy sets), while the lean asked is still on its way back.
   * `out: 'over'`: as `'own'` when he comes up on one side; with the stick on the other side the quick costs hold all the way across.
   * `by`: the quick costs only with the legs folded: none of them at the first depth, m, all from the second. `after`: only once the body has risen from the landing: none of them while less than
   * the first share of that rise is done, all from the second (the rider's `settled`, 0 to 1, put on the controller before it runs).
   * `feet`: he leans in only as fast as his feet can press the rail. The plan goes deeper at its full pace while his weight presses less than the first distance, m, from the board's middle line on the side
   * he leans to, not at all from the second (the sole's edge is 0.13 m off), straight between; the felt place is the last step's (`press`, put on the controller before it runs). The way out is never slowed.
   * As an object: `from` and `to` the same two distances; `ahead`, s: the place is reckoned for feet that go on getting lighter as they do now for that long; `hold`: past `from` the plan also comes back toward
   * where he is, by up to that share of the way a tick; `late`: he feels the place and the push that many ticks after they are so. `cross`: with the stick thrown over, coming up from the old side is no going deeper, so the rule holds only past upright.
   * `see`: the pace by looking ahead (Codex's form of the rule), in place of `from` and `to`. For each of `paces`, the fastest first, the plan and the rider are run forward by the picture with its law: `run` ticks with
   * the plan at that pace and the balance's own gains, then `stop` more with nothing but upright asked. The ankle's spring and damper give where his weight will press, from the last place and push he felt; the pace counts if that
   * stays within `most` m of the middle line all the way and, with `brake`, he no longer leans in at the end. `fall`: the push he felt goes on changing as it did over the four ticks before (only downward). None counts: no deeper this tick.
   */
  /**
   * Only to find out what a turn answers to (`measured/jabs.py`): from the drive's order to turn back on (put on the controller as `order`: seconds since, and the new side, the balance's sign) these are added to
   * the two commands, + toward the new side: from s, to s, the ankle's deg, the trunk's N·m.
   */
  jab?: [number, number, number, number][];
  plan?: { lean: number; cost: [number, number]; rate?: number; out?: 'own' | 'over' | 'stand' | 'free'; by?: [number, number]; after?: [number, number]; feet?: [number, number] | Feet };
  /**
   * The senses are of now except for what the whitewater does to him: that reaches them 0.1 s late (`knock.ts`). `true`: what it did each tick, taken from two copies of the ride, with and without the
   * foam; `word`: while the foam is on the board, all that the balance's own picture did not foresee (the game could reckon this one by itself). Each is carried on by the picture until it is felt.
   * `past`: a surprise of any kind, foam or not: what a tick did beyond the picture's word for it and past these margins, one for each of the ten (rad, rad/s). What stays inside them he feels at once.
   */
  knocks?: 'true' | 'word' | { past: number[] };
  /**
   * A further set of the same terms, let in by how far the board points down the face: none of it level, all of it from `full` rad. Going down the face the hull rights itself harder than on the
   * flat water the picture was measured on, most of all just after the stand. `slow`: its own second set, let in with the law's as the board slows. `by`: `water`, the water's slope along the
   * heading; `deck`, what the feet feel, the board's nose below level, plus `trim` rad (a planing board rides that much nose-up on the water). Felt as late as the other senses.
   */
  down?: { law: number[][]; slow?: number[][]; full: number; by: 'water' | 'deck'; trim?: number };
}
/** The law at a speed, m/s, a depth of the body, m, and the board's share of pointing down the face: its slow part let in, and the stances on either side mixed. */
export function lawAt(c: Curved, v: number, depth: number, down = 0): Curved {
  if (c.down && down > 0) {
    const s = Math.max(0, Math.min(1, (9 - v) / 3)), z = lawAt(c, v, depth), { law, slow } = c.down;
    return { ...z, law: z.law!.map((row, i) => (law[i] ? row.map((q, j) => q + down * (law[i][j] + (slow ? s * slow[i][j] : 0))) : row)) };
  }
  const s = Math.max(0, Math.min(1, (9 - v) / 3));
  const at = (law: number[][], slow?: number[][]): number[][] => (slow && s > 0 ? law.map((row, i) => row.map((z, j) => z + s * slow[i][j])) : law);
  if (!c.depths) return c.law && c.slow ? { ...c, law: at(c.law, c.slow) } : c;
  let k = 0;
  while (k < c.depths.length - 1 && depth > c.depths[k + 1].at) k += 1;
  const a = c.depths[k], b = c.depths[Math.min(k + 1, c.depths.length - 1)], g = b === a ? 0 : Math.max(0, Math.min(1, (depth - a.at) / (b.at - a.at)));
  const x = at(a.law, a.slow);
  if (g === 0) return { ...c, law: x };
  const y = at(b.law, b.slow);
  return { ...c, law: g === 1 ? y : x.map((row, i) => row.map((z, j) => z + g * (y[i][j] - z))) };
}
const READ: readonly (readonly [number, number])[] = [[-1.5, 1 / 16], [-1, 2 / 16], [-0.5, 3 / 16], [0, 4 / 16], [0.5, 3 / 16], [1, 2 / 16], [1.5, 1 / 16]], TOP = 11;
/** The picture at a speed, averaged over its neighbours and held above `TOP`: the same fields as the controller's own `blend`, except the forecast's powers, which the caller makes itself. */
export function smoothed(blend: (speed: number) => Any, speed: number): Any {
  // `blend` hands out one object it fills again at every call, so each speed's rows are added up before the next is read.
  const out: Any = {};
  for (const [dv, w] of READ) {
    const d = blend(Math.min(TOP, speed + dv));
    for (const k of ['phi', 'gamma', 'phiE', 'gammaE', 'cE', 'l', 'k']) {
      const from = d[k] as number[][], to = (out[k] ??= from.map((row) => row.map(() => 0))) as number[][];
      for (let i = 0; i < from.length; i += 1) for (let j = 0; j < from[i].length; j += 1) to[i][j] += w * from[i][j];
    }
    if (dv === 0) { out.c = (d.c as number[][]).map((row) => row.slice()); out.steps = d.steps; out.bias = d.bias; out.phiN = (d.phiN as number[][]).map((row) => row.slice()); out.pred = (d.pred as number[][][]).map((m) => m.map((row) => row.slice())); }
  }
  return out;
}
const look = (at: number[], y: number[] | undefined, deg: number): number => {
  if (!y) return 0;
  const a = Math.min(at[at.length - 1], Math.abs(deg)); let i = 0;
  while (i < at.length - 2 && a > at[i + 1]) i += 1;
  return Math.sign(deg) * (y[i] + ((a - at[i]) / (at[i + 1] - at[i])) * (y[i + 1] - y[i]));
};
const hold = (v: number, most: number): number => Math.max(-most, Math.min(most, v));
/** The law's terms at a state (the model's signs) and a speed, m/s; every one turns over with the side. Held inside what the rides reached. */
export function terms(x: readonly number[], v: number): number[] {
  const p = hold(x[0], 1.05), pd = hold(x[1], 3.5), t = hold(x[2], 1.1), td = hold(x[3], 2.5), r = hold(x[4], 2.5), b = hold(x[5], 0.35);
  const a = Math.abs(p), q = Math.abs(t), w = (hold(v - 10, 4)) / 5;
  const h = Math.max(0, Math.min(1, v - 11));
  return [p, p * a, p * p * p, pd, pd * a, pd * p * p, b, b * a, b * p * p, r, r * a, r * p * p, t, t * q * q, td, td * q, p * w, p * a * w, b * w, r * w, pd * w, b * a * w, x[6], x[7], x[8], x[9] / 100, b * h, p * h, r * h,
    // From here on the law of the measured slopes alone (`linear.ts`): how the lean's, the ankle's and the trunk's columns change with the roll, the lean and the speed.
    t * a, t * a * a, t * w, td * a, td * w, x[8] * a, x[8] * a * a, x[8] * w, b * q, r * q, pd * q, p * q, p * q * q, x[6] * a, x[7] * a, x[9] / 100 * a, t * a * w, b * p * p * w, td * a * a, x[8] * a * w];
}
/** What the picture leaves out over one tick at a state and a speed, as additions to the ten states. */
export function missing(c: Curved, x: readonly number[], v: number, share: number): number[] {
  const z = new Array<number>(10).fill(0), k = (share * STEP) / DEG, deg = x[0] * DEG;
  if (c.law) {
    const f = terms(x, v), m = [0, 0, 0, 0];
    for (let i = 0; i < c.law.length; i += 1) for (let j = 0; j < 4; j += 1) m[j] += c.law[i][j] * f[i];
    z[1] = share * STEP * m[0]; z[3] = share * STEP * m[1]; z[4] = share * STEP * m[2]; z[5] = share * STEP * m[3];
    return z;
  }
  z[1] = k * look(c.at, c.roll, deg); z[3] = k * look(c.at, c.lean, deg); z[4] = k * look(c.at, c.turn, deg); z[5] = k * look(c.at, c.slip, deg);
  return z;
}

/** The law's slope at a state: how what is left out over one tick changes with each of the ten states. */
export function slope(c: Curved, x: readonly number[], v: number, share: number): number[][] {
  const m = Array.from({ length: 10 }, () => new Array<number>(10).fill(0)), size = [0.01, 0.1, 0.01, 0.1, 0.05, 0.005, 0.01, 0.1, 0.01, 1];
  for (let j = 0; j < 10; j += 1) {
    const up = x.slice(), dn = x.slice(); up[j] += size[j]; dn[j] -= size[j];
    const a = missing(c, up, v, share), b = missing(c, dn, v, share);
    for (const i of [1, 3, 4, 5]) m[i][j] = (a[i] - b[i]) / (2 * size[j]);
  }
  return m;
}
/** The terms of the law of the face at a state, the face's tilt across the board (the right side down, rad) and a speed: every one turns over with the side. `s` is the side the board rolls to against the water, eased in over 5 degrees. */
export function faceTerms(x: readonly number[], tilt: number, v: number): number[] {
  const rel = x[0] - tilt, s = rel / Math.sqrt(rel * rel + 0.0076), a = Math.abs(tilt), w = hold(v - 7, 3) / 3, r = hold(rel, 0.7);
  return [tilt, a * s, tilt * w, a * s * w, tilt * a * 4, a * a * s * 4, tilt * Math.abs(r) * 2, a * r * 2];
}
/** What the face's tilt across the board adds in a tick at a state, and how that changes with the state: the picture's answer with the roll and the lean counted from the water less the one with them from the vertical, by its shares. */
export function tilted(c: Curved, d: Any, x: readonly number[], v: number, share: number, tilt: number, by: readonly number[]): { z: number[]; s: number[][] } {
  const w = x.slice(); w[0] -= tilt; w[2] -= tilt;
  const a = missing(c, w, v, share), b = missing(c, x, v, share), p = slope(c, w, v, share), q = slope(c, x, v, share), z = new Array<number>(10).fill(0), s = Array.from({ length: 10 }, () => new Array<number>(10).fill(0));
  [1, 3, 4, 5].forEach((k, i) => { z[k] = by[i] * (a[k] - b[k] - (d.phi[k][0] + d.phi[k][2]) * tilt); for (let j = 0; j < 10; j += 1) s[k][j] = by[i] * (p[k][j] - q[k][j]); });
  return { z, s };
}
/** The same from the law of the face (`face.law`). */
export function faced(law: readonly (readonly number[])[], x: readonly number[], v: number, share: number, tilt: number): { z: number[]; s: number[][] } {
  const at = (a: readonly number[]): number[] => { const f = faceTerms(a, tilt, v); return law.map((row) => share * STEP * row.reduce((q, w, i) => q + w * f[i], 0)); };
  const z = new Array<number>(10).fill(0), s = Array.from({ length: 10 }, () => new Array<number>(10).fill(0)), up = x.slice(), dn = x.slice(); up[0] += 0.01; dn[0] -= 0.01;
  const now = at(x), a = at(up), b = at(dn);
  [1, 3, 4, 5].forEach((k, i) => { z[k] = now[i]; s[k][0] = (a[i] - b[i]) / 0.02; });
  return { z, s };
}
/**
 * The steady turn of the picture plus the law at a lean, or at the deepest lean under it that has one: the turn is followed up from straight running, 5 degrees at a
 * time and then by halves, each place solved by Newton's rule, and a step is taken while the board's roll keeps in proportion to the lean and its slide stays under 12 degrees.
 */
export function turnAt(c: Curved, d: Any, bank: number, twist: number, v: number, share: number, pull?: readonly number[], slide = 12, tilt?: (y: readonly number[]) => { z: number[]; s: number[][] }, plain = false): { x: number[]; u: number[]; lean: number } {
  const side = Math.sign(bank), most = Math.abs(bank), n = d.phi.length as number;
  let x = new Array<number>(n).fill(0), u = [0, 0], lean = 0, by = 5 / DEG;
  /** The steady turn of the picture with the law bent at `y`, and the next `y`. */
  const at = (y: number[], go: number): { x: number[]; u: number[] } => {
    const m = missing(c, y, v, share), s = slope(c, y, v, share), more = tilt?.(y);
    if (more) for (let i = 0; i < n; i += 1) { m[i] += more.z[i]; for (let j = 0; j < n; j += 1) s[i][j] += more.s[i][j]; }
    return steadyTurn((d.phi as number[][]).map((row, a) => row.map((z, b) => z + s[a][b])), d.gamma, side * go, twist, m.map((z, i) => { let q = z + (pull?.[i] ?? 0); for (let j = 0; j < n; j += 1) q -= s[i][j] * y[j]; return q; }));
  };
  // With a pull across him, upright is no rest: the turn is followed up from the one he is in there. On the way the board's roll passes the water's own, where the law's slope jumps and Newton's
  // rule closes in slowly: it gets more rounds, and goes half the way when a whole step brings it no nearer.
  const settle = (y0: number[], go: number): { t: { x: number[]; u: number[] }; off: number } => {
    const miss = (a: number[], b: number[]): number => Math.max(...a.map((z, i) => Math.abs(z - b[i])));
    let y = y0, t = at(y, go), off = miss(t.x, y);
    for (let k = 0; k < 16 && off > 1e-6; k += 1) {
      let w = 1, z = t.x, s = at(z, go), o = miss(s.x, z);
      while (o >= off && w > 0.2) { w /= 2; z = y.map((q, i) => q + w * (t.x[i] - q)); s = at(z, go); o = miss(s.x, z); }
      y = z; t = s; off = o;
    }
    return { t, off };
  };
  const leant = pull !== undefined || (tilt !== undefined && !plain);
  if (leant) { const s = settle(x, 0); x = s.t.x; u = s.t.u; }
  while (lean < most - 1e-9 && by > 0.3 / DEG) {
    const go = Math.min(most, lean + by), w = lean > 0 ? go / lean : 0;
    let y = leant ? x.slice() : lean > 0 ? x.map((z) => z * w) : steadyTurn(d.phi, d.gamma, side * go, twist, undefined).x, t = { x: y, u: [0, 0] }, off = 9;
    if (leant) ({ t, off } = settle(y, go));
    else for (let k = 0; k < 8 && off > 1e-6; k += 1) {
      t = at(y, go);
      off = Math.max(...t.x.map((z, i) => Math.abs(z - y[i]))); y = t.x;
    }
    const rise = (side * (t.x[0] - x[0])) / (go - lean);
    if (off < 1e-4 && rise > -0.5 && rise < 2.5 && Math.abs(t.x[5]) < slide / DEG) { x = t.x; u = t.u; lean = go; } else by /= 2;
  }
  return { x, u, lean: side * lean };
}
/**
 * A steady turn of level water with the tilt's part let in at the same lean: whole if it settles, or else by halves, and as much of it as settles with the slide under 12 degrees. The rounds go half the way when a whole step brings them no
 * nearer, so the corner where the board lies flat on the tilted water doesn't hold them up. Nothing to let in leaves the turn as it is, digit by digit.
 */
export function letIn(c: Curved, d: Any, from: { x: number[]; u: number[]; lean: number }, twist: number, v: number, share: number, tilt: (y: readonly number[]) => { z: number[]; s: number[][] }): { x: number[]; u: number[] } {
  let x = from.x, u = from.u, part = 0, by = 1;
  const n = d.phi.length as number, miss = (a: number[], b: number[]): number => Math.max(...a.map((z, i) => Math.abs(z - b[i])));
  if (tilt(x).z.every((z) => z === 0)) return { x, u };
  const at = (y: number[], f: number): { x: number[]; u: number[] } => {
    const m = missing(c, y, v, share), s = slope(c, y, v, share), more = tilt(y);
    for (let i = 0; i < n; i += 1) { m[i] += f * more.z[i]; for (let j = 0; j < n; j += 1) s[i][j] += f * more.s[i][j]; }
    return steadyTurn((d.phi as number[][]).map((row, a) => row.map((z, b) => z + s[a][b])), d.gamma, from.lean, twist, m.map((z, i) => { let q = z; for (let j = 0; j < n; j += 1) q -= s[i][j] * y[j]; return q; }));
  };
  while (part < 1 && by > 0.1) {
    const f = Math.min(1, part + by); let y = x, t = at(y, f), off = miss(t.x, y);
    for (let k = 0; k < 10 && off > 1e-6; k += 1) {
      let w = 1, z = t.x, s = at(z, f), o = miss(s.x, z);
      while (o >= off && w > 0.2) { w /= 2; z = y.map((q, i) => q + w * (t.x[i] - q)); s = at(z, f); o = miss(s.x, z); }
      y = z; t = s; off = o;
    }
    if (off < 1e-4 && Math.abs(t.x[5]) < 12 / DEG) { x = t.x; u = t.u; part = f; } else by /= 2;
  }
  return { x, u };
}
/** The gains by the balance's own rule (`design`) on a picture with the law's slope in it. */
function gainsOn(d: Any, j: number[][], w: DesignWeights): number[][] {
  const n = 10, q = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_x, b) => (a === b && a < 8 ? STEP / (w.stateScale[a] * w.stateScale[a]) : 0)));
  return dlqr(d.phi.map((row: number[], a: number) => row.map((z, b) => z + j[a][b])), d.gamma, q, [[(w.rho * STEP) / w.commandScale[0] ** 2, 0], [0, (w.rho * STEP) / w.commandScale[1] ** 2]]);
}

/** Gives the controller the table. Its plain path only: every opt-in of the balance other than its weights has to be off. */
export function attachCurved(controller: PredictiveController, given: Curved, slopeNow?: () => number, downNow?: () => number): void {
  let c = given;
  // `sure`: the lags the commands sent have left; `mend`: the last forecasts as they were made, newest last, and the mistake taken off.
  const lags = [0, 0], said: number[][] = [], off = new Array<number>(8).fill(0);
  // The true ten at each tick, newest last (`told`).
  const trues: number[][] = [];
  // `fore`: the speed and the depth the balance was given, and what the formula said, newest last.
  const given6: number[][] = [], fore6: number[][] = [];
  const looks: [number, number, number, Record<string, number>][] = [];
  if (given.down && !downNow) throw new Error('curved: no nose to feel');
  // How far the board points down the face, rad, newest last.
  const noses: number[] = [];
  if (given.slopeOf && !slopeNow) throw new Error('curved: no slope to read');
  // The slope's line (newest last) and its rate, rad and rad/s, the model's sign.
  const tilts: number[] = []; let tiltRate = 0;
  const into = (x: readonly number[], t: number, td: number): number[] => x.map((v, i) => (i === 0 || i === 2 ? v - t : i === 1 || i === 3 ? v - td : v));
  const outOf = (x: readonly number[], t: number, td: number): number[] => x.map((v, i) => (i === 0 || i === 2 ? v + t + td * STEP : i === 1 || i === 3 ? v + td : v));
  const p = controller as Any;
  for (const k of ['entry', 'turnFirst', 'tuning', 'calm', 'slipAim', 'turnWeights', 'feltLean']) if (p[k] !== undefined) throw new Error(`curved: the balance has ${k} on`);
  if (given.plan && !(given.safe && (given.law || given.depths) && !given.slopeOf)) throw new Error('curved: a plan needs the law and the aim followed up');
  if ((given.face?.by || given.face?.law) && (given.face.frame || given.face.pull || (given.face.by && given.face.law))) throw new Error('curved: one of `face.frame` with `face.pull`, `face.by` and `face.law`');
  if (given.face && (given.slopeOf || !given.safe || !slopeNow)) throw new Error('curved: the face needs `safe`, a slope to read and no `slopeOf`');
  /** `net.aim`, `net.gains`: the last answers, to go on from. */
  let lastTurn: number[] | undefined, lastP: number[][] | undefined;
  /** The plan's place: the ten states it wants this tick. */
  let way: number[] | undefined;
  /** For `plan.feet`: the push of his feet a tick ago, body weights, and how fast it changes, followed over four ticks. */
  let pushed: number | undefined, lighter = 0;
  const felt: [number, number, number, number[]][] = [];
  const use = c.use ?? ['filter', 'forecast', 'aim'];
  // `knocks`: what the foam did in each of the last six ticks, newest last, and the picture's word for this tick's ten.
  const hits: number[][] = []; let word: ((sent: readonly number[]) => number[]) | undefined;
  p.tick = function (this: Any, senseNow: readonly number[], speed: number, depth: number, bankAsked: number, twistAsked: number, limits: Any, rail = 0): number[] {
    let sense = senseNow;
    const d = c.read ? smoothed((v) => this.blend(v, depth, rail), speed) : this.blend(speed, depth, rail);
    const n = d.phi.length as number, q = d.c.length as number, N = given.late ?? (d.steps as number), ne = d.phiE.length as number;
    if (given.down) { noses.push(downNow!()); while (noses.length > N + 1) noses.shift(); }
    const slack = given.slowAs && depth > given.slowAs.depth ? 1 - Math.max(0, Math.min(1, (speed - given.slowAs.speed[0]) / (given.slowAs.speed[1] - given.slowAs.speed[0]))) : 0;
    c = lawAt(given, speed, slack > 0 ? depth - slack * (depth - given.slowAs!.depth) : depth, given.down ? Math.max(0, Math.min(1, noses[0] / given.down.full)) : 0);
    const share = c.depth === undefined ? 1 : Math.max(0, Math.min(1, (depth - c.depth + 0.05) / 0.05));
    const tenOf = (s: readonly number[], slide: number, l0: number, l1: number): number[] => [s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], slide, s[3], s[2], l0, l1];
    if (given.knocks) {
      const s = senseNow, has = tenOf(s, 0, 0, 0), hit = this.knock as number[] | undefined, how = given.knocks, none = new Array<number>(10).fill(0);
      // What this tick did beyond the picture's word for it (the slide and the two lags are not sensed).
      // The word is made with the command that was sent, which a mix of two balances has changed since the last tick.
      const foretold = word && this.commands.length > 0 ? word(this.commands[this.commands.length - 1]) : undefined;
      const miss = foretold ? has.map((z, i) => (i === 5 || i > 7 ? 0 : z - foretold[i])) : none;
      this.missed = miss;
      hits.push(typeof how === 'object' ? miss.map((z, i) => Math.sign(z) * Math.max(0, Math.abs(z) - how.past[i])) : !hit ? none : how === 'true' ? hit : miss);
      while (hits.length > 6) hits.shift();
      let K = new Array<number>(10).fill(0);
      for (const h of hits) { const was = K; K = h.map((z, i) => { let q = z; for (let j = 0; j < 10; j += 1) q += d.phi[i][j] * was[j]; return q; }); }
      this.hidden = K;
      sense = [s[0] - K[2], s[1] - K[3], s[2] - K[7], s[3] - K[6], s[4] - (K[7] - K[4]), s[5] - (K[2] - K[0]), s[6] - (K[3] - K[1]), ...s.slice(7)];
    }
    if (this.estimate.length !== ne) this.estimate = new Array<number>(ne).fill(0);
    this.senses.push(sense.slice());
    if (this.senses.length > N + 1) this.senses.shift();
    // The slope as it was when the estimate's state was: `N` ticks ago, and one tick before that for the filter's step.
    let t0 = 0, t1 = 0, tiltFace = 0;
    if (given.face) {
      const lag = given.face.late ?? 0;
      if (tilts.length === 0) for (let i = 0; i < lag + 5; i += 1) tilts.push(slopeNow!());
      tilts.push(slopeNow!()); if (tilts.length > lag + 6) tilts.shift();
      const at = tilts.length - 1 - lag;
      tiltRate += 0.3 * ((tilts[at] - tilts[at - 3]) / (3 * STEP) - tiltRate); tiltFace = tilts[at] + (given.face.ahead === undefined ? tiltRate * STEP * lag : hold(tiltRate * STEP * lag, given.face.ahead / DEG));
      // Only where a share of the tilt is asked of the lean: the floor of 0.001 rad in it is no part of `down: 0` (it kept a lean going out from ever getting there; order 6, section 7).
      if ((given.face.down || given.face.up) && Math.abs(bankAsked) > 1e-6 && (!given.face.fromOrder || this.order)) {
        const side = Math.sign(bankAsked), ask = Math.abs(bankAsked), with_ = side * tiltFace;
        const more = with_ > 0 ? given.face.down * with_ : (given.face.up ?? 0) * with_;
        bankAsked = side * Math.max(1e-3, Math.max(Math.min(ask, given.face.most ?? 9), Math.min(given.face.most ?? 9, ask + more * Math.min(1, ask / given.face.full))));
      }
    }
    const faceOn = !given.face?.fromOrder || this.order !== undefined, inWater = faceOn && given.face?.frame === true, by = faceOn ? given.face?.by : undefined, faceLaw = faceOn ? given.face?.law : undefined;
    const tilt = faceLaw ? (x: readonly number[]): { z: number[]; s: number[][] } => faced(faceLaw, x, speed, share, tiltFace) : by ? (x: readonly number[]): { z: number[]; s: number[][] } => tilted(c, d, x, speed, share, tiltFace, by) : undefined;
    /** What the picture leaves out at a state, and its slope there, with the tilt's part when that is as measured. */
    const left = (x: readonly number[]): number[] => { const m = missing(c, x, speed, share); if (tilt) tilt(x).z.forEach((z, i) => { m[i] += z; }); return m; };
    // The pull down the face, a tick's worth on the slide.
    const pull = inWater && given.face!.pull ? Array.from({ length: n }, (_, i) => (i === 5 ? (9.81 * Math.sin(tiltFace) * STEP) / Math.max(3, speed) : 0)) : undefined;
    if (given.slopeOf) {
      if (tilts.length === 0) for (let i = 0; i < N + 5; i += 1) tilts.push(slopeNow!());
      tilts.push(slopeNow!()); if (tilts.length > N + 6) tilts.shift();
      const at = tilts.length - 1 - N; t0 = tilts[at]; t1 = tilts[at - 1];
      tiltRate += 0.3 * ((tilts[at] - tilts[at - 3]) / (3 * STEP) - tiltRate);
    }
    const e = this.estimate as number[];
    const back = (k: number): number[] => (this.commands.length >= k ? this.commands[this.commands.length - k] : [0, 0]);
    if (this.senses.length > N) {
      const yk = this.senses[this.senses.length - 1 - N] as number[];
      const old = this.commands.length > N ? this.commands[this.commands.length - 1 - N] : [0, 0];
      const wet = given.slopeOf ? into(e, t1, tiltRate) : e;
      const out = use.includes('filter') ? left(wet) : undefined;
      let pred = new Array<number>(ne);
      for (let i = 0; i < ne; i += 1) {
        let s = d.gammaE[i][0] * old[0] + d.gammaE[i][1] * old[1];
        for (let j = 0; j < ne; j += 1) s += d.phiE[i][j] * wet[j];
        if (out && i < n) s += out[i];
        pred[i] = s;
      }
      if (given.slopeOf) pred = outOf(pred, t1, tiltRate);
      const innov = new Array<number>(q);
      for (let i = 0; i < q; i += 1) { let s = yk[i]; for (let j = 0; j < ne; j += 1) s -= d.cE[i][j] * pred[j]; innov[i] = s; }
      for (let i = 0; i < ne; i += 1) { let s = pred[i]; for (let j = 0; j < q; j += 1) s += d.l[i][j] * innov[j]; e[i] = s; }
    }
    if (given.sure && this.senses.length > N) {
      const y = this.senses[this.senses.length - 1 - N] as number[], old = this.commands.length > N ? this.commands[this.commands.length - 1 - N] : [0, 0];
      e[0] = y[0] - y[5]; e[1] = y[1] - y[6]; e[2] = y[0]; e[3] = y[1]; e[4] = y[2] - y[4]; e[6] = y[3]; e[7] = y[2];
      for (const i of [8, 9]) { lags[i - 8] = d.phi[i][i] * lags[i - 8] + d.gamma[i][i - 8] * old[i - 8]; e[i] = lags[i - 8]; }
    }
    const before = this.before as number[] | undefined;
    if (given.told && before) {
      const s = sense; trues.push([s[0] - s[5], s[1] - s[6], s[0], s[1], s[2] - s[4], before[0], s[3], s[2], before[1], before[2]]); while (trues.length > N + 1) trues.shift();
      if (given.told.then && trues.length > N) for (let i = 0; i < n; i += 1) e[i] = trues[0][i];
      if (given.told.log) this.then = trues.length > N ? [trues[0].slice(), e.slice(0, n)] : undefined;
    }
    if ((given.fore?.still || given.net?.still) && d.bias) { e[n] = 0; e[n + 1] = 0; }
    const b0 = d.bias ? e[n] : 0, b1 = d.bias ? e[n + 1] : 0;
    const xh = this.predicted as number[];
    for (let i = 0; i < n; i += 1) { let s = 0; for (let j = 0; j < n; j += 1) s += d.phiN[i][j] * e[j]; xh[i] = s; }
    for (let jj = 0; jj < N; jj += 1) { const uc = back(N - jj); for (let i = 0; i < n; i += 1) xh[i] += d.pred[jj][i][0] * (uc[0] + b0) + d.pred[jj][i][1] * (uc[1] + b1); }
    if (use.includes('forecast')) {
      // The forecast with the missing part, less the same forecast without it.
      let a = e.slice(0, n), z = e.slice(0, n);
      for (let jj = 0; jj < N; jj += 1) {
        const t = t0 + tiltRate * STEP * jj, w = given.slopeOf ? into(a, t, tiltRate) : a;
        const uc = back(N - jj), m = missing(c, w, speed, share);
        const on = (x: number[]): number[] => (d.phi as number[][]).map((row, i) => { let s = d.gamma[i][0] * (uc[0] + b0) + d.gamma[i][1] * (uc[1] + b1); for (let j = 0; j < n; j += 1) s += row[j] * x[j]; return s; });
        a = on(w).map((v, i) => v + m[i]); z = on(z);
        if (given.slopeOf) a = outOf(a, t, tiltRate);
      }
      for (let i = 0; i < n; i += 1) xh[i] = c.read ? a[i] : xh[i] + a[i] - z[i];
    }
    if (given.fore) {
      given6.push([speed, depth, ((this.loadNow as number | undefined) ?? 735.75) / 735.75]); while (given6.length > N + 1) given6.shift();
      if (this.senses.length > N && given6.length > N && this.commands.length >= N) {
        const mean = (a: number, b: number): number[] => [0, 1].map((q) => { let s = 0; for (let j = a; j < b; j += 1) s += back(N - j)[q]; return s / (b - a); });
        const was = e.slice(0, n);
        if (given.fore.slide !== undefined && fore6.length > N) was[5] = fore6[0][5] + given.fore.slide * (was[4] - fore6[0][4]);
        const f1 = mean(0, 3), f2 = mean(3, 6); if (given.fore.bias) for (const f of [f1, f2]) { f[0] += b0; f[1] += b1; }
        const z = foretell(given.fore, was, f1, f2, given6[0][0], given6[0][1], xh, given6[0][2], [0, 1, 2, 3, 4, 5].map((j) => { const u = back(N - j); return given.fore!.bias ? [u[0] + b0, u[1] + b1] : u; }), [speed - given6[0][0], depth - given6[0][1]]).x;
        for (let i = 0; i < 8; i += 1) xh[i] = z[i];
      }
      fore6.push(xh.slice()); while (fore6.length > N + 1) fore6.shift();
    }
    if (given.net && given.net.guess === false) { looks.push([speed, depth, ((this.loadNow as number | undefined) ?? 735.75) / 735.75, (this.look as Record<string, number> | undefined) ?? {}]); while (looks.length > N + 1) looks.shift(); }
    else if (given.net) {
      looks.push([speed, depth, ((this.loadNow as number | undefined) ?? 735.75) / 735.75, (this.look as Record<string, number> | undefined) ?? {}]); while (looks.length > N + 1) looks.shift();
      if (this.senses.length > N && looks.length > N && this.commands.length >= N) {
        const was = e.slice(0, n), o = looks[0];
        if (given.net.slide !== undefined && fore6.length > N) was[5] = fore6[0][5] + given.net.slide * (was[4] - fore6[0][4]);
        const z = netSays(given.net, was, [0, 1, 2, 3, 4, 5].map((j) => { const u = back(N - j); return [u[0] + b0, u[1] + b1]; }), o[0], o[1], o[2], o[3]);
        for (let i = 0; i < 8; i += 1) xh[i] = z[i];
      }
      fore6.push(xh.slice()); while (fore6.length > N + 1) fore6.shift();
    }
    if (given.mend) {
      said.push(xh.slice()); while (said.length > N + 1) said.shift();
      if (said.length > N && this.senses.length > N) for (let i = 0; i < 8; i += 1) {
        const share2 = typeof given.mend.share === 'number' ? given.mend.share : given.mend.share[i];
        off[i] += (given.mend.pace ?? 1) * (e[i] - said[0][i] - off[i]); xh[i] += share2 * off[i];
      }
    }
    const told = this.told as { phi: number[][]; gamma: number[][]; off: number[] } | undefined;
    if (given.told && before && trues.length > 0) {
      const now = trues[trues.length - 1];
      if (given.told.log) this.now = [now.slice(), xh.slice()];
      if (given.told.state) now.forEach((z, i) => { if (!given.told!.which || given.told!.which.includes(i)) xh[i] = z; });
    }
    if (given.near && Math.abs(bankAsked) > 1e-6) {
      const side = Math.sign(bankAsked), has = side * xh[2] * DEG, T = given.near;
      let k = 0; while (k < T.length - 1 && has > T[k + 1][0]) k += 1;
      const b = T[Math.min(k + 1, T.length - 1)], f = b[0] > T[k][0] ? Math.max(0, Math.min(1, (has - T[k][0]) / (b[0] - T[k][0]))) : 0;
      bankAsked = side * Math.max(1e-3, Math.min(Math.abs(bankAsked), (Math.max(0, has) + T[k][1] + f * (b[1] - T[k][1])) / DEG));
    }
    let ref: { x: number[]; u: number[] };
    const tiltNow = given.slopeOf ? t0 + tiltRate * STEP * N : 0;
    let aimed: number[] | undefined;
    if (given.slopeOf) {
      const lean = bankAsked - tiltNow;
      const t = Math.abs(lean) > 1e-6 ? turnAt(c, d, lean, twistAsked, speed, share) : { ...steadyTurn(d.phi, d.gamma, 0, twistAsked, undefined), lean: 0 };
      aimed = t.x;
      ref = { x: t.x.map((v, i) => (i === 0 || i === 2 ? v + tiltNow : v)), u: t.u.slice() };
    } else if (Math.abs(bankAsked) > 1e-6) {
      const f = bankAsked / Math.tan(bankAsked);
      const solve = (drive?: number[]): { x: number[]; u: number[] } => { const t = steadyTurn(d.phi, d.gamma, Math.tan(bankAsked), twistAsked, drive); return { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] }; };
      ref = solve();
      // The aim with the missing part at its own state (a few rounds settle it): the steady turn of the picture plus the table or the law, at the lean asked itself.
      if (tilt && given.face!.after) { const t = turnAt(c, d, bankAsked, twistAsked, speed, share); ref = letIn(c, d, t, twistAsked, speed, share, tilt); }
      else if (tilt) { const t = turnAt(c, d, bankAsked, twistAsked, speed, share, undefined, given.face!.slide, tilt, given.face!.plain); ref = { x: t.x, u: t.u }; }
      else if (inWater && Math.abs(bankAsked - tiltFace) > 1e-6) { const t = turnAt(c, d, bankAsked - tiltFace, twistAsked, speed, share, pull, given.face!.slide); aimed = t.x; ref = { x: t.x.map((v, i) => (i === 0 || i === 2 ? v + tiltFace : v)), u: t.u.slice() }; }
      else if (use.includes('aim') && share > 0 && c.law && c.safe) ref = turnAt(c, d, bankAsked, twistAsked, speed, share);
      else if (use.includes('aim') && share > 0 && c.law) {
        let m = new Array<number>(n).fill(0), t = steadyTurn(d.phi, d.gamma, bankAsked, twistAsked, m);
        for (let k = 0; k < 40; k += 1) { const z = missing(c, t.x, speed, share); m = m.map((v, i) => v + 0.3 * (z[i] - v)); t = steadyTurn(d.phi, d.gamma, bankAsked, twistAsked, m); }
        // A lean with no steady turn under the law keeps the picture's own aim.
        if (t.x.every((v) => Number.isFinite(v)) && Math.abs(t.x[0]) < 1.3) ref = t;
      } else if (use.includes('aim') && share > 0) {
        let roll = ref.x[0];
        for (let k = 0; k < 8; k += 1) { const t = steadyTurn(d.phi, d.gamma, bankAsked, twistAsked, missing(c, [roll], speed, share)); roll += 0.6 * (t.x[0] - roll); if (k === 7 && (c.roll || c.lean || c.turn || c.slip)) ref = { x: ref.x.map((v, i) => v + share * (t.x[i] - v)), u: ref.u.map((v, i) => v + share * (t.u[i] - v)) }; }
      }
    } else ref = steadyTurn(d.phi, d.gamma, bankAsked, twistAsked, undefined);
    if (given.told?.aim && told) { const z = steadyTurn(told.phi, told.gamma, bankAsked, twistAsked, told.off); if (z.x.every((v) => Number.isFinite(v)) && Math.abs(z.x[0]) < 1.3 && Math.abs(z.x[5]) < 0.35) ref = z; }
    const spot = (lean: number): Place => { const o = looks[0]; return { v: speed, depth, load: Math.max(1, 1 / Math.cos(0.83 * Math.min(1.2, Math.abs(lean)))), look: given.net!.level ? LEVEL : o[3] }; };
    if (given.net?.aim && looks.length > 0 && Math.abs(bankAsked) > 1e-6) {
      const z = netTurn(given.net, bankAsked, twistAsked, spot(bankAsked), lastTurn && Math.sign(lastTurn[0]) === Math.sign(bankAsked) ? lastTurn : undefined, 5);
      if (z.miss < 0.5 && Math.abs(z.p[0]) < 1.2 && Math.abs(z.p[2]) < 0.3 && Math.abs(z.p[3]) < 0.4) { ref = { x: z.x, u: z.u }; lastTurn = z.p; } else lastTurn = undefined;
    }
    const steady = ref, [low, high] = typeof limits.ankle === 'number' ? [-limits.ankle, limits.ankle] : limits.ankle;
    if (given.plan?.feet) {
      // `late`: he feels where his weight presses, and how hard, that many ticks after it is so, whether he leans or not.
      const late = Array.isArray(given.plan.feet) ? 0 : given.plan.feet.late ?? 0;
      felt.push([(this.press as number | undefined) ?? 0, (this.push as number | undefined) ?? 1, (this.normal as number | undefined) ?? 1, xh.slice(0, n)]); while (felt.length > late + 5) felt.shift();
    }
    if (given.plan) {
      const wanted = Math.abs(bankAsked) > 1e-6;
      if (wanted && !way) way = new Array<number>(n).fill(0);
      if (way) {
        const w = (this.weights ?? DEFAULT_WEIGHTS) as DesignWeights, at = way;
        const bend = slope(c, aimed ?? steady.x, speed, share); if (tilt) tilt(steady.x).s.forEach((row, i) => row.forEach((z, j) => { bend[i][j] += z; }));
        const to = (k: number[][]): number[] => [0, 1].map((q) => { let s = steady.u[q]; for (let j = 0; j < n; j += 1) s -= k[q][j] * (at[j] - steady.x[j]); return s; });
        // `plan.feet.see`: the plan and the rider run forward at each pace, the fastest that keeps his weight on his soles.
        const ahead = (me: Any, see: NonNullable<Feet['see']>, side: number, from: readonly number[], now: readonly number[], then: [number, number, number, number[]], before: [number, number, number, number[]]): number => {
          const W = (me.weight as number | undefined) ?? 716.13, plan = given.plan!, own = gainsOn(d, bend, w), fast = gainsOn(d, bend, { ...w, stateScale: w.stateScale.map((z, i) => (i === 2 ? z * plan.lean : i === 3 ? z * (plan.rate ?? 1) : z)), commandScale: plan.cost } as DesignWeights);
          const in01 = (z: number): number => Math.max(0, Math.min(1, z)), clamp = (u: number[]): number[] => [Math.max(low, Math.min(high, u[0])), Math.max(-limits.twist, Math.min(limits.twist, u[1]))];
          const step = (x: readonly number[], u: readonly number[]): number[] => { const m = missing(c, x, speed, share); return (d.phi as number[][]).map((row, i) => { let s = d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1] + m[i]; for (let j = 0; j < n; j += 1) s += row[j] * x[j]; return s; }); };
          const law = (k: number[][], x: readonly number[], r: readonly number[], u: readonly number[]): number[] => [0, 1].map((q) => { let s = u[q]; for (let j = 0; j < n; j += 1) s -= k[q][j] * (x[j] - r[j]); return s; });
          const wants = (a: readonly number[]): number[] => {
            const deep = side * a[2] * DEG, ask = side * steady.x[2] * DEG, part = plan.out === 'own' ? Math.min(in01((ask + 8 - deep) / 4), in01((deep + 5) / 4)) : 1;
            const q = law(fast, a, steady.x, steady.u), o = part < 1 ? law(own, a, steady.x, steady.u) : q; return clamp(q.map((z, i) => o[i] + part * (z - o[i])));
          };
          // What the ankles press with, body weights times m, toward the side he leans to; the last felt place and push put it right.
          const spring = (x: readonly number[]): number => (side * (800 * (x[2] - x[0] - x[8]) + 80 * (x[3] - x[1]))) / W;
          const base = side * PRESS_SIDE * then[0] * then[2] - spring(then[3]), less = see.fall ? Math.min(0, (then[2] - before[2]) / 4) : 0, late = felt.length - 1 - felt.indexOf(then);
          const part = (me.share as number | undefined) ?? 1, today = me.today as number[] | undefined, none = new Array<number>(n).fill(0);
          let best = 0, said: number[] = [], kept: number[] = [], load: number[] = [], found = false;
          for (const g of see.paces ?? [1, 0.5, 0]) {
            let a = from.slice(), x = now.slice(), ok = true; const places: number[] = []; load = [];
            for (let k = 1; k <= see.run + see.stop; k += 1) {
              let u: number[];
              if (k <= see.run) {
                const v2 = wants(a), b = step(a, v2), r = a.slice();
                if (g < 1 && side * (b[2] - a[2]) > 0) { for (let i = 0; i < n; i += 1) b[i] = a[i] + g * (b[i] - a[i]); r[1] *= g; r[3] *= g; }
                u = law(own, x, r, v2); a = b;
              } else u = law(own, x, none, [0, 0]);
              u = clamp(u); if (today && part < 1) u = u.map((z, i) => today[i] + part * (z - today[i]));
              x = step(x, u);
              const N = Math.max(0.2, then[2] + less * (late + k)), place = (base + spring(x)) / N; places.push(place); load.push(spring(x));
              if (Math.abs(place) > see.most) ok = false;
            }
            if (see.brake && side * x[3] > 0) ok = false;
            if (g === 1) said = places;
            kept = places;
            if (ok) { best = g; found = true; break; }
          }
          me.seen = { now: [side * PRESS_SIDE * felt[felt.length - 1][0], felt[felt.length - 1][2], spring(now)], full: see.log ? load : said, kept, go: found ? best : -1 };
          return best;
        };
        const v = to(gainsOn(d, bend, { ...w, stateScale: w.stateScale.map((z, i) => (i === 2 ? z * given.plan!.lean : i === 3 ? z * (given.plan!.rate ?? 1) : z)), commandScale: given.plan.cost } as DesignWeights));
        if (given.plan.out || given.plan.by || given.plan.after) {
          const side = Math.sign(bankAsked) || Math.sign(at[2]) || 1, in01 = (z: number): number => Math.max(0, Math.min(1, z)), deep = side * at[2] * DEG, ask = side * steady.x[2] * DEG, by = given.plan.by;
          const share2 = Math.min(given.plan.out && !(given.plan.out === 'stand' && !wanted) && !(given.plan.out === 'free' && this.free) ? Math.min(in01((ask + 8 - deep) / 4), given.plan.out === 'over' ? 1 : in01((deep + 5) / 4)) : 1, by ? in01((depth - by[0]) / (by[1] - by[0])) : 1, given.plan.after ? in01((((this.settled as number | undefined) ?? 1) - given.plan.after[0]) / (given.plan.after[1] - given.plan.after[0])) : 1);
          if (share2 < 1) { const calm = to(gainsOn(d, bend, w)); for (let q = 0; q < 2; q += 1) v[q] = calm[q] + share2 * (v[q] - calm[q]); }
        }
        v[0] = Math.max(low, Math.min(high, v[0])); v[1] = Math.max(-limits.twist, Math.min(limits.twist, v[1]));
        ref = { x: at.slice(), u: v };
        const on = inWater ? into(at, tiltFace, tiltRate) : at, m = pull ? missing(c, on, speed, share).map((z, i) => z + pull[i]) : left(on);
        way = (d.phi as number[][]).map((row, i) => { let s = d.gamma[i][0] * v[0] + d.gamma[i][1] * v[1] + m[i]; for (let j = 0; j < n; j += 1) s += row[j] * on[j]; return s; });
        if (inWater) way = outOf(way, tiltFace, tiltRate);
        if (given.plan.feet && wanted) {
          const side = Math.sign(bankAsked), f: Feet = Array.isArray(given.plan.feet) ? { from: given.plan.feet[0], to: given.plan.feet[1] } : given.plan.feet;
          const then = felt[Math.max(0, felt.length - 1 - (f.late ?? 0))], load = Math.max(0.2, then[1]);
          lighter += ((load - (pushed ?? load)) / STEP - lighter) * 0.25; pushed = load;
          let out = side * PRESS_SIDE * then[0];
          if (f.ahead) out = (out * load) / Math.max(0.3, load + Math.min(0, lighter) * f.ahead);
          // Feet that carry less than a third of his weight can't press the rail, wherever it stands: no deeper (no ride has met it yet).
          let go = then[1] < 0.3 ? 0 : Math.max(0, Math.min(1, (f.to - out) / (f.to - f.from)));
          if (f.see) {
            const pace = ahead(this, f.see.log ? { ...f.see, paces: [go] } : f.see, side, at, xh, then, felt[Math.max(0, felt.length - 5 - (f.late ?? 0))]);
            if (!f.see.log) go = then[1] < 0.3 ? 0 : pace;
          }
          // Slower along the same way: the places move on by that share, and the two rates shown to the balance are that share of the plan's.
          if (go < 1 && side * (way[2] - at[2]) > 0 && !(f.cross && side * at[2] < 0)) { way = way.map((z, i) => at[i] + go * (z - at[i])); ref.x[1] *= go; ref.x[3] *= go; }
          if (go < 1 && f.hold && side * (way[2] - xh[2]) > 0) { const come = f.hold * (1 - go); way = way.map((z, i) => z + come * (xh[i] - z)); }
          this.pace = go;
        } else { pushed = undefined; lighter = 0; }
        if (!wanted && way.every((z, i) => Math.abs(z - steady.x[i]) < 1e-3)) way = undefined;
      }
    }
    // For the rows: the lean it aims at, the plan's, and the face's tilt across the board.
    this.shown = [steady.x[2], ref.x[2], tiltFace];
    for (let i = 0; i < n; i += 1) this.reference.x[i] = ref.x[i];
    this.reference.u[0] = ref.u[0]; this.reference.u[1] = ref.u[1];
    const u = [0, 0];
    let gains = d.k as number[][];
    if (c.law && c.regain && share > 0) {
      const where = c.regain === 'aim' ? aimed ?? steady.x : xh, bend = slope(c.gain ? { ...c, law: c.gain } : c, where, speed, share); if (tilt) tilt(where).s.forEach((row, i) => row.forEach((z, j) => { bend[i][j] += z; }));
      const made = gainsOn(d, bend, (this.weights ?? DEFAULT_WEIGHTS) as DesignWeights);
      if (made.every((row) => row.every((z) => Number.isFinite(z)))) gains = made;
    }
    if (given.net?.gains && looks.length > 0) {
      const w = (this.weights ?? DEFAULT_WEIGHTS) as DesignWeights, quick = given.net.quick, here = given.net.gains === 'now' ? xh : ref.x, near = given.net.gains === 'now' ? back(1) : ref.u;
      const s = netSlope(given.net, here, near, spot(here[2])), scale = w.stateScale.map((z, i) => (i === 2 ? z * (quick?.lean ?? 1) : i === 3 ? z * (quick?.rate ?? 1) : z)), cost = quick?.cost ?? w.commandScale;
      const g = blockGains(s.A, s.B, [...scale.slice(0, 8).map((z) => (6 * STEP) / (z * z)), 0, 0], [0, 1, 0, 1].map((q) => (w.rho * 3 * STEP) / cost[q] ** 2), lastP, lastP ? 12 : 200);
      if (g.k.every((row) => row.every((z) => Number.isFinite(z))) && Math.max(...g.k[0].map(Math.abs)) < 60) { gains = [g.k[0], g.k[1]]; lastP = g.P; } else lastP = undefined;
    }
    if (given.told?.gains && told) {
      const made = gainsOn({ phi: told.phi, gamma: told.gamma }, told.phi.map((row) => row.map(() => 0)), (this.weights ?? DEFAULT_WEIGHTS) as DesignWeights);
      if (made.every((row) => row.every((z) => Number.isFinite(z)))) gains = made;
    }
    for (let k = 0; k < 2; k += 1) { let s = ref.u[k] - (k === 0 ? b0 : b1); for (let j = 0; j < n; j += 1) s -= gains[k][j] * (xh[j] - ref.x[j]); u[k] = s; }
    // A law whose filter runs off has no command to give: the rider gets none and the estimate starts again, so one lost balance does not stop the whole replay.
    if (!Number.isFinite(u[0]) || !Number.isFinite(u[1])) { u[0] = 0; u[1] = 0; (this.estimate as number[]).fill(0); xh.fill(0); }
    if (!Number.isNaN(this.held[0])) u[0] = this.held[0];
    if (!Number.isNaN(this.held[1])) u[1] = this.held[1];
    const order = this.order as { t: number; side: number } | undefined;
    if (given.jab && order) for (const [a, b, an, tr] of given.jab) if (order.t >= a - 1e-9 && order.t < b - 1e-9) { u[0] += (order.side * an) / DEG; u[1] += order.side * tr; }
    this.raw[0] = u[0]; this.raw[1] = u[1];
    const [least, most] = typeof limits.ankle === 'number' ? [-limits.ankle, limits.ankle] : limits.ankle;
    u[0] = Math.max(least, Math.min(most, u[0])); u[1] = Math.max(-limits.twist, Math.min(limits.twist, u[1]));
    if (this.keepDesign) this.kept = { phi: d.phi.map((r: number[]) => r.slice()), gamma: d.gamma.map((r: number[]) => r.slice()), k: gains.map((r: number[]) => r.slice()), least, most, twist: limits.twist };
    if (given.told?.log) this.used = { k: gains.map((r) => r.slice()), x: ref.x.slice(), u: ref.u.slice(), sent: u.slice(), at: [speed, depth, rail, bankAsked, twistAsked, b0, b1, sense[7] ?? 0, sense[8] ?? 0] };
    this.commands.push(u);
    if (this.commands.length > N + 1) this.commands.shift();
    if (given.knocks) {
      const has = tenOf(senseNow, e[5], e[8], e[9]), tiltThen = tiltFace, rateThen = tiltRate, act = inWater ? into(has, tiltThen, rateThen) : has, m = pull ? missing(c, act, speed, share).map((z, i) => z + pull[i]) : left(act);
      word = (sent) => { const z = (d.phi as number[][]).map((row, i) => { let s = d.gamma[i][0] * (sent[0] + b0) + d.gamma[i][1] * (sent[1] + b1) + m[i]; for (let j = 0; j < n; j += 1) s += row[j] * act[j]; return s; }); return inWater ? outOf(z, tiltThen, rateThen) : z; };
    }
    this.sent[0] = u[0]; this.sent[1] = u[1]; this.bias[0] = b0; this.bias[1] = b1; this.ticks += 1;
    return this.sent;
  };
}
