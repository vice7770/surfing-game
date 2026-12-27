/**
 * The time map's numbers side by side (`report:timing`, docs/research/timing/README.md): every measure of every move, the clips' and our rides', how far apart they are, and the three
 * biggest gaps. Plain functions from moves to rows; `timing-report.ts` runs the rides and writes the files.
 */
import { ABOVE_WORDS, RIDE_WORDS, TIMES, UP_AT, WAY_WORDS, upKey, type Move, type MoveName } from './timing-moments';
import { middle, share, type ClipMove, type Older, type Published } from './timing-clips';

/** One of our moves and the ride it is from. `ride`: size, sea, wave and hands, so that two lists can be laid side by side ride by ride. */
export interface OurMove extends Move { list: 'a' | 'b'; ride: string; size: string }
/** The middle of a list, and its range: all of it, or from the tenth to the ninetieth of a hundred once there are ten or more. */
export interface Spread { middle: number; low: number; high: number; n: number }
export function spread(list: readonly (number | null | undefined)[]): Spread | null {
  const x = list.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (!x.length) return null;
  const [low, high] = x.length >= 10 ? [share(x, 0.1), share(x, 0.9)] : [Math.min(...x), Math.max(...x)];
  return { middle: middle(x), low, high, n: x.length };
}
/** The clips: the middle of every clip's own middle, so that a clip with four turns doesn't outvote three clips with one; the range over all turns. */
export function clipSpread(moves: readonly ClipMove[], move: MoveName, key: string): (Spread & { clips: number; checked: boolean }) | null {
  const of = moves.filter((m) => m.move === move && typeof m.measures[key] === 'number');
  if (!of.length) return null;
  const clips = [...new Set(of.map((m) => m.clip))], all = of.map((m) => m.measures[key] as number), ends = key.split('-');
  return {
    middle: middle(clips.map((c) => middle(of.filter((m) => m.clip === c).map((m) => m.measures[key] as number)))), low: Math.min(...all), high: Math.max(...all), n: of.length, clips: clips.length,
    // Checked: somebody looked at both its moments again on the pictures. A measure of the body's way stands on the highest nose.
    checked: of.every((m) => (/^[A-Z]\w?-[A-Z]\w?$/.test(key) ? ends : ['T1']).every((name) => m.checked.includes(name))),
  };
}

const num = (x: number, unit: string): string => (unit.startsWith('deg') ? x.toFixed(0) : x.toFixed(2)).replace(/^-(0(\.00)?)$/, '$1');
export interface Line { move: MoveName; key: string; words: string; unit: string; real: (Spread & { clips: number; checked: boolean }) | null; sensors: Published[]; older: Spread | null; ours: Spread | null; other: Spread | null; apart: string; gap: number | null }
/** How far ours is from the real one, in words, and as a number that ranks it: the times ours is bigger, as a logarithm. */
export function apartIn(unit: string, real: number, ours: number): { words: string; gap: number | null } {
  // Next to nothing on one side: a difference says more than a number of times.
  const least = unit.startsWith('deg') ? 3 : 0.05, less = `${num(Math.abs(ours - real), unit)}${unit === 's' ? ' s' : ''} ${ours > real ? 'more' : 'less'}`;
  if (real < 0 !== ours < 0 && unit === 's' && Math.min(Math.abs(real), Math.abs(ours)) >= least) return { words: ours < 0 ? 'after, not before' : 'before, not after', gap: null };
  if (real < 0 !== ours < 0 || Math.min(Math.abs(real), Math.abs(ours)) < least) return { words: Math.abs(real - ours) < least ? 'the same' : less, gap: null };
  const times = ours / real, near = times > 1 / 1.1 && times < 1.1, by = (times > 1 ? times : 1 / times).toFixed(1);
  return { words: near ? 'the same' : unit === 's' ? `${by} times ${times > 1 ? 'slower' : 'quicker'}` : `${by} times ${times > 1 ? 'more' : 'less'}`, gap: Math.log(times) };
}
const TITLES: Record<MoveName, string> = { 'bottom-top': 'Low turn into the turn at the top', 'stand-up': 'Standing up', cutback: 'The turn back to the white water', pump: 'The pump', 'from-above': 'Every turn as a sensor on the board counts it' };
export const titleOf = (move: MoveName): string => TITLES[move];
/** What only our rides can tell: a clip from the beach shows neither the water's own speed nor what goes toward the beach. */
export const OURS_ONLY = new Set([...Object.keys(RIDE_WORDS).filter((k) => k !== 'noseUp'), 'lowFrom', 'lowTo', 'lowWay', 'topWay', 'waveLow', 'waveTop', 'rollLate', 'lowLean', 'topLean']);

