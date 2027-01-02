/**
 * What a turn at the top is worth (README, "What the search pays for"), and whether it is one. All angles in deg; + the nose up, from above + up the wave; depths in m, + under water, square to the surface.
 * The count `whole` is `both-views.py`'s, tick for tick: the highest nose the beach sees while the board points along or up the wave, level again on loaded feet, then 45 below from the beach and 10 or more below the crest's line from above.
 */
export interface Tick { t: number; nose: number; above: number; seen: number; load: number; face: number; ahead: number; pace: number; body: number; hips: number; chest: number; tail: number }
/** The lines of the cost: what passes and what is aimed at. */
export const LINES = { nose: 55, high: 0.62, below: 47, soon: 0.35, load: 0.38, body: 80 };
export interface Verdict {
  cost: number; parts: Record<string, number>;
  /** The highest nose, its height on the wave, its moment, and the nose from above then. */
  nose: number; high: number; at: number; above: number;
  /** Level again on loaded feet; s from the highest nose to level, to 45 below as `both-views.py` counts it, and to 45 below in both views. */
  level: boolean; toLevel?: number; to45?: number; both45?: number; least: number; up: number;
  /** `both-views.py`'s whole turn; the coordinator's good one (whole, nose 35 at half the height); a pass by the order (nose 45 at 0.6 of the height or higher, 45 below in both views within half a second). `loose`: the same with 10 below from above. `dry`: hips and chest out of the water, the tail in it. */
  whole: boolean; good: boolean; pass: boolean; dry: boolean; loose: boolean;
}
const NONE: Verdict = { cost: 40, parts: {}, nose: -99, high: 0, at: 0, above: 0, level: false, least: 0, up: 0, whole: false, good: false, pass: false, dry: false, loose: false };
/** `rows` from the ride's own ticks, `begin` the button's (or the take-over's), `fell` the first tick at which the game lets go (rows past it only guide the search). */
export function judge(rows: readonly Tick[], begin: number, fell: number): Verdict {
  const n = rows.length, e = Math.min(n, fell);
  let top = -1; for (let i = Math.max(0, begin - 6); i < e; i += 1) if (rows[i].seen >= 0.35 && rows[i].above > -30 && (top < 0 || rows[i].nose > rows[top].nose)) top = i;
  if (top < 0) return { ...NONE, cost: 40 + 5 * (1 - Math.max(0, ...rows.slice(begin, e).map((r) => (r.face > 0 ? Math.min(1, r.face) : 0)))) };
  const T = rows[top], dt = n > 1 ? rows[1].t - rows[0].t : 1 / 60, v: Verdict = { ...NONE, parts: {}, nose: T.nose, high: T.face, at: T.t, above: T.above, up: rows[e - 1].t - T.t };
  // The count.
  let k0 = -1; for (let i = top; i < e; i += 1) if (rows[i].nose <= 0) { k0 = i; break; }
  const least = (a: number, b: number, f: (r: Tick) => number): number => { let m = Infinity; for (let i = a; i <= b; i += 1) m = Math.min(m, f(rows[i])); return m; };
  v.level = k0 >= 0 && least(top, k0, (r) => r.load) >= 0.35 && least(top, k0, (r) => r.pace) >= 2;
  v.least = least(top, k0 >= 0 ? k0 : e - 1, (r) => r.load);
  if (k0 >= 0) v.toLevel = rows[k0].t - T.t;
  const to = (line: number): number => { for (let i = k0; i < e; i += 1) if (rows[i].nose <= -45 && rows[i].above <= line) return i; return -1; };
  const holds = (k: number): boolean => k >= 0 && -least(top, k, (r) => -Math.abs(r.body)) <= 80 && least(top, k, (r) => r.ahead) > 0 && -least(Math.max(k0, k - 6), k, (r) => -r.load) >= 0.05;
  if (v.level) {
    const k = to(-10), kk = to(-45), dry = (z: number): boolean => rows[top].tail > 0 && -least(top, z, (r) => -Math.max(r.hips, r.chest)) < 0;
    v.whole = holds(k); if (k >= 0) v.to45 = rows[k].t - T.t; if (kk >= 0) v.both45 = rows[kk].t - T.t;
    v.dry = dry(kk >= 0 ? kk : k >= 0 ? k : e - 1);
    v.good = v.whole && T.nose >= 35 && T.face >= 0.5;
    v.loose = v.whole && T.nose >= 45 && T.face >= 0.6 && v.to45! <= 0.5 + 1e-6;
    v.pass = v.loose && holds(kk) && v.both45! <= 0.5 + 1e-6;
  }
  // The price: of every moment after the top the cheapest one to call the turn's end, with all that happened on the way.
  const over = (x: number): number => Math.max(0, x);
  const nose = over(LINES.nose - T.nose) / 8, high = over(LINES.high - (T.face || 0)) / 0.06;
  let best = Infinity, parts: Record<string, number> = {}, feet = 0, wet = 0, dryTail = 0, crest = 0, slow = 0, lies = 0, down = false;
  for (let i = Math.max(0, top - 12); i < top; i += 1) wet = Math.max(wet, over(Math.max(rows[i].hips, rows[i].chest) + 0.02) / 0.05);
  for (let k = top; k < n && rows[k].t - T.t <= 0.7 + 1e-6; k += 1) {
    const r = rows[k], s = r.t - T.t; if (!Number.isFinite(r.nose) || !Number.isFinite(r.load)) break;
    if (!down) feet += (over(LINES.load - r.load) / LINES.load) * (dt / 0.04);
    if (r.nose <= 0) down = true;
    wet = Math.max(wet, over(Math.max(r.hips, r.chest) + 0.02) / 0.05); if (!down) dryTail = Math.max(dryTail, over(-r.tail) / 0.1);
    crest = Math.max(crest, over(-r.ahead || 0) / 0.25); slow = Math.max(slow, over(2.2 - r.pace) / 0.5); lies = Math.max(lies, over(Math.abs(r.body) - LINES.body) / 8);
    const p = { nose, high, below: over(r.nose + LINES.below) / 15, round: over(r.above + LINES.below) / 20, late: over(s - LINES.soon) / 0.1, feet: Math.min(feet, 6), wet: Math.min(wet || 0, 4), tail: Math.min(dryTail || 0, 3), crest: Math.min(crest, 5), slow: Math.min(slow, 4), lies: Math.min(lies, 4), fall: k >= fell ? (r.t - rows[Math.min(n - 1, fell)].t + dt) / 0.04 : 0 };
    const sum = Object.values(p).reduce((a, b) => a + b, 0);
    if (sum < best) { best = sum; parts = p; }
  }
  v.cost = best; v.parts = parts;
  return v;
}
