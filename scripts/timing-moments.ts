/**
 * **The moments of a move, read from a ride's own numbers** (`docs/research/timing/PROTOCOL.md`, section 5), and what is measured between them.
 *
 * Plain functions: rows in (60 a second), moments and measures out. Nothing here knows the game, a file or a table. A clip goes through the same measures
 * (`wayMeasures`) once its pictures are metres and real seconds (`timing-clips.ts`). A moment that isn't there is `null` with a word why, never filled in.
 *
 * Directions: `way` is the side the surfer rides along the wave, +1 or -1 of the world's x; the wave travels to +z, the beach. The nose is read as the beach
 * sees it: 90 straight up, 0 along the wave the way the surfer rides, below 0 down. From above (`round`) the
 * nose and the body's way are 0 along the wave the way the surfer rides, + toward the wave (out to sea, up its face), - toward the beach: -90 is straight to the beach, beyond it
 * lies the white water.
 */
export type V3 = readonly [number, number, number];
export interface Row {
  /** Seconds, on any clock. */
  t: number;
  /** `prone`, `push`, `landing`, `standing` or `fallen`. */
  phase: string;
  /** The board's middle, how it lies (x y z w) and its speed over the ground. */
  board: V3; lie: readonly [number, number, number, number]; speed: V3;
  hips: V3; head: V3;
  /** The shoulders against the board, deg, + toward the board's left. Missing in rides stored without it. */
  shoulders?: number | null;
  /** The push of the feet on the body, body weights, the mean over the step. Missing in rides stored without it. */
  load?: number | null;
  /** The board's speed through the water under it, m/s, up and down counted. Missing in rides stored without it. */
  through?: number | null;
  /** The input: stick (+ toward the wave), L2 (Crouch), R2 (Compress), 0 to 1. */
  stick?: number; l2?: number; r2?: number;
  /** Height on the wave's face, 0 the trough, 1 the crest, and the face's height, m. */
  face?: number | null; faceHeight?: number | null;
  /** How far the board is ahead of the crest, m, and the crest's pace to the beach, m/s. */
  ahead?: number | null; crest?: number | null;
}
export interface Moment { t: number; /** The nose as the beach sees it, deg, where a moment names it. */ angle?: number }
export type Moments = Record<string, Moment | null>;
export type MoveName = 'bottom-top' | 'stand-up' | 'cutback' | 'pump' | 'from-above';
export interface Move { move: MoveName; moments: Moments; why: Record<string, string>; measures: Record<string, number | null> }

export const DEG = 180 / Math.PI, G = 9.81;
/** A standing surfer's height, m: what a "body height" is in every table. The clips' scale is taken from the same number (PROTOCOL.md, section 1). */
export const BODY = 1.75;

// ---------------------------------------------------------------------------------------------------------------
// The rules' numbers. Changing one changes the measure: every stored table then has to be made again.
// ---------------------------------------------------------------------------------------------------------------
export const RULES = {
  /** The nose counts from the side only while this share of its length is seen; pointing at the camera it has no angle. */
  seen: 0.3,
  /** A turn at the top: the nose comes at least `up` deg up and was, and gets again, `swing` deg lower. */
  up: 20, swing: 25,
  /** The hips have left a low or a high once they are this far from it, m; and a hump or a hollow of the way counts from `hump` m. */
  left: 0.05, hump: 0.15,
  /** "At its deepest" and "at its longest" is within this of the furthest, m: a crouch held for a second is reached at its beginning. */
  held: 0.02,
  /** A turn at the top is one the body climbed to: more than this, m, which the legs alone can't give (from the deepest crouch to tall is 0.3). */
  climb: 0.4,
  /** From above: a turn has begun, or is over, once the nose is this far from where the swing started or ends, deg, or the board this far tilted; swings and tilts under `other` deg are the ride's own sway. */
  begun: 3, other: 10,
  /** ... and a swing rests once it goes less than `begun` in this long, s: what comes after is another. */
  rest: 0.5,
  /** A turn as a tracker counts it: the nose goes round this far from above, deg. */
  swung: 30,
  /** A tilt counts as the turn's beginning only if the nose follows within this, s. */
  follows: 0.5,
  /** The shoulders have turned back once they are this far from their furthest, deg. */
  shoulders: 5,
  /** The board has stopped turning: its nose goes round slower than this, deg/s, for `still` s. */
  stopped: 45, still: 0.1,
  /** How long after the highest nose its end is looked for, s. */
  after: 2,
  /** The hips have risen again, or a pump's stroke counts: the legs this much longer than at the low, m. */
  risen: 0.1, stroke: 0.08,
  /** Speeds and pushes come from a curve laid through this many seconds before and after, for clips and rides alike. */
  half: 0.1,
  /** ... and what the feet push from a longer one, s: a push is the bend of the body's way, which a reader's eye shows less surely than its speed. */
  pushed: 0.18,
  /** The body's middle: this share of the hips' place, the rest of the head's. */
  hips: 0.6,
};

export const wrap = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;
/** The board's nose and its deck's upright, in the world. */
export function noseOf([x, y, z, w]: Row['lie']): V3 { return [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]; }
export function deckUp([x, y, z, w]: Row['lie']): V3 { return [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)]; }
/** The point of the deck between the two feet, in the board's own frame, m: the game's stance (`stanceFeet`) on its one board. */
export const FEET: V3 = [0, 0.068, -0.274];
/** How long the legs are, m: from the hips to the deck between the feet. Folded it is about 0.5, standing up tall about 0.8. */
export function legsOf(r: Row): number { const f = feetOf(r); return Math.hypot(...r.hips.map((h, i) => h - f[i])); }
/** That point in the world. */
export function feetOf(r: Row): V3 { const u = deckUp(r.lie), n = noseOf(r.lie); return [0, 1, 2].map((i) => r.board[i] + FEET[1] * u[i] + FEET[2] * n[i]) as unknown as V3; }
/**
 * The line from the feet to the body's middle against straight up, deg: 0 the body stands over the board, 90 it hangs beside it. `across` is what lies between them level with the water, m:
 * for the clips and the comparison only what the beach sees, along the wave. `null`: the two lie nearly on one point (under 0.2 m), where a picture says nothing.
 */
export function hangs(across: number, up: number): number | null { return Math.hypot(across, up) < 0.2 ? null : Math.atan2(Math.abs(across), up) * DEG; }
/**
 * The nose as a camera on the beach sees it, deg, going on through 180 without a jump; `null` while it points at the camera (`RULES.seen`). After that it starts anew, from -180 to 180: a
 * board that goes round flat past the camera has not gone over the top. `last`: the angle just before, `null` if there was none.
 */
export function noseNext(last: number | null, lie: readonly [number, number, number, number], way: number, c = 1, s = 0): number | null {
  const [x, y, z] = noseOf(lie), along = way * x * c - z * s;
  if (Math.hypot(along, y) < RULES.seen) return null;
  const a = Math.atan2(y, along) * DEG;
  return last === null ? a : last + wrap(a - last);
}
/**
 * The same for a whole ride; while the nose points at the camera the last angle is kept.
 * `view`: the camera that many deg to the side, + ahead of the surfer: only to see how much a time depends on where the camera stands.
 */
