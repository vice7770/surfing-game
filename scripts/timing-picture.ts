/**
 * The time map's picture (`report:timing`): one move as bars of time, the clips' above ours, moment by moment from the highest nose; under them how long the legs are, how hard the feet push
 * upward, and the two turns seen from above. One still picture, in plain words.
 */
import { middle, type ClipMove, type Older, type Published } from './timing-clips';
import { UP_AT, upKey } from './timing-moments';
import { clipSpread, finished, spread, type OurMove } from './timing-table';

/** The pieces of the move, in their order; the first two end at the highest nose, the others follow it. */
const PIECES = [
  { key: 'B0-C0', words: 'turning at the bottom', color: '#257de0' }, { key: 'C0-T1', words: 'up the wave to the highest nose', color: '#f47230' },
  { key: 'T1-T3', words: 'nose down to level', color: '#00b894' }, { key: 'T3-T5', words: 'nose on to 45 below', color: '#f2a600' }, { key: 'T5-L1', words: 'into the crouch of the landing', color: '#ee7fac' },
] as const;
const INK = '#191919', SOFT = '#666666', GRID = '#e3e3e3', REAL = '#191919', OURS = '#6a4ce2', OTHER = '#008a17';
/** Our legs through the move, hips to feet, m, at seconds from the highest nose. */
export interface Legs { at: number[]; m: number[] }
export interface PictureOf { clips: readonly ClipMove[]; published: readonly Published[]; older: readonly Older[]; ours: readonly OurMove[]; legs: { a: Legs[]; b: Legs[] }; tries: { did: number; of: number }; other: string | null }

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x: number, y: number, s: string, o: { size?: number; color?: string; bold?: boolean; anchor?: 'start' | 'middle' | 'end' } = {}): string => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.size ?? 14}" fill="${o.color ?? INK}"${o.bold ? ' font-weight="600"' : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(s)}</text>`;

