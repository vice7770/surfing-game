/**
 * The real side of the time map (`report:timing`, docs/research/timing/README.md): the clips' moments as their readers wrote them down (docs/research/timing/PROTOCOL.md, section 4), turned
 * into real seconds, metres and pushes; numbers published from sensors on surfboards; the older reads.
 *
 * A clip counts only once somebody has checked it: the file carries `checked`. A moment nobody saw stays missing.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { G, RULES, curve, hangs, secondsBetween, wayMeasures, type Moments, type MoveName, type Track } from './timing-moments';

type Place = [number, number] | null | undefined;
export interface Drop { from?: number; scale: number | null; scale_from?: string; track: [number, number | null][]; horizon_track?: [number, number | null][] }
export interface ClipFile {
  clip: number; reader: string; grid: number;
  /** Who looked at the pictures again and when, and which moments: the others were read once. */
  checked?: { by: string; moments: string[] };
  /** `settled`: real seconds for one second of the clip, by whoever checked it, and why; `null`: it can't be told, so the clip gives the order of things and no seconds. */
  speed: { claim: string; why?: string; drops?: Drop[]; settled?: { factor: number | null; why: string } };
  /** Does the line the heights are read against hold still? A line that goes with the water gives no heights. */
  still_line?: boolean;
  /** Where the camera stands, in the reader's words (`noseTold`). */
  camera?: string;
  cuts?: [number, number, string][];
  moves: {
    move: string; ride?: number; words?: string; moments: Record<string, { t: number; err?: number; angle?: number } | null>; why_not?: Record<string, string>;
    track?: { t: number; hips: Place; head: Place; nose?: Place; tail?: Place; line: { what?: string; y: number | null } | null; scale: number | null }[];
  }[];
  between?: { from: string; to: string; seconds: number | null; what: string }[];
}

// ---------------------------------------------------------------------------------------------------------------
// The clock: real seconds for one second of the clip.
// ---------------------------------------------------------------------------------------------------------------
/** `factor` 1 is real time, 0.2 five times slowed; `null`: not known, so the clip gives no seconds. `middle`, `low` to `high`: what the falling drops say, and their middle half. */
export interface Clock { factor: number | null; how: string; drops: number; middle: number | null; low: number | null; high: number | null }
/** The value a share `q` of the way through the list. */
export function share(list: readonly number[], q: number): number {
  const s = [...list].sort((a, b) => a - b), at = (s.length - 1) * q, i = Math.floor(at);
  return i + 1 < s.length ? s[i] + (s[i + 1] - s[i]) * (at - i) : s[i];
}
export const middle = (list: readonly number[]): number => share(list, 0.5);
/**
 * What one falling drop says: everything falls with 9.81 m/s², so real seconds a clip second = the root of (metres a clip second² / 9.81). A parabola through its whole track.
 * `null`: no scale, fewer than six points, or not falling.
 */
export function fall(drop: Drop): number | null {
  if (!drop.scale || !(drop.scale > 0)) return null;
  const far = drop.horizon_track, points = drop.track.filter((p): p is [number, number] => p[1] !== null), t = points.map((p) => p[0]);
  const y = points.map(([at, v]) => { if (!far) return v; const p = far.find(([u, h]) => h !== null && Math.abs(u - at) < 1e-3); return p ? v - (p[1] as number) : Number.NaN; });
  if (y.filter(Number.isFinite).length < 6) return null;
  const c = curve(t, y, (t[0] + t[t.length - 1]) / 2, (t[t.length - 1] - t[0]) / 2);
  return c && c.a > 0 ? Math.sqrt(c.a / drop.scale / G) : null;
}
export function clockOf(speed: ClipFile['speed']): Clock {
  const said = (speed.drops ?? []).map(fall).filter((x): x is number => x !== null), n = said.length;
  const base = { drops: n, middle: n ? middle(said) : null, low: n ? share(said, 0.25) : null, high: n ? share(said, 0.75) : null };
  if (speed.settled) return { factor: speed.settled.factor, how: speed.settled.why, ...base };
  // The drops agree with a clock from elsewhere if they are within half as much again: how far they are from the camera, and so their scale, is only guessed.
  if (speed.claim === 'real time') return n && (base.middle! > 1.5 || base.middle! < 1 / 1.5) ? { factor: null, how: `said to be real time, but its drops say ${base.middle!.toFixed(2)}`, ...base } : { factor: 1, how: n ? 'real time, and its drops agree' : 'real time by the reader\'s word, no drop to check it', ...base };
  if (n < 3) return { factor: null, how: `slowed, with only ${n} drops that have a scale`, ...base };
  if (base.high! / base.low! > 1.6) return { factor: null, how: 'slowed, and its drops disagree', ...base };
  return { factor: base.middle!, how: 'slowed; from its falling drops', ...base };
}

