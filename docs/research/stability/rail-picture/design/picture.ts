/**
 * **3.6q's design check: the rail-fitted picture in the balance's designs, without a `src` change** (README §0.10).
 * 3.6n's `design/picture.ts` with the rail added: at a knot (speed, depth, rail) each stance takes its own bin by the
 * speed (3.6e's edges; below 4 m/s the lowest), its multipliers at the rail by `multAtRail` (R1's frozen rail-0 values,
 * the fitted 12° values of the bin's group, log-linear between, **held at the 12° values beyond 12°**; a stance not
 * fitted keeps R1's at every rail), then the depth interpolates between the stances as 3.6m's rule (linear for the
 * water's scales, in ln for the others; held beyond the ends). The plant is 3.6e's `buildPlant`; the design 3.6l's
 * `designOf` with his weights, cached per knot.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildPlant, WATER, type Mult } from '../../board-fit/fitLib';
import { HIS, designOf, type Factory } from '../../lean-speed/tools/lib';
import type { Design } from '../../../../../src/physics/predictiveBalance';
import { multAtRail } from '../tools/railLib';

export interface PicStance { edges: [number, number]; m0: Mult[]; m12: Mult[] }
export interface PicTable { which: string; tall: PicStance; compress: PicStance; tuck: PicStance }
export const DEPTHS = [0, 0.3, 0.45] as const;
/** The rail picture Q from the frozen rail fits (`fit-<stance>.json`); `which` 'R1' gives R1 (m12 = m0) from the same files. */
export function loadPicture(fitDir: string, which: 'Q' | 'R1'): PicTable {
  const one = (label: string): PicStance => {
    const j = JSON.parse(readFileSync(join(fitDir, `fit-${label}.json`), 'utf8'));
    const edges = ({ Compress: [8.7, 10.1], tuck: [8.5, 10], tall: [9.2, 10.4] } as Record<string, [number, number]>)[label];
    const m0: Mult[] = j.m0.map((m: Mult) => ({ ...m }));
    const m12: Mult[] = m0.map((m) => ({ ...m }));
    if (which === 'Q') for (const g of j.groups as { bins: number[]; fit: { m12: Mult } }[]) for (const b of g.bins) for (const k of WATER) m12[b][k] = g.fit.m12[k];
    return { edges, m0, m12 };
  };
  return { which, tall: one('tall'), compress: one('Compress'), tuck: one('tuck') };
}
/** Every multiplier 1 (the identity control's table). */
export const ONES = (t: PicTable): PicTable => {
  const o = (s: PicStance): PicStance => ({ edges: s.edges, m0: s.m0.map((b) => Object.fromEntries(Object.keys(b).map((k) => [k, 1]))), m12: s.m12.map((b) => Object.fromEntries(Object.keys(b).map((k) => [k, 1]))) });
  return { which: `${t.which} at 1`, tall: o(t.tall), compress: o(t.compress), tuck: o(t.tuck) };
};
const binOfV = (v: number, e: [number, number]) => (v < e[0] ? 0 : v < e[1] ? 1 : 2);
const LINEAR = new Set(WATER);
/** The rule at a speed, depth and rail. */
export function multAt(t: PicTable, speed: number, depth: number, rail: number): Mult {
  const st = [t.tall, t.compress, t.tuck];
  const at = (s: PicStance) => { const b = binOfV(speed, s.edges); return multAtRail(s.m0[b], s.m12[b], rail); };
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
    if (!x) { const p = buildPlant(s, d, r, multAt(t, s, d, r)); x = designOf(p.y, p.t, HIS); cache.set(k, x); }
    return x;
  };
}
