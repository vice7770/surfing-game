/**
 * 3.6q: a stance's fitting groups (README §0.6). The readable rail sets of the fitting seeds, by 3.6e's bins; R1's
 * frozen rail-0 multipliers per bin (3.6n's `results/fit/fit-<stance>.json`, `bins[b].R1.mult`); the bins grouped by the
 * pre-registered count rule: a bin with at least N_MIN readable rail sets is its own group; a bin with fewer joins its
 * neighbour (bin 1 for bins 0 and 2; for bin 1 the neighbour with more sets, bin 0 on a tie); if a merged group still
 * has fewer than N_MIN, the stance's three bins are one group; a stance with fewer than N_MIN in all is not fitted.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Mult } from '../../board-fit/fitLib';
import type { Group, RSet } from './railLib';
import type { RSetB } from './sets';

/** The registered value is 12; `NMIN` exists only for the code-path test on development data (README §0.9). */
export const N_MIN = Number(process.env.NMIN ?? 12);
export interface Prepared { label: string; sets: RSetB[]; m0: Mult[]; groups: (Group & { bins: number[] })[]; perBin: number[]; fitted: boolean }
export function r1Of(r1Dir: string, label: string): Mult[] {
  const j = JSON.parse(readFileSync(join(r1Dir, `fit-${label}.json`), 'utf8'));
  return j.bins.map((b: { R1: { mult: Mult } }) => ({ ...b.R1.mult }));
}
export function groupsOf(perBin: number[]): number[][] | null {
  const total = perBin.reduce((a, b) => a + b, 0);
  if (total < N_MIN) return null;
  const home = [0, 1, 2];
  for (const b of [0, 2]) if (perBin[b] < N_MIN) home[b] = 1;
  if (perBin[1] < N_MIN && home[0] !== 1 && home[2] !== 1) home[1] = perBin[2] > perBin[0] ? 2 : 0;
  const gs = new Map<number, number[]>();
  home.forEach((h, b) => { const root = home[h] === h ? h : home[h]; const a = gs.get(root) ?? []; a.push(b); gs.set(root, a); });
  const out = [...gs.values()].map((x) => x.sort());
  if (out.some((g) => g.reduce((a, b) => a + perBin[b], 0) < N_MIN)) return [[0, 1, 2]];
  return out;
}
export function prepare(label: string, rail: RSetB[], r1Dir: string): Prepared {
  const m0 = r1Of(r1Dir, label);
  const sets = rail.filter((s) => s.stance === label && !s.rail0);
  const perBin = [0, 1, 2].map((b) => sets.filter((s) => s.bin === b).length);
  const gb = groupsOf(perBin);
  const groups = (gb ?? []).map((bins) => ({ bins, sets: sets.filter((s) => bins.includes(s.bin)), m0Of: (s: RSet) => m0[s.bin], label: `${label} bins ${bins.join('+')}` })) as Prepared['groups'];
  return { label, sets, m0, groups, perBin, fitted: !!gb };
}
