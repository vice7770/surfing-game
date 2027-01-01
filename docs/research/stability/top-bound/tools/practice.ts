/**
 * A body that reacts while it turns (README, "Practice"): on top of a movement told beforehand a small net corrects the seven parts' targets every HOLD ticks from the button on. It goes by what the surfer feels 0.1 s late: the nine feels and how they changed in the last 0.05 s, the parts' own places and paces, the time since the button and since the throw. The game's own limits and paces of the parts stay. `practice.py` is the learner.
 */
import { STEP } from './hold';
import { HOLD } from './steer';
import { Skill } from './skill';
import type { Tick, Verdict } from './judge';
import type { Any } from '../../top-turn/tools/sea';

/** The middle of each feel over the turns of the fit over five, and how far it spreads; the same of how much it changed in 0.05 s, as a pace a second (the crest, the nose, its turning …). */
const LATE = 6, MIDDLE = [1.7, 8, -20, 0, 1.1, 56, 5.5, -15, -10], SPREADS = [1, 20, 120, 25, 0.5, 8, 1, 20, 120];
/** What the surfer knows of his own parts: trunk, twist, legs, ankles, fold, angle and pace each; in ones of about what they do. */
export function parts(rider: Any): number[] { const b = rider.standingBody; return [rider.swing.angle, rider.swing.rate / 5, rider.twist.angle, rider.twist.rate / 5, (rider.leg.extension + 0.075) * 8, rider.leg.rate / 2, b.pitch.angle * 2, b.pitch.rate / 3, b.hip.angle, b.hip.rate / 5].map((x) => (Number.isFinite(x) ? Math.max(-5, Math.min(5, x)) : 0)); }
export const SEES = 31, ACTS = 7;
/** Weights in one row: for each layer first its matrix, a row an output, then what it adds. */
export interface Net { sizes: number[]; w: number[]; /** The spread of its tries, in ones of a part (none: it does what it means). */ spread?: number[]; seed?: number }
export function think(net: Net, x: readonly number[]): number[] {
  let at = 0, v = x; for (let l = 1; l < net.sizes.length; l += 1) { const a = net.sizes[l - 1], b = net.sizes[l], out = new Array<number>(b), add = at + a * b; for (let j = 0; j < b; j += 1) { let s = net.w[add + j]; for (let k = 0; k < a; k += 1) s += net.w[at + j * a + k] * v[k]; out[j] = l < net.sizes.length - 1 ? Math.tanh(s) : s; } at = add + b; v = out; }
  return v as number[];
}
/** Plain random numbers from a seed, so that a ride can be ridden again. */
function dice(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export class Practice {
  readonly saw: number[][] = []; readonly did: number[][] = []; /** The tick each of its steps began at. */ readonly at: number[] = []; private readonly places: number[][] = []; private n = 0; private readonly roll: () => number;
  constructor(readonly net: Net, seed: number) { this.roll = dice(seed); }
  /** The same surfer's memory with other tries, before the first of them. */
  twin(seed: number): Practice { const p = new Practice(this.net, seed); p.places.push(...this.places); return p; }
  /** Every tick before the body is told: `k` the movement, which gets the correction in `extra`. */
  look(since: number, k: Skill, ticks: readonly Tick[], more: readonly number[][], rider: Any): void {
    this.places.push(parts(rider)); if (since - k.button < -1e-6) return; this.n += 1; if ((this.n - 1) % HOLD) return;
    const i = ticks.length - 1 - LATE, a = Skill.felt(ticks, more, i), b = Skill.felt(ticks, more, i - HOLD), c = (x: number): number => Math.max(-5, Math.min(5, x)), p = this.places[Math.max(0, this.places.length - 1 - LATE)], o = [...a.map((x, j) => c((x - MIDDLE[j]) / SPREADS[j])), ...a.map((x, j) => c((3 * (x - b[j])) / SPREADS[j])), ...p, (since - k.button) * 2, since >= k.thrown ? 0.5 + (since - k.thrown) * 2 : 0, since >= k.thrown ? 1 : 0].map((x) => Math.round(x * 1e4) / 1e4);
    const mean = think(this.net, o), act = mean.map((x, j) => { const s = this.net.spread?.[j]; return Math.round((s ? x + s * Math.sqrt(-2 * Math.log(1 - this.roll())) * Math.cos(2 * Math.PI * this.roll()) : x) * 1e4) / 1e4; });
    this.saw.push(o); this.did.push(act); this.at.push(ticks.length); k.extra = act.map((x) => Math.max(-5, Math.min(5, x)));
  }
  /** What each step was worth: how far the turn got on the way, step by step, and at the last one the turn itself. Nothing after tick `end` (the fall) counts. */
  pay(rows: readonly Tick[], begin: number, end: number, v: Verdict): { o: number[][]; a: number[][]; r: number[] } {
    const e = Math.min(end, rows.length), got: number[] = []; let top = -1, least = Infinity, past = 0, level = false; const one = (x: number): number => Math.max(0, Math.min(1, x));
    for (let i = Math.max(0, begin - 6); i < e; i += 1) {
      const r = rows[i]; if (r.seen >= 0.35 && r.above > -30 && (top < 0 || r.nose > rows[top].nose)) { top = i; least = Infinity; past = 0; level = false; }
      if (top < 0) { got[i] = 0; continue; } const T = rows[top]; if (!level) least = Math.min(least, r.load, r.pace >= 2 ? Infinity : 0); if (r.nose <= 0) level = true;
      // The way up: the highest nose so far, worth the more the higher on the wave; the way down counts only from a nose that is a top turn's, on loaded feet until level.
      const up = one((T.nose + 20) / 65) * (0.4 + 0.6 * one(T.face / 0.6)), worth = one((T.nose - 5) / 15) * one((T.face - 0.3) / 0.2); if (least >= 0.35) past = Math.max(past, 0.5 * one((T.nose - r.nose) / (T.nose + 45)) + 0.5 * one((T.above - r.above) / (T.above + 45)));
      got[i] = 2 * up + 3 * worth * past;
    }
    const n = this.at.findIndex((t) => t >= e), steps = n < 0 ? this.at.length : n, real = v.whole && v.nose >= 20 && v.high >= 0.5, r = Array.from({ length: steps }, (_, k) => { const to = k + 1 < steps ? this.at[k + 1] : e; return (got[Math.min(to, e) - 1] ?? 0) - (k ? got[this.at[k] - 1] ?? 0 : got[Math.max(0, this.at[0] - 1)] ?? 0); });
    if (steps) r[steps - 1] += real ? 2 + (v.good ? 4 : 0) + (v.high >= 0.7 ? 0.5 : 0) : 0; return { o: this.saw.slice(0, steps), a: this.did.slice(0, steps), r: r.map((x) => Math.round(x * 1e4) / 1e4) };
  }
}
void STEP;
