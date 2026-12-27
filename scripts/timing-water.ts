/**
 * **The water, the speed and the force of every move** (`report:timing`, docs/research/timing/README.md, "The water"): the readers' files turned into the numbers of one table for each
 * kind of move. Plain functions; our own rides go through the same names (`timing-water-ours.ts`), and `timing-kinds.ts` lays the two side by side.
 *
 * A reader writes down moments, places and tracks only (docs/research/timing/WATER.md). Everything here is worked out from them: real seconds by the clip's clock, metres by its scale,
 * speeds from points less a far still thing's, the push of the feet from the way of the body (the time map's own rule).
 */
import { clockOf, middle, noseTold, trackIn, type ClipFile } from './timing-clips';
import { G, RULES, TIMES, curve, wayMeasures, type Moments, type MoveName, type Track } from './timing-moments';

export type Kind = 'top' | 'low' | 'cutback' | 'pump' | 'tube' | 'stand-up' | 'air' | 'layback' | 'floater' | 'fall' | 'trim';
/** Each kind of move: its own first moment, which its water is timed from, and the times between its moments. */
export const KINDS: { kind: Kind; title: string; ref: string; words: string; times: { key: string; from: string; to: string; words: string }[] }[] = (() => {
  const of = (move: MoveName, keys?: string[]): (typeof TIMES)['pump'] => TIMES[move].filter((t) => !keys || keys.includes(t.key)), low = ['B0-C0', 'B1-C1', 'B2-B3', 'Lo-Hi'];
  const one = (from: string, to: string, words: string) => ({ key: `${from}-${to}`, from, to, words });
  return [
    { kind: 'top', title: 'The turn at the top', ref: 'T1', words: 'the highest nose', times: of('bottom-top').filter((t) => !low.includes(t.key)) },
    { kind: 'low', title: 'The low turn', ref: 'C0', words: 'leaving the bottom', times: of('bottom-top', low) },
    { kind: 'cutback', title: 'The turn back to the white water', ref: 'K0', words: 'leaving the line', times: of('cutback') },
    { kind: 'pump', title: 'The pump', ref: 'D', words: 'the deepest point', times: of('pump') },
    { kind: 'tube', title: 'The tube', ref: 'in', words: 'the lip passing over the head', times: [one('in', 'out', 'the lip over the head, to coming out')] },
    { kind: 'stand-up', title: 'Standing up', ref: 'P5', words: 'the second foot down', times: of('stand-up') },
    { kind: 'air', title: 'In the air', ref: 'lands', words: 'the landing', times: [one('leaves_water', 'apex', 'leaving the water, to the highest point'), one('apex', 'lands', 'the highest point, to the landing'), one('leaves_water', 'lands', 'the whole time in the air')] },
    { kind: 'layback', title: 'The layback', ref: 'down', words: 'the hips at their lowest', times: [one('down', 'up', 'the hips at their lowest, to standing again')] },
    { kind: 'floater', title: 'Along the top of the white water', ref: 'from', words: 'its beginning', times: [one('from', 'to', 'the whole move')] },
    { kind: 'fall', title: 'The fall', ref: 'F', words: 'both feet off the board', times: [] },
    { kind: 'trim', title: 'Just riding along', ref: 'from', words: 'its beginning', times: [one('from', 'to', 'how long')] },
  ];
})();
/** The words and units of what is measured beside the times. Rows of a table in this order; the same names for clips and rides. */
export const MEASURES: { key: string; group: 'speed' | 'push' | 'water'; words: string; unit: string }[] = [
  { key: 'speedIn', group: 'speed', words: 'speed over the ground in the 0.3 s before it, along the wave and up together', unit: 'm/s' },
  { key: 'alongIn', group: 'speed', words: '... along the wave', unit: 'm/s' }, { key: 'upIn', group: 'speed', words: '... up the wave', unit: 'm/s' },
  { key: 'speedOut', group: 'speed', words: 'the same in the 0.3 s after it', unit: 'm/s' }, { key: 'rise', group: 'speed', words: 'quickest rise of the body', unit: 'm/s' },
  { key: 'gains', group: 'speed', words: 'height the hips gain, from their lowest before it to their highest after it', unit: 'm' }, { key: 'gainsIn', group: 'speed', words: '... in so many seconds', unit: 's' },
  { key: 'through', group: 'speed', words: 'the board through the water, at that moment (only ours can tell)', unit: 'm/s' },
  { key: 'pushUp', group: 'push', words: 'the feet\'s push on average, from the hips\' lowest point to their quickest rise', unit: 'body weights' },
  { key: 'pushIn', group: 'push', words: 'the feet\'s push upward in the 0.4 s before it, on average', unit: 'body weights' }, { key: 'pushInMost', group: 'push', words: '... the most', unit: 'body weights' },
  { key: 'pushOut', group: 'push', words: '... in the 0.4 s after it, on average', unit: 'body weights' }, { key: 'pushOutLeast', group: 'push', words: '... the least', unit: 'body weights' },
  { key: 'first', group: 'water', words: 'the first water leaves', unit: 's' }, { key: 'shut', group: 'water', words: 'it stands closed', unit: 's' }, { key: 'highestAt', group: 'water', words: 'it is at its highest', unit: 's' },
  { key: 'last', group: 'water', words: 'the last new water leaves', unit: 's' }, { key: 'broken', group: 'water', words: 'half of it is single drops', unit: 's' }, { key: 'down', group: 'water', words: 'all of it is down', unit: 's' }, { key: 'gone', group: 'water', words: 'half of the white it left is gone', unit: 's' },
  { key: 'throws', group: 'water', words: 'how long new water leaves', unit: 's' }, { key: 'h1', group: 'water', words: 'its height 0.1 s after the first water', unit: 'm' }, { key: 'h3', group: 'water', words: '... after 0.3 s', unit: 'm' }, { key: 'h5', group: 'water', words: '... after 0.5 s', unit: 'm' },
  { key: 'highest', group: 'water', words: '... at its highest', unit: 'm' }, { key: 'long3', group: 'water', words: 'its length after 0.3 s', unit: 'm' }, { key: 'longest', group: 'water', words: '... at its longest', unit: 'm' },
  { key: 'closed3', group: 'water', words: 'how much of its height is closed after 0.3 s', unit: 'share' }, { key: 'leaves', group: 'water', words: 'how fast it leaves, as the beach sees it', unit: 'm/s' }, { key: 'leavesUp', group: 'water', words: '... upward', unit: 'm/s' },
  { key: 'from', group: 'water', words: 'where the first of it leaves (0 the tail, 1 the nose)', unit: 'of the board' }, { key: 'pushTime', group: 'water', words: 'the feet\'s push upward times the seconds new water leaves', unit: 'body weights x s' }, { key: 'mostKg', group: 'water', words: 'the most water that push can throw at that speed, 75 kg on the board', unit: 'kg' },
  { key: 'wall3', group: 'water', words: 'the closed wall after 0.3 s, length x height x closed share', unit: 'm2' }, { key: 'kg', group: 'water', words: 'the water thrown (only ours can tell)', unit: 'kg' }, { key: 'hullPush', group: 'water', words: 'the water\'s push on the board times those seconds (only ours can tell)', unit: 'body weights x s' }, { key: 'carries', group: 'water', words: '... and the share of it the thrown water carries', unit: 'share' },
];
/** A surfer in every newton and kilo here, kg. */
export const SURFER = 75;

