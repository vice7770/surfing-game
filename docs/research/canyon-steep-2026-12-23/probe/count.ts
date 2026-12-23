/**
 * How often a steep wave comes: the game's own sea with `?canyonFace=steep`, nothing drawn, and every wave whose white runs over the reef.
 * Env: SWELL, SEED, FROM (s, 20), TO (s, 140), HIGH (m, 1.6), ADDRESS (a file with the whole address). A wave's height is the middle one (median) at the leading end of its white while that is over the
 * reef (x 55 to -45); its shape is whole from a share of 0.9.
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';

const E = process.env, STEP = 1 / 60, FROM = Number(E.FROM ?? 20), TO = Number(E.TO ?? 140), HIGH = Number(E.HIGH ?? 1.6);
(globalThis as any).location = { search: `${E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : '?canyonLine=reef&foamLayer=steady&foamBody=band&bandReach=lens'}&canyonFace=steep` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const sim: any = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 1 } as any, 'warm');
const { solver } = sim, tracker = sim.steep, waves = new Map<number, { from: number; to: number; H: number[]; g: number[] }>();
if (!tracker) throw new Error('no steep face here');
while (solver.time < TO - 1e-9) {
  sim.step(STEP);
  if (solver.time < FROM) continue;
  for (const wave of tracker.waves) {
    if (wave.front > 55 || wave.front < -45 || solver.time - wave.seen > 0.4) continue;
    const lane = wave.lanes.get(Math.round(wave.front / 2));
    if (!lane?.live) continue;
    let w = waves.get(wave.id);
    if (!w) waves.set(wave.id, w = { from: solver.time, to: 0, H: [], g: [] });
    w.to = solver.time; w.H.push(lane.top - lane.low); w.g.push(lane.g);
  }
}
const med = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1];
let high = 0, some = 0, whole = 0;
const lines: string[] = [];
for (const [id, w] of waves) {
  const H = med(w.H), t = (least: number) => w.g.filter((g) => g >= least).length * STEP;
  if (w.to - w.from < 2) continue;
  if (H >= HIGH) { high += 1; if (t(0.9) >= 2) some += 1; if (t(0.9) >= 6) whole += 1; }
  lines.push(`  wave ${id}: ${w.from.toFixed(1)}-${w.to.toFixed(1)} s, height ${H.toFixed(2)} (${Math.min(...w.H).toFixed(1)}-${Math.max(...w.H).toFixed(1)}), half ${t(0.5).toFixed(1)} s, whole ${t(0.9).toFixed(1)} s`);
}
console.log(`${E.SWELL ?? 'medium'} ${E.SEED ?? 1}, ${FROM}-${TO} s: ${lines.length} waves over the reef, ${high} of ${HIGH} m or more; ${some} of those whole for 2 s, ${whole} for 6 s\n${lines.join('\n')}`);