export function noseSeen(rows: readonly Row[], way: number, view = 0): number[] {
  const c = Math.cos(view / DEG), s = Math.sin(view / DEG);
  let kept = Number.NaN, last: number | null = null;
  return rows.map((r) => { last = noseNext(last, r.lie, way, c, s); if (last !== null) kept = last; return kept; });
}
/** The stretches of a ride in which the camera sees the nose all the time, first and last row; `flat`: before it the nose pointed at the camera, so it was down (less than 18 deg up). */
function inSight(rows: readonly Row[], way: number, view: number, a: number, b: number): { from: number; to: number; flat: boolean }[] {
  const c = Math.cos(view / DEG), s = Math.sin(view / DEG), out: { from: number; to: number; flat: boolean }[] = [];
  let from = -1;
  for (let i = a; i <= b + 1; i += 1) {
    const seen = i <= b && noseNext(null, rows[i].lie, way, c, s) !== null;
    if (seen && from < 0) from = i; else if (!seen && from >= 0) { out.push({ from, to: i - 1, flat: from > a }); from = -1; }
  }
  return out;
}
/** The nose from above, deg, without a jump: 0 along the wave the way the surfer rides, + toward the wave, - toward the beach. */
export function noseRound(rows: readonly Row[], way: number): number[] {
  let kept = Number.NaN;
  return rows.map((r) => {
    const [x, , z] = noseOf(r.lie), a = Math.atan2(-z, way * x) * DEG;
    kept = Number.isFinite(kept) ? kept + wrap(a - kept) : a;
    return kept;
  });
}
/** How far the board is tilted into a turn toward the wave, deg: + with the rail on the wave's side down, against the level; - into a turn toward the beach. */
export function tiltIn(rows: readonly Row[], way: number): number[] {
  return rows.map((r) => {
    const [x, , z] = noseOf(r.lie), up = deckUp(r.lie), flat = Math.hypot(x, z) || 1;
    return Math.asin(Math.max(-1, Math.min(1, (way * (up[0] * z - up[2] * x)) / flat))) * DEG;
  });
}
/** How fast the nose goes round in space, deg/s, from one row to the next. */
function noseRate(rows: readonly Row[]): number[] {
  const out = rows.map((r, i) => {
    if (i === 0) return 0;
    const a = noseOf(rows[i - 1].lie), b = noseOf(r.lie);
    const cross = Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
    return (Math.atan2(cross, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * DEG) / Math.max(1e-6, r.t - rows[i - 1].t);
  });
  if (out.length > 1) out[0] = out[1];
  return out;
}
/** Highs and lows of a line, each at least `least` from the ones beside it. The last one may be unfinished (`sure` false): the line ended before it came back. */
export function zigzag(y: readonly number[], least: number): { i: number; high: boolean; sure: boolean }[] {
  const out: { i: number; high: boolean; sure: boolean }[] = [];
  let from = 0;
  while (from < y.length && !Number.isFinite(y[from])) from += 1;
  if (from >= y.length) return out;
  let hi = from, lo = from, up: boolean | null = null;
  for (let i = from; i < y.length; i += 1) {
    if (!Number.isFinite(y[i])) continue;
    if (y[i] > y[hi]) hi = i;
    if (y[i] < y[lo]) lo = i;
    if (up !== false && y[hi] - y[i] >= least) { out.push({ i: hi, high: true, sure: true }); up = false; lo = i; hi = i; } else if (up !== true && y[i] - y[lo] >= least) { out.push({ i: lo, high: false, sure: true }); up = true; hi = i; lo = i; }
  }
  if (up !== null) out.push({ i: up ? hi : lo, high: up, sure: false });
  return out;
}
/** The moment between rows `a` and `b` (`a` to the end by default) at which the line first goes through `level`, upward or downward; null if it never does. */
function passes(rows: readonly Row[], y: readonly number[], level: number, up: boolean, a: number, b = y.length - 1): number | null {
  const s = up ? 1 : -1;
  for (let i = a; i < b; i += 1) {
    const p = s * (y[i] - level), q = s * (y[i + 1] - level);
    if (p < 0 && q >= 0) return rows[i].t + ((rows[i + 1].t - rows[i].t) * -p) / (q - p);
  }
  return null;
}
const argmin = (y: readonly number[], a: number, b: number): number => { let k = a; for (let i = a; i <= b; i += 1) if (y[i] < y[k]) k = i; return k; };
const argmax = (y: readonly number[], a: number, b: number): number => { let k = a; for (let i = a; i <= b; i += 1) if (y[i] > y[k]) k = i; return k; };
/** The first row from `a` to `b` that is within `within` of the lowest there. */
const firstLow = (y: readonly number[], a: number, b: number, within: number): number => { const low = y[argmin(y, a, b)]; let i = a; while (y[i] > low + within) i += 1; return i; };
const firstHigh = (y: readonly number[], a: number, b: number, within: number): number => { const high = y[argmax(y, a, b)]; let i = a; while (y[i] < high - within) i += 1; return i; };
const indexAt = (rows: readonly Row[], t: number): number => { let i = 0; while (i < rows.length - 1 && rows[i + 1].t <= t + 1e-9) i += 1; return i; };

// ---------------------------------------------------------------------------------------------------------------
// The bottom turn and the turn at the top.
// ---------------------------------------------------------------------------------------------------------------
/** What each moment is in a ride's numbers, one line each: the protocol's picture beside it is in PROTOCOL.md, section 2. */
export const HOW: Record<string, string> = {
  B0: 'going back from the nose 20 up: the last moment within 3 deg of where the nose, from above, stood before it swung toward the wave, or of how the board lay before it tilted that way, if that came up to 0.5 s sooner',
  B1: 'the hips to the feet, first within 2 cm of the shortest, from the turn\'s beginning (or half a second before the hips leave the bottom, if that is earlier) to the longest legs',
  B2: 'the nose, as the beach sees it, goes up through 20', B3: 'the same through 45',
  C0: 'the hips\' height over still water: the last moment within 5 cm of the low point the climb starts from',
  C1: 'the hips to the feet, first within 2 cm of the longest, from C0 to the highest point of the hips (that may be after T1); none if they gain less than 5 cm',
  Cx: 'the hips to the feet: the longest anywhere from the lowest point to the landing (or to the fall, or 2 s after T1)',
  S0: 'the shoulders against the board: the last moment within 5 deg of their furthest turn toward the wave, from C0 to the nose level again',
  T1: 'the nose\'s highest, as the beach sees it, if 20 up or more and 25 above its low before; none if the ride ends or the surfer falls before it is 3 lower again: the nose was still coming up',
  T2: 'after T1 the nose goes down through 30', T3: 'the same through 0', T4: 'the same through 30 below', T5: 'the same through 45 below',
  T6: 'after the quickest turning since T1: the nose goes round slower than 45 deg/s for 0.1 s',
  L1: 'the hips to the feet, first within 2 cm of the shortest in the first fold of 10 cm or more that ends after the nose is level, up to the next turn, the fall or 2 s',
  L2: 'the hips are 10 cm further from the feet than at L1, or the next bottom turn begins',
  F: 'the first row in which the surfer is off the board',
  Lo: 'the hips\' lowest point over still water before the climb', Hi: 'the hips\' highest point round the turn at the top',
};
/** The line from the feet to the body's middle: what stands for the feet in a clip, and how sure its biggest number is. Printed under the report's table. */
export const HOW_FEET = 'The line from the feet, in a clip: the feet are the point 0.35 of the board\'s length from its tail, on the line from tail to nose; while the spray hides the tail or the nose there is no number (so none from 53 and 54). '
  + 'With the nose 45 below it rests on one turn each of clips 52 and 55. Both were looked at again on the pictures: in 52 both feet are in sight, and from them the line is 80 degrees (from the board 82); in 55 the front foot is, and from it the line is 75 (from the board 68; the rear foot is in the spray). '
  + 'A level camera shows a line never further from upright than it is, so the real one is at least that; ours is to be held against its angle in space, not only as the beach sees it.';
interface Lines { seen: number[]; sight: { from: number; to: number; flat: boolean }[]; round: number[]; tilt: number[]; legs: number[]; high: number[]; rate: number[]; shoulders: number[] | null; standing: [number, number] | null; fall: number | null }
export function linesOf(rows: readonly Row[], way: number, view = 0): Lines {
  const up = (r: Row): boolean => r.phase === 'standing';
  const a = rows.findIndex(up);
  let b = a;
  while (a >= 0 && b + 1 < rows.length && up(rows[b + 1])) b += 1;
  const shoulders = rows.some((r) => typeof r.shoulders === 'number') ? rows.map((r) => (typeof r.shoulders === 'number' ? way * r.shoulders : Number.NaN)) : null;
  return {
    seen: noseSeen(rows, way, view), sight: a < 0 ? [] : inSight(rows, way, view, a, b), round: noseRound(rows, way), tilt: tiltIn(rows, way), legs: rows.map(legsOf), high: rows.map((r) => r.hips[1]), rate: noseRate(rows), shoulders,
    standing: a < 0 ? null : [a, b], fall: a >= 0 && b + 1 < rows.length && rows[b + 1].phase === 'fallen' ? b + 1 : null,
  };
}
/**
 * From the high of a line at row `from`, back (`step` -1) or on (+1) to the low it came from or goes to, not past row `end`: until the line comes up again by `RULES.other`, or rests
 * (goes less than `RULES.begun` in `RULES.rest` s) after it has gone that far. So a turn that follows another after a second straight on begins at its own beginning.
 */
function lowBeside(rows: readonly Row[], y: readonly number[], from: number, step: 1 | -1, end: number): number {
  let low = from;
  for (let i = from, j = from; i !== end + step; i += step) {
    if (y[i] < y[low]) low = i; else if (y[i] > y[low] + RULES.other) break;
    while (Math.abs(rows[i].t - rows[j].t) > RULES.rest + 1e-9) j += step;
    if (y[from] - y[j] >= RULES.other && Math.abs(rows[i].t - rows[j].t) >= RULES.rest - 0.02 && Math.abs(y[j] - y[i]) < RULES.begun) return argmin(y, Math.min(i, j), Math.max(i, j));
  }
  return low;
}
/** Going back from row `k`: the low that the rise of `y` to there started from (not before row `a`), and the high it had come to. */
function riseTo(rows: readonly Row[], y: readonly number[], k: number, a: number): { low: number; high: number } {
  let high = k;
  while (high > a && y[high - 1] >= y[high]) high -= 1; // `y` may already be going back at `k`: the rise is the one before
  return { low: lowBeside(rows, y, high, -1, a), high };
}
/** The last row from `low` to `high` at which `y` is still within `RULES.begun` of the low. */
function left(y: readonly number[], low: number, high: number): number { let i = low; while (i + 1 <= high && y[i + 1] <= y[low] + RULES.begun) i += 1; return i; }
/** The row at which the low turn that has the nose up at row `k` began; `null`: the board was turning when the ride (row `a`) began. */
function turnBegan(rows: readonly Row[], L: Lines, k: number, a: number): number | null {
  const s = riseTo(rows, L.round, k, a), swing = left(L.round, s.low, s.high), t = riseTo(rows, L.tilt, swing, a), tilt = left(L.tilt, t.low, t.high);
  const begin = tilt < swing && rows[swing].t - rows[tilt].t <= RULES.follows && L.tilt[swing] - L.tilt[t.low] >= RULES.begun ? tilt : swing;
  return begin <= a + 1 ? null : begin;
}
/** The first fold of the legs from row `a` on that is still going, or ends, at row `land` or later: from there to where they are 10 cm longer again (or row `end`). */
function foldAfter(legs: readonly number[], a: number, land: number, end: number): { from: number; to: number } | null {
  let long = legs[a], low: number | null = null;
  for (let i = a; i <= end; i += 1) {
    if (low === null) { if (legs[i] > long) long = legs[i]; else if (legs[i] <= long - RULES.risen) low = legs[i]; continue; }
    if (legs[i] < low) low = legs[i];
    else if (legs[i] >= low + RULES.risen) { if (i > land) return { from: land, to: i }; long = legs[i]; low = null; }
  }
  return low === null ? null : { from: land, to: end };
}
/** The way of the hips over still water round the highest nose (row `k`): the low point the climb starts from, not before row `since`, and the high point. */
function hipsWay(rows: readonly Row[], L: Lines, k: number, since: number, b0: number): { lo: number; hi: number } {
  let lo = k;
  for (let i = k; i >= since; i -= 1) { if (L.high[i] < L.high[lo]) lo = i; else if (L.high[i] > L.high[lo] + RULES.hump) break; }
  let hi = lo;
  for (let i = lo; i <= b0 && rows[i].t <= rows[k].t + RULES.after; i += 1) { if (L.high[i] > L.high[hi]) hi = i; else if (i > k && L.high[i] < L.high[hi] - RULES.hump) break; }
  return { lo, hi };
}

/** The last row at which the hips are still within 5 cm of their low point: from there they leave the bottom. */
function leftLow(high: readonly number[], lo: number, hi: number): number { let i = lo; while (i + 1 <= hi && high[i + 1] <= high[lo] + RULES.left) i += 1; return i; }
/** One turn at the top in a ride: the row of its highest nose, the nose's lows before and after, the hips' low and high, where the low turn began. */
interface Top { k: number; turned: boolean; before: number; after: number; sure: boolean; lo: number; hi: number; began: number | null }
function topsOf(rows: readonly Row[], L: Lines): Top[] {
  const [a0] = L.standing!, out: Top[] = [];
  // Each stretch in sight by itself. A nose that comes into sight from pointing at the camera was down before: it counts as `swing` below level there.
  for (const { from, to: b0, flat } of L.sight) { const z = zigzag(L.seen.slice(0, b0 + 1).map((y, i) => (i >= from ? y : flat && i === from - 1 ? -RULES.swing : Number.NaN)), RULES.swing); z.forEach((h, j) => {
    // Up, whichever way it points: seen near 180 it lies level and points back along the wave.
    if (!h.high || L.seen[h.i] < RULES.up || Math.sin(L.seen[h.i] / DEG) < Math.sin(RULES.up / DEG)) return;
    // The nose has to have come up in this ride: one that begins with the nose high and drops has no bottom turn.
    const low = z[j - 1]?.i ?? argmin(L.seen, from, h.i), before = Math.max(from, low);
    // One that is highest as it comes into sight only looks steep, foreshortened: it has to go on rising there.
    if (L.seen[h.i] - L.seen[before] < (low >= from ? RULES.swing : RULES.begun)) return;
    const since = out[out.length - 1]?.k ?? a0, { lo, hi } = hipsWay(rows, L, h.i, since, b0);
    if (L.high[hi] - L.high[lo] <= RULES.climb) return;
    // The body has left the bottom by then: a nose that is up while the surfer still lies in the low turn is no top.
    if (leftLow(L.high, lo, hi) > h.i) return;
    let down = h.i;
    while (down < b0 && !(L.seen[down] <= L.seen[h.i] - RULES.begun)) down += 1;
    const b2 = passes(rows, L.seen, RULES.up, true, before, h.i);
    out.push({ k: h.i, turned: L.seen[down] <= L.seen[h.i] - RULES.begun, before, after: z[j + 1]?.i ?? b0, sure: h.sure, lo, hi, began: turnBegan(rows, L, b2 === null ? h.i : indexAt(rows, b2), since) });
  }); }
  return out;
}

/** Every bottom turn with its turn at the top in one ride. A nose that was still coming up as the ride ended has the moments before T1 and no T1: nobody knows how high it would have come. */
export function bottomTops(rows: readonly Row[], way: number, view = 0): Move[] {
  const L = linesOf(rows, way, view);
  if (!L.standing) return [];
  const [, b0] = L.standing, tops = topsOf(rows, L);
  return tops.map((top, n) => {
    const m: Moments = {}, why: Record<string, string> = {}, { k, lo, hi, began } = top, next = tops[n + 1];
    const no = (name: string, word: string): void => { m[name] = null; why[name] = word; };
    const at = (name: string, i: number, angle = false): void => { m[name] = { t: rows[i].t, ...(angle ? { angle: L.seen[i] } : {}) }; };
    const put = (name: string, t: number | null, word: string): void => { if (t === null) no(name, word); else m[name] = { t }; };
    const since = tops[n - 1]?.k ?? L.standing![0], ends = next ? next.began ?? next.lo : b0, fell = !next && L.fall !== null;

    // The furthest toward the wave: from the low point to half a second after the highest nose (seen from the beach the nose may still rise, or fall already, while it comes round).
    const furthest = argmax(L.round, lo, Math.max(lo, Math.min(ends, indexAt(rows, rows[k].t + 0.5))));
    // The way of the hips over still water.
    at('Lo', lo); at('Hi', hi);
    const c0 = leftLow(L.high, lo, hi);
    at('C0', c0);

    // The nose comes up, and goes round.
    if (began === null) no('B0', 'turning from the start'); else at('B0', began);
    for (const [name, level] of [['B2', 20], ['B3', 45]] as const) put(name, passes(rows, L.seen, level, true, top.before, k), L.seen[k] < level ? 'nose never there' : 'already above');
    if (top.turned) at('T1', k, true); else no('T1', fell ? 'fell first' : 'ride ended');
    for (const [name, level] of [['T2', 30], ['T3', 0], ['T4', -30], ['T5', -45]] as const) {
      const t = L.seen[k] < level ? null : passes(rows, L.seen, level, false, k, top.after);
      put(name, t, L.seen[k] < level ? 'nose never above' : top.after < b0 ? 'nose stayed above, or pointed at the beach' : fell ? 'fell first' : 'ride ended');
    }

    // The legs.
    const high = Math.max(c0, hi), deep = Math.max(since, Math.min(began ?? c0, indexAt(rows, rows[c0].t - 0.5))), longest = argmax(L.legs, c0, high);
    at('B1', firstLow(L.legs, deep, longest, RULES.held));
    if (L.legs[longest] - L.legs[argmin(L.legs, deep, longest)] < RULES.left) no('C1', 'legs never stretch'); else at('C1', firstHigh(L.legs, c0, high, RULES.held));

    // The shoulders.
    const level = m.T3 ? indexAt(rows, m.T3.t) : Math.min(ends, indexAt(rows, rows[k].t + 0.5));
    if (!L.shoulders) no('S0', 'not in the file');
    else {
      const most = argmax(L.shoulders, c0, Math.max(c0, level));
      let i = most;
      while (i < level && L.shoulders[i + 1] >= L.shoulders[most] - RULES.shoulders) i += 1;
      if (i >= level) no('S0', 'shoulders never turn back'); else at('S0', i);
    }

    // The end of the turn, and the landing.
    const end = Math.max(k, Math.min(ends, indexAt(rows, rows[k].t + RULES.after))), few = Math.max(1, Math.round(RULES.still / Math.max(1e-6, rows[1].t - rows[0].t)));
    const short = fell && end >= b0 ? 'fell first' : end >= b0 && !next ? 'ride ended' : null;
    let stop: number | null = null;
    for (let i = argmax(L.rate, k, end); i + few - 1 <= end && stop === null; i += 1) { let still = true; for (let j = 0; j < few; j += 1) if (L.rate[i + j] >= RULES.stopped) { still = false; break; } if (still) stop = i; }
    if (stop === null) no('T6', short ?? 'still turning'); else at('T6', stop, true);
    no('W1', 'the ride\'s numbers have no spray');
    // The landing is the first fold of the legs (10 cm or more) that ends after the nose is level. How deep it goes is only known once they come up again, or stay for a row or two:
    // legs still folding as the surfer falls or the ride ends have no deepest.
    if (!m.T3) no('L1', why.T3);
    else {
      const land = indexAt(rows, m.T3.t), fold = foldAfter(L.legs, Math.min(k, longest), land, end);
      if (fold === null) no('L1', short ?? (next && ends < indexAt(rows, rows[k].t + RULES.after) ? 'next turn at once' : 'legs never fold'));
      else if (short !== null && argmin(L.legs, fold.from, fold.to) >= end - 1) no('L1', short);
      else at('L1', firstLow(L.legs, fold.from, fold.to, RULES.held));
    }
    at('Cx', argmax(L.legs, lo, m.L1 ? indexAt(rows, m.L1.t) : end));
    if (!m.L1) no('L2', why.L1);
    else {
      const l1 = indexAt(rows, m.L1.t);
      let up = l1;
      while (up <= end && L.legs[up] < L.legs[l1] + RULES.risen) up += 1;
      if (up <= end) at('L2', up); else if (next && ends - l1 >= 1) at('L2', ends); else no('L2', short ?? 'stays low');
    }
    if (fell) at('F', L.fall!); else no('F', 'no fall');
    return { move: 'bottom-top' as const, moments: m, why, measures: { ...secondsBetween('bottom-top', m), ...wayMeasures(trackOf(rows), m), ...rideMeasures(rows, L, m), ...fromAbove(rows, way, L, furthest, L.standing![0], ends, k) } };
  });
}
/**
 * Every turn of the board as a tracker on it counts them, whether the surfer climbed or not: each swing of the nose toward the wave, and the swing back after it, of `RULES.swung` deg or
 * more. (Most of today's low turns end at no turn at the top, so `bottomTops` alone would leave them out.)
 */
export function swings(rows: readonly Row[], way: number): Move[] {
  const L = linesOf(rows, way);
  if (!L.standing) return [];
  const [a0, b0] = L.standing, z = zigzag(L.round.slice(0, b0 + 1).map((y, i) => (i < a0 ? Number.NaN : y)), RULES.swung);
  return z.flatMap((h, j) => {
    // The furthest toward the wave; a ride that begins with the nose there has only the swing back.
    if (!h.high) return [];
    const measures = fromAbove(rows, way, L, h.i, z[j - 2]?.i ?? a0, z[j + 2]?.i ?? b0, h.i);
    if ((measures.lowDeg ?? 0) < RULES.swung) for (const key of Object.keys(measures)) if (key.startsWith('low')) measures[key] = null;
    if ((measures.topDeg ?? 0) < RULES.swung) for (const key of Object.keys(measures)) if (key.startsWith('top')) measures[key] = null;
    return [{ move: 'from-above' as const, moments: { P: { t: rows[h.i].t } }, why: {}, measures }];
  });
}

/**
 * The two turns seen from above, as a tracker on the board tells them (Shormann and in het Panhuis 2020: the yaw of the low turn, and its end is the beginning of the turn at the
 * top). **The low turn ends where the nose stops coming round toward the wave.** The paper names the other mark, the board going over from one rail to the other; on open water the two are
 * one moment, but on our wall the board lies tilted with the face and goes over without turning, so the turning itself is taken. `rollLate` says how far apart the two are.
 * Each turn runs from 3 deg after the nose left the one side to 3 deg before it comes to the other.
 */
function fromAbove(rows: readonly Row[], way: number, L: Lines, p: number, a0: number, ends: number, k: number): Record<string, number | null> {
  const out: Record<string, number | null> = Object.fromEntries(Object.keys(ABOVE_WORDS).map((key) => [key, null]));
  const { round, tilt } = L, last = L.standing![1];
  const low = lowBeside(rows, round, p, -1, a0), after = lowBeside(rows, round, p, 1, ends);
  const at = (i: number, j: number, edge: number): number => { const s = Math.sign(j - i); let q = i; while (q !== j && Math.abs(round[q] - round[i]) < edge) q += s; return rows[q].t; };
  const pace = crestPace(rows), body = bodyOf(rows), i0 = indexAt(rows, at(low, p, RULES.begun));
  const rolls = (i: number, j: number): number => Math.max(...tilt.slice(i, j + 1)) - Math.min(...tilt.slice(i, j + 1));
  // Where the board goes over to the beach's rail, nearest to where the nose stops.
  let over: number | null = null;
  for (let i = low + 1; i <= after; i += 1) if (tilt[i - 1] > 0 && tilt[i] <= 0 && (over === null || Math.abs(i - p) < Math.abs(over - p))) over = i;
  if (over !== null) out.rollLate = rows[over].t - rows[p].t;
  if (round[p] - round[low] >= RULES.other) {
    out.lowDeg = round[p] - round[low]; if (p < last - 1) out.lowSec = at(p, low, RULES.begun) - at(low, p, RULES.begun);
    out.lowFrom = round[low]; out.lowTo = round[p];
    out.lowLean = Math.max(...tilt.slice(low, p + 1));
    out.lowRoll = rolls(low, p);
    out.lowSpeed = Math.hypot(rows[i0].speed[0], rows[i0].speed[2]);
    out.lowWay = turned(body, pace, way, i0, p);
  }
  if (round[p] - round[after] >= RULES.other) {
    out.topDeg = round[p] - round[after];
    // Its end is only known if the nose came back a little, or stayed: a turn the fall or the ride's end cut off has its degrees so far and no seconds.
    const cut = after >= ends - 1 && ends >= last;
    if (!cut) out.topSec = at(after, p, RULES.begun) - at(p, after, RULES.begun);
    out.topLean = Math.max(...tilt.slice(p, after + 1).map((x) => -x));
    out.topRoll = rolls(p, after);
    const up = rows.slice(p, after + 1).map((r) => Math.asin(Math.max(-1, Math.min(1, noseOf(r.lie)[1]))) * DEG);
    out.topPitch = Math.max(...up) - Math.min(...up);
    out.topSpeed = rows.slice(p, after + 1).reduce((s, r) => s + Math.hypot(r.speed[0], r.speed[2]), 0) / (after + 1 - p);
    out.topWay = turned(body, pace, way, p, after);
  }
  // How fast the board comes round: its whole way over its whole time, as the sensors' two means give it.
  for (const side of ['low', 'top']) { const deg = out[`${side}Deg`], sec = out[`${side}Sec`]; if (deg !== null && sec) out[`${side}Rate`] = deg / sec; }
  const seenByWave = (i: number): number | null => (body[i] && pace[i] !== null ? Math.hypot(body[i]!.x, body[i]!.z - pace[i]!) : null);
  out.waveLow = seenByWave(i0); out.waveTop = seenByWave(k);
  return out;
}
/** The body's own speed over the ground, m/s: the middle of hips and head, by the same curve as its rise. */
function bodyOf(rows: readonly Row[]): ({ x: number; z: number } | null)[] {
  const t = rows.map((r) => (r.phase === 'standing' ? r.t : Number.NaN)), line = (j: 0 | 2): number[] => rows.map((r) => RULES.hips * r.hips[j] + (1 - RULES.hips) * r.head[j]), x = line(0), z = line(2);
  return t.map((at, i) => {
    if (!Number.isFinite(at)) return null;
    const a = Math.max(0, i - 12), b = Math.min(rows.length, i + 13), u = curve(t.slice(a, b), x.slice(a, b), at, RULES.half), w = curve(t.slice(a, b), z.slice(a, b), at, RULES.half);
    return u && w ? { x: u.v, z: w.v } : null;
  });
}
/** The crest's pace to the beach, m/s: the ride's own, or a straight line through where the crest was half a second before and after (it is found to half a metre, so a shorter line shakes). */
function crestPace(rows: readonly Row[]): (number | null)[] {
  if (rows.some((r) => typeof r.crest === 'number')) return rows.map((r) => r.crest ?? null);
  return rows.map((r) => {
    let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const q of rows) if (Math.abs(q.t - r.t) <= 0.5 && typeof q.ahead === 'number') { const x = q.t - r.t, y = q.board[2] - q.ahead; n += 1; sx += x; sy += y; sxx += x * x; sxy += x * y; }
    return n < 20 ? null : (n * sxy - sx * sy) / (n * sxx - sx * sx);
  });
}
/** How far the body's way over the wave goes round between two rows, deg, + toward the wave; null where the wave hardly sees it move. */
function turned(body: readonly ({ x: number; z: number } | null)[], pace: readonly (number | null)[], way: number, a: number, b: number): number | null {
  let sum = 0, before: number | null = null;
  for (let i = a; i <= b; i += 1) {
    if (!body[i] || pace[i] === null) continue;
    const x = way * body[i]!.x, out = pace[i]! - body[i]!.z;
    if (Math.hypot(x, out) < 0.5) return null;
    const angle: number = Math.atan2(out, x) * DEG;
    if (before !== null) sum += wrap(angle - before);
    before = angle;
  }
  return before === null ? null : sum;
}
export const ABOVE_WORDS: Record<string, { words: string; unit: string }> = {
  lowDeg: { words: 'the low turn: how far the board comes round', unit: 'deg' },
  lowSec: { words: 'the low turn: how long that takes', unit: 's' },
  lowRate: { words: 'the low turn: how fast the board comes round', unit: 'deg/s' },
  lowLean: { words: 'the low turn: how far the board tilts', unit: 'deg' },
  lowRoll: { words: 'the low turn: from its least to its most tilt', unit: 'deg' },
  lowSpeed: { words: 'the low turn: speed over the ground as it begins', unit: 'm/s' },
  lowFrom: { words: 'the low turn: where the nose points as it begins', unit: 'deg' },
  lowTo: { words: 'the low turn: where the nose points as it ends', unit: 'deg' },
  lowWay: { words: 'the low turn: how far the surfer\'s way over the wave comes round', unit: 'deg' },
  topDeg: { words: 'the turn at the top: how far the board goes round', unit: 'deg' },
  topSec: { words: 'the turn at the top: how long that takes', unit: 's' },
  topRate: { words: 'the turn at the top: how fast the board goes round', unit: 'deg/s' },
  topLean: { words: 'the turn at the top: how far the board tilts', unit: 'deg' },
  topRoll: { words: 'the turn at the top: from one tilt to the other', unit: 'deg' },
  topPitch: { words: 'the turn at the top: how far the nose goes up and down', unit: 'deg' },
  topSpeed: { words: 'the turn at the top: speed over the ground, on average', unit: 'm/s' },
  topWay: { words: 'the turn at the top: how far the surfer\'s way over the wave goes round', unit: 'deg' },
  rollLate: { words: 'the board goes over to its other side this long after the nose stops coming round', unit: 's' },
  waveLow: { words: 'the surfer\'s speed as the wave sees it, as the low turn begins', unit: 'm/s' },
  waveTop: { words: 'the same, at the highest nose', unit: 'm/s' },
};