// ---------------------------------------------------------------------------------------------------------------
// The readers' files.
// ---------------------------------------------------------------------------------------------------------------
type XY = [number, number];
interface Seen { t: number; err?: number; height?: number | string | null; angle?: number }
export interface WaterRead {
  move?: string; near?: number; words?: string; moments?: Record<string, Seen | null>; why_not?: Record<string, string>;
  sheet?: { t: number; height: number | string | null; length: number | string | null; closed: number | string | null; top?: string | null }[];
  leaves?: { at: string; from: number | null; edge?: string | null; degrees?: number | string | null; side?: string | null }[];
  drops?: { what?: string; track: [number, number, number][]; still?: string | null; still_track?: [number, number | null, number | null][] | null; still_ok?: boolean }[];
  surfer?: { t: number; hips: XY | null; tail?: XY | null; nose?: XY | null; still?: XY | null }[];
  scale?: { t: number; pixels_a_metre: number }[] | null; left_on_the_wave?: string;
}
/** A file of the water alone (`docs/research/timing/water/`): beside the clip's own file, which has the body's moments and the clock. */
export interface WaterFile { clip: number; reader: string; factor: number | null; checked?: { by: string; near: number[] }; moves: WaterRead[]; ordinary?: { t: [number, number]; height: number | string | null; length?: number | null; from?: string; words?: string } | null }
/** One line of a clip's list of all its moves. */
export interface Listed { move: string; from: number | null; to: number | null; nose?: number | null; nose_t?: number | null; water?: string | null; words?: string }
export type AnyClip = Omit<ClipFile, 'moves'> & { moves: (Omit<ClipFile['moves'][number], 'track'> & { water?: WaterRead | null; track?: (NonNullable<ClipFile['moves'][number]['track']>[number] & { still?: XY | null })[] })[]; list?: Listed[]; ordinary?: WaterFile['ordinary']; /** Not looked over as a whole, but a sample of its moments was held against the pictures. */ sampled?: { by: string; words: string } };

/** A number as a reader writes it: `1.7`, `"1.7+"` (it runs out of the picture), `"60 to 120"` (its middle). */
export function said(x: number | string | null | undefined): { v: number; more: boolean } | null {
  if (typeof x === 'number') return Number.isFinite(x) ? { v: x, more: false } : null;
  if (typeof x !== 'string') return null;
  const all = x.match(/\d+(\.\d+)?/g);
  return all ? { v: all.map(Number).reduce((a, b) => a + b, 0) / all.length, more: /\+|>/.test(x) } : null;
}
/** A line laid through points: its slope. `null` with fewer than three, or over less than `least` s. */
function slope(t: readonly number[], y: readonly number[], least = 0): number | null {
  const n = t.length;
  if (n < 3 || Math.max(...t) - Math.min(...t) < least) return null;
  const a = t.reduce((s, v) => s + v, 0) / n, b = y.reduce((s, v) => s + v, 0) / n, den = t.reduce((s, v) => s + (v - a) ** 2, 0);
  return den > 0 ? t.reduce((s, v, i) => s + (v - a) * (y[i] - b), 0) / den : null;
}
const between = (rows: readonly { t: number; v: number | null }[], t: number): number | null => {
  const ok = rows.filter((r): r is { t: number; v: number } => r.v !== null);
  for (let i = 0; i < ok.length; i += 1) { if (Math.abs(ok[i].t - t) < 1e-6) return ok[i].v; if (i > 0 && ok[i - 1].t <= t && ok[i].t >= t) return ok[i - 1].v + ((ok[i].v - ok[i - 1].v) * (t - ok[i - 1].t)) / (ok[i].t - ok[i - 1].t); }
  return null;
};
/** The scale at a moment, pixels a metre: between the two nearest ones a reader gave, the nearest beyond them. */
export function scaleAt(list: WaterRead['scale'], t: number): number | null {
  const s = [...(list ?? [])].filter((q) => q.pixels_a_metre > 0).sort((a, b) => a.t - b.t);
  if (!s.length) return null;
  return t <= s[0].t ? s[0].pixels_a_metre : t >= s[s.length - 1].t ? s[s.length - 1].pixels_a_metre : between(s.map((q) => ({ t: q.t, v: q.pixels_a_metre })), t);
}

