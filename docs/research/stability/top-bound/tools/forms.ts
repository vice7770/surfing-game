/** The numbers of the turn at the top as the search moves them, each in [0, 1] between its two ends, and the forms it begins from. */
import type { Any } from '../../top-turn/tools/sea';
const DEG = 180 / Math.PI;
/** `button`: s from the moment the crest is 4.5 m behind the body of that very start; `gap`: from the button to the throw, s; the rest are WALL_TURN's own (angles in rad, `first`, `over` and `drops` in deg). */
export const NUMBERS: [string, number, number][] = [['button', -0.3, 0.35], ['gap', 0.05, 0.7], ['shouldersA', -1.6, 1.6], ['shouldersB', -1.6, 1.6], ['shouldersC', -1.6, 1.6], ['trunkA', -1.2, 1.6], ['trunkB', -1.2, 1.6], ['trunkC', -1.2, 1.6], ['feetA', -0.13, 0.13], ['feetB', -0.13, 0.13], ['feetC', -0.13, 0.13], ['alongA', -0.3, 0.3], ['alongB', -0.3, 0.3], ['alongC', -0.3, 0.3], ['legsA', 0, 1], ['legsB', 0, 1], ['legsC', 0, 1],
  ['first', -20, 20], ['over', -20, 35], ['share', 0.4, 1.6], ['lead', 0, 0.25], ['after', 0, 5], ['drops', 1, 25], ['longest', 0.1, 0.7], ['last', 0.1, 0.7], ['deep', 0, 1]];
export interface Form { button: number; gap: number; its: Any }
/** `free`: the feet stay the balance's own before the throw (WALL_TURN's `undefined`). */
export function formOf(x: readonly number[], free: boolean): Form {
  const v = Object.fromEntries(NUMBERS.map(([n, a, b], i) => [n, a + (b - a) * x[i]])) as Record<string, number>, three = (k: string): number[] => ['A', 'B', 'C'].map((s) => v[k + s]);
  const feet: (number | undefined)[] = three('feet'); if (free) feet[0] = undefined;
  return { button: v.button, gap: v.gap, its: { shoulders: three('shoulders'), trunk: three('trunk'), feet, along: three('along'), legs: three('legs'), first: v.first / DEG, over: v.over / DEG, share: v.share, lead: v.lead, after: v.after, drops: v.drops / DEG, longest: v.longest, last: v.last, deep: v.deep } };
}
export const at = (o: Record<string, number>): number[] => NUMBERS.map(([n, a, b]) => Math.max(0, Math.min(1, (o[n] - a) / (b - a))));
const T = { button: 0, gap: 0.35, shouldersA: -1.29, shouldersB: 1.6, shouldersC: -0.48, trunkA: -0.28, trunkB: -0.29, trunkC: 0.26, feetA: 0, feetB: 0.1, feetC: -0.045, alongA: 0.04, alongB: -0.11, alongC: -0.11, legsA: 0.77, legsB: 0.52, legsC: 0.39, first: -2.2, over: 7.4, share: 1.07, lead: 0, after: 2.4, drops: 3, longest: 0.44, last: 0.4, deep: 0 };
// December's found turns said in three acts (its `rides/real.jsonl` lines 27 and 29, and `fast1`): the shoulders wound up the wave, thrown over 0.3 s before the highest nose, back after it; the feet on the wave's side of the board; the weight back, then forward, then back.
const D = { ...T, shouldersA: -1.6, shouldersB: 1.4, shouldersC: -0.8, trunkA: 0.3, trunkB: 1.2, trunkC: 0.8, feetA: 0, feetB: 0.13, feetC: 0.12, alongA: -0.2, alongB: 0.08, alongC: -0.25 };
export const FORMS: Record<string, { free: boolean; o: Record<string, number> }> = {
  T: { free: true, o: T }, L1: { free: true, o: { ...T, shouldersA: 1.6, shouldersB: -0.48, shouldersC: -0.48 } }, still: { free: true, o: { ...T, shouldersA: 0, shouldersB: 0, shouldersC: 0 } },
  'G2-all': { free: false, o: { ...D, legsA: 0.15, legsB: 0.5, legsC: 1 } }, 'N-a2': { free: false, o: { ...D, legsA: 0.2, legsB: 0.9, legsC: 0.1 } }, fast1: { free: false, o: { ...D, legsA: 0.95, legsB: 0.3, legsC: 0 } },
};