/** A turn from above counts once it is finished: one that a fall or the ride's end cuts off has gone only so far, and a sensor's mean knows no such turns. */
export const finished = (m: Move, key: string): boolean => m.move !== 'from-above' || !/^(low|top)/.test(key) || typeof m.measures[`${key.slice(0, 3)}Sec`] === 'number';
/** How fast the board comes round, from a source's two means, how far and how long: the paper gives no such number itself. */
export function ratesOf(published: readonly Published[]): Published[] {
  return published.filter((p) => /^(low|top)Deg$/.test(p.key)).flatMap((deg) => {
    const sec = published.find((q) => q.source.split(',')[0] === deg.source.split(',')[0] && q.key === deg.key.replace('Deg', 'Sec'));
    return sec ? [{ ...deg, key: deg.key.replace('Deg', 'Rate'), value: deg.value / sec.value, ci: deg.ci === null || sec.ci === null ? null : (deg.value / sec.value) * Math.hypot(deg.ci / deg.value, sec.ci / sec.value), each: [], read: 'worked out from the two means' }] : [];
  });
}

export interface Sides { clips: readonly ClipMove[]; published: readonly Published[]; older: readonly Older[]; ours: readonly OurMove[] }
/** Every line of every move's table; `other` is the second list's. */
export function linesFor({ clips, published, older, ours }: Sides): Line[] {
  const told = [...published, ...ratesOf(published)];
  const list: { move: MoveName; key: string; words: string; unit: string }[] = [];
  for (const move of ['bottom-top', 'stand-up', 'cutback', 'pump'] as const) for (const t of TIMES[move]) list.push({ move, key: t.key, words: t.words, unit: 's' });
  list.push({ move: 'bottom-top', key: 'noseUp', words: RIDE_WORDS.noseUp.words, unit: 'deg' });
  for (const [key, w] of Object.entries(WAY_WORDS)) list.push({ move: 'bottom-top', key, ...w });
  for (const at of UP_AT) list.push({ move: 'bottom-top', key: upKey(at), words: `the feet's push upward ${at === 0 ? 'at the highest nose' : `${Math.abs(at).toFixed(1)} s ${at < 0 ? 'before' : 'after'} it`}`, unit: 'body weights' });
  list.push({ move: 'bottom-top', key: 'seenT1', words: 'the line from the feet to the body against straight up, at the highest nose, as the beach sees it', unit: 'deg' }, { move: 'bottom-top', key: 'seenT5', words: 'the same, with the nose 45 below', unit: 'deg' });
  for (const [key, w] of Object.entries(RIDE_WORDS)) if (key !== 'noseUp') list.push({ move: 'bottom-top', key, ...w });
  for (const [key, w] of Object.entries(ABOVE_WORDS)) list.push({ move: 'from-above', key, ...w });
  list.push({ move: 'pump', key: 'depth', words: 'how far the hips go down and up over the feet', unit: 'm' });
  return list.map(({ move, key, words, unit }) => {
    const of = (which: 'a' | 'b'): Spread | null => spread(ours.filter((m) => m.move === move && m.list === which && finished(m, key)).map((m) => m.measures[key]));
    const real = clipSpread(clips, move, key), mine = of('a'), sensors = told.filter((p) => p.key === key && move === 'from-above');
    const beside = real?.middle ?? (sensors.length ? sensors[0].value : null), { words: apart, gap } = beside === null || !mine || OURS_ONLY.has(key) ? { words: '', gap: null } : mine.n === 1 ? { words: 'one of ours only', gap: null } : apartIn(unit, beside, mine.middle);
    return { move, key, words, unit, real, sensors, older: spread(older.filter((o) => o.key === key).map((o) => o.seconds)), ours: mine, other: of('b'), apart, gap };
  });
}

/** The measures the gaps are chosen from: one for each thing a player feels, so that the same gap isn't named three times. A turn's seconds alone are none: one that stops early is short. */
const FELT: { move: MoveName; key: string; say: string }[] = [
  { move: 'bottom-top', key: 'C0-T1', say: 'From the bottom to the highest nose' },
  { move: 'bottom-top', key: 'T1-T5', say: 'Over the top, from the highest nose to 45 below' },
  { move: 'bottom-top', key: 'T5-L1', say: 'From there into the crouch of the landing' },
  { move: 'bottom-top', key: 'rise', say: 'How fast the body goes up the wave' },
  { move: 'bottom-top', key: upKey(-0.3), say: 'The feet\'s push upward 0.3 s before the top' },
  { move: 'from-above', key: 'lowDeg', say: 'How far the low turn brings the board round' },
  { move: 'from-above', key: 'lowRate', say: 'How fast the low turn brings the board round' },
  { move: 'from-above', key: 'topDeg', say: 'How far the turn back brings the board round' },
  { move: 'from-above', key: 'topRate', say: 'How fast the turn back brings the board round' },
  { move: 'stand-up', key: 'P1-P5', say: 'Standing up, from the hands down to both feet down' },
  { move: 'stand-up', key: 'P7-P8', say: 'Coming up tall after the stand' },
  { move: 'cutback', key: 'K0-K2', say: 'Turning back to the white water' },
  { move: 'cutback', key: 'K0-K5', say: 'The whole turn back and round again' },
];
/** Fewer of our rides than this say nothing about a gap. */
const FEW = 3;
export const withUnit = (x: number, unit: string): string => `${num(x, unit)}${unit === 'deg' ? ' degrees' : unit === 'deg/s' ? ' degrees a second' : unit === 'x' ? ' body heights' : unit === 'body weights' ? ' body weights' : ` ${unit}`}`;
/** `often`: of how many tries the move came off at all, for the moves a player tries for. */
export interface Often { move: MoveName; words: string; did: number; of: number }
/** The three biggest gaps, one line each. A move that hardly ever comes off (in fewer than a quarter of the tries) is a gap of its own and goes first. */
export function gaps(lines: readonly Line[], often: readonly Often[]): string[] {
  // Each move once: by the part of it that comes off least.
  const rare = often.filter((o) => o.of >= 4 && o.did / o.of < 0.25).sort((a, b) => a.did / a.of - b.did / b.of).filter((o, i, all) => all.findIndex((x) => x.move === o.move) === i).map((o) => `${o.words}: it comes off in ${o.did} of ${o.of} tries.`);
  const far = FELT.map((f) => ({ ...f, line: lines.find((l) => l.move === f.move && l.key === f.key)! })).filter((f) => f.line.gap !== null && f.line.ours!.n >= FEW && Math.abs(f.line.gap) > Math.log(1.1)).sort((a, b) => Math.abs(b.line.gap!) - Math.abs(a.line.gap!));
  return [...rare, ...far.map(({ say, line }) => `${say}: real ${withUnit(line.real?.middle ?? line.sensors[0].value, line.unit)}, ours ${withUnit(line.ours!.middle, line.unit)}: ${line.apart} (${line.real ? `${line.real.clips} ${line.real.clips === 1 ? 'clip' : 'clips'}` : 'sensors'}, ${line.ours!.n} of our turns).`.replace('of our turns', line.move === 'stand-up' ? 'of our rides' : 'of our turns'))].slice(0, 3);
}

