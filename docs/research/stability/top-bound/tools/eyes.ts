/**
 * A hand that sees the wave (README, "A hand that sees the wave"): the stick alone, from nothing to full toward the wave, and one stance a ride. It brings the nose onto a line in the seconds the crest is still away: `aim` degrees below the crest's line when the crest is AT s away, turning up at `turn` degrees a second over the last `last` s before that, steeper down and turning at `fast` before.
 * What it goes by is `late` s old: how far the crest is behind the body and how fast it comes, where the nose points against the crest's line. It carries both on to now by itself. Its own errors, drawn once a ride: the aim and the moment.
 */
import { crest } from './skill';
import { STEP } from './hold';
import type { Tick } from './judge';

/** The moment the line is told for: the button goes down with the crest so many seconds away. */
export const AT = 0.65;
/** `comes`: how fast the crest will come at least once the board runs along the wave, m/s (straight down the wave it does not come at all). `begin`: not before, s after the stand. `near`: nor while the crest is further away than so many s. `soon`: how far ahead of itself the hand steers, s. `tight`: in how many s it wants to be back on the line. `full`: what full stick turns, deg/s. `damp`: how much stick 1 deg/s too slow is worth. `least`: the least stick once it has begun. `off`: the stick is let go for good when the crest is so many s away. */
export interface Rule { l2: number; r2: number; aim: number; turn: number; last: number; fast: number; comes: number; begin: number; near: number; soon: number; tight: number; full: number; damp: number; least: number; off: number }
export interface Errors { /** s. */ late: number; /** The stick from nothing to full, s. */ over: number; /** Degrees and seconds off in this ride. */ aim: number; at: number; /** How much stick too much is held. */ hold?: number }
export class Seer {
  stick = 0; begun?: number; /** What the hand saw and wanted, a row a tick: seconds to the crest, the nose now, the line. */ readonly saw: number[][] = [];
  constructor(readonly rule: Rule, readonly errors: Errors, private readonly ride: { ticks: readonly Tick[]; more: readonly number[][] }) {}
  /** The line: where the nose belongs when the crest is `s` seconds away, and how fast it turns there. */
  line(s: number): [number, number] { const { aim, turn, last, fast } = this.rule, x = s - AT; return x <= last ? [aim - turn * x, turn] : [Math.max(-90, aim - turn * last - fast * (x - last)), fast]; }
  hold(since: number): { stick: number; l2: number; r2: number; snap: number; trim: number; back: number } {
    const { rule: r, errors: e } = this, { ticks: T, more } = this.ride, lag = Math.round(e.late / STEP), i = T.length - 1 - lag; let want = 0;
    if (i >= 6) {
      const [d, c] = crest(more, i), b = Math.max(0, i - 6), turns = (T[i].above - T[b].above) / ((i - b) * STEP), now = T[i].above + turns * lag * STEP, comes = Math.max(r.comes, c), s = (d - c * lag * STEP) / comes + e.at, [h, v] = this.line(s - r.soon), goal = Math.max(0, Math.min(r.full * 1.2, v + (h + e.aim - now - turns * r.soon) / r.tight));
      if (this.begun === undefined && since >= r.begin && s <= r.near && h + e.aim > now - 2) this.begun = since;
      if (this.begun !== undefined && !(s < r.off && c > 0)) want = Math.max(r.least, Math.min(1, goal / r.full + r.damp * (goal - turns)));
      this.saw.push([s, now, h]);
    }
    const most = STEP / Math.max(STEP, e.over); this.stick += Math.max(-most, Math.min(most, want - this.stick));
    return { stick: this.stick, l2: r.l2, r2: r.r2, snap: 0, trim: 0, back: 0 };
  }
}
/** How the board answers the stick, as a hand that has practised knows it, in steps of 0.1 s (fitted on 288 random hands from the searched waves' starts): the nose's turning from the turning now, the lean with and across the wave, the stick now and 0.1, 0.2 and 0.3 s ago, the crest under 4 m away, 1; the lean from the last two and the sticks; the speed's change from the speed, how much of it goes to the beach, the lean, 1. */
export interface Model { w: number[]; l: number[]; v: number[] }
/** A hand that looks ahead: every 0.1 s it goes through what the stick could do from now on and takes what brings the nose to `aim` degrees, turning up at `turn`, with the crest AT s away and coming at no more than `comes` m/s. */
export interface Ahead { l2: number; r2: number; model: Model; aim: number; turn: number; comes: number; /** What one unit of the price is: deg, deg/s, m/s. */ per: [number, number, number]; /** Not before, s after the stand. */ begin?: number; /** Over how many s before that moment it wants to be on the line already. */ over?: number; /** The speed over the water below which it costs, m/s, and what one unit of that is. */ pace?: [number, number]; sticks?: number[]; blocks?: number[] }
const BLOCKS = [2, 3, 4, 6, 99], STICKS = [0, 0.35, 0.65, 1], LONG = 34, RAD = Math.PI / 180;
export class Planner {
  stick = 0; begun?: number; readonly saw: number[][] = []; private want = 0; private next = 0; private wave = NaN; private readonly sticks: number[] = [];
  constructor(readonly rule: Ahead, readonly errors: Errors, private readonly ride: { ticks: readonly Tick[]; more: readonly number[][] }) {}
  /** One step of 0.1 s: s = [nose, turning, lean, lean before, speed, crest's distance], `u` the sticks, the last one first. */
  private go(s: number[], u0: number, u1: number, u2: number, u3: number): void {
    const { w, l, v } = this.rule.model, c = Math.cos(s[0] * RAD), down = Math.sin(-s[0] * RAD), turning = w[0] * s[1] + w[1] * s[2] * c + w[2] * s[2] * (1 - c) + w[3] * u0 + w[4] * u1 + w[5] * u2 + w[6] * u3 + w[7] * Math.max(0, 4 - s[5]) + w[8], lean = l[0] * s[2] + l[1] * s[3] + c * (l[2] * u0 + l[3] * u1 + l[4] * u2 + l[5] * u3 + l[6]) + l[7], pace = v[0] * s[4] + v[1] * down + v[2] * s[2] + v[3];
    s[5] -= 0.1 * (this.wave - s[4] * down); s[0] += 0.1 * turning; s[1] = turning; s[3] = s[2]; s[2] = lean; s[4] = Math.max(2, s[4] + 0.1 * pace);
  }
  private plan(i: number, lag: number): void {
    const { rule: r, errors: e } = this, { ticks: T, more } = this.ride, was = (k: number): number => this.sticks[Math.max(0, this.sticks.length - 1 - k)] ?? 0, [d, c] = crest(more, i), b = Math.max(0, i - 6), C = c + T[i].pace * Math.sin(-T[i].above * RAD); this.wave = Number.isNaN(this.wave) ? C : this.wave + 0.25 * (C - this.wave);
    const now = [T[i].above, (T[i].above - T[b].above) / ((i - b) * STEP), -T[i].body, -T[b].body, T[i].pace, d]; for (let k = lag; k > 0; k -= 6) this.go(now, was(k), was(k + 6), was(k + 12), was(k + 18));
    const most = 0.1 / Math.max(0.1, e.over), rows = [was(0), was(6), was(12)], sticks = r.sticks ?? STICKS, blocks = r.blocks ?? BLOCKS, m = sticks.length, early = r.over ?? 0.5, [least, unit] = r.pace ?? [4.8, 0.5]; let best = Infinity;
    for (let n = 0; n < m ** blocks.length; n += 1) {
      const s = now.slice(); let [u1, u2, u3] = rows, u = was(0), q = n, block = 0, left = blocks[0], price = 0, all = 0, there = false;
      for (let k = 0; k < LONG; k += 1) {
        if (left === 0) { block += 1; q = Math.floor(q / m); left = blocks[block]; } left -= 1; const to = sticks[q % m]; u += Math.max(-most, Math.min(most, to - u)); this.go(s, u, u1, u2, u3); u3 = u2; u2 = u1; u1 = u; if (s[0] > 30) break;
        const comes = this.wave - s[4] * Math.sin(-s[0] * RAD), away = s[5] / Math.max(1.5, comes) + e.at; if (comes <= 0.5 || away > AT + early) continue;
        // On the way in: near the line; at the moment itself (the last one) also no faster a crest than `comes` and no slower a surfer than `pace`.
        const last = away <= AT, x = Math.min(25, ((s[0] - r.aim - e.aim + r.turn * (away - AT)) / r.per[0]) ** 2) + Math.min(16, ((s[1] - r.turn) / r.per[1]) ** 2), w = last ? 2 : 1; price += w * x; all += w; if (last) { price = price / all + Math.min(9, Math.max(0, comes - r.comes) / r.per[2]) + Math.min(9, Math.max(0, least - s[4]) / unit); there = true; break; }
      }
      if (!there) price = 60 + Math.max(0, s[5]); if (price < best - 1e-9) { best = price; this.want = sticks[n % m]; }
    }
    this.saw.push([best, now[0], now[5]]);
  }
  hold(since: number): { stick: number; l2: number; r2: number; snap: number; trim: number; back: number } {
    const { rule: r, errors: e } = this, lag = Math.round(e.late / STEP), i = this.ride.ticks.length - 1 - lag;
    if (i >= 6 && since >= this.next - 1e-6 && since >= (r.begin ?? 0)) { this.plan(i, lag); this.next = since + 0.1; if (this.want > 0) this.begun ??= since; }
    const most = STEP / Math.max(STEP, e.over); this.stick += Math.max(-most, Math.min(most, this.want - this.stick)); this.sticks.push(this.stick);
    return { stick: this.stick, l2: r.l2, r2: r.r2, snap: 0, trim: 0, back: 0 };
  }
}
/** What has been learnt from many random hands (`learn.py`): for each stretch of seconds the crest seems away, the nose, its turning, the wall, the crest's coming and the speed as the button goes down, each a sum over the features, their squares and products; how far off each is; the sticks still to come are the last features. */
export interface Learnt { l2: number; r2: number; full: boolean; lag: number; sticks: number[]; plans: number[][]; bins: { lo: number; hi: number; mean: number[]; std: number[]; i: number[]; j: number[]; coef: number[][]; off: number[] }[]; from: number; spans: number[][]; windows: [number, number][] }
const erf = (x: number): number => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }, under = (x: number): number => 0.5 * (1 + erf(x / Math.SQRT2));
/** One row of features, as `learn.py` has them: what is seen at row `j` (ticks), what the hand itself did up to now (row `i`). */
export function seenAt(ticks: readonly Tick[], more: readonly number[][], sticks: readonly number[], i: number, j: number, full: boolean, off: [number, number]): number[] {
  const f = (x: number): number => (Number.isFinite(x) ? x : 0), b = Math.max(0, j - 6), a = Math.max(0, j - 12), [d, c] = crest(more, j), u = (k: number): number => sticks[Math.max(0, i - k)] ?? 0, h = ticks[j].above - off[0], out = [h, (ticks[j].above - ticks[b].above) / 0.1, (ticks[b].above - ticks[a].above) / 0.1, d + off[1] * Math.max(0, c), c, i * STEP, u(0), u(6), u(12), u(18)];
  if (full) out.push(ticks[j].body, ticks[b].body, more[j][1], more[b][1], more[j][2], more[j][8], more[b][8], ticks[j].nose, ticks[j].load, ticks[j].pace, more[j][6], ticks[j].face);
  return out.map(f);
}
/** A hand that goes by what was learnt: every 0.1 s it takes, of the sticks it could hold from now on, the ones after which the surfer is most likely right. Before the crest is as near as the first stretch it holds full stick. */
export class Knower {
  stick = 0; begun?: number; readonly saw: number[][] = []; private want = 1; private readonly sticks: number[] = [0];
  constructor(readonly rule: Learnt, readonly errors: Errors, private readonly ride: { ticks: readonly Tick[]; more: readonly number[][] }) {}
  private plan(i: number): void {
    const { rule: r, errors: e, ride } = this, j = i - r.lag; if (j < 12) return; const x = seenAt(ride.ticks, ride.more, this.sticks, i, j, r.full, [e.aim, e.at]), s = x[3] / Math.max(4, x[4]) - r.lag * STEP, bin = r.bins.find((q) => s >= q.lo && s < q.hi); if (!bin || i * STEP < r.from) { if (s < r.bins[0].lo && i * STEP > 1.5) this.want = r.sticks[0]; return; }
    const n0 = x.length, m = r.spans.length, most = 0.1 / Math.max(0.1, e.over); let best = -1;
    for (const p of r.plans) {
      // The sticks to come, a row each, as the slow finger gets there; the means over the stretches.
      let u = x[6]; const rows: number[] = []; for (let k = 0; k < 16; k += 1) { const to = p[r.spans.findIndex((q) => k < q[1])] ?? p[p.length - 1]; u += Math.max(-most, Math.min(most, to - u)); rows.push(u); }
      for (let q = 0; q < m; q += 1) { let a = 0; for (let k = r.spans[q][0]; k < r.spans[q][1]; k += 1) a += rows[k]; x[n0 + q] = a / (r.spans[q][1] - r.spans[q][0]); }
      const z = x.map((v, k) => (v - bin.mean[k]) / bin.std[k]); let like = 1;
      for (let q = 0; q < r.windows.length; q += 1) { const c = bin.coef[q], nz = z.length; let y = c[nz + bin.i.length]; for (let k = 0; k < nz; k += 1) y += c[k] * z[k]; for (let k = 0; k < bin.i.length; k += 1) y += c[nz + k] * z[bin.i[k]] * z[bin.j[k]]; const [lo, hi] = r.windows[q]; like *= Math.max(1e-4, under((hi - y) / bin.off[q]) - under((lo - y) / bin.off[q])); }
      if (like > best) { best = like; [this.want] = p; }
    }
    this.saw.push([s, best]);
  }
  hold(since: number): { stick: number; l2: number; r2: number; snap: number; trim: number; back: number } {
    const { rule: r, errors: e } = this, i = this.ride.ticks.length - 1; if (i >= 0 && i % 6 === 0) this.plan(i); this.begun ??= since;
    const most = STEP / Math.max(STEP, e.over); this.stick += Math.max(-most, Math.min(most, this.want - this.stick)); this.sticks.push(this.stick);
    return { stick: this.stick, l2: r.l2, r2: r.r2, snap: 0, trim: 0, back: 0 };
  }
}
/** The hand in plain words: full stick toward the wave `begin` s after the stand for `full` s, then eased to `hold` and kept there, a little more or less (`more` for 10 degrees, `damp` for 10 degrees a second, never under `lo` or over `hi`) as the nose is under or over the line: `aim` degrees below the crest's line when the crest is AT s away, turning up at `turn`. `comes`: how fast it takes the crest to come at least, m/s. `off`: so many s before the button the stick is let go for good; `lets`: the stance is let go as the stick is eased (1) or with the stick (2), else it stays to the end. */
export interface Eased { l2: number; r2: number; begin: number; full: number; hold: number; more: number; damp: number; lo: number; hi: number; aim: number; turn: number; comes: number; off?: number; lets?: 0 | 1 | 2 }
export class Easer {
  stick = 0; begun?: number; gone = false; readonly saw: number[][] = [];
  constructor(readonly rule: Eased, readonly errors: Errors, private readonly ride: { ticks: readonly Tick[]; more: readonly number[][] }) {}
  hold(since: number): { stick: number; l2: number; r2: number; snap: number; trim: number; back: number } {
    const { rule: r, errors: e } = this, { ticks: T, more } = this.ride, lag = Math.round(e.late / STEP), i = T.length - 1 - lag; let want = since < r.begin ? 0 : 1; const eased = since >= r.begin + r.full + e.at;
    if (want) this.begun ??= since;
    if (eased && i >= 6) {
      const [d, c] = crest(more, i), turns = (T[i].above - T[i - 6].above) / (6 * STEP), now = T[i].above + Math.min(r.turn, turns) * lag * STEP, s = (d - Math.max(0, c) * lag * STEP) / Math.max(r.comes, c) + e.at, off = r.aim + e.aim - r.turn * (s - AT) - now;
      want = Math.max(r.lo, Math.min(r.hi, r.hold + (e.hold ?? 0) + Math.max(-1, Math.min(1, (r.more * off) / 10)) + (r.damp * (r.turn - turns)) / 10)); this.saw.push([s, now, off]);
      if (r.off !== undefined && c > 0.3 && s - AT <= r.off) this.gone = true; if (this.gone) want = 0;
    }
    const most = STEP / Math.max(STEP, e.over); this.stick += Math.max(-most, Math.min(most, want - this.stick));
    const free = (r.lets === 1 && eased) || (r.lets === 2 && this.gone); return { stick: this.stick, l2: free ? 0 : r.l2, r2: free ? 0 : r.r2, snap: 0, trim: 0, back: 0 };
  }
}
/** A stick kept tick by tick (from the stand on) as the steps of a low turn, so that every tool of the folder rides it again. The hand is asked first one tick after the stand; each step begins half a tick early, for a step is looked for once a tick. */
export function stepsOf(sticks: readonly number[], legs: readonly (readonly number[])[]): object[] {
  const out: object[] = []; let from = 1;
  for (let i = 2; i <= sticks.length; i += 1) if (i === sticks.length || sticks[i] !== sticks[from] || legs[i][0] !== legs[from][0] || legs[i][1] !== legs[from][1]) { out.push({ stick: [sticks[from], 0, 1e-4], l2: legs[from][0], r2: legs[from][1], ...(i < sticks.length ? { until: { since: Math.round((i - 0.5) * STEP * 1e4) / 1e4 } } : {}) }); from = i; }
  return out;
}
