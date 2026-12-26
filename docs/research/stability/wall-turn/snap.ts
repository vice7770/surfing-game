/**
 * How quick a turn at the top is (LINE.md, "The turn has to be a snap"): the nose as a lens on the beach that looks straight at the wave shows it, 90 straight up, 0 along the wave the way the surfer rides, -90 straight down.
 *   node dist/wall-turn/snap.mjs <file.jsonl|file.json>[:line or name] …   the rides again from their starts, beside the clip
 */
import { exactSea } from './exactSea';
import { readFileSync } from 'node:fs';
import type { Row } from '../../../../scripts/vertical-turn-free';
import { STEP, clamp, fly, r, rideOf, standsUntil, wallOf, type Any } from './wholeRide';

/** Clip 53's turn, read from its stills (slow motion 4.5, give or take a fifth; the angles give or take 8): seconds from the highest nose, and where the nose points. */
export const CLIP: [number, number][] = [[0, 83], [0.05, 72], [0.1, 55], [0.15, 32], [0.2, 12], [0.25, -18], [0.3, -45], [0.35, -58], [0.4, -63], [0.5, -68]];
export const TIMES = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
export const seen = (o: Row): number => (Math.atan2(o.n[1], o.way) * 180) / Math.PI;
/** The same with a board that lies on its back counted as past level, not as past upright. */
const up90 = (o: Row): number => (seen(o) > 150 ? seen(o) - 360 : seen(o));
const apart = (a: Row, b: Row): number => (Math.acos(clamp(a.n[0] * b.n[0] + a.n[1] * b.n[1] + a.n[2] * b.n[2], -1, 1)) * 180) / Math.PI;
export interface Snap { t: number; nose: number; high: number; to45: number | null; from30: number | null; quick: number; quickSeen: number; tail: number | null; above: number; up: number; ok: boolean[]; snap: boolean; row: number[] }
/** What a snap is (LINE.md; `quick` as the beach sees it, as clip 53 is read); on the way to one a line may be asked for less. `bySeen`: the highest nose is the highest as the beach sees it, not the board's steepest moment (a board already on its way round can still get steeper), and also where the body is nearly lost: whether it is, line 6 asks. */
export interface Lines { nose: number; high: number; to45: number; from30: number; quick: number; above: number; tail: number; up: number; bySeen?: boolean }
export const SNAP: Lines = { nose: 60, high: 0.75, to45: 0.5, from30: 0.25, quick: 90, above: 0.15, tail: 0.05, up: 2 };
/** The six lines, one after the other: the nose and the height; down to 45 below; from 30 above to 30 below; the quickest quarter of a second (within 0.65 s of the highest nose: how the board swings about on the landing is no turn); on the wave and not over it; still standing. */
export function snapOf(rows: Row[], fell?: number, want: Lines = SNAP): Snap | undefined {
  const good = rows.filter((o) => o.high > 0.2 && o.d > -1.5 && (want.bySeen || o.over < 2)); if (good.length < 3) return undefined;
  const steep = good.reduce((a, o) => (o.pitch > a.pitch ? o : a)), top = want.bySeen ? good.filter((o) => Math.abs(o.t - steep.t) < 0.3).reduce((a, o) => (up90(o) > up90(a) ? o : a), steep) : steep, k = rows.indexOf(top), after = rows.slice(k), first = (a: number): Row | undefined => after.find((o) => seen(o) <= a), since = (o?: Row): number | null => (o ? r(o.t - top.t, 2) : null);
  const at30 = first(30), down30 = first(-30), last = fell ?? rows[rows.length - 1].t, stood = standsUntil(rows, top.t), up = Math.min(last, stood ?? Infinity) - top.t; let quick = 0, quickSeen = 0; for (let i = Math.max(0, k - 6); i <= k + 24 && i + 15 < rows.length; i += 1) { quick = Math.max(quick, apart(rows[i], rows[i + 15])); quickSeen = Math.max(quickSeen, seen(rows[i]) - seen(rows[i + 15])); }
  const level = after.findIndex((o) => o.pitch <= 0), out = after.slice(0, level < 0 ? after.length : level + 1).find((o) => o.tail < -want.tail); let above = 0, run = 0; for (const o of rows.slice(Math.max(0, k - 60), k + 90)) { run = o.high > 1 || o.d < 0 ? run + STEP : 0; above = Math.max(above, run); }
  const to45 = since(first(-45)), from30 = at30 && down30 ? r(down30.t - at30.t, 2) : null, ok = [seen(top) >= want.nose && top.high >= want.high, to45 !== null && to45 <= want.to45, from30 !== null && from30 <= want.from30, quickSeen >= want.quick, !out && level >= 0 && above <= want.above, up >= want.up];
  return { t: r(top.t, 2), nose: r(seen(top), 0), high: r(top.high), to45, from30, quick: r(quick, 0), quickSeen: r(quickSeen, 0), tail: out ? r(out.t - top.t, 2) : null, above: r(above), up: r(up), ok, snap: ok.every(Boolean), row: TIMES.map((t) => { const o = after[Math.round(t / STEP)]; return o ? r(seen(o), 0) : NaN; }) };
}
export const told = (s?: Snap): string => (s ? `${s.snap ? 'SNAP' : 'no snap'} (${s.ok.map((x) => (x ? 'yes' : 'no')).join(' ')}): nose ${s.nose} at ${s.high}, 45 below after ${s.to45 ?? '-'} s, 30 above to 30 below ${s.from30 ?? '-'} s, quickest quarter second ${s.quick} (${s.quickSeen} as the beach sees it), tail ${s.tail === null ? 'in the water' : `out at ${s.tail} s`}, above the crest ${s.above} s, stands ${s.up} s` : 'no turn');
if (process.argv[1]?.endsWith('snap.mjs')) {
  exactSea(); const line = (l: (number | string)[]): string => l.map((x) => String(x).padStart(5)).join(''); console.log(`${'s after the highest nose'.padEnd(34)}${line(TIMES)}\n${'clip 53'.padEnd(34)}${line(TIMES.map((t) => CLIP.find(([a]) => a === t)?.[1] ?? ''))}`);
  for (const arg of process.argv.slice(2)) {
    const [file, which] = arg.split(':'), text = readFileSync(file, 'utf8'), all: Any[] = file.endsWith('.json') ? (JSON.parse(text) as Any).rides : text.trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), one = which === undefined ? all[all.length - 1] : (all.find((x) => x.name === which) ?? all[Number(which)]);
    const g = fly(rideOf(one.spec), wallOf(one), 2.6), s = snapOf(g.rows, g.fell); console.log(`${`${file.split('/').pop()!.replace(/\.jsonl?$/, '')} ${which ?? ''}`.slice(0, 33).padEnd(34)}${line(s?.row ?? [])}\n   ${told(s)}${g.fell === undefined ? '' : `, falls ${r(g.fell - (s?.t ?? 0))} s after it (${g.why})`}`);
  }
}
