/** The numbers of the turn at the top as the search moves them, each in [0, 1] between its two ends, and the forms it begins from. */
import type { Any } from '../../top-turn/tools/sea';
const DEG = 180 / Math.PI;
/** `button`: s from the moment the crest is 4.5 m behind the body of that very start; `gap`: from the button to the throw, s; the rest are WALL_TURN's own (angles in rad, `first`, `over` and `drops` in deg). */
export const NUMBERS: [string, number, number][] = [['button', -0.3, 0.7], ['gap', 0.05, 0.8], ['shouldersA', -1.6, 1.6], ['shouldersB', -1.6, 1.6], ['shouldersC', -1.6, 1.6], ['trunkA', -1.2, 1.6], ['trunkB', -1.2, 1.6], ['trunkC', -1.2, 1.6], ['feetA', -0.13, 0.13], ['feetB', -0.13, 0.13], ['feetC', -0.13, 0.13], ['alongA', -0.3, 0.3], ['alongB', -0.3, 0.3], ['alongC', -0.3, 0.3], ['legsA', 0, 1], ['legsB', 0, 1], ['legsC', 0, 1],
  ['first', -20, 20], ['over', -20, 35], ['share', 0.4, 1.6], ['lead', 0, 0.25], ['after', 0, 5], ['drops', 1, 25], ['longest', 0.1, 0.7], ['last', 0.1, 0.7], ['deep', 0, 1]];
/** Step 1 was searched with the button between -0.3 and 0.35 s and the gap between 0.05 and 0.7: its numbers in today's ends. */
export const ofStepOne = (x: readonly number[]): number[] => x.map((v, i) => (i === 0 ? 0.65 * v : i === 1 ? (0.65 * v) / 0.75 : v));
export interface Form { button: number; gap: number; its: Any; /** The free body: each part's numbers over time from the button on. */ body?: Body }
/** `free`: the feet stay the balance's own before the throw (WALL_TURN's `undefined`). */
export function formOf(x: readonly number[], free: boolean): Form {
  const v = Object.fromEntries(NUMBERS.map(([n, a, b], i) => [n, a + (b - a) * x[i]])) as Record<string, number>, three = (k: string): number[] => ['A', 'B', 'C'].map((s) => v[k + s]);
  const feet: (number | undefined)[] = three('feet'); if (free) feet[0] = undefined;
  return { button: v.button, gap: v.gap, its: { shoulders: three('shoulders'), trunk: three('trunk'), feet, along: three('along'), legs: three('legs'), first: v.first / DEG, over: v.over / DEG, share: v.share, lead: v.lead, after: v.after, drops: v.drops / DEG, longest: v.longest, last: v.last, deep: v.deep } };
}
/** The rule that waits (step 3): after the 26 numbers three more. The button only allows the turn; act 1 begins when the board is `leads` s from water of `foot` deg as the rule sees it, act 2 with the throw but no sooner than `least` s after act 1. */
export const WAITS: [string, number, number][] = [['leads', 0, 0.6], ['foot', 15, 55], ['least', 0.05, 0.6]];
export function waitOf(x: readonly number[], free: boolean): Form {
  const f = formOf(x.slice(0, NUMBERS.length), free), [leads, foot, least] = WAITS.map(([, a, b], i) => a + (b - a) * x[NUMBERS.length + i]);
  return { ...f, its: { ...f.its, leads, foot: foot / DEG, least, stands: 0, keeps: 1.2 } };
}
/** The numbers in plain units. */
export const plain = (x: readonly number[]): Record<string, number> => Object.fromEntries(NUMBERS.map(([n, a, b], i) => [n, a + (b - a) * x[i]]));
export const at = (o: Record<string, number>): number[] => NUMBERS.map(([n, a, b]) => Math.max(0, Math.min(1, (o[n] - a) / (b - a))));
const T = { button: 0, gap: 0.35, shouldersA: -1.29, shouldersB: 1.6, shouldersC: -0.48, trunkA: -0.28, trunkB: -0.29, trunkC: 0.26, feetA: 0, feetB: 0.1, feetC: -0.045, alongA: 0.04, alongB: -0.11, alongC: -0.11, legsA: 0.77, legsB: 0.52, legsC: 0.39, first: -2.2, over: 7.4, share: 1.07, lead: 0, after: 2.4, drops: 3, longest: 0.44, last: 0.4, deep: 0 };
// December's found turns said in three acts (its `rides/real.jsonl` lines 27 and 29, and `fast1`): the shoulders wound up the wave, thrown over 0.3 s before the highest nose, back after it; the feet on the wave's side of the board; the weight back, then forward, then back.
const D = { ...T, shouldersA: -1.6, shouldersB: 1.4, shouldersC: -0.8, trunkA: 0.3, trunkB: 1.2, trunkC: 0.8, feetA: 0, feetB: 0.13, feetC: 0.12, alongA: -0.2, alongB: 0.08, alongC: -0.25 };
export const FORMS: Record<string, { free: boolean; o: Record<string, number> }> = {
  T: { free: true, o: T }, L1: { free: true, o: { ...T, shouldersA: 1.6, shouldersB: -0.48, shouldersC: -0.48 } }, still: { free: true, o: { ...T, shouldersA: 0, shouldersB: 0, shouldersC: 0 } },
  'G2-all': { free: false, o: { ...D, legsA: 0.15, legsB: 0.5, legsC: 1 } }, 'N-a2': { free: false, o: { ...D, legsA: 0.2, legsB: 0.9, legsC: 0.1 } }, fast1: { free: false, o: { ...D, legsA: 0.95, legsB: 0.3, legsC: 0 } },
};

