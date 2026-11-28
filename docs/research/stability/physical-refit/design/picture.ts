/**
 * **3.6n's design check: the refit picture in the balance's designs, without a `src` change** (README §0.6). The frozen
 * multipliers of one picture (R1, R2 or R3) from `refit.ts`'s `fit-<stance>.json`, placed at the schedule's knots by
 * 3.6m's rule (its README §0.1, `measuredPicture.measuredMultipliers`): the speed takes the stance's own bin (below 4 m/s
 * the lowest), the depth interpolates between the stances' depths 0 / 0.30 / 0.45 m (linear for the water's scales, in
 * ln for the others; held beyond the ends), every rail the same. The plant is 3.6e's `buildPlant`; the design 3.6l's
 * `designOf` with his weights, cached per knot.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPlant, WATER, type Mult } from '../../board-fit/fitLib';
import { HIS, designOf, type Factory } from '../../lean-speed/tools/lib';
import type { Design } from '../../../../../src/physics/predictiveBalance';

export interface PicStance { edges: [number, number]; bins: Mult[] }
export interface PicTable { which: string; tall: PicStance; compress: PicStance; tuck: PicStance }
export const DEPTHS = [0, 0.3, 0.45] as const;
/** The picture's table from the frozen fits (`which` = R1, R2 or R3). */
export function loadPicture(fitDir: string, which: 'R1' | 'R2' | 'R3'): PicTable {
  const one = (label: string): PicStance => {
    const j = JSON.parse(readFileSync(join(fitDir, `fit-${label}.json`), 'utf8'));
    return { edges: j.edges, bins: j.bins.map((b: { [k: string]: { mult: Mult } }) => ({ ...b[which].mult })) };
  };
  return { which, tall: one('tall'), compress: one('Compress'), tuck: one('tuck') };
}
/** Every multiplier 1 (the identity control's table). */
export const ONES = (t: PicTable): PicTable => {
  const o = (s: PicStance): PicStance => ({ edges: s.edges, bins: s.bins.map((b) => Object.fromEntries(Object.keys(b).map((k) => [k, 1]))) });
  return { which: `${t.which} at 1`, tall: o(t.tall), compress: o(t.compress), tuck: o(t.tuck) };
};
const binOfV = (v: number, e: [number, number]) => (v < e[0] ? 0 : v < e[1] ? 1 : 2);
const LINEAR = new Set(WATER);
/** 3.6m's rule at a speed and depth. */
export function multAt(t: PicTable, speed: number, depth: number): Mult {
  const st = [t.tall, t.compress, t.tuck];
  const at = (s: PicStance) => s.bins[binOfV(speed, s.edges)];
  const d = Math.max(DEPTHS[0], Math.min(DEPTHS[2], depth));
  const i = d <= DEPTHS[1] ? 0 : 1;
  const f = (d - DEPTHS[i]) / (DEPTHS[i + 1] - DEPTHS[i]);
  const a = at(st[i]), b = at(st[i + 1]);
  const out: Mult = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k] ?? 1, y = b[k] ?? 1;
    out[k] = f === 0 ? x : f === 1 ? y : LINEAR.has(k) ? x + f * (y - x) : Math.exp((1 - f) * Math.log(x) + f * Math.log(y));
  }
  return out;
}
/** The picture's design factory (cached per knot): `designOf(buildPlant(knot, multAt(knot)), his weights)`. */
export function pictureFactory(t: PicTable): Factory {
  const cache = new Map<string, Design>();
  return (s, d, r) => {
    const k = `${s}|${d}|${Math.round(r * 1e6)}`;
    let x = cache.get(k);
    if (!x) { const p = buildPlant(s, d, r, multAt(t, s, d)); x = designOf(p.y, p.t, HIS); cache.set(k, x); }
    return x;
  };
}