// ---------------------------------------------------------------------------------------------------------------
// Standing up, the turn back, the pump.
// ---------------------------------------------------------------------------------------------------------------
/** The way the game draws getting up: seconds since the push began, and shares of the landing. The numbers are the game's own (`GET_UP`, `src/scene/rig/getUp.ts`), given by the caller. */
export interface GetUpTimes { handsDown: number; armsStraight: number; rearFoot: number; frontFoot: number; handsLeave: number }
export const HOW_STAND: Record<string, string> = {
  P0: 'the last row of paddling before the push', P1: 'the push\'s beginning and the drawn hands\' way down (0.30 s)', P2: 'the same, the drawn arms straight (0.60 s)',
  P3: 'the landing begins: the feet leave the deck', P4: 'the drawn rear foot is down (0.62 of the landing)', P5: 'the drawn front foot is down (0.78 of the landing)', P6: 'the drawn hands leave the deck (1.16 s after the push began)',
  P7: 'the hips to the feet, first within 2 cm of the shortest in the 1.5 s after the second foot', P8: 'the same, first within 2 cm of their furthest after that, up to the first turn or 2.5 s',
  B0: 'the board begins to swing toward the wave or away from it (15 deg/s or more, 20 deg in all)',
};
export function standUp(rows: readonly Row[], way: number, drawn: GetUpTimes): Move | null {
  const push = rows.findIndex((r) => r.phase === 'push'), land = rows.findIndex((r) => r.phase === 'landing'), L = linesOf(rows, way);
  if (push < 0) return null;
  const m: Moments = {}, why: Record<string, string> = {}, no = (name: string, word: string): void => { m[name] = null; why[name] = word; };
  // A row's phase is the one the step ended in: the step that began the push is the one before its first row.
  const t0 = push > 0 ? rows[push - 1].t : rows[0].t;
  m.P0 = { t: t0 }; m.P1 = { t: t0 + drawn.handsDown }; m.P2 = { t: t0 + drawn.armsStraight };
  if (land < 0) for (const name of ['P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'B0']) no(name, 'never got up');
  else {
    const t1 = rows[land - 1].t, whole = L.standing ? rows[L.standing[0] - 1].t - t1 : Number.NaN;
    m.P3 = { t: t1 };
    if (!L.standing) for (const name of ['P4', 'P5', 'P6', 'P7', 'P8', 'B0']) no(name, 'fell first');
    else {
      m.P4 = { t: t1 + drawn.rearFoot * whole }; m.P5 = { t: t1 + drawn.frontFoot * whole }; m.P6 = { t: t0 + drawn.handsLeave };
      const [a, b] = L.standing;
      let turn: number | null = null;
      for (const z of zigzag(L.round.slice(0, b + 1).map((y, i) => (i < a ? Number.NaN : y)), 20).slice(0, 1)) turn = z.i;
      const began = turn === null ? null : (() => { let i = turn; while (i + 1 <= b && Math.abs(L.round[i + 1] - L.round[turn]) < 3) i += 1; return i; })();
      const low = firstLow(L.legs, a, Math.min(b, indexAt(rows, m.P5.t + 1.5)), RULES.held), deepest = argmin(L.legs, a, Math.min(b, indexAt(rows, m.P5.t + 1.5)));
      if (L.fall !== null && deepest >= b - 1) no('P7', 'fell first'); else m.P7 = { t: rows[low].t };
      const end = Math.min(b, indexAt(rows, m.P5.t + 2.5), began !== null && began > low ? began : b);
      if (!m.P7) no('P8', why.P7);
      else {
        const high = firstHigh(L.legs, low, end, RULES.held);
        if (L.legs[high] - L.legs[low] < RULES.left) no('P8', 'stays low'); else if (L.fall !== null && end >= b && high >= b - 1) no('P8', 'fell first'); else m.P8 = { t: rows[high].t };
      }
      if (began === null) no('B0', 'no turn'); else m.B0 = { t: rows[began].t };
    }
  }
  if (L.fall !== null) m.F = { t: rows[L.fall].t }; else no('F', 'no fall');
  return { move: 'stand-up', moments: m, why, measures: secondsBetween('stand-up', m) };
}

export const HOW_CUTBACK: Record<string, string> = {
  K0: 'seen from above: the last moment within 10 deg of the nose\'s nearest to "along the wave" before it swings to the beach (it has to have been 45 or less off it)',
  K1: 'the nose from above goes through straight to the beach', K2: 'the same, 45 deg past it, back toward the white water', K3: 'the furthest it points back',
  K4: 'it goes through straight to the beach again', K5: 'it is within 30 deg of along the wave again',
};
export function cutbacks(rows: readonly Row[], way: number): Move[] {
  const L = linesOf(rows, way);
  if (!L.standing) return [];
  const [a, b] = L.standing, moves: Move[] = [];
  const zs = zigzag(L.round.slice(0, b + 1).map((y, i) => (i < a ? Number.NaN : y)), RULES.swing);
  zs.forEach((z, n) => {
    if (!z.high || !z.sure || L.round[z.i] < -45 || L.round[zs[n + 1].i] > -90) return;
    const m: Moments = {}, why: Record<string, string> = {}, back = zs[n + 1].i, to = zs[n + 2]?.i ?? b, fell = L.fall !== null && to >= b;
    const put = (name: string, t: number | null, word: string): void => { if (t === null) { m[name] = null; why[name] = word; } else m[name] = { t }; };
    let k0 = z.i;
    while (k0 < back && L.round[k0 + 1] >= L.round[z.i] - 10) k0 += 1;
    put('K0', rows[k0].t, '');
    put('K1', passes(rows, L.round, -90, false, z.i, back), 'never to the beach');
    put('K2', passes(rows, L.round, -135, false, z.i, back), 'never back to the white water');
    put('K3', zs[n + 1].sure ? rows[back].t : null, fell ? 'fell first' : 'ride ended');
    put('K4', passes(rows, L.round, -90, true, back, to), fell ? 'fell first' : 'never came round');
    put('K5', passes(rows, L.round, -30, true, back, to), fell ? 'fell first' : 'never came round');
    put('F', fell ? rows[L.fall!].t : null, 'no fall');
    moves.push({ move: 'cutback', moments: m, why, measures: secondsBetween('cutback', m) });
  });
  return moves;
}

export const HOW_PUMP: Record<string, string> = { U: 'the hips to the feet: a longest, at least 8 cm over the shortest beside it (not the ride\'s first row)', D: 'the same, a shortest' };
/** The pump's strokes, one move for every high with the low and the high after it: `U1` up, `D` down, `U2` up again. */
export function pumps(rows: readonly Row[], way: number): Move[] {
  const L = linesOf(rows, way);
  if (!L.standing) return [];
  const [a, b] = L.standing, zs = zigzag(L.legs.slice(0, b + 1).map((y, i) => (i < a ? Number.NaN : y)), RULES.stroke), moves: Move[] = [];
  zs.forEach((z, n) => {
    const low = zs[n + 1], again = zs[n + 2];
    if (!z.high || !z.sure || !low?.sure || z.i === a) return;
    const m: Moments = { U1: { t: rows[z.i].t }, D: { t: rows[low.i].t }, U2: again?.sure ? { t: rows[again.i].t } : null };
    const measures: Record<string, number | null> = { ...secondsBetween('pump', m), depth: L.legs[z.i] - L.legs[low.i] };
    moves.push({ move: 'pump', moments: m, why: m.U2 ? {} : { U2: 'ride ended' }, measures });
  });
  return moves;
}

// ---------------------------------------------------------------------------------------------------------------
// The seconds between the moments.
// ---------------------------------------------------------------------------------------------------------------
/** Each move's times: a key, from which moment to which, and plain words. The same list for clips and rides. */
export const TIMES: Record<MoveName, { key: string; from: string; to: string; words: string }[]> = {
  'bottom-top': [
    { key: 'B0-C0', from: 'B0', to: 'C0', words: 'the low turn begins, to leaving the bottom' },
    { key: 'B1-C1', from: 'B1', to: 'C1', words: 'deepest crouch, to the longest legs' },
    { key: 'B1-T1', from: 'B1', to: 'T1', words: 'deepest crouch, to the highest nose' },
    { key: 'C1-T1', from: 'C1', to: 'T1', words: 'the longest legs before the highest nose (less than 0: after it)' },
    { key: 'B2-B3', from: 'B2', to: 'B3', words: 'the nose from 20 to 45 up' },
    { key: 'C0-T1', from: 'C0', to: 'T1', words: 'leaving the bottom, to the highest nose' },
    { key: 'Lo-Hi', from: 'Lo', to: 'Hi', words: 'the body from its lowest to its highest point' },
    { key: 'S0-T1', from: 'S0', to: 'T1', words: 'the shoulders turn back, to the highest nose' },
    { key: 'T1-T3', from: 'T1', to: 'T3', words: 'highest nose, to the nose level' },
    { key: 'T3-T5', from: 'T3', to: 'T5', words: 'the nose from level to 45 below' },
    { key: 'T2-T4', from: 'T2', to: 'T4', words: 'the nose from 30 up to 30 below' },
    { key: 'T1-T5', from: 'T1', to: 'T5', words: 'highest nose, to 45 below' },
    { key: 'T1-T6', from: 'T1', to: 'T6', words: 'highest nose, until the board stops turning' },
    { key: 'T5-L1', from: 'T5', to: 'L1', words: '45 below, to the deepest crouch of the landing' },
    { key: 'L1-L2', from: 'L1', to: 'L2', words: 'deepest crouch, until the legs come up again' },
    { key: 'B0-T5', from: 'B0', to: 'T5', words: 'the whole move, from the low turn\'s beginning to 45 below' },
  ],
  'stand-up': [
    { key: 'P0-P1', from: 'P0', to: 'P1', words: 'last stroke, to both hands on the deck' },
    { key: 'P1-P2', from: 'P1', to: 'P2', words: 'hands down, to the arms straight' },
    { key: 'P2-P3', from: 'P2', to: 'P3', words: 'arms straight, to the feet leaving the deck' },
    { key: 'P3-P5', from: 'P3', to: 'P5', words: 'the feet in the air, to the second foot down' },
    { key: 'P5-P7', from: 'P5', to: 'P7', words: 'second foot down, to the deepest crouch' },
    { key: 'P7-P8', from: 'P7', to: 'P8', words: 'deepest crouch, to standing up tall' },
    { key: 'P1-P5', from: 'P1', to: 'P5', words: 'hands down, to both feet down' },
    { key: 'P5-B0', from: 'P5', to: 'B0', words: 'both feet down, to the first turn' },
  ],
  cutback: [
    { key: 'K0-K1', from: 'K0', to: 'K1', words: 'leaving the line, to the nose at the beach' },
    { key: 'K1-K2', from: 'K1', to: 'K2', words: 'nose at the beach, to pointing back at the white water' },
    { key: 'K0-K2', from: 'K0', to: 'K2', words: 'leaving the line, to pointing back at the white water' },
    { key: 'K2-K3', from: 'K2', to: 'K3', words: 'pointing back, until the board turns round again' },
    { key: 'K3-K5', from: 'K3', to: 'K5', words: 'turning round again, to the old way along the wave' },
    { key: 'K0-K5', from: 'K0', to: 'K5', words: 'the whole turn back' },
  ],
  'from-above': [],
  pump: [
    { key: 'U1-D', from: 'U1', to: 'D', words: 'tall, to deepest' },
    { key: 'D-U2', from: 'D', to: 'U2', words: 'deepest, to tall again' },
    { key: 'U1-U2', from: 'U1', to: 'U2', words: 'one whole stroke' },
  ],
};
export function secondsBetween(move: MoveName, m: Moments): Record<string, number | null> {
  return Object.fromEntries(TIMES[move].map(({ key, from, to }) => [key, m[from] && m[to] ? m[to]!.t - m[from]!.t : null]));
}

// ---------------------------------------------------------------------------------------------------------------
// The way of the body: how high, how fast, how hard. Up and down only: a clip shows nothing else against a still line.
// ---------------------------------------------------------------------------------------------------------------
/** The heights of the hips and the head over a still line, m, at real seconds. */
export interface Track { t: number[]; hips: number[]; head: (number | null)[] }
export const trackOf = (rows: readonly Row[]): Track => {
  const on = rows.filter((r) => r.phase === 'standing');
  return { t: on.map((r) => r.t), hips: on.map((r) => r.hips[1]), head: on.map((r) => r.head[1]) };
};
/**
 * The place, the speed and the change of speed of a line at `at`: a parabola laid through its points within `half` s (least squares).
 * `sd`: how sure the change of speed is, from how far the points lie off the curve. `null` with fewer than five points, or if they don't reach over most of it on both sides.
 */
export function curve(t: readonly number[], y: readonly number[], at: number, half: number): { y: number; v: number; a: number; sd: number } | null {
  let n = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, r0 = 0, r1 = 0, r2 = 0, before = 0, after = 0;
  const used: [number, number][] = [];
  for (let i = 0; i < t.length; i += 1) {
    const x = t[i] - at;
    if (!(Math.abs(x) <= half + 1e-9) || !Number.isFinite(y[i])) continue;
    n += 1; s1 += x; s2 += x * x; s3 += x ** 3; s4 += x ** 4; r0 += y[i]; r1 += x * y[i]; r2 += x * x * y[i];
    if (x <= -0.6 * half) before += 1;
    if (x >= 0.6 * half) after += 1;
    used.push([x, y[i]]);
  }
  if (n < 5 || before < 1 || after < 1) return null;
  const det = n * (s2 * s4 - s3 * s3) - s1 * (s1 * s4 - s3 * s2) + s2 * (s1 * s3 - s2 * s2);
  if (Math.abs(det) < 1e-18) return null;
  const c0 = (r0 * (s2 * s4 - s3 * s3) - s1 * (r1 * s4 - s3 * r2) + s2 * (r1 * s3 - s2 * r2)) / det;
  const c1 = (n * (r1 * s4 - s3 * r2) - r0 * (s1 * s4 - s3 * s2) + s2 * (s1 * r2 - r1 * s2)) / det;
  const c2 = (n * (s2 * r2 - r1 * s3) - s1 * (s1 * r2 - r1 * s2) + r0 * (s1 * s3 - s2 * s2)) / det;
  const off = used.reduce((sum, [x, v]) => sum + (v - c0 - c1 * x - c2 * x * x) ** 2, 0);
  const sd = 2 * Math.sqrt((off / Math.max(1, n - 3)) * ((n * s2 - s1 * s1) / det));
  return { y: c0, v: c1, a: 2 * c2, sd };
}
export const WAY_WORDS: Record<string, { words: string; unit: string }> = {
  climbed: { words: 'height the body gains, lowest to highest', unit: 'm' },
  climbedBodies: { words: 'the same in body heights', unit: 'x' },
  rise: { words: 'quickest rise of the body', unit: 'm/s' },
  pushLow: { words: 'the feet\'s push upward out of the bottom, on average', unit: 'body weights' },
  pushLowMost: { words: 'the same, the most', unit: 'body weights' },
  topChange: { words: 'change of the body\'s speed over the top (from up to down)', unit: 'm/s' },
  topSeconds: { words: 'the seconds that change takes', unit: 's' },
  topFree: { words: 'how long the same change takes in a free fall', unit: 's' },
  pushTop: { words: 'the feet\'s push upward over the top, on average', unit: 'body weights' },
  pushTopLeast: { words: 'the same, the least', unit: 'body weights' },
  light: { words: 'how long the feet carry under half the weight', unit: 's' },
};
/** The feet's push upward, body weights, at these seconds from the highest nose: `up-0.3` is 0.3 s before it. */
export const UP_AT = [-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4] as const;
export const upKey = (at: number): string => `up${at < 0 ? '-' : '+'}${Math.abs(at).toFixed(1)}`;
/**
 * From the way of the body between the bottom and the landing. The body's middle is 0.6 hips and 0.4 head. A push is what the feet must give for that way, upward only: 1 is standing
 * still, 0 is flying. What goes toward the beach or along the wave no clip shows from the beach, so it is not in here either.
 */
export function wayMeasures(track: Track, m: Moments): Record<string, number | null> {
  const none = Object.fromEntries([...Object.keys(WAY_WORDS), ...UP_AT.map(upKey)].map((key) => [key, null as number | null]));
  const top = m.T1 ?? m.Hi;
  if (!top || track.t.length < 5) return none;
  const { t } = track, y = track.hips.map((h, i) => (track.head[i] === null ? Number.NaN : RULES.hips * h + (1 - RULES.hips) * (track.head[i] as number)));
  // The hips' low and high points: the ones given, or the track's own round the turn.
  const within = (a: number, b: number): number[] => t.map((_, i) => i).filter((i) => t[i] >= a - 1e-9 && t[i] <= b + 1e-9);
  const before = within(m.Lo?.t ?? m.B0?.t ?? -Infinity, top.t), after = within(m.Lo?.t ?? m.B0?.t ?? -Infinity, Math.min(m.Hi?.t ?? top.t + 0.6, m.F?.t ?? Infinity));
  if (!before.length || !after.length) return none;
  const lo = before.reduce((k, i) => (track.hips[i] < track.hips[k] ? i : k)), hi = after.reduce((k, i) => (track.hips[i] > track.hips[k] ? i : k));
  const out = { ...none };
  // A low at the track's very first point is only where the reader began, unless the moment says it is the low.
  const lowKnown = m.Lo !== undefined || lo > 0;
  // The same two points give the climb's seconds, for a clip whose reader named neither.
  if (lowKnown && hi > lo) { out.climbed = track.hips[hi] - track.hips[lo]; out.climbedBodies = out.climbed / BODY; out['Lo-Hi'] = t[hi] - t[lo]; }
  const at = t.map((x) => (Number.isFinite(x) ? curve(t, y, x, RULES.half) : null)), bend = t.map((x) => (Number.isFinite(x) ? curve(t, y, x, RULES.pushed) : null));
  if (m.T1) for (const s of UP_AT) { const c = m.F && m.T1.t + s >= m.F.t ? null : curve(t, y, m.T1.t + s, RULES.pushed); if (c) out[upKey(s)] = 1 + c.a / G; }
  const last0 = Math.min(m.F?.t ?? Infinity, top.t + RULES.after);
  const fit = (a: number, b: number): number[] => within(a, Math.min(b, last0)).filter((i) => at[i] !== null);
  const climb = fit(t[lo], Math.max(t[hi], top.t));
  if (!climb.length) return out;
  const quick = climb.reduce((k, i) => (at[i]!.v > at[k]!.v ? i : k));
  out.rise = at[quick]!.v;
  // How hard the feet push: 1 + a/g, means over time.
  const push = (i: number): number => 1 + bend[i]!.a / G, bent = (list: number[]): number[] => list.filter((i) => bend[i] !== null);
  const mean = (list: number[]): number => list.reduce((s, i) => s + push(i), 0) / list.length;
  const low = bent(fit(m.B1 ? Math.min(m.B1.t, t[quick]) : t[lo], t[quick]));
  if (low.length > 2) { out.pushLow = mean(low); out.pushLowMost = Math.max(...low.map(push)); }
  // Over the top: from the quickest rise to the quickest drop. The drop is only known if the way goes on past it.
  let drop = quick, ended = true;
  for (const i of fit(t[quick], last0)) { if (at[i]!.v < at[drop]!.v) drop = i; else if (at[i]!.v > at[drop]!.v + 0.3 && at[drop]!.v < 0) { ended = false; break; } }
  if (drop > quick && at[drop]!.v < 0) {
    const over = bent(fit(t[quick], t[drop]));
    if (!ended || drop < t.length - 3) { out.topChange = at[quick]!.v - at[drop]!.v; out.topSeconds = t[drop] - t[quick]; out.topFree = out.topChange / G; }
    if (over.length > 2) { out.pushTop = mean(over); out.pushTopLeast = Math.min(...over.map(push)); }
    out.light = timeUnder(over.map((i) => t[i]), over.map(push), 0.5);
  }
  return out;
}
/** For how long a line lies under `level`, s, the points joined by straight lines. */
export function timeUnder(t: readonly number[], y: readonly number[], level: number): number {
  let sum = 0;
  for (let i = 0; i + 1 < t.length; i += 1) {
    const a = y[i] - level, b = y[i + 1] - level, dt = t[i + 1] - t[i];
    if (a < 0 && b < 0) sum += dt; else if (a < 0 !== b < 0) sum += (dt * Math.max(-a, -b)) / (Math.abs(a) + Math.abs(b));
  }
  return sum;
}

/** What only a ride can tell: the board's speed at three moments, and what the feet really carry. */
export const RIDE_WORDS: Record<string, { words: string; unit: string }> = {
  noseUp: { words: 'the nose at its highest', unit: 'deg' },
  throughB1: { words: 'the board\'s speed through the water in the deepest crouch', unit: 'm/s' },
  throughC0: { words: 'the same, leaving the bottom', unit: 'm/s' },
  throughT1: { words: 'the same, at the highest nose', unit: 'm/s' },
  groundC0: { words: 'the board\'s speed over the ground, leaving the bottom', unit: 'm/s' },
  groundT1: { words: 'the same, at the highest nose', unit: 'm/s' },
  feetLow: { words: 'what the feet carry in all directions together, out of the bottom, on average', unit: 'body weights' },
  feetLowMost: { words: 'the same, the most', unit: 'body weights' },
  feetTop: { words: 'what the feet carry in all directions together, over the top, on average', unit: 'body weights' },
  feetLight: { words: 'how long that (all directions) is under half the weight', unit: 's' },
  legsDeep: { words: 'the legs, hips to feet, in the deepest crouch', unit: 'm' },
  legsUp: { words: 'the same, at their longest on the way up', unit: 'm' },
  legsT1: { words: 'the same, at the highest nose', unit: 'm' },
  legsLong: { words: 'the same, at their longest in the whole move', unit: 'm' },
  legsLate: { words: 'the longest legs of the whole move, seconds after the highest nose', unit: 's' },
  hangT1: { words: 'the line from the feet to the body against straight up, at the highest nose, in space', unit: 'deg' },
  hangT5: { words: 'the same, with the nose 45 below', unit: 'deg' },
  faceTop: { words: 'how high on the wave\'s face the highest nose is (1 the crest)', unit: 'of the face' },
};
function rideMeasures(rows: readonly Row[], L: Lines, m: Moments): Record<string, number | null> {
  const out: Record<string, number | null> = Object.fromEntries(Object.keys(RIDE_WORDS).map((key) => [key, null]));
  const row = (name: string): Row | null => (m[name] ? rows[indexAt(rows, m[name]!.t)] : null);
  const through = (name: string): number | null => row(name)?.through ?? null, ground = (name: string): number | null => (row(name) ? Math.hypot(...row(name)!.speed) : null);
  out.noseUp = m.T1?.angle ?? null;
  out.throughB1 = through('B1'); out.throughC0 = through('C0'); out.throughT1 = through('T1');
  out.groundC0 = ground('C0'); out.groundT1 = ground('T1');
  const legs = (name: string): number | null => (row(name) ? legsOf(row(name)!) : null);
  out.legsDeep = legs('B1'); out.legsUp = legs('C1'); out.legsT1 = legs('T1'); out.legsLong = legs('Cx');
  out.legsLate = m.Cx && m.T1 ? m.Cx.t - m.T1.t : null;
  const line = (name: string, seen: boolean): number | null => {
    const r = row(name);
    if (!r) return null;
    const f = feetOf(r), [x, y, z] = [0, 1, 2].map((i) => RULES.hips * r.hips[i] + (1 - RULES.hips) * r.head[i] - f[i]);
    return hangs(seen ? x : Math.hypot(x, z), y);
  };
  out.seenT1 = line('T1', true); out.seenT5 = line('T5', true); out.hangT1 = line('T1', false); out.hangT5 = line('T5', false);
  out.faceTop = row('T1')?.face ?? null;
  const carried = (a: Moment | null | undefined, b: Moment | null | undefined): Row[] => (a && b ? rows.filter((r) => r.phase === 'standing' && r.t >= a.t - 1e-9 && r.t <= b.t + 1e-9 && typeof r.load === 'number') : []);
  const mean = (list: Row[]): number => list.reduce((s, r) => s + (r.load as number), 0) / list.length;
  const low = carried(m.B1, m.T1), top = carried(m.T1, m.T5 ?? m.L1 ?? (L.fall !== null ? m.F : null));
  if (low.length > 2) { out.feetLow = mean(low); out.feetLowMost = Math.max(...low.map((r) => r.load as number)); }
  if (top.length > 2) out.feetTop = mean(top);
  const whole = carried(m.C0, m.L1 ?? m.F ?? m.T6);
  if (whole.length > 2) out.feetLight = timeUnder(whole.map((r) => r.t), whole.map((r) => r.load as number), 0.5);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// From one move to the next.
// ---------------------------------------------------------------------------------------------------------------
/** The seconds from the end of a move (the board has stopped turning, else 45 below) to the beginning of the next low turn. */
export function secondsToNext(moves: readonly Move[]): number[] {
  const out: number[] = [];
  for (let n = 0; n + 1 < moves.length; n += 1) {
    const end = moves[n].moments.T6 ?? moves[n].moments.T5, begin = moves[n + 1].moments.B0;
    if (end && begin) out.push(begin.t - end.t);
  }
  return out;
}
/** The highest the nose comes in a ride, deg over the level whichever way it points (not foreshortened, as it is from the beach), from `since` s after the stand on: what a try without a turn at the top got to. */
export function bestNose(rows: readonly Row[], way: number, since = 0): number | null {
  const L = linesOf(rows, way);
  if (!L.standing) return null;
  const t0 = rows[L.standing[0]].t + since, list = rows.slice(L.standing[0], L.standing[1] + 1).filter((r) => r.t >= t0).map((r) => Math.asin(Math.max(-1, Math.min(1, noseOf(r.lie)[1]))) * DEG);
  return list.length ? Math.max(...list) : null;
}