// ---------------------------------------------------------------------------------------------------------------
// One clip.
// ---------------------------------------------------------------------------------------------------------------
export interface ClipMove { clip: number; readers: string[]; move: MoveName; ride: number; at: number; checked: string[]; moments: Moments; why: Record<string, string>; measures: Record<string, number | null> }
export interface ClipRead { file: string; clip: number; reader: string; checked: ClipFile['checked'] | null; clock: Clock; moves: ClipMove[]; between: { what: string; seconds: number }[] }

/** The body's heights over the line the reader named, m, at real seconds: only the points that have the line and a scale. */
export function trackIn(points: NonNullable<ClipFile['moves'][number]['track']>, factor: number): Track {
  const ok = points.filter((p) => p.hips && p.line && typeof p.line.y === 'number' && p.scale), over = (y: number, p: (typeof ok)[number]): number => (p.line!.y! - y) / p.scale!;
  return { t: ok.map((p) => p.t * factor), hips: ok.map((p) => over(p.hips![1], p)), head: ok.map((p) => (p.head ? over(p.head[1], p) : null)) };
}
/** Where the feet stand, as a share of the board from its tail (`FEET` on the game's 1.78 m board). */
const FEET_SHARE = 0.35;
/** The line from the feet to the body's middle against straight up at a moment, deg: from the track's point nearest to it, not more than 0.05 real seconds away. */
function lineAt(points: NonNullable<ClipFile['moves'][number]['track']>, t: number | undefined, factor: number): number | null {
  if (t === undefined) return null;
  const near = points.filter((p) => p.hips && p.head && p.nose && p.tail && p.scale && Math.abs(p.t - t) * factor <= 0.05).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
  if (!near) return null;
  const feet = [0, 1].map((i) => near.tail![i] + FEET_SHARE * (near.nose![i] - near.tail![i])), body = [0, 1].map((i) => RULES.hips * near.hips![i] + (1 - RULES.hips) * near.head![i]);
  return hangs((body[0] - feet[0]) / near.scale!, (feet[1] - body[1]) / near.scale!);
}
const MOVES: readonly string[] = ['bottom-top', 'stand-up', 'cutback', 'pump'];
/** A pump's strokes: `U1`, `D1`, `U2` ... (or lists) in their order, each from tall to deep to tall. */
function strokes(moments: Record<string, unknown>): { U1: number | null; D: number; U2: number | null }[] {
  const all: { high: boolean; t: number }[] = [];
  for (const [name, value] of Object.entries(moments)) {
    if (!/^[UD]\d*$/.test(name)) continue;
    for (const m of (Array.isArray(value) ? value : [value]) as ({ t: number } | null)[]) if (m && Number.isFinite(m.t)) all.push({ high: name[0] === 'U', t: m.t });
  }
  all.sort((a, b) => a.t - b.t);
  return all.flatMap((m, i) => (m.high ? [] : [{ U1: all[i - 1]?.high ? all[i - 1].t : null, D: m.t, U2: all[i + 1]?.high ? all[i + 1].t : null }]));
}

