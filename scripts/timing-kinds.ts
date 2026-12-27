/**
 * **One table for each kind of move, and one picture for each clip** (`report:timing`, `moves.md` and `clip-<NN>.svg`): the times between a move's moments, the speed, the push of the feet
 * and the water, real beside ours. The clips' numbers come from `timing-water.ts`, ours from `timing-water-ours.ts`; a new clip file only has to be dropped into the folder.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { middle } from './timing-clips';
import { spread, type Spread } from './timing-table';
import { KINDS, LINES_AT, MEASURES, SURFER, examplesOf, kindOf, type AnyClip, type Example, type Kind, type LineName, type Lines, type WaterFile } from './timing-water';
import type { OurWater } from './timing-water-ours';

const SETS = ['speed', 'push', 'water'] as const, TITLES = { speed: 'Speed', push: 'Push of the feet, upward', water: 'The water, in seconds from the move\'s own moment' };
/** Moments whose order alone says something, also in a clip whose clock nobody knows: does the first come before the second? */
const ORDER: Partial<Record<Kind, [string, string, string][]>> = {
  top: [['A0', 'T1', 'the first water leaves before the highest nose'], ['T1', 'A3', 'new water still leaves after the highest nose'], ['T3', 'A3', '... still after the nose is level again'], ['T5', 'A3', '... still after it points 45 below'], ['T3', 'A2', 'the water is at its highest only after the nose is level again'], ['L1', 'A5', 'the surfer has landed before the water is down']],
  cutback: [['K1', 'A0', 'the first water leaves only after the lean is there'], ['A3', 'K2', 'the last new water leaves before the nose points at the white water']],
};
export interface OurSide { name: string; note: string; water: readonly OurWater[] }
export interface KindsOf { examples: readonly Example[]; clips: readonly AnyClip[]; ours: readonly OurSide[]; ordinary: { real: { height: number; clip: number }[]; ours: { height: number; kg: number }[] } }

/** Every clip and every water file in the folder. */
export function readWater(folder: string, clipsFrom = join(folder, 'clips'), unchecked = false): Pick<KindsOf, 'examples' | 'clips'> & { ordinary: KindsOf['ordinary']['real'] } {
  const all = <T>(from: string): T[] => (existsSync(from) ? readdirSync(from).filter((f) => /^clip\d+.*\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(join(from, f), 'utf8')) as T) : []);
  const read = all<AnyClip>(clipsFrom), clips = read.filter((c) => c.checked || unchecked), waters = all<WaterFile>(join(folder, 'water'));
  const ordinary = [...waters, ...clips].flatMap((f) => { const h = f.ordinary?.height, v = typeof h === 'number' ? h : typeof h === 'string' && /\d/.test(h) ? Number.parseFloat(h) : Number.NaN; return Number.isFinite(v) ? [{ height: v, clip: f.clip }] : []; });
  return { examples: examplesOf(clips, waters, true), clips, ordinary };
}

const digits: Record<string, number> = { 'm/s': 1, m: 1, kg: 0, m2: 1 };
const num = (x: number, unit: string): string => x.toFixed(digits[unit] ?? 2).replace(/^-(0(\.0+)?)$/, '$1');
const cell = (s: Spread | null, unit: string, more = ''): string => (!s ? '' : s.n === 1 ? `**${num(s.middle, unit)}**${more} (1)` : `**${num(s.middle, unit)}**${more} (${num(s.low, unit)} to ${num(s.high, unit)}; ${s.n})`);
/** The clips' cell: also from how many moves of how many clips, and how many of them have only a likely clock. */
const real = (have: readonly Example[], key: string, unit: string, more: string): string => {
  const s = spread(have.map((e) => e.measures[key])), clips = new Set(have.map((e) => e.clip)).size, likely = unit === 's' || unit === 'm/s' || unit === 'body weights' || unit === 'kg' ? have.filter((e) => e.likely).length : 0;
  return !s ? '' : `**${num(s.middle, unit)}**${more} (${s.n > 1 ? `${num(s.low, unit)} to ${num(s.high, unit)}; ` : ''}${s.n} move${s.n === 1 ? '' : 's'}, ${clips} clip${clips === 1 ? '' : 's'}${likely ? `, of them ${likely} with a likely clock` : ''})`;
};
/** Two readers of one move apart by more than their own errors: both numbers, by clip. */
const apart = (list: readonly Example[], key: string, unit: string): string => list.filter((e) => e.both[key]).map((e) => `clip ${e.clip}: ${e.both[key].map((v) => num(v, unit)).join(' / ')}`).join('; ');