/** Whose line or bar: a mark in its colour beside words in ink. */
const mark = (x: number, y: number, color: string): string => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="11" height="11" rx="5.5" fill="${color}"/>`;

export function picture(p: PictureOf): string {
  const W = 1080, LEFT = 150, RIGHT = 30, out: string[] = [], of = (which: 'a' | 'b') => p.ours.filter((m) => m.move === 'bottom-top' && m.list === which && !!m.moments.T1);
  const rows = [
    { name: 'Real surfers', color: REAL, get: (key: string) => clipSpread(p.clips, 'bottom-top', key)?.middle ?? null, share: (key: string) => (clipSpread(p.clips, 'bottom-top', key)?.n ?? 0) / Math.max(1, clipSpread(p.clips, 'bottom-top', upKey(0))?.n ?? 1) },
    { name: p.other ? 'Ours today' : 'Ours', color: OURS, get: (key: string) => spread(of('a').map((m) => m.measures[key]))?.middle ?? null, share: (key: string) => (spread(of('a').map((m) => m.measures[key]))?.n ?? 0) / Math.max(1, of('a').length) },
    ...(p.other ? [{ name: 'Ours, other list', color: OTHER, get: (key: string) => spread(of('b').map((m) => m.measures[key]))?.middle ?? null, share: (key: string) => (spread(of('b').map((m) => m.measures[key]))?.n ?? 0) / Math.max(1, of('b').length) }] : []),
  ];
  const before = Math.max(...rows.map((r) => Math.max(0, r.get('B0-C0') ?? 0) + (r.get('C0-T1') ?? 0)), 0.8), after = Math.max(...rows.map((r) => (r.get('T1-T3') ?? 0) + (r.get('T3-T5') ?? 0) + (r.get('T5-L1') ?? 0)), 0.8);
  const step = before + after > 2.6 ? 0.5 : 0.2, from = -Math.ceil((before + 0.05) / step) * step, to = Math.ceil((after + 0.05) / step) * step, x = (t: number): number => LEFT + ((t - from) / (to - from)) * (W - LEFT - RIGHT), turns = p.clips.filter((m) => m.move === 'bottom-top' && Object.keys(m.measures).length > 1);
  let y = 36;
  out.push(text(24, y, 'From the bottom of the wave over the top: how long each piece takes', { size: 21, bold: true })); y += 25;
  out.push(text(24, y, `Seconds from the highest nose. Real: the middle of ${turns.length} turns in ${new Set(turns.map((m) => m.clip)).size} clips. Ours: the middle of ${of('a').length} turns${p.tries.of ? `; the nose came to its highest and down again in ${p.tries.did} of ${p.tries.of} tries` : ''}.`, { color: SOFT })); y += 30;
  // The words of the colours.
  let lx = 24;
  for (const piece of PIECES) { out.push(`<rect x="${lx}" y="${y - 11}" width="13" height="13" rx="3" fill="${piece.color}"/>`, text(lx + 19, y, piece.words, { size: 13.5 })); lx += 34 + piece.words.length * 6.6; }
  y += 20;
  const top = y;
  for (let t = from; t <= to + 1e-9; t += step) out.push(`<line x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="${top}" y2="@BOTTOM@" stroke="${GRID}"/>`);
  y += 12;
  for (const row of rows) {
    const h = 40, whole = PIECES.map((q) => row.get(q.key));
    out.push(mark(24, y + 14, row.color), text(42, y + 25, row.name, { size: 14.5, bold: true }));
    if (whole[1] === null) { out.push(text(x(0) - 10, y + 25, 'never got to the highest nose', { size: 13, color: SOFT, anchor: 'end' })); y += h + 12; continue; }
    let t = -((whole[1] ?? 0) + Math.max(0, whole[0] ?? 0));
    PIECES.forEach((piece, i) => {
      const s = whole[i];
      // The bar goes on only while every piece is known; one that is missing is told in words, not drawn.
      if (s === null || (i > 1 && whole.slice(2, i).some((v) => v === null)) || s <= 0) return;
      const a = x(t), b = x(t + s);
      out.push(`<rect x="${(a + 1).toFixed(1)}" y="${y}" width="${Math.max(1, b - a - 2).toFixed(1)}" height="${h}" rx="4" fill="${piece.color}"/>`);
      out.push(b - a > 34 ? text((a + b) / 2, y + 25, s.toFixed(2), { size: 14, bold: true, anchor: 'middle' }) : text((a + b) / 2, y - 3, s.toFixed(2), { size: 11.5, anchor: 'middle' }));
      t += s;
    });
    // What never came: the first piece that is missing says it, the ones after it can't be there either.
    const missing = PIECES.find((_, i) => i > 1 && whole[i] === null);
    if (missing) out.push(text(x(Math.max(t, 0)) + 8, y + 25, `never: ${missing.words}`, { size: 12.5, color: SOFT }));
    y += h + 6;
    if (row.color === REAL) {
      // The older reads: where a piece may lie by readers who set its ends their own way.
      const old = spread(p.older.filter((o) => o.key === 'C0-T1').map((o) => o.seconds));
      if (old) out.push(`<rect x="${x(-old.high).toFixed(1)}" y="${y - 3}" width="${(x(0) - x(-old.high)).toFixed(1)}" height="6" rx="3" fill="#cfcfcf"/>`, `<rect x="${x(-old.low).toFixed(1)}" y="${y - 3}" width="${(x(0) - x(-old.low)).toFixed(1)}" height="6" rx="3" fill="#9a9a9a"/>`, text(x(-old.high) - 6, y + 4, `older reads of the way up: ${old.low.toFixed(2)} to ${old.high.toFixed(2)}`, { size: 11.5, color: SOFT, anchor: 'end' }));
      y += 18;
    }
    y += 6;
  }

  // How long the legs are.
  y += p.other ? 28 : 14;
  const H = 84, legs = (which: Legs[]): Legs | null => { if (!which.length) return null; const at = which[0].at; return { at, m: at.map((_, i) => { const v = which.map((l) => l.m[i]).filter(Number.isFinite); return v.length * 2 >= which.length ? middle(v) : Number.NaN; }) }; };
  out.push(text(24, y + 14, 'Legs', { size: 14.5, bold: true }), text(24, y + 32, 'long', { size: 12, color: SOFT }), text(24, y + H - 4, 'folded', { size: 12, color: SOFT }));
  const path = (points: [number, number][], color: string, dash = ''): string => { let d = '', pen = false; for (const [a, b] of points) { if (!Number.isFinite(b) || a < x(from) - 1 || a > x(to) + 1) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`; pen = true; } return `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
  const real = (key: string): number | null => clipSpread(p.clips, 'bottom-top', key)?.middle ?? null, long = y + 28, short = y + H - 8, fold = real('B1-C1'), stretch = real('C1-T1'), landing = real('T1-T5') !== null && real('T5-L1') !== null ? real('T1-T5')! + real('T5-L1')! : null, again = real('L1-L2');
  if (fold !== null && stretch !== null) {
    // Deepest crouch, longest legs, the crouch of the landing, up again: B1, C1, L1, L2.
    const known: [number, number][] = [[-stretch - fold, short], [-stretch, long], ...(landing !== null ? [[landing, short] as [number, number]] : []), ...(landing !== null && again !== null ? [[landing + again, long] as [number, number]] : [])];
    out.push(path(known.map(([t, v]) => [x(t), v]), REAL, '1 6'), ...known.filter(([t]) => t >= from && t <= to).map(([t, v]) => `<circle cx="${x(t).toFixed(1)}" cy="${v}" r="4.5" fill="${REAL}" stroke="#fff" stroke-width="2"/>`), text(x(-stretch), long - 9, `real: longest ${Math.abs(stretch).toFixed(2)} s ${stretch > 0 ? 'before' : 'after'} (dots: only the known moments)`, { size: 12, anchor: 'end' }));
  }
  const lists = [{ l: legs(p.legs.a), color: OURS, name: p.other ? 'today' : 'ours' }, ...(p.other ? [{ l: legs(p.legs.b), color: OTHER, name: 'other list' }] : [])].filter((q): q is { l: Legs; color: string; name: string } => q.l !== null && q.l.m.some(Number.isFinite));
  if (lists.length) {
    const all = lists.flatMap((q) => q.l.m.filter((v, i) => Number.isFinite(v) && q.l.at[i] >= from && q.l.at[i] <= to)), lo = Math.min(...all), hi = Math.max(...all), v = (m: number): number => short - ((m - lo) / Math.max(1e-6, hi - lo)) * (short - long);
    lists.forEach(({ l, color, name }, i) => {
      const best = l.m.reduce((k, m, j) => (Number.isFinite(m) && l.at[j] >= from && l.at[j] <= to && (k < 0 || m > l.m[k]) ? j : k), -1);
      out.push(path(l.at.map((t, j) => [x(t), v(l.m[j])]), color), mark(Math.min(x(l.at[best]) + 8, W - 210), long - 19 - (lists.length - 1 - i) * 14, color), text(Math.min(x(l.at[best]) + 24, W - 194), long - 9 - (lists.length - 1 - i) * 14, `${name}: longest ${Math.abs(l.at[best]).toFixed(2)} s ${l.at[best] < 0 ? 'before' : 'after'}`, { size: 12 }));
    });
  }
  y += H + 26;

  // How hard the feet push upward.
  const P = 118, v = (weights: number): number => y + P - 10 - (weights / 2) * (P - 30);
  out.push(text(24, y + 4, 'The feet\'s push upward', { size: 14.5, bold: true }));
  for (const [weights, words] of [[0, 'none'], [1, 'the weight'], [2, 'twice']] as const) out.push(`<line x1="${LEFT}" x2="${W - RIGHT}" y1="${v(weights).toFixed(1)}" y2="${v(weights).toFixed(1)}" stroke="${weights === 1 ? '#b5b5b5' : GRID}"/>`, text(LEFT - 6, v(weights) + 4, words, { size: 11.5, color: SOFT, anchor: 'end' }));
  const names: { x: number; y: number; name: string }[] = [];
  for (const row of rows) {
    // Only where at least half of the turns have a number: one ride alone draws no line for five.
    const list = UP_AT.map((t) => [t, row.share(upKey(t)) >= 0.5 ? row.get(upKey(t)) : null] as const).filter((q): q is readonly [(typeof UP_AT)[number], number] => q[1] !== null);
    if (!list.length) continue;
    out.push(path(list.map(([t, w]) => [x(t), v(Math.min(2.2, w))]), row.color), ...list.map(([t, w]) => `<circle cx="${x(t).toFixed(1)}" cy="${v(Math.min(2.2, w)).toFixed(1)}" r="4" fill="${row.color}" stroke="#fff" stroke-width="1.5"/>`));
    const [t, w] = list[0];
    names.push({ x: x(t) - 9, y: v(Math.min(2.2, w)) + 4, name: row.color === REAL ? 'real' : row.color === OURS ? (p.other ? 'today' : 'ours') : 'other list' });
  }
  // Their names from the top down, no two on one another.
  names.sort((a, b) => a.y - b.y).forEach((n, i) => { if (i) n.y = Math.max(n.y, names[i - 1].y + 13); out.push(text(n.x, n.y, n.name, { size: 12, anchor: 'end' })); });
  y += P;
  for (let t = from; t <= to + 1e-9; t += step) out.push(text(x(t), y + 15, Math.abs(t) < 1e-9 ? 'highest nose' : `${t > 0 ? '+' : ''}${t.toFixed(1)}`, { size: 11.5, color: Math.abs(t) < 1e-9 ? INK : SOFT, anchor: 'middle' }));
  out.push(`<line x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="${top}" y2="${y}" stroke="${INK}" stroke-width="1.5"/>`);
  const bottom = y;
  y += 52;

  // The two turns from above.
  const counted = p.published.find((q) => q.key === 'lowDeg')?.turns;
  out.push(text(24, y, 'Seen from above: how far the board comes round, and how fast', { size: 17, bold: true })); y += 18;
  out.push(text(24, y, `Real: sensors on boards${counted ? `, the mean of ${counted} turns` : ''}. Ours: the middle of every finished turn of 30 degrees or more.`, { size: 12.5, color: SOFT })); y += 10;
  const fan = (cx: number, cy: number, deg: number, sec: number | null, color: string, name: string): void => {
    const R = 62, a = Math.min(359, deg) * (Math.PI / 180), ex = cx + R * Math.cos(a), ey = cy - R * Math.sin(a);
    out.push(`<path d="M${cx} ${cy}L${cx + R} ${cy}A${R} ${R} 0 ${deg > 180 ? 1 : 0} 0 ${ex.toFixed(1)} ${ey.toFixed(1)}Z" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`);
    out.push(mark(cx + 78, cy - 40, color), text(cx + 95, cy - 30, name, { size: 13.5, bold: true }), text(cx + 78, cy - 10, `${deg.toFixed(0)} degrees`, { size: 14 }), text(cx + 78, cy + 9, sec === null ? 'never finished' : `in ${sec.toFixed(2)} s`, { size: 14 }));
  };
  const ours = p.ours.filter((m) => m.move === 'from-above' && m.list === 'a'), sensor = (key: string): number | null => p.published.find((q) => q.key === key)?.value ?? null, cy = y + 88;
  ([['low', 'The low turn', 92], ['top', 'The turn at the top', 92 + W / 2 - 20]] as const).forEach(([key, words, cx]) => {
    out.push(text(cx - 68, y + 14, words, { size: 14.5, bold: true }));
    const deg = sensor(`${key}Deg`), mine = spread(ours.filter((m) => finished(m, `${key}Deg`)).map((m) => m.measures[`${key}Deg`]))?.middle ?? null;
    if (deg !== null) fan(cx, cy, deg, sensor(`${key}Sec`), REAL, 'Real');
    if (mine !== null) fan(cx + 250, cy, mine, spread(ours.map((m) => m.measures[`${key}Sec`]))?.middle ?? null, OURS, p.other ? 'Ours today' : 'Ours'); else out.push(text(cx + 190, cy - 10, 'ours: never finished', { size: 14 }));
  });
  y += 172;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${y}" width="${W}" height="${y}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" role="img" aria-label="Real surfers and ours, from the bottom of the wave over the top">\n<rect width="${W}" height="${y}" fill="#ffffff"/>\n${out.join('\n').replaceAll('@BOTTOM@', String(bottom))}\n</svg>\n`;
}