// ---------------------------------------------------------------------------------------------------------------
// The page.
// ---------------------------------------------------------------------------------------------------------------
const cell = (s: Spread | null, unit: string, count: string): string => (s ? `**${num(s.middle, unit)}** (${s.n === 1 ? 'one' : `${num(s.low, unit)} to ${num(s.high, unit)}`}; ${count})` : '');
export function table(lines: readonly Line[], show: (l: Line) => boolean, against: boolean, what = 'seconds'): string[] {
  const list = lines.filter(show);
  if (!list.length) return [];
  const sensors = list.some((l) => l.sensors.length), older = list.some((l) => l.older), real = list.some((l) => l.real || l.sensors.length);
  const head = [what, ...(real ? ['real, clips'] : []), ...(sensors ? ['real, sensors (means)'] : []), ...(older ? ['older reads (own ends)'] : []), against ? 'ours today' : 'ours', ...(against ? ['the other list'] : []), ...(real ? ['ours is'] : [])];
  return [`| ${head.join(' | ')} |`, `|${' --- |'.repeat(head.length)}`, ...list.map((l) => {
    const count = (s: Spread | null): string => (s ? cell(s, l.unit, `${s.n}`) : '');
    return `| ${[
      `${l.words}${what === 'seconds' ? '' : `, ${l.unit === 'deg' ? 'degrees' : l.unit === 'deg/s' ? 'degrees a second' : l.unit === 'x' ? 'body heights' : l.unit}`}`,
      ...(real ? [l.real ? `${cell(l.real, l.unit, `${l.real.n} in ${l.real.clips} ${l.real.clips === 1 ? 'clip' : 'clips'}`)}${l.real.checked ? '' : ' °'}` : l.sensors.length ? '' : 'not read'] : []),
      ...(sensors ? [l.sensors.map((p) => `${num(p.value, l.unit)}${p.ci === null ? ' ²' : ''}`).join(', ')] : []),
      ...(older ? [l.older ? `${num(l.older.low, l.unit)} to ${num(l.older.high, l.unit)} (${l.older.n})` : ''] : []),
      count(l.ours) || 'never', ...(against ? [count(l.other) || 'never'] : []), ...(real ? [l.apart] : []),
    ].join(' | ')} |`;
  })];
}
/** Where two lists differ, ride by ride: the same wave, the same hands, the same move in its place. */
export function apartRides(ours: readonly OurMove[]): { key: string; move: MoveName; pairs: number; same: number; middle: number }[] {
  const a = ours.filter((m) => m.list === 'a'), at = (m: OurMove, all: readonly OurMove[]): string => `${m.ride}|${m.move}|${all.filter((o) => o.ride === m.ride && o.move === m.move).indexOf(m)}`;
  const b = ours.filter((m) => m.list === 'b'), other = new Map(b.map((m) => [at(m, b), m])), sums = new Map<string, { move: MoveName; key: string; d: number[] }>();
  for (const m of a) {
    const o = other.get(at(m, a));
    for (const [key, value] of Object.entries(m.measures)) {
      const v = o?.measures[key];
      if (typeof value !== 'number' || typeof v !== 'number') continue;
      const id = `${m.move}|${key}`;
      if (!sums.has(id)) sums.set(id, { move: m.move, key, d: [] });
      sums.get(id)!.d.push(v - value);
    }
  }
  return [...sums.values()].map(({ move, key, d }) => ({ move, key, pairs: d.length, same: d.filter((x) => x === 0).length, middle: middle(d) }));
}