/** What the picture shows of a drop: its speed along the picture and up, m/s real, less the far still thing's own way. `across` missing: the still thing holds only the height. */
export function dropSpeed(drop: NonNullable<WaterRead['drops']>[number], scale: WaterRead['scale'], factor: number): { up: number; across: number | null } | null {
  const held = drop.still_track?.filter((p) => p && p[2] !== null) ?? [];
  // A mark in the wave's own water goes with it: that is no still thing.
  if (!held.length || drop.still_ok === false || /^no /i.test(drop.still ?? '')) return null;
  const one = held.length === 1 ? held[0] : null, hold = (k: 1 | 2, t: number): number | null => (one ? null : between(held.map((p) => ({ t: p[0], v: p[k] })), t));
  const points = drop.track.map(([t, x, y]) => ({ t: t * factor, x: hold(1, t) === null ? null : x - hold(1, t)!, y: hold(2, t) === null ? null : y - hold(2, t)!, s: scaleAt(scale, t) })).filter((p): p is { t: number; x: number | null; y: number; s: number } => p.y !== null && p.s !== null);
  const up = slope(points.map((p) => p.t), points.map((p) => -p.y / p.s));
  if (up === null) return null;
  const level = /vertical only|height only/i.test(drop.still ?? '') || points.some((p) => p.x === null) ? null : slope(points.map((p) => p.t), points.map((p) => p.x! / p.s));
  return { up, across: level };
}

/** The way of the surfer's hips against a far still thing, m and real seconds: along the picture and up. */
export interface Way { t: number[]; along: (number | null)[]; up: number[] }
/** No body falls faster than free fall, and none is pushed up like that: a stretch of a track with less or more than this, in g, is a reader's hand, not a surfer. It is thrown out, never averaged in. */
export const BODY = { least: -1.25, most: 2.5 } as const;
/** Is a line of places too rough between two moments to be a body's? */
export function tooRough(t: readonly number[], y: readonly number[], from: number, to: number): boolean {
  for (let k = 0; k <= 8; k += 1) { const c = curve(t, y, from + ((to - from) * k) / 8, RULES.pushed); if (c && (c.a / G < BODY.least || c.a / G > BODY.most)) return true; }
  return false;
}
/** How fast they went between two moments: a line through at least three points over most of it. */
export function speeds(way: Way, from: number, to: number): { along: number | null; up: number | null } {
  if (tooRough(way.t, way.up, from, to)) return { along: null, up: null };
  const i = way.t.map((_, k) => k).filter((k) => way.t[k] >= from - 1e-6 && way.t[k] <= to + 1e-6), least = 0.6 * (to - from), t = i.map((k) => way.t[k]), a = i.map((k) => way.along[k]);
  return { up: slope(t, i.map((k) => way.up[k]), least), along: a.every((v) => v !== null) ? slope(t, a as number[], least) : null };
}
/** The feet's push upward, body weights, between two moments, on average, the least, the most, and times its seconds: 1 + the change of speed / g, as everywhere in the time map. */
export function pushes(track: Track, from: number, to: number, known = 0.8): { mean: number; most: number; least: number; times: number } | null {
  const y = track.hips.map((h, i) => (track.head[i] === null ? Number.NaN : RULES.hips * h + (1 - RULES.hips) * (track.head[i] as number))), all: number[] = [], n = Math.max(2, Math.round((to - from) / 0.02));
  if (!(to > from) || tooRough(track.t, y, from, to)) return null;
  for (let k = 0; k <= n; k += 1) { const c = curve(track.t, y, from + ((to - from) * k) / n, RULES.pushed); if (c) all.push(1 + c.a / G); }
  if (all.length < known * (n + 1)) return null;
  const mean = all.reduce((s, v) => s + v, 0) / all.length;
  return { mean, most: Math.max(...all), least: Math.min(...all), times: mean * (to - from) };
}
/** The hips against a far still thing as the body's way, where nobody tracked the head: only if the points lie quietly on their curve (within 0.3 of the weight, the time map's own rule). */
export function hipsOnly(way: Way | null): Track | null {
  if (!way || way.t.length < 7) return null;
  const rough = way.t.map((t) => curve(way.t, way.up, t, RULES.pushed)).filter((c) => c !== null).map((c) => c!.sd / G);
  return rough.length >= 4 && middle(rough) <= 0.3 ? { t: way.t, hips: way.up, head: way.up } : null;
}
/** How far the hips are looked at before and after the highest nose, s, and how far an end may lie from the points beside it, m. */
export const CLIMB = { before: 2, after: 1, off: 0.35 } as const;
/**
 * The height the hips gain from their lowest before the highest nose to their highest after it, m, and its seconds. A height over a second bears a rough track; only a bad end throws it out:
 * each end counts as the middle of three points, and not at all where it lies further than `CLIMB.off` from both beside it. `more`: it begins or ends where the reader's track does, so at least so much.
 */