/** A camera behind the surfer, above him, in front of him or on his board shows the nose at an angle in the picture, not a climb: what is timed by the nose doesn't count there. */
export const noseTold = (camera: string | undefined): boolean => !/\b(metres|m|close) behind\b|beside and behind|in front of the surfer|on the nose of the board|seen from above/i.test(camera ?? '');
export function readClip(file: ClipFile, name = ''): ClipRead {
  const clock = clockOf(file.speed), f = clock.factor, cuts = file.cuts ?? [], moves: ClipMove[] = [];
  // Without a clock the moments keep their order in the clip's own seconds, and nothing is measured between them.
  const real = (t: number): number => t * (f ?? 1);
  for (const m of file.moves) {
    if (!MOVES.includes(m.move)) continue;
    const move = m.move as MoveName, times = Object.values(m.moments).filter((x): x is { t: number } => !!x && Number.isFinite(x.t)).map((x) => x.t);
    const cut = (a: number, b: number): boolean => cuts.some(([from, to]) => to > Math.min(a, b) && from < Math.max(a, b));
    const make = (moments: Moments, why: Record<string, string>, at: number, more: Record<string, number | null> = {}): void => {
      const between = secondsBetween(move, moments);
      // No moment is timed across a cut or a frozen stretch.
      for (const key of Object.keys(between)) { const [a, b] = key.split('-').map((x) => moments[x]); if (f === null || (a && b && cut(a.t / f, b.t / f))) between[key] = null; }
      moves.push({ clip: file.clip, readers: [file.reader], move, ride: m.ride ?? 1, at, checked: file.checked?.moments ?? [], moments, why, measures: f === null ? {} : { ...between, ...more } });
    };
    if (move === 'pump') { for (const s of strokes(m.moments)) make(Object.fromEntries(Object.entries(s).map(([k, t]) => [k, t === null ? null : { t: real(t) }])), {}, s.D); continue; }
    const moments: Moments = {};
    for (const [key, value] of Object.entries(m.moments)) moments[key] = value && Number.isFinite(value.t) ? { t: real(value.t), ...(value.angle === undefined ? {} : { angle: value.angle }) } : null;
    const more: Record<string, number | null> = { noseUp: moments.T1?.angle ?? null };
    if (f !== null && move === 'bottom-top' && m.track?.length) {
      const track = trackIn(m.track, f);
      if (file.still_line) {
        const way = wayMeasures(track, moments);
        // The most and the least of a push are told only where the places lie quietly on their curve (within 0.3 of the weight): else a reader's hand would pass for a surfer's legs.
        const rough = track.t.map((t) => curve(track.t, track.hips, t, RULES.pushed)).filter((c) => c !== null).map((c) => c!.sd / G);
        if (rough.length < 5 || middle(rough) > 0.3) for (const key of ['pushLowMost', 'pushTopLeast', 'light']) way[key] = null;
        Object.assign(more, way);
      }
      Object.assign(more, { seenT1: lineAt(m.track, m.moments.T1?.t, f), seenT5: lineAt(m.track, m.moments.T5?.t, f) });
    }
    if (move === 'bottom-top' && !noseTold(file.camera)) {
      // Its hips' climb stays; what is timed or measured by the nose goes.
      make(Object.fromEntries(Object.entries(moments).filter(([k]) => !/^(T\d|C0|S0|W1)$/.test(k))), { ...m.why_not }, m.moments.T1?.t ?? (times.length ? Math.min(...times) : 0), Object.fromEntries(Object.entries(more).filter(([k]) => ['Lo-Hi', 'climbed', 'climbedBodies'].includes(k))));
      continue;
    }
    make(moments, { ...m.why_not }, m.moments.T1?.t ?? (times.length ? Math.min(...times) : 0), more);
  }
  return {
    file: name, clip: file.clip, reader: file.reader, checked: file.checked ?? null, clock, moves,
    between: f === null ? [] : (file.between ?? []).filter((b) => typeof b.seconds === 'number' && !/start|\bend\b|\bcut\b/.test(`${b.from} ${b.to}`)).map((b) => ({ what: b.what, seconds: (b.seconds as number) * f })),
  };
}
/** Two readers of one clip: the same turn (within 0.4 clip seconds) counts once, each number the middle of both. */
export function joinReaders(clips: readonly ClipRead[]): ClipMove[] {
  const groups = new Map<ClipMove, ClipMove[]>();
  for (const { moves } of clips) for (const m of moves) {
    const twin = [...groups.keys()].find((o) => o.clip === m.clip && o.move === m.move && !groups.get(o)!.some((x) => x.readers[0] === m.readers[0]) && Math.abs(o.at - m.at) <= 0.4);
    if (twin) groups.get(twin)!.push(m); else groups.set(m, [m]);
  }
  return [...groups].map(([first, all]) => {
    const keys = [...new Set(all.flatMap((m) => Object.keys(m.measures)))];
    const mean = (key: string): number | null => { const v = all.map((m) => m.measures[key]).filter((x): x is number => typeof x === 'number'); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return { ...first, readers: all.flatMap((m) => m.readers), checked: [...new Set(all.flatMap((m) => m.checked))], measures: Object.fromEntries(keys.map((key) => [key, mean(key)])) };
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Numbers from sensors, and the older reads.
// ---------------------------------------------------------------------------------------------------------------
/** One published number. `key`: the measure of `ABOVE_WORDS` it stands beside; `ci`: how sure the MEAN is (95 %), not how much single turns differ; `each`: the surfers' own means. */
export interface Published { source: string; key: string; value: number; ci: number | null; each: number[]; turns: number; read: string }
/** One older read of a whole piece of a move in real time, s: every reader set its ends their own way, so it is only a grey band. */
export interface Older { clip: number; key: string; seconds: number }
export interface RealSide { clips: ClipRead[]; waiting: { file: string; why: string }[]; moves: ClipMove[]; published: Published[]; older: Older[] }
/** Everything in the folder; `unchecked`: count the clips nobody has checked too (the report then says so over its tables). */
export function readReal(folder: string, clipsFrom = join(folder, 'clips'), unchecked = false): RealSide {
  const clips: ClipRead[] = [], waiting: RealSide['waiting'] = [];
  for (const name of existsSync(clipsFrom) ? readdirSync(clipsFrom).filter((x) => /^clip\d+.*\.json$/.test(x)).sort() : []) {
    const read = readClip(JSON.parse(readFileSync(join(clipsFrom, name), 'utf8')) as ClipFile, name);
    if (read.checked || unchecked) clips.push(read); else waiting.push({ file: name, why: 'nobody has checked it yet' });
  }
  const from = <T>(file: string): T[] => (existsSync(join(folder, file)) ? (JSON.parse(readFileSync(join(folder, file), 'utf8')) as { list: T[] }).list : []);
  return { clips, waiting, moves: joinReaders(clips), published: from<Published>('published.json'), older: from<Older>('older.json') };
}
