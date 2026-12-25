/**
 * The shape of a plunging lip through its fall, as three fine flat runs of the Canyon's reef gave it (Basilisk; `docs/research/canyon-tube-2026-12-25/`,
 * `fit/liptable.py`, branch `claude/canyon-tube`). For each run its outline from the crest over the tip and back under it to where the underside meets the
 * wall, at `LIP_AGES` even shares of its fall. A place is two numbers in heights of the wave: how far ahead of the crest, how high over the low water ahead.
 *
 * The runs differ in one thing, the wave's height over the depth it stands in; between them the shape is their plain mean.
 */

/** Places of the outline, and which of them is the tip. */
export const LIP_ROWS = 27;
export const LIP_TIP = 12;
/** Shares of the fall it is told at, evenly from 0 to `LIP_LAST` (1: where the run's own lip landed). */
export const LIP_AGES = 21;
export const LIP_LAST = 1.25;

export interface LipRun {
  /** The wave's height over the still depth. */
  over: number;
  /** The fall in the run, s, over the root of the height, m. */
  falls: number;
  /** At which share of it the lip meets the Canyon's steep wall (`steepMap.ts`), later than its own. */
  lands: number;
}
export const LIP_RUNS: readonly LipRun[] = [
  { over: 0.92, falls: 0.3387, lands: 1.235 },
  { over: 1.22, falls: 0.5568, lands: 1.153 },
  { over: 1.5, falls: 0.582, lands: 1.12 },
];

/** Ten-thousandths of a height, 16 bits each: run, age, place, (ahead, high). */
const PACKED =
  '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';

const unpack = (): Float64Array => {
  const text = atob(PACKED), all = new Float64Array(text.length / 2);
  for (let n = 0; n < all.length; n += 1) { const v = text.charCodeAt(2 * n) | (text.charCodeAt(2 * n + 1) << 8); all[n] = (v > 32767 ? v - 65536 : v) / 1e4; }
  return all;
};
const PLACES = unpack();

/** Between which two runs a wave `over` its depth lies: the first one's number and how far on to the next, a little past the last run too. */
function between(over: number): { run: number; on: number } {
  let run = 0;
  while (run < LIP_RUNS.length - 2 && over > LIP_RUNS[run + 1].over) run += 1;
  return { run, on: Math.min(1.15, Math.max(0, (over - LIP_RUNS[run].over) / (LIP_RUNS[run + 1].over - LIP_RUNS[run].over))) };
}

/** How long such a lip falls in the run, s over the root of the wave's height, m. */
export function lipFalls(over: number): number {
  const { run, on } = between(over);
  return LIP_RUNS[run].falls * (1 - on) + LIP_RUNS[run + 1].falls * on;
}

/** At which share of that fall it lands on the steep wall. */
export function lipLands(over: number): number {
  const { run, on } = between(over);
  return LIP_RUNS[run].lands * (1 - on) + LIP_RUNS[run + 1].lands * on;
}

/** The outline at the share `part` of the fall into `out`: `LIP_ROWS` pairs (ahead, high). */
export function lipOutline(over: number, part: number, out: Float64Array): Float64Array {
  const { run, on } = between(over), age = (Math.min(LIP_LAST, Math.max(0, part)) / LIP_LAST) * (LIP_AGES - 1), k = Math.min(LIP_AGES - 2, Math.floor(age)), s = age - k;
  const each = 2 * LIP_ROWS, a = (run * LIP_AGES + k) * each, b = a + LIP_AGES * each;
  for (let n = 0; n < each; n += 1) out[n] = (1 - on) * ((1 - s) * PLACES[a + n] + s * PLACES[a + each + n]) + on * ((1 - s) * PLACES[b + n] + s * PLACES[b + each + n]);
  return out;
}