export function gained(way: Way | null, clock = true): { gains: number; gainsIn: number; more: boolean } | null {
  if (!way) return null;
  const i = way.t.map((_, k) => k).filter((k) => !clock || (way.t[k] >= -CLIMB.before - 1e-6 && way.t[k] <= CLIMB.after + 1e-6)), y = i.map((k) => way.up[k]), t = i.map((k) => way.t[k]);
  if (y.length < 5 || !(t[0] < 0) || !(t[t.length - 1] > 0)) return null;
  const calm = y.map((v, k) => middle([y[k - 1], v, y[k + 1]].filter((x) => x !== undefined))), bad = (k: number): boolean => [y[k - 1], y[k + 1]].filter((x) => x !== undefined).every((x) => Math.abs(x - y[k]) > CLIMB.off);
  let low = -1, high = -1;
  for (let k = 0; k < y.length; k += 1) if (t[k] <= 0 && (low < 0 || calm[k] <= calm[low])) low = k;
  for (let k = 0; k < y.length; k += 1) if (t[k] >= 0 && (high < 0 || calm[k] > calm[high])) high = k;
  if (low < 0 || high <= low || bad(low) || bad(high) || !(calm[high] > calm[low])) return null;
  return { gains: calm[high] - calm[low], gainsIn: t[high] - t[low], more: low === 0 || high === y.length - 1 };
}
/** The way up as a smooth curve through the points: its width, s; how far round the highest nose it is looked at, s; the noise its error is drawn with, m; and the quickest rise a body can have (more is the camera's), m/s. */
export const UPWARD = { wide: 0.13, before: 1.6, low: 0.15, fast: 0.45, least: 0.12, noise: 0.04, most: 5, step: 0.02 } as const;
/** Place and speed at a moment, by a smooth curve through a thin track (a reader's points lie 0.08 to 0.17 s apart). */
export function through(t: readonly number[], y: readonly number[], at: number): [number, number] | null {
  const S = [0, 0, 0, 0, 0], Y = [0, 0, 0]; let n = 0;
  t.forEach((s, i) => { const x = s - at; if (Math.abs(x) > 2 * UPWARD.wide || !Number.isFinite(y[i])) return; n += 1; const q = Math.exp(-((x / UPWARD.wide) ** 2)); for (let k = 0; k < 5; k += 1) S[k] += q * x ** k; for (let k = 0; k < 3; k += 1) Y[k] += q * y[i] * x ** k; });
  const [a, b, c, d, e] = S, det = a * (c * e - d * d) - b * (b * e - d * c) + c * (b * d - c * c);
  return n < 4 || Math.abs(det) < 1e-18 ? null : [(Y[0] * (c * e - d * d) - b * (Y[1] * e - d * Y[2]) + c * (Y[1] * d - c * Y[2])) / det, (a * (Y[1] * e - d * Y[2]) - Y[0] * (b * e - d * c) + c * (b * Y[2] - Y[1] * c)) / det];
}
/**
 * The feet's push on average from the hips' lowest point to where they rise quickest: 1 + (rise speed gained) / (g x seconds). It needs far less of a track than a push read point by point.
 * A track that begins on the way up gives the average from there: the speed it begins with is taken off. `error`: how far it goes when the points are drawn again with `UPWARD.noise` on them. `out`: why it doesn't count.
 */
