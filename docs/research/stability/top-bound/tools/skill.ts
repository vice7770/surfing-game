/**
 * One body for many low turns (README, "One body for many low turns"): `many.ts`'s one setting for all of them, and `hold.ts`'s answers to what the surfer feels. The bench (`top.ts`, do: 'skill') and the running sea ride it with this one file.
 * The hand is a player's: the button somewhere round the wave's moment, the throw some time after it (`Hand`). The body keeps the wave's time: its plan begins when the crest is `cb` seconds away, whenever the button came, and it holds an early throw back
 * until the crest is `ct` away, `wait` s at most. All it goes by is 0.1 s old.
 */
import type { Any } from '../../top-turn/tools/sea';
import { handOf, wants, type Form } from './forms';
import { SENSES, STEP, UNIT, bumps } from './hold';
import type { Tick } from './judge';
import { LOT, corrected } from './steer';

const DEG = 180 / Math.PI, FAR = 90, MOMENT = 0.03;
/** What the surfer feels: `hold.ts`'s five (the crest behind the body, m; the nose for the beach, deg, and how fast it turns, deg/s; the body from upright, deg; the load, body weights), how steep the water in front stands, deg, and the speed over the water, m/s; and since 31 December, 16:50 UTC the nose against the crest's line from above, deg, + up the wave, and how fast that turns, deg/s. How much of each counts as 1. */
export const FEELS = 9, UNITS = [...UNIT, 6, 0.5, 8, 60];
/** The parts: `steer.ts`'s six and the lean told on top of the water's (`first` before the throw, `over` after it), 1 = 5 deg. */
export const PARTS = 7, LEAN = 5 / DEG;
/** The numbers of the search, 0 = the plan as it is: the two moments (1 = 0.03 s), what the throw's moment answers (the feels), the bumps (7 parts, each before, at and after the throw), the gains (2 acts, 7 parts, the feels), the share of the water's own lean (1 = 0.1) and `after` (1 = 0.5). */
export const atOf = (feels: number) => ({ waits: 2, bumps: 2 + feels, gains: 2 + feels + PARTS * 3, share: 2 + feels + PARTS * 3 + 2 * PARTS * feels }), countOf = (feels: number): number => atOf(feels).share + 2, COUNT = countOf(FEELS);
/** `clock`: the plan's time runs from the button ('button', as `hold.ts`) or from the wave's moment ('crest'). `after`: after the throw it goes on from the plan's own throw ('throw'), or an early throw leaves the body in the wave's time ('crest'). `wait`: how long an early throw is held back at most, s. `clip`: how many units a feel counts at most. `raw`: the crest's distance as the gauge has it, in stairs of 0.3 m (`hold.ts`), and not smoothed. */
export interface Rule { clock: 'button' | 'crest'; after: 'throw' | 'crest'; wait: number; clip: number; raw?: boolean }
/** `gap`: from the button to the throw in the plan's own time, s; `cb`, `ct`: how many seconds the crest is away at the two; `mean`: what a ride that comes round feels, a tick a row from plan time `s0` on (none: the answers are off). */
export interface Plan { form: Form; rule: Rule; gap: number; cb: number; ct: number; s0: number; mean?: number[][] }
/** The player's hand: the button `off` s after the wave's moment, the throw `gap` s after the button; or both told, s after the stand (`told`: the check against `hold.ts`). */
export interface Hand { off?: number; gap?: number; told?: [number, number] }
/** The crest behind the body at tick `i`, m, and how fast it comes, m/s: a straight line through the last WINDOW ticks, for the gauge finds the crest in stairs of about 0.3 m. */
const WINDOW = 16;
export function crest(more: readonly number[][], i: number): [number, number] {
  let n = 0, x = 0, y = 0, xx = 0, xy = 0; for (let k = Math.max(0, i - WINDOW + 1); k <= i; k += 1) { const v = more[k][0], t = k - i; if (!Number.isFinite(v)) continue; n += 1; x += t; y += v; xx += t * t; xy += t * v; }
  const d = n * xx - x * x, c = d > 0 ? (n * xy - x * y) / d : 0; return n ? [(y - c * x) / n, -c / STEP] : [0, 0];
}
/** Seconds until the crest is under the body, seen at tick `i` and carried on by `late` ticks. */
export function away(more: readonly number[][], i: number, late = 0): number { const [d, c] = crest(more, Math.max(0, i)); return d / Math.max(1.5, c) - late * STEP; }

/** The steepest water across the wave from the crest beside the surfer to 4.8 m in front of it, deg, as `WallTurn.stands` looks for it. `f`: the wave's gauge, `c`: the board's middle, `spot`: a sample to write into. */
export function standing(water: Any, f: Any, c: { x: number; z: number }, spot: Any): number {
  if (!f.valid) return NaN;
  let most = 0; for (let k = 0; k <= 12; k += 1) { const m = k * 0.4 - f.aheadOfCrest, x = c.x + f.directionX * m, z = c.z + f.directionZ * m, n = water.sampleAt(x, water.surfaceAt(x, z), z, spot); most = Math.max(most, Math.atan2(n.normalX * f.directionX + n.normalZ * f.directionZ, n.normalY)); }
  return most * DEG;
}

