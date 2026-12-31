/**
 * The turn that holds (README, "The turn that holds"): a found turn whose button and throw may be told by the wave, whose plan is moved by three wide bumps a part, and whose parts answer what the surfer feels. The bench (`top.ts`, do: 'hold') and the running sea (`running.ts`) ride it with this one file.
 * All that is seen or felt is 0.1 s old. The finger is told 4 ticks before the button and 5 before the throw, so that a hand's miss of 3 ticks to either side can be ridden.
 */
import type { Any } from '../../top-turn/tools/sea';
import { handOf, wants, type Form } from './forms';
import type { Tick } from './judge';
import { LOT, corrected } from './steer';

export const STEP = 1 / 60, SENSES = 6;
const LEAD = { button: 4, throw: 5 }, WIDE = 0.12, FAR = 90;
/** `button`: at the found moment after the stand ('clock'), or when the crest is as many seconds away as it was in the found ride ('crest'). `throw`: the found time after the button ('gap'), when the crest is so near again ('crest'), or when the nose has come up as far ('pitch'); the last two no more than WIDE s from the found time. `legs`: after the throw as told, or from Low's full depth on ('low'), as the older code rode them. */
export interface Rule { button: 'clock' | 'crest'; throw: 'gap' | 'crest' | 'pitch'; legs?: 'low' }
/** What was off in one ride: the hand's miss at the button and at the throw, ticks. */
export interface Miss { eb?: number; et?: number }
/** What the surfer feels: the crest behind the body, m; the nose the beach sees, deg, and how fast it turns, deg/s; the body from upright, deg, + to the beach; the load, body weights. And how much of each counts as 1. */
export const FEELS = 5, UNIT = [0.2, 6, 60, 6, 0.3], PARTS6 = 6;
/** The numbers of the search, 0 = the found turn: the two moments (1 = 0.03 s), the bumps (6 parts, each before, at and after the throw, in `LOT`s), the gains (2 acts, 6 parts, 5 feels, `LOT`s for one `UNIT`). */
export const COUNT = 2 + PARTS6 * 3 + 2 * PARTS6 * FEELS, MOMENT = 0.03;
const CENTRES = [-0.2, 0.1, 0.4];
/** How much of each bump there is `s` seconds after the throw: together always 1. */
export function bumps(s: number): [number, number, number] {
  if (s <= CENTRES[0]) return [1, 0, 0]; if (s >= CENTRES[2]) return [0, 0, 1];
  const i = s < CENTRES[1] ? 0 : 1, f = (s - CENTRES[i]) / (CENTRES[i + 1] - CENTRES[i]); return i === 0 ? [1 - f, f, 0] : [0, 1 - f, f];
}
export function felt(ticks: readonly Tick[], behind: readonly number[], i: number): number[] {
  const k = Math.max(0, i), T = ticks[k], back = ticks[Math.max(0, k - 3)]; return [behind[k], T.nose, (T.nose - back.nose) / (3 * STEP), T.body, T.load].map((x) => (Number.isFinite(x) ? x : 0));
}
/** Seconds until the crest is under the body, as it came on in the last 0.1 s. */
export function away(behind: readonly number[], i: number): number { const k = Math.max(6, i), c = (behind[k - 6] - behind[k]) / (6 * STEP); return behind[k] / Math.max(1, c); }
/** What the found ride leaves for the others: its two moments, how far the crest was and the nose had come when they were decided, and what was felt from 0.3 s before the button on, a tick a row. */
export interface Found { form: Form; rule: Rule; button: number; thrown: number; from: number; crest: number; crestThrow: number; pitch: number; rises: number; lagB: number; lagT: number; /** The first row's moment, s from the button. */ s0: number; felt: number[][] }
const FIRST = 18;
/** From the found turn ridden by the clock; `from`: s after the stand at which the copies begin. */
export function foundOf(form: Form, rule: Rule, ticks: readonly Tick[], behind: readonly number[], button: number, thrown: number, from: number, end: number): Found {
  const seen = (k: number): number => k - 1 - SENSES, last = (at: number): number => { let k = 0; while (k + 1 < ticks.length && ticks[k + 1].t <= at + 1e-6) k += 1; return k; };
  const kb = last(button - LEAD.button * STEP), kt = last(thrown - LEAD.throw * STEP), crest = away(behind, seen(kb)), crestThrow = away(behind, seen(kt)), pitch = ticks[seen(kt)].nose, rises = Math.max(40, (ticks[seen(kt)].nose - ticks[seen(kt) - 3].nose) / (3 * STEP));
  const kf = last(from) + 1, now: Found = { form, rule, button, thrown, from, crest, crestThrow, pitch, rises, lagB: 0, lagT: 0, s0: 0, felt: [] };
  // When the rule itself says so in this very ride, so that it comes out the same to the tick.
  let k1 = Math.max(kf, 0); if (rule.button === 'clock') k1 = kb; else while (k1 < kb && away(behind, seen(k1)) > crest + 1e-9) k1 += 1;
  now.lagB = button - ticks[k1].t;
  let k2 = ticks.findIndex((x) => x.t >= thrown - LEAD.throw * STEP - WIDE - 1e-6); const comes = (k: number): boolean => (rule.throw === 'pitch' ? ticks[seen(k)].nose >= pitch - 1e-9 : away(behind, seen(k)) <= crestThrow + 1e-9);
  if (rule.throw === 'gap') k2 = kt; else while (k2 < kt && !comes(k2)) k2 += 1;
  now.lagT = thrown - ticks[k2].t;
  const b = ticks.findIndex((x) => x.t >= button - 1e-6); now.s0 = ticks[b].t - button; for (let k = b - FIRST; k < Math.min(ticks.length, end); k += 1) now.felt.push(felt(ticks, behind, k));
  return now;
}
/** One ride's hand and body: `look` before the hand's step, `body` when the parts are told. */
export class Holds {
  button = FAR; thrown = FAR + 1; decided = 0;
  private readonly gap: number;
  constructor(readonly found: Found, private readonly y: readonly number[], private readonly miss: Miss, private readonly low: readonly Any[], private readonly begins: readonly number[], private readonly branch: number) { this.gap = found.thrown - found.button; }
  get steps(): Any[] { return handOf(this.low, this.begins, this.branch, this.button, this.thrown); }
  /** The hand's steps when they change, else undefined. */
  look(since: number, ticks: readonly Tick[], behind: readonly number[]): Any[] | undefined {
    const { found: f, y, miss } = this, i = ticks.length - 1 - SENSES, eb = (miss.eb ?? 0) * STEP, et = (miss.et ?? 0) * STEP;
    if (this.decided === 0) {
      const late = y[0] * MOMENT, clock = f.rule.button === 'clock', at = f.button + late + eb, comes = clock ? since >= at - 2 * STEP - 1e-6 : since >= this.branch - 1e-6 && away(behind, i) <= f.crest - late + 1e-9;
      if (!comes) return undefined;
      this.decided = 1; this.button = clock ? Math.max(since + STEP, at) : Math.max(since + STEP, since + f.lagB + eb); this.thrown = this.button + this.gap + 0.5;
      if (f.rule.throw === 'gap') { this.decided = 2; this.thrown = Math.max(this.button + 0.05, this.button + this.gap + y[1] * MOMENT + et); }
      return this.steps;
    }
    if (this.decided === 1) {
      const late = y[1] * MOMENT, due = this.button - eb + this.gap + late - LEAD.throw * STEP, comes = f.rule.throw === 'pitch' ? ticks[Math.max(0, i)].nose >= f.pitch + late * f.rises - 1e-9 : away(behind, i) <= f.crestThrow - late + 1e-9;
      if (since < due - WIDE - 1e-6 || (!comes && since < due + WIDE)) return undefined;
      this.decided = 2; this.thrown = Math.max(since + 2 * STEP, this.button + 0.05, since + f.lagT + et); return this.steps;
    }
    return undefined;
  }
  /** What the parts are told now. */
  body(since: number, ticks: readonly Tick[], behind: readonly number[]): Any | undefined {
    if (since - this.button < -1e-6) return undefined;
    const { found: f, y } = this, thrown = since >= this.thrown - 1e-6, s = thrown ? this.gap + since - this.thrown : Math.min(since - this.button, this.thrown - this.button > this.gap + 1e-6 ? this.gap : Infinity), w = wants(f.form.body!, s, thrown); if (w.last === 0) return w;
    if (thrown && f.rule.legs === 'low') w.legs = [1, 1, 1];
    const b = bumps(s - this.gap), now = felt(ticks, behind, ticks.length - 1 - SENSES), k = Math.round((s - f.s0) / STEP) + FIRST - 1 - SENSES, was = f.felt[k], z = was ? now.map((x, i) => (x - was[i]) / UNIT[i]) : now.map(() => 0), act = 2 + PARTS6 * 3 + (thrown ? PARTS6 * FEELS : 0);
    const d = LOT.map((_, m) => { let x = 0; for (let i = 0; i < 3; i += 1) x += b[i] * y[2 + m * 3 + i]; let g = 0; for (let i = 0; i < FEELS; i += 1) g += y[act + m * FEELS + i] * Math.max(-4, Math.min(4, z[i])); return Math.max(-8, Math.min(8, x + Math.max(-6, Math.min(6, g)))); });
    return corrected(w, d, f.form.body!);
  }
}