/** The tables of every kind that a clip or a ride of ours has. */
export function kindTables({ examples, clips, ours, ordinary }: KindsOf): string[] {
  const some = [...new Set(clips.filter((c) => !c.checked && c.sampled).map((c) => c.clip))].sort((a, b) => a - b), loose = [...new Set(clips.filter((c) => !c.checked && !c.sampled).map((c) => c.clip))].sort((a, b) => a - b), md: string[] = ['# Every move: its times, its speed, its force and its water', '', `Real: ${clips.length} clip files, ${new Set(clips.map((c) => c.clip)).size} clips. Ours: ${ours.map((o) => `${o.name} (${o.note})`).join('; ')}.${some.length ? ` A sample of the moments of clips ${some.join(', ')} was held against their pictures: they fit.` : ''}${loose.length ? ` **Nobody has looked over the readers' files of clips ${loose.join(', ')} yet.**` : ''}`, '',
    `Every cell: **middle** (from the lowest to the highest; with ten or more, from the tenth to the ninetieth of a hundred; how many). + at least so much: it ran out of the picture. ° one reader only: nobody has read it a second time. A clip whose clock nobody knows counts for the order of things and for heights, never for seconds, speeds or pushes. A clock is "likely" where the reader could prove none and yet takes the clip for real time. A stretch of a track that no body can go (less than -1.25 or more than 2.5 of free fall) is thrown out of the speeds and pushes. The seconds are good to about 0.1 s, the heights to about half a metre, the water's speeds to about a quarter. A push of 1 is the surfer's weight (${SURFER} kg: 736 N).`, ''];
  for (const { kind, title, words, times } of KINDS) {
    const all = examples.filter((e) => e.kind === kind), listed = clips.flatMap((c) => (c.list ?? []).filter((l) => kindOf(l.move) === kind).map((l) => ({ ...l, clip: c.clip }))), mine = ours.map((o) => ({ ...o, water: o.water.filter((w) => w.kind === kind) }));
    if (!all.length && !listed.length && !mine.some((o) => o.water.length)) continue;
    md.push(`## ${title}`, '', `${all.length} examples from ${new Set(all.map((e) => e.clip)).size} clips (${[...new Set(all.map((e) => e.clip))].sort((a, b) => a - b).join(', ') || 'none'}), ${all.filter((e) => e.seconds).length} of them in seconds (${all.filter((e) => e.likely).length} by a likely clock)${listed.length ? `; ${listed.length} in the clips' lists of moves` : ''}. Ours: ${mine.map((o) => `${o.water.length} ${o.name}`).join(', ')}. The water is timed from ${words}.`, '');
    const row = (name: string, key: string, unit: string): string | null => {
      const have = all.filter((e) => typeof e.measures[key] === 'number'), r = spread(have.map((e) => e.measures[key])), o = mine.map((q) => spread(q.water.map((w) => w.measures[key]))), more = have.some((e) => e.more.includes(key)) ? '+' : '';
      if (!r && !o.some(Boolean)) return null;
      const single = have.length && have.every((e) => e.readers.length < 2 || MEASURES.find((m) => m.key === key)?.group === 'water' && !e.both[key] && e.readers.length < 3) ? '°' : '';
      return `| ${name} | ${real(have, key, unit, more)}${single} | ${o.map((s) => cell(s, unit)).join(' | ')} | ${apart(have, key, unit)} |`;
    };
    const head = (what: string): string[] => [`| ${what} | real | ${mine.map((o) => o.name).join(' | ')} | the two readers apart |`, `| --- | --- | ${mine.map(() => '---').join(' | ')} | --- |`];
    const t = times.map((q) => row(q.words, q.key, 's')).filter((x): x is string => x !== null);
    if (t.length) md.push(...head('Seconds between its moments'), ...t, '');
    for (const set of SETS) { const rows = MEASURES.filter((m) => m.group === set).map((m) => row(`${m.words}${m.unit === 's' ? '' : `, ${m.unit}`}`, m.key, m.unit)).filter((x): x is string => x !== null); if (rows.length) md.push(...head(TITLES[set]), ...rows, ''); }
    const order = (ORDER[kind] ?? []).flatMap(([a, b, say]) => { const both = all.filter((e) => e.order[a] !== undefined && e.order[b] !== undefined); return both.length ? [`- ${say}: ${both.filter((e) => e.order[a] < e.order[b]).length} of ${both.length}`] : []; });
    if (order.length) md.push('What comes first, also where the clock isn\'t known:', '', ...order, '');
    const wet = new Map<string, number>(); for (const l of listed) if (l.water) { const w = /above head|over the head/i.test(l.water) ? 'over the head' : /head|chest|shoulder/i.test(l.water) ? 'to the chest or head' : /hip|waist/i.test(l.water) ? 'to the hips' : /knee/i.test(l.water) ? 'to the knee or lower' : 'not told'; wet.set(w, (wet.get(w) ?? 0) + 1); }
    if (wet.size) md.push(`How high the water goes in the clips' lists: ${[...wet].sort((a, b) => b[1] - a[1]).map(([w, n]) => `${w} ${n}`).join(', ')}.`, '');
    const ups = all.filter((e) => e.pushNote), told = ups.filter((e) => !e.pushNote!.out), at = (e: Example): string => `clip ${e.clip} at ${e.near.toFixed(1)}`;
    if (told.length) md.push(`The push on the way up, turn by turn (its error when the points are drawn again with 4 cm of noise): ${told.map((e) => `${at(e)} ${num(e.measures.pushUp!, 's')}${e.pushNote!.error === null ? '' : ` ± ${num(e.pushNote!.error, 's')}`}${e.likely ? ' (likely clock)' : ''}`).join(', ')}.${ups.length > told.length ? ` Left out: ${ups.filter((e) => e.pushNote!.out).map((e) => `${at(e)} (${e.pushNote!.out})`).join(', ')}.` : ''}`, '');
    const askew = [...new Set(all.filter((e) => !e.side).map((e) => e.clip))];
    if (kind === 'top' && askew.length) md.push(`The camera of clip${askew.length === 1 ? '' : 's'} ${askew.join(', ')} doesn't stand at the side: the nose's angle there is no climb, so nothing timed by the nose counts from ${askew.length === 1 ? 'it' : 'them'}; heights, lengths and the hips' climb do.`, '');
    // Push and water held against each other, turn by turn.
    const tie = all.filter((e) => typeof e.measures.mostKg === 'number');
    if (tie.length) md.push('The most water the push can have thrown, beside what the picture shows:', '', ...tie.map((e) => `- clip ${e.clip} at ${e.near.toFixed(1)}: push x time ${num(e.measures.pushTime!, 's')} body weights x s, water leaving at ${num(e.measures.leaves!, 'm/s')} m/s: **at most ${num(e.measures.mostKg!, 'kg')} kg**; the picture shows ${typeof e.measures.wall3 === 'number' ? `${num(e.measures.wall3, 'm2')} m2 closed after 0.3 s (that would be ${num(e.measures.mostKg! / Math.max(0.1, e.measures.wall3), 'kg')} kg on each)` : 'no closed wall'}.`), '');
  }
  const h = (v: number[]): string => (v.length ? `${middle(v).toFixed(2)} m in the middle (${v.length})` : 'none');
  md.push('## The ordinary water while just riding along', '', `Real: ${h(ordinary.real.map((o) => o.height))}. Ours: ${h(ordinary.ours.map((o) => o.height))}${ordinary.ours.length ? `, ${middle(ordinary.ours.map((o) => o.kg)).toFixed(1)} kg a second` : ''}.`, '');
  return md;
}

// ---------------------------------------------------------------------------------------------------------------
// The picture of a clip.
// ---------------------------------------------------------------------------------------------------------------
const INK = '#191919', SOFT = '#666666', GRID = '#e3e3e3', REAL = '#191919', OURS = '#6a4ce2';
const PANELS: { title: string; unit: string; names: { name: LineName; words: string; dash?: string }[]; least: [number, number] }[] = [
  { title: 'The nose', unit: 'degrees over the level', names: [{ name: 'nose', words: '' }], least: [-60, 60] },
  { title: 'Speed', unit: 'm/s', names: [{ name: 'up', words: 'up the wave' }, { name: 'along', words: 'along it', dash: '5 5' }], least: [-2, 4] },
  { title: 'Push of the feet', unit: 'body weights', names: [{ name: 'push', words: '' }], least: [0, 2] },
  { title: 'Height of the water', unit: 'm', names: [{ name: 'height', words: '' }], least: [0, 2] },
];
/** Our lines beside a clip's: at each moment the middle of the moves of that kind, where at least half of them have one. */
export function middleLines(list: readonly Lines[]): Lines | null {
  if (!list.length) return null;
  return Object.fromEntries((Object.keys(list[0]) as LineName[]).map((name) => [name, LINES_AT.map((_, i) => { const v = list.map((l) => l[name][i]).filter((x): x is number => typeof x === 'number'); return v.length * 2 >= list.length ? middle(v) : null; })])) as Lines;
}
/** One clip: the move of it that shows most, on one axis of time: nose, speed, push, height of the water; ours beside it. */
export function clipPicture(examples: readonly Example[], ours: (kind: Kind) => { lines: Lines | null; words: string }): string | null {
  const full = (e: Example): number => (e.lines ? PANELS.reduce((s, p) => s + (p.names.some((n) => e.lines![n.name].some((v) => v !== null)) ? 1 : 0), 0) : 0), best = [...examples].sort((a, b) => full(b) - full(a) || Number(b.kind === 'top') - Number(a.kind === 'top') || Number(b.checked) - Number(a.checked))[0];
  if (!best?.lines || full(best) === 0) return null;
  const kind = KINDS.find((k) => k.kind === best.kind)!, mine = ours(best.kind), W = 760, LEFT = 74, RIGHT = 22, x = (t: number): number => LEFT + ((t + 1) / 2.6) * (W - LEFT - RIGHT), out: string[] = [], text = (a: number, b: number, s: string, size = 13, color = INK, more = ''): string => `<text x="${a.toFixed(1)}" y="${b.toFixed(1)}" font-size="${size}" fill="${color}"${more}>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
  let y = 30;
  out.push(text(20, y, `Clip ${best.clip}: ${kind.title.toLowerCase()}`, 18, INK, ' font-weight="600"')); y += 22;
  out.push(`<rect x="20" y="${y - 10}" width="11" height="11" rx="5.5" fill="${REAL}"/>`, text(37, y, 'the surfer in the clip'), `<rect x="190" y="${y - 10}" width="11" height="11" rx="5.5" fill="${OURS}"/>`, text(207, y, mine.lines ? mine.words : 'ours: none')); y += 14;
  const begin = y;
  for (const p of PANELS) {
    const H = 112, values = [best.lines, mine.lines].flatMap((l) => (l ? p.names.flatMap((n) => l[n.name]) : [])).filter((v): v is number => v !== null), lo = Math.min(p.least[0], ...values), hi = Math.max(p.least[1], ...values), v = (q: number): number => y + H - 8 - ((q - lo) / (hi - lo)) * (H - 34);
    out.push(text(20, y + 16, p.title, 13.5, INK, ' font-weight="600"'), text(20 + p.title.length * 7.6 + 8, y + 16, `${p.unit}${p.names.length > 1 ? `; full line ${p.names[0].words}, broken line ${p.names[1].words}` : ''}`, 12, SOFT));
    for (const mark of [...new Set([p.title === 'Push of the feet' ? 1 : 0, lo, hi])]) out.push(`<line x1="${LEFT}" x2="${W - RIGHT}" y1="${v(mark).toFixed(1)}" y2="${v(mark).toFixed(1)}" stroke="${mark === (p.title === 'Push of the feet' ? 1 : 0) ? '#b5b5b5' : GRID}"/>`, text(LEFT - 8, v(mark) + 4, Math.abs(mark) >= 10 ? mark.toFixed(0) : mark.toFixed(1), 11.5, SOFT, ' text-anchor="end"'));
    for (const [l, color] of [[mine.lines, OURS], [best.lines, REAL]] as const) for (const n of l ? p.names : []) {
      let d = '', pen = false; const dots: string[] = [];
      l![n.name].forEach((q, i) => { if (q === null) { pen = false; return; } const a = x(LINES_AT[i]), b = v(q), alone = l![n.name][i - 1] == null && l![n.name][i + 1] == null; d += `${pen ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`; pen = true; if (alone) dots.push(`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3" fill="${color}"/>`); });
      if (d) out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${n.dash ? ` stroke-dasharray="${n.dash}"` : ''}/>`, ...dots);
    }
    if (!p.names.some((n) => best.lines![n.name].some((q) => q !== null))) out.push(text(W - RIGHT, y + 16, 'the clip doesn\'t show it', 12, SOFT, ' text-anchor="end"'));
    y += H + 6;
  }
  for (let t = -1; t <= 1.6 + 1e-9; t += 0.2) out.push(text(x(t), y + 12, Math.abs(t) < 1e-9 ? '0' : `${t > 0 ? '+' : ''}${t.toFixed(1)}`, 11.5, SOFT, ' text-anchor="middle"'));
  out.push(`<line x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="${begin}" y2="${y}" stroke="${INK}" stroke-width="1.2"/>`, text(x(0), y + 30, `seconds from ${kind.words}`, 12, SOFT, ' text-anchor="middle"'));
  y += 42;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${y}" width="${W}" height="${y}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" role="img" aria-label="Clip ${best.clip}, ${kind.title.toLowerCase()}: nose, speed, push and water, real and ours">\n<rect width="${W}" height="${y}" fill="#ffffff"/>\n${out.join('\n')}\n</svg>\n`;
}