/** The free body (step 2, December's way): each part one number every `every` s from the button on, straight between them; until the last one, then the turn is over. The shoulders' number holds December's torque too (150 N m for each rad). `free`: the feet are the balance's own until the throw. */
export interface Body { every: number; free: boolean; parts: Record<string, number[]> }
export const PARTS: [string, number, number][] = [['shoulders', -2.2, 2.2], ['trunk', -1.6, 1.6], ['feet', -0.3, 0.3], ['along', -0.3, 0.3], ['legs', 0, 1], ['hip', -140, 140]];
export const EVERY = 0.075, KNOTS = 15;
/** What the free body has beside its parts: the two moments, and the lean told while the feet are still the balance's own. */
export const BASE: [string, number, number][] = [['button', -0.3, 0.7], ['gap', 0.05, 0.8], ['first', -30, 30], ['over', -30, 45], ['share', 0.2, 2], ['lead', 0, 0.3], ['after', 0, 5]];
/** [BASE's numbers, each part's knots one after another], each in [0, 1]. */
export function bodyOf(x: readonly number[], free: boolean): Form {
  const o = Object.fromEntries(BASE.map(([n, a, b], i) => [n, a + (b - a) * x[i]])) as Record<string, number>, parts = Object.fromEntries(PARTS.map(([n, a, b], p) => [n, Array.from({ length: KNOTS }, (_, k) => a + (b - a) * x[BASE.length + p * KNOTS + k])]));
  return { button: o.button, gap: o.gap, its: { first: o.first / DEG, over: o.over / DEG, share: o.share, lead: o.lead, after: o.after, drops: 9, longest: 9, last: 9, deep: 0, ...wants({ every: EVERY, free, parts }, 0, false) }, body: { every: EVERY, free, parts } };
}
export const bodyAt = (o: Record<string, number>, parts: Record<string, number[]>): number[] => [...BASE.map(([n, a, b]) => (o[n] - a) / (b - a)), ...PARTS.flatMap(([n, a, b]) => Array.from({ length: KNOTS }, (_, k) => ((parts[n][k] ?? parts[n][parts[n].length - 1]) - a) / (b - a)))].map((v) => Math.max(0, Math.min(1, v)));
/** A turn in three acts as a free body: `act(s)`, the act it was in `s` seconds after the button. */
export function bodyFrom(x: readonly number[], act: (s: number) => number): number[] {
  const v = plain(x), knots = (k: string): number[] => Array.from({ length: KNOTS }, (_, i) => v[k + 'ABC'[Math.max(0, Math.min(2, act(i * EVERY) - 1))]]);
  return bodyAt(v, { ...Object.fromEntries(['shoulders', 'trunk', 'feet', 'along', 'legs'].map((k) => [k, knots(k)])), hip: Array.from({ length: KNOTS }, () => 0) });
}
/** What WALL_TURN is told `s` seconds after the button. */
export function wants(b: Body, s: number, thrown: boolean): Any {
  const x = Math.max(0, s / b.every), i = Math.min(KNOTS - 1, Math.floor(x)), j = Math.min(KNOTS - 1, i + 1), v = (n: string): number => b.parts[n][i] + (b.parts[n][j] - b.parts[n][i]) * Math.min(1, x - i), all = (n: string): number[] => [v(n), v(n), v(n)];
  if (x > KNOTS - 1) return { longest: 0, last: 0 };
  return { shoulders: all('shoulders'), trunk: all('trunk'), feet: b.free && !thrown ? [undefined, v('feet'), v('feet')] : all('feet'), along: all('along'), legs: all('legs'), hip: v('hip') };
}

/** The hand of a turn: the low turn's steps as they begin (`begins`, s after the stand) until `from`, then those that still begin before the throw, the button, the stick over its -0.3 exactly at the throw, the hand off 0.8 s later. The fingers need a tick (button) and two (stick) to be there. */
export function handOf(low: readonly Any[], begins: readonly number[], from: number, button: number, thrown: number): Any[] {
  const STEP = 1 / 60, r = (x: number): number => Math.round(x * 1e4) / 1e4, tb = button - STEP, tt = thrown - 2 * STEP, k0 = Math.max(0, begins.filter((b) => b <= from + 1e-3).length - 1), steps: Any[] = low.slice(0, k0).map((s: Any) => ({ ...s }));
  const rest: [number, Any][] = [[-1, { ...low[k0] }]]; for (let k = k0 + 1; k < begins.length; k += 1) if (begins[k] < tt - 1e-3) rest.push([begins[k], { ...low[k] }]);
  const all: [number, Any][] = [...rest, [tb, { snap: 1 }], [tt, { stick: [-1, 0, 0.1], l2: 0, r2: 0, snap: 1 }], [tt + 0.8, { stick: 0, snap: 0 }]]; all.sort((a, b) => a[0] - b[0]);
  all.forEach(([, s], i) => { const { until: _, ...x } = s; steps.push(i + 1 < all.length ? { ...x, until: { since: r(all[i + 1][0]) } } : x); });
  return steps;
}