export class Skill {
  button = FAR; thrown = FAR + 1; decided = 0;
  /** When the wave's two moments came, as the surfer feels them, s after the stand; the plan's time at the throw; how long the throw was held back. */
  tb?: number; tt?: number; waited = 0;
  private at?: number;
  private due = FAR;
  /** A plan of 130 numbers goes by the first 7 feels. */
  private readonly feels: number;
  private readonly at0: ReturnType<typeof atOf>;
  constructor(readonly plan: Plan, private readonly y: readonly number[], private readonly hand: Hand, private readonly low: readonly Any[], private readonly begins: readonly number[], private readonly branch: number, private readonly latest: number) { this.feels = y.length === countOf(7) ? 7 : FEELS; this.at0 = atOf(this.feels); }
  get steps(): Any[] { return handOf(this.low, this.begins, this.branch, this.button, this.thrown); }
  /** What is felt at tick `i`; `more` is `top.ts`'s row beside it: [0] the crest behind the body, [6] how steep the water in front stands. */
  static felt(ticks: readonly Tick[], more: readonly number[][], i: number, raw = false): number[] {
    const k = Math.max(0, i), T = ticks[k], back = ticks[Math.max(0, k - 3)]; return [raw ? more[k][0] : crest(more, k)[0], T.nose, (T.nose - back.nose) / (3 * STEP), T.body, T.load, more[k][6], T.pace, T.above, (T.above - back.above) / (3 * STEP)].map((x) => (Number.isFinite(x) ? x : 0));
  }
  /** What is off against the mean ride at plan time `s`, in units. */
  private off(ticks: readonly Tick[], more: readonly number[][], s: number): number[] {
    const { mean, s0, rule } = this.plan; if (!mean?.length) return new Array<number>(this.feels).fill(0);
    const was = mean[Math.max(0, Math.min(mean.length - 1, Math.round((s - s0) / STEP) - 1 - SENSES))]; return Skill.felt(ticks, more, ticks.length - 1 - SENSES, rule.raw).slice(0, this.feels).map((x, i) => Math.max(-rule.clip, Math.min(rule.clip, (x - was[i]) / UNITS[i])));
  }
  /** The plan's time now. */
  private time(since: number, thrown: boolean, soon: number): number {
    const { gap, rule, cb } = this.plan, { tb, tt } = this;
    if (rule.clock === 'button') return thrown ? gap + since - this.thrown : Math.min(since - this.button, this.thrown - this.button > gap + 1e-6 ? gap : Infinity);
    // Before the wave's moment the plan stands at its beginning; less than 0 only tells which moment of the mean ride this is.
    const s = tt !== undefined ? gap : tb === undefined ? Math.min(0, cb - this.y[0] * MOMENT - soon) : Math.min(gap, since - tb);
    if (!thrown) return s; if (rule.after === 'throw') return gap + since - this.thrown;
    this.at ??= Math.max(0, s); const on = this.at + since - this.thrown; return tt === undefined ? on : Math.max(on, gap + since - Math.max(tt, this.thrown));
  }
  /** The hand's steps when they change, else undefined. Before the hand's step. */
  look(since: number, ticks: readonly Tick[], more: readonly number[][]): Any[] | undefined {
    const { plan, y, hand } = this, i = ticks.length - 1; if (hand.told) { if (this.decided) return undefined; [this.button, this.thrown] = hand.told; this.decided = 2; return this.steps; } if (since < this.branch - 1e-6) return undefined;
    const soon = away(more, i - SENSES, SENSES), cb = plan.cb - y[0] * MOMENT;
    if (this.tb === undefined && soon <= cb) this.tb = since;
    if (this.decided === 0) {
      if (away(more, i) > cb - (hand.off ?? 0) && since < this.latest) return undefined;
      this.decided = 1; this.button = since + STEP; this.due = this.button + (hand.gap ?? plan.gap); return this.steps;
    }
    if (this.tt === undefined) { const z = this.off(ticks, more, this.time(since, false, soon)); let late = y[1]; for (let k = 0; k < this.feels; k += 1) late += y[this.at0.waits + k] * z[k]; if (soon <= plan.ct - Math.max(-6, Math.min(6, late)) * MOMENT) this.tt = since; }
    if (this.decided === 1 && since >= this.due - 2 * STEP - 1e-6 && (this.tt !== undefined || since >= this.due + plan.rule.wait - 2 * STEP - 1e-6)) { this.decided = 2; this.thrown = Math.max(since + 2 * STEP, this.button + 0.05); this.waited = this.thrown - this.due; return this.steps; }
    return undefined;
  }
  /** What the parts are told now, and the plan's time (`s`). */
  body(since: number, ticks: readonly Tick[], more: readonly number[][]): { told: Any; s: number } | undefined {
    if (since - this.button < -1e-6) return undefined;
    const { plan, y } = this, thrown = since >= this.thrown - 1e-6, s = this.time(since, thrown, away(more, ticks.length - 1 - SENSES, SENSES)), w = wants(plan.form.body!, s, thrown); if (w.last === 0) return { told: w, s };
    const b = bumps(s - plan.gap), z = this.off(ticks, more, s), AT = this.at0, act = AT.gains + (thrown ? PARTS * this.feels : 0);
    const d = Array.from({ length: PARTS }, (_, m) => { let x = 0; for (let k = 0; k < 3; k += 1) x += b[k] * y[AT.bumps + m * 3 + k]; let g = 0; for (let k = 0; k < this.feels; k += 1) g += y[act + m * this.feels + k] * z[k]; return Math.max(-8, Math.min(8, x + Math.max(-6, Math.min(6, g)))); });
    const { its } = plan.form; return { told: { ...corrected(w, d.slice(0, LOT.length), plan.form.body!), first: its.first + d[6] * LEAN, over: its.over + d[6] * LEAN, share: its.share + y[AT.share] * 0.1, after: Math.max(0, its.after + y[AT.share + 1] * 0.5) }, s };
  }
}
