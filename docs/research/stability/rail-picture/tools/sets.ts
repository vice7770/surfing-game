/**
 * 3.6q: the sets this round reads (README §0.3, §0.6): the open sets of one δ scale through 3.6d's `group()`, read at
 * the pilot's chosen window by the pilot's own `verdict` (3.6d's checks, the mask and the linearity on the window only),
 * each with its eight mechanical states' response (3.6e's `statesOf`), its kick-tick speed, depth and rail, its window
 * W_s and its bin (3.6e's edges, by the kick-tick speed).
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ARGS_PRE, SPEED_FLOOR, statesOf } from '../../board-fit/fitLib';
import { EDGES } from '../../physical-refit/refitLib';
import { RAIL_MIN, load, setsAt, verdict } from './pilot';
import type { RSet } from './railLib';

export const LABEL_OF: Record<string, string> = { compress: 'Compress', crouch: 'tuck', none: 'tall' };
export const binOfV = (v: number, e: [number, number]): number => (v < e[0] ? 0 : v < e[1] ? 1 : 2);
export type RSetB = RSet & { bin: number; seed: number; rail0: boolean };
/** The readable sets of the files at (scale, W), with every unreadable set counted by its reason. */
export function readSets(files: string[], scale: number, W: number): { sets: RSetB[]; counts: Record<string, number> } {
  const data = load(files);
  const counts: Record<string, number> = {};
  const out: RSetB[] = [];
  for (const s of setsAt(data.kicks, data.kbases, scale)) {
    if (s.v < SPEED_FLOOR) { counts.slow = (counts.slow ?? 0) + 1; continue; }
    const v = verdict(s, W);
    const key = `${s.rail >= RAIL_MIN ? 'rail' : 'off'}:${v.why}`;
    counts[key] = (counts[key] ?? 0) + 1;
    if (!v.readable) continue;
    // Amendment 1 (README §0.14): the speed floor over the whole window, not only at the kick tick (the model is not
    // defined where the schedule's speed passes through 0, and 3.6e's floor is 4 m/s).
    let low = false;
    for (let k = 0; k <= v.w; k += 1) { const x = s.kb.args.speed[ARGS_PRE + k]; if (x === null || x === undefined || x < SPEED_FLOOR) low = true; }
    if (low) { const kk = `${s.rail >= RAIL_MIN ? 'rail' : 'off'}:slowInWindow`; counts[kk] = (counts[kk] ?? 0) + 1; continue; }
    const label = LABEL_OF[s.script.split(':')[0]];
    out.push({
      id: `${s.base}|${s.mode}|${s.channel}|${s.at}`, base: s.base, script: s.script, mode: s.mode, channel: s.channel === 'ankle' ? 0 : 1, at: s.at,
      v: s.v, depth: s.depth, rail: s.rail, x: statesOf(s.g), set: s, kb: s.kb, w: v.w, stance: label, dir: s.script.split(':')[1],
      railDeg: (s.rail * 180) / Math.PI, bin: binOfV(s.v, EDGES[label]), seed: Number(/^s(\d+):/.exec(s.base)?.[1] ?? 0), rail0: s.rail < RAIL_MIN,
    });
  }
  return { sets: out, counts };
}
export const filesOf = (dir: string, re: RegExp): string[] => readdirSync(dir).filter((x) => re.test(x)).sort().map((x) => join(dir, x));