export function upward(way: Way | null): { push: number; rise: number; error: number | null; out: string | null } | null {
  if (!way || way.t.length < 6) return null;
  const fit = (y: readonly number[], at: number): [number, number] | null => through(way.t, y, at);
  const read = (y: readonly number[]): { push: number; rise: number; low: number } | null => {
    const F: { t: number; y: number; v: number }[] = [];
    for (let k = 0; k <= 100; k += 1) { const t = -UPWARD.before + UPWARD.step * k, f = t >= way.t[0] - 1e-9 && t <= way.t[way.t.length - 1] + 1e-9 ? fit(y, t) : null; if (f) F.push({ t, y: f[0], v: f[1] }); }
    const before = F.filter((f) => f.t <= UPWARD.low);
    if (F.length < 8 || before.length < 4) return null;
    const low = before.reduce((p, f) => (f.y < p.y ? f : p)), after = F.filter((f) => f.t > low.t && f.t <= UPWARD.fast);
    if (after.length < 4) return null;
    const fast = after.reduce((p, f) => (f.v > p.v ? f : p)), dt = fast.t - low.t;
    return dt < UPWARD.least ? null : { push: 1 + (fast.v - Math.max(0, low.v)) / (G * dt), rise: fast.v, low: low.t };
  };
  const own = read(way.up);
  if (!own) return null;
  let seed = 1;
  const chance = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 2 ** 32; }, again: number[] = [];
  for (let k = 0; k < 60; k += 1) { const r = read(way.up.map((y) => y + UPWARD.noise * Math.sqrt(-2 * Math.log(chance())) * Math.cos(2 * Math.PI * chance()))); if (r) again.push(r.push); }
  const mean = again.reduce((s, v) => s + v, 0) / Math.max(1, again.length), error = again.length > 10 ? Math.sqrt(again.reduce((s, v) => s + (v - mean) ** 2, 0) / again.length) : null;
  return { push: own.push, rise: own.rise, error, out: own.low > -UPWARD.low ? 'the way up is hardly in the track' : own.rise > UPWARD.most ? 'faster than a body rises: the camera moves with it' : null };
}
/** One point each so many s, as a reader's track has them: for ours, so that both sides are read alike. */
export const thinned = (way: Way, every = 0.08): Way => { const i: number[] = []; way.t.forEach((t, k) => { if (!i.length || t - way.t[i[i.length - 1]] >= every - 1e-6) i.push(k); }); return { t: i.map((k) => way.t[k]), along: i.map((k) => way.along[k]), up: i.map((k) => way.up[k]) }; };
/** Speeds and pushes round a move's own moment, by the same rule for clips and rides. */
export function wayRound(ref: number, way: Way | null, track: Track | null): Record<string, number | null> {
  const out: Record<string, number | null> = {}, whole = (v: { along: number | null; up: number | null }): number | null => (v.along === null || v.up === null ? null : Math.hypot(v.along, v.up));
  if (way) { const a = speeds(way, ref - 0.3, ref), b = speeds(way, ref, ref + 0.3); Object.assign(out, { alongIn: a.along === null ? null : Math.abs(a.along), upIn: a.up, speedIn: whole(a), speedOut: whole(b) }); }
  if (track) { const a = pushes(track, ref - 0.4, ref), b = pushes(track, ref, ref + 0.4); Object.assign(out, { pushIn: a?.mean ?? null, pushInMost: a?.most ?? null, pushOut: b?.mean ?? null, pushOutLeast: b?.least ?? null }); }
  return out;
}
/** The lines of a clip's picture, at these seconds from the move's own moment: the nose (deg over the level), the speeds along and up the wave (m/s), the push upward (body weights), the water's height and length (m). */
export const LINES_AT = Array.from({ length: 27 }, (_, i) => Math.round((i * 0.1 - 1) * 10) / 10);
export type LineName = 'nose' | 'along' | 'up' | 'push' | 'height' | 'length';
export type Lines = Record<LineName, (number | null)[]>;
export function linesOf(nose: readonly XY[], way: Way | null, track: Track | null, wall: readonly { t: number; height: number | null; length: number | null }[]): Lines {
  const y = track ? track.hips.map((h, i) => (track.head[i] === null ? Number.NaN : RULES.hips * h + (1 - RULES.hips) * (track.head[i] as number))) : [], near = (rows: { t: number; v: number | null }[], t: number, gap: number): number | null => (rows.some((r) => r.v !== null && Math.abs(r.t - t) <= gap) ? between(rows, t) : null);
  const out: Lines = { nose: [], along: [], up: [], push: [], height: [], length: [] }, along = way && way.along.every((v) => v !== null) ? (way.along as number[]) : null, sense = along && along[along.length - 1] < along[0] ? -1 : 1, cut = (x: number | null): number | null => (x === null ? null : Math.round(x * 100) / 100);
  // A thin track is read by the curve of the push on the way up, between points on both sides; one whose body would rise faster than a body can is the camera's and isn't shown.
  const speed = (y: readonly number[] | null, most: number): (number | null)[] => {
    if (!way || !y) return LINES_AT.map(() => null);
    const wide = 2 * UPWARD.wide, v = LINES_AT.map((t) => curve(way.t, y, t, 0.15)?.v ?? (way.t.some((q) => q <= t - 0.09 && q > t - wide) && way.t.some((q) => q >= t + 0.09 && q < t + wide) ? through(way.t, y, t)?.[1] ?? null : null));
    return v.some((q) => q !== null && Math.abs(q) > most) ? v.map(() => null) : v;
  }, rising = speed(way?.up ?? null, UPWARD.most + 1), going = speed(along, 16);
  LINES_AT.forEach((t, i) => {
    const w0 = track ? curve(track.t, y, t, RULES.pushed) : null, w = w0 && w0.a / G >= BODY.least && w0.a / G <= BODY.most ? w0 : null;
    // Folded, as the beach sees it: 248 round is 68 below the level on the other side.
    const round = near(nose.map(([a, v]) => ({ t: a, v })), t, 0.15);
    out.nose.push(cut(round === null ? null : (Math.asin(Math.sin((round * Math.PI) / 180)) * 180) / Math.PI)); out.up.push(cut(rising[i])); out.along.push(cut(going[i] === null ? null : sense * going[i]!)); out.push.push(cut(w ? 1 + w.a / G : null));
    out.height.push(cut(near(wall.map((r) => ({ t: r.t, v: r.height })), t, 0.15))); out.length.push(cut(near(wall.map((r) => ({ t: r.t, v: r.length })), t, 0.15)));
  });
  return out;
}
/** What the water's numbers and the push's say together: the most water the push can have thrown, kg. */
export function tied(m: Record<string, number | null>, track: Track | null, first: number | null, last: number | null): void {
  // A clip's track may end while water still leaves: more than half of those seconds have to be known, and their mean stands for the rest.
  const p = track && first !== null && last !== null ? pushes(track, first, last, 0.55) : null;
  m.pushTime = p?.times ?? null; m.mostKg = p && m.leaves ? Math.max(0, (p.times * SURFER * G) / m.leaves) : null;
  m.wall3 = typeof m.h3 === 'number' && typeof m.long3 === 'number' && typeof m.closed3 === 'number' ? m.h3 * m.long3 * m.closed3 : null;
}

