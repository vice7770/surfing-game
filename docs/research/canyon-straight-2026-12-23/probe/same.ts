/**
 * Step E: off means off. The owner's sea of 2026-12-23 (or `ADDRESS`' other), its whole step (hold, foam, spray, readout), a digest of every water, foam and
 * breaking field once a second, to compare two builds of the game line by line. Env: ADDRESS (a file; empty: no switches), SWELL, SEED, LONG (s), OUT.
 */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
const E = process.env;
(globalThis as any).location = { search: E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : '' };
const settings = physicalSettingsFor((E.SPOT ?? 'canyon') as any, { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', ...(E.DX ? { dx: Number(E.DX) } : {}) };
const sim: any = new SurfZoneSimulation(config);
writeFileSync(E.OUT!, `${JSON.stringify(config)}\n`);
const arrays = (o: any): [string, ArrayBufferView][] => Object.entries(o ?? {}).filter(([, v]) => ArrayBuffer.isView(v)).sort(([a], [b]) => (a < b ? -1 : 1)) as any;
const digest = () => {
  const hash = createHash('sha1');
  for (const part of [sim.solver, sim.breaking, sim.foam, sim.aeration, sim.whitewater, sim.felt]) for (const [name, v] of arrays(part)) { hash.update(name); hash.update(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)); }
  hash.update(JSON.stringify([sim.solver.time, sim.readoutPeaks?.(), sim.breakPoint(), sim.spilling?.waves?.map((w: any) => [w.id, w.group])]));
  return hash.digest('hex').slice(0, 16);
};
appendFileSync(E.OUT!, `0 ${digest()}\n`);
for (let second = 1; second <= Number(E.LONG ?? 60); second += 1) { for (let k = 0; k < 60; k += 1) sim.step(1 / 60); appendFileSync(E.OUT!, `${second} ${digest()}\n`); }