/** The water of one move, by its reader's file, timed from `ref` (real seconds): `more` names what is at least so much. */
export function waterMeasures(w: WaterRead, factor: number, ref: number): { measures: Record<string, number | null>; more: string[]; wall: { t: number; height: number | null; length: number | null; closed: number | null }[] } {
  const more: string[] = [], at = (name: string): number | null => { const m = w.moments?.[name]; return m && Number.isFinite(m.t) ? m.t * factor - ref : null; }, first = at('A0'), last = at('A3');
  const rows = (w.sheet ?? []).map((s) => ({ t: s.t * factor - ref, height: said(s.height), length: said(s.length), closed: said(s.closed) }));
  const of = (key: 'height' | 'length' | 'closed', after: number, name: string): number | null => {
    if (first === null) return null;
    const v = between(rows.map((r) => ({ t: r.t, v: r[key]?.v ?? null })), first + after);
    if (v !== null && rows.some((r) => r[key]?.more && Math.abs(r.t - first - after) < 0.06)) more.push(name);
    return v;
  };
  const top = said(w.moments?.A2?.height), heights = rows.flatMap((r) => (r.height ? [r.height] : [])), lengths = rows.flatMap((r) => (r.length ? [r.length] : []));
  const most = (list: { v: number; more: boolean }[], name: string): number | null => { if (!list.length) return null; if (list.some((q) => q.more)) more.push(name); return Math.max(...list.map((q) => q.v)); };
  const fast = (w.drops ?? []).map((d) => dropSpeed(d, w.scale, factor)).filter((v): v is NonNullable<typeof v> => v !== null), whole = fast.filter((v) => v.across !== null).map((v) => Math.hypot(v.up, v.across!));
  const from = w.leaves?.find((l) => l.at === 'A0')?.from ?? null;
  return {
    more, wall: rows.map((r) => ({ t: r.t, height: r.height?.v ?? null, length: r.length?.v ?? null, closed: r.closed?.v ?? null })),
    measures: {
      first, shut: at('A1'), highestAt: at('A2'), last, broken: at('A4'), down: at('A5'), gone: at('A6'), throws: first !== null && last !== null ? last - first : null,
      h1: of('height', 0.1, 'h1'), h3: of('height', 0.3, 'h3'), h5: of('height', 0.5, 'h5'), highest: most([...(top ? [top] : []), ...heights], 'highest'), long3: of('length', 0.3, 'long3'), longest: most(lengths, 'longest'), closed3: of('closed', 0.3, 'closed3'),
      leaves: whole.length ? middle(whole) : null, leavesUp: fast.length ? middle(fast.map((v) => v.up)) : null, from,
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The moves of a clip.
// ---------------------------------------------------------------------------------------------------------------
/** One move of a clip: every number with its readers, `both` where two of them don't agree. */
/** What the push on the way up rests on: its error, or why it is left out. */
export interface PushNote { error: number | null; out: string | null }
export interface Example {
  /** `seconds`: is the clip's clock known; `likely`: only by its reader's word that it looks like real time. */
  kind: Kind; clip: number; readers: string[]; near: number; ref: number | null; checked: boolean; seconds: boolean; likely: boolean; measures: Record<string, number | null>; more: string[]; both: Record<string, number[]>;
  /** Moments in the clip's own seconds, for the order of things where the clock isn't known. */
  order: Record<string, number>; words: string;
  /** For the picture: the water's rows, the nose, the way, from the move's own moment. */
  lines: Lines | null;
  /** The push on the way up: its error, or why it is left out; and whether the camera stands at the side, so that the nose's angle is a climb. */
  pushNote?: PushNote; side: boolean;
}
/** Which kind a reader's own words mean; `null`: a thing of its own (a hand in the wave, the take-off of an air). */
export function kindOf(words: string): Kind | null {
  const w = words.toLowerCase();
  if (/take-?off/.test(w) && /\bair\b/.test(w)) return null;
  for (const [is, kind] of [[/^bottom-top/, 'top'], [/hand in the wave$|^hand/, null], [/^low turn|low turn$|second low/, 'low'], [/cutback|white water/, 'cutback'], [/at the top|top turn|snap|breaking edge/, 'top'], [/pump/, 'pump'], [/tube|barrel/, 'tube'], [/stand/, 'stand-up'], [/\bair\b/, 'air'], [/layback/, 'layback'], [/floater/, 'floater'], [/fall/, 'fall'], [/trim|along/, 'trim']] as [RegExp, Kind | null][]) if (is.test(w)) return kind;
  return null;
}
/**
 * A clip whose seconds count with a mark: its reader calls it "likely real"; or "unknown", and yet every picture of the stream is new, or nothing in it looks slowed; or "real time", and says
 * that this isn't proven.
 */
export const likelyReal = (speed: AnyClip['speed']): boolean => {
  const why = speed.why ?? '';
  if (speed.settled) return false;
  if (speed.claim === 'likely real') return true;
  if (speed.claim === 'real time') return /so not prove[nd]|not prove[nd] on the picture/i.test(why);
  return speed.claim === 'unknown' && /(looks?|probably|likely)( like)? real (time|speed)|every (one|picture)[^.]*\bnew\b|nothing looks slowed|movements look normal/i.test(why) && !/looks? slowed;|parts look slowed/i.test(why);
};
const refOf = (kind: Kind): string => KINDS.find((k) => k.kind === kind)!.ref;
/** How near two readers' numbers have to be to count as one: so much, or so much of the greater. */
const AGREE: Record<string, [number, number]> = { s: [0.06, 0.1], m: [0.3, 0.2], 'm/s': [1, 0.25], share: [0.15, 0.2], 'of the board': [0.15, 0], kg: [5, 0.25], m2: [0.5, 0.25] };

/** The hips' way against the still thing. A reader leaves a side open (`[null, 325]`) where the still thing holds only the height, a shore line or the horizon: an open side is no place at the picture's edge. */
export function clipWay(points: readonly { t: number; hips?: readonly (number | null)[] | null; still?: readonly (number | null)[] | null }[], scale: (t: number) => number | null, factor: number, ref: number): Way | null {
  const known = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v), ok = points.filter((p) => p.hips && p.still && known(p.hips[1]) && known(p.still[1]) && scale(p.t));
  return ok.length < 3 ? null : { t: ok.map((p) => p.t * factor - ref), along: ok.map((p) => (known(p.hips![0]) && known(p.still![0]) ? (p.hips![0] - p.still![0]) / scale(p.t)! : null)), up: ok.map((p) => ((p.still![1] as number) - (p.hips![1] as number)) / scale(p.t)!) };
}
/** The nose as the picture shows it, deg over the level, from tail to nose, going on without a jump. */
function noseLine(points: readonly { t: number; tail?: XY | null; nose?: XY | null }[], factor: number, ref: number, left: boolean): XY[] {
  let last: number | null = null;
  return points.filter((p) => p.tail && p.nose).map((p) => { let a = (Math.atan2(p.tail![1] - p.nose![1], (left ? -1 : 1) * (p.nose![0] - p.tail![0])) * 180) / Math.PI; if (last !== null) a = last + ((((a - last + 180) % 360) + 360) % 360) - 180; last = a; return [p.t * factor - ref, a] as XY; });
}

/** A clip without its frozen stretches: a held picture is no time, and the movement goes on where it stopped. Everything in it that is a second of the clip moves up. */
export function thaw(file: AnyClip): AnyClip {
  const held = (file.cuts ?? []).filter(([a, b, what]) => b > a && /froz|held|freez/i.test(what)).sort((p, q) => p[0] - q[0]);
  if (!held.length) return file;
  const on = (t: number): number => t - held.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0), pairs = (list: unknown): unknown => (Array.isArray(list) ? list.map((p) => (Array.isArray(p) && typeof p[0] === 'number' ? [on(p[0]), ...p.slice(1)] : p)) : list);
  const walk = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(walk);
    if (!x || typeof x !== 'object') return x;
    return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, (k === 't' || k === 'near' || k === 'nose_t') && typeof v === 'number' ? on(v) : (k === 'from' || k === 'to') && typeof v === 'number' && 'words' in x && 'move' in x ? on(v) : k === 'track' || k === 'still_track' || k === 'horizon_track' ? (Array.isArray(v) && Array.isArray(v[0]) ? pairs(v) : walk(v)) : k === 'cuts' ? v : walk(v)]));
  };
  return { ...(walk(file) as AnyClip), cuts: (file.cuts ?? []).filter((c) => !held.includes(c)).map(([a, b, what]) => [on(a), on(b), what]) };
}
/** Every move of every clip, the readers of one move joined. `bodies`: the clips' files, `waters`: the files of the water alone. A clip nobody has checked counts only with `unchecked`. */
export function examplesOf(bodies: readonly AnyClip[], waters: readonly WaterFile[], unchecked = false): Example[] {
  const all: Example[] = [], first = new Map<string, AnyClip>();
  // Two whole files of one clip: the second one's moves with water are second reads of the first one's.
  for (const b of bodies) if (!first.has(`${b.clip}`)) first.set(`${b.clip}`, b);
  waters = [...waters, ...bodies.filter((b) => first.get(`${b.clip}`) !== b).map((b): WaterFile => ({ clip: b.clip, reader: b.reader, factor: clockOf(b.speed).factor, moves: b.moves.flatMap((m) => { const kind = m.water && kindOf(m.water.move ?? m.move); return kind ? [{ ...m.water!, near: m.moments[refOf(kind)]?.t ?? m.water!.near }] : []; }) }))];
  bodies = [...first.values()];
  for (const given of bodies) {
    const file = thaw(given), clock = clockOf(file.speed), likely = likelyReal(file.speed) && (clock.factor === null || clock.factor === 1), f = likely ? 1 : clock.factor, factor = f ?? 1, side = noseTold((file as { camera?: string }).camera), own = waters.filter((w) => w.clip === file.clip), used = new Set<WaterRead>();
    if (!file.checked && !unchecked) continue;
    const put = (kind: Kind, m: AnyClip['moves'][number] | null, reads: { reader: string; read: WaterRead; checked: boolean }[]): void => {
      const moments = m?.moments ?? {}, name = refOf(kind), given = moments[name] ?? (kind === 'low' ? moments.B0 ?? null : null), near = given?.t ?? reads[0]?.read.near ?? reads[0]?.read.moments?.A0?.t ?? 0, ref = given ? given.t * factor : null, zero = ref ?? near * factor;
      const real: Moments = Object.fromEntries(Object.entries(moments).map(([k, v]) => [k, v && Number.isFinite(v.t) ? { t: v.t * factor } : null])), measures: Record<string, number | null> = {};
      for (const t of KINDS.find((k) => k.kind === kind)!.times) measures[t.key] = (side || !/^T\d|^C0/.test(t.from) && !/^T\d/.test(t.to)) && real[t.from] && real[t.to] && !(file.cuts ?? []).some(([a, b]) => b * factor > Math.min(real[t.from]!.t, real[t.to]!.t) && a * factor < Math.max(real[t.from]!.t, real[t.to]!.t)) ? real[t.to]!.t - real[t.from]!.t : null;
      const points = (m?.track ?? []).map((p) => (p.line && typeof p.line.y === 'number' ? p : { ...p, line: p.still ? { y: p.still[1] } : null })), still = file.still_line !== false, track0 = still && points.length ? trackIn(points as Parameters<typeof trackIn>[0], factor) : null;
      let track: Track | null = track0 && track0.head.filter((h) => h !== null).length >= 5 ? { t: track0.t.map((t) => t - zero), hips: track0.hips, head: track0.head } : null;
      const byTrack = clipWay((m?.track ?? []).map((p) => ({ t: p.t, hips: p.hips as XY | null, still: p.still })), (t) => (m!.track!.find((p) => p.t === t)?.scale ?? null), factor, zero);
      const ways = [byTrack, ...reads.map(({ read }) => clipWay(read.surfer ?? [], (t) => scaleAt(read.scale, t), factor, zero))].filter((w): w is Way => w !== null), way = ways.sort((a, b) => b.t.length - a.t.length)[0] ?? null;
      if (!track) track = hipsOnly(way);
      Object.assign(measures, wayRound(0, way, track));
      if (kind === 'top' && track) measures.rise = wayMeasures(track, Object.fromEntries(Object.entries(real).map(([k, v]) => [k, v && { t: v.t - zero }]))).rise;
      const climb = kind === 'top' ? gained(way, f !== null) : null, upBy = kind === 'top' && f !== null ? [byTrack, track0 && file.still_line ? { t: track0.t.map((t) => t - zero), along: track0.t.map(() => null), up: track0.hips } : null, ...ways].map(upward).filter((u) => u !== null) : [], up = upBy.find((u) => !u.out) ?? upBy[0] ?? null, pushNote = up ? { error: up.error, out: side ? up.out : 'the camera isn\'t at the side' } : undefined;
      if (kind === 'top') measures.rise = null;
      if (up && !pushNote!.out) Object.assign(measures, { pushUp: up.push, rise: up.rise });
      if (climb) Object.assign(measures, { gains: climb.gains, gainsIn: climb.gainsIn });
      if (measures.upIn === undefined || measures.upIn === null) if (track) measures.upIn = speeds({ t: track.t, along: track.t.map(() => null), up: track.hips }, -0.3, 0).up;
      // The water, reader by reader, then one number: their mean where they agree, and both beside it where they don't.
      const told = reads.map(({ read }) => waterMeasures(read, factor, zero)), both: Example['both'] = {}, more = [...new Set([...told.flatMap((t) => t.more), ...(climb?.more ? ['gains'] : [])])];
      for (const { key, unit } of MEASURES) { const v = told.map((t) => t.measures[key]).filter((x): x is number => typeof x === 'number'); if (!v.length) continue; measures[key] = v.reduce((a, b) => a + b, 0) / v.length; const [least, part] = AGREE[unit] ?? [0, 0.25]; if (v.length > 1 && Math.max(...v) - Math.min(...v) > Math.max(least, part * Math.max(...v.map(Math.abs)))) both[key] = v; }
      if (told.length) tied(measures, track, measures.first ?? null, measures.last ?? null);
      const drawn = told.map((t) => t.wall).sort((a, b) => b.length - a.length)[0] ?? [], noses = [...(m?.track ?? []).map((p) => ({ t: p.t, tail: p.tail as XY | null, nose: p.nose as XY | null })), ...reads.flatMap(({ read }) => read.surfer ?? [])].sort((a, b) => a.t - b.t), left = !/right/i.test(/rides? (to )?(the )?picture[- ](left|right)/i.exec((file as { camera?: string }).camera ?? '')?.[0] ?? 'left');
      const order: Record<string, number> = {}, turned = kind === 'top' && !side, noNose: Record<string, number | null> = turned ? { first: null, shut: null, highestAt: null, last: null, broken: null, down: null, gone: null } : {};
      if (!turned) for (const [k, v] of Object.entries({ ...moments, ...reads[0]?.read.moments })) if (v && Number.isFinite(v.t)) order[k] = v.t;
      all.push({
        kind, clip: file.clip, readers: [...(m ? [file.reader] : []), ...reads.map((r) => r.reader)], near, ref, checked: reads.length ? reads.every((r) => r.checked) : !!file.checked, seconds: f !== null, likely,
        measures: f === null || ref === null && !reads.length ? shares(measures) : ref === null ? { ...measures, first: null, shut: null, highestAt: null, last: null, broken: null, down: null, gone: null } : { ...measures, ...noNose }, more, both, pushNote, side, order, words: reads[0]?.read.words ?? m?.words ?? '',
        lines: f === null || turned ? null : linesOf(noseLine(noses, factor, zero, left), way ?? (track0 && file.still_line ? { t: track0.t.map((t) => t - zero), along: track0.t.map(() => null), up: track0.hips } : null), track, drawn),
      });
    };
    const within = (0.75 / factor) * 1.0001, take = (kind: Kind, near: number | undefined): Parameters<typeof put>[2] => (near === undefined ? [] : own.flatMap((w) => {
      const read = w.moves.filter((q) => kindOf(q.move ?? '') === kind && !used.has(q) && Math.abs((q.near ?? q.moments?.A0?.t ?? -99) - near) <= within).sort((a, b) => Math.abs((a.near ?? 0) - near) - Math.abs((b.near ?? 0) - near))[0];
      if (!read) return [];
      used.add(read);
      return [{ reader: w.reader, read, checked: !!w.checked?.near.some((t) => Math.abs(t - (read.near ?? 0)) < 0.01) }];
    }));
    for (const m of file.moves) {
      const at = (k: string): number | undefined => m.moments[k]?.t, water = (kind: Kind, near: number | undefined): Parameters<typeof put>[2] => [...(m.water ? [{ reader: file.reader, read: m.water, checked: !!file.checked }] : []), ...take(kind, near)];
      if (m.move === 'bottom-top') {
        if (['B0', 'B1', 'C0', 'C1'].some((k) => at(k) !== undefined)) put('low', m, take('low', at('C0') ?? at('B1') ?? at('B0')));
        if (at('T1') !== undefined) put('top', m, water('top', at('T1')));
      } else if (m.move === 'pump') {
        const s = Object.entries(m.moments).filter(([k, v]) => /^[UD]\d*$/.test(k) && v).map(([k, v]) => ({ high: k[0] === 'U', t: v!.t })).sort((a, b) => a.t - b.t);
        s.forEach((d, i) => { if (!d.high) put('pump', { ...m, moments: { ...(s[i - 1]?.high ? { U1: { t: s[i - 1].t } } : {}), D: { t: d.t }, ...(s[i + 1]?.high ? { U2: { t: s[i + 1].t } } : {}) } }, i < 2 ? water('pump', d.t) : []); });
      } else { const kind = kindOf(m.move) ?? (m.moments.leaves_water ? 'air' : null); if (kind) put(kind, m, water(kind, at(refOf(kind)) ?? Object.values(m.moments).find((v) => v)?.t)); }
    }
    // The water of a move whose body nobody timed.
    for (const w of own) for (const read of w.moves) { const kind = kindOf(read.move ?? ''); if (kind && !used.has(read) && Object.values(read.moments ?? {}).some((v) => v)) { used.add(read); put(kind, null, [{ reader: w.reader, read, checked: !!w.checked?.near.some((t) => Math.abs(t - (read.near ?? 0)) < 0.01) }]); } }
  }
  return all;
}
/** Without a clock only what is a share or a length stays. */
function shares(m: Record<string, number | null>): Record<string, number | null> {
  const keep = new Set(MEASURES.filter((q) => ['m', 'share', 'of the board', 'm2'].includes(q.unit) && !/^(h\d|long3|closed3|wall3)$/.test(q.key)).map((q) => q.key));
  return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, keep.has(k) ? v : null]));
}
